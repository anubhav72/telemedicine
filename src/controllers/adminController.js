import pool from '../config/db.js';
import { Audit } from '../models/auditModel.js';

export const getAnalytics = async (req, res) => {
  try {
    // Total counts
    const totalUsers = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'patient'");
    const totalDoctors = await pool.query("SELECT COUNT(*) FROM users WHERE role = 'doctor'");
    const totalAppointments = await pool.query("SELECT COUNT(*) FROM appointments");
    
    // Appointment statistics
    const appointmentStats = await pool.query(`
      SELECT status, COUNT(*) as count 
      FROM appointments 
      GROUP BY status
    `);

    // Monthly appointments
    const monthlyAppointments = await pool.query(`
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        COUNT(*) as count
      FROM appointments 
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month DESC
      LIMIT 12
    `);

    // Doctor performance
    const doctorPerformance = await pool.query(`
      SELECT 
        u.id, u.first_name, u.last_name, u.specialization,
        COUNT(a.id) as total_appointments,
        COUNT(CASE WHEN a.status = 'completed' THEN 1 END) as completed_appointments
      FROM users u
      LEFT JOIN appointments a ON u.id = a.doctor_id
      WHERE u.role = 'doctor'
      GROUP BY u.id, u.first_name, u.last_name, u.specialization
      ORDER BY completed_appointments DESC
    `);

    res.json({
      analytics: {
        total_patients: parseInt(totalUsers.rows[0].count),
        total_doctors: parseInt(totalDoctors.rows[0].count),
        total_appointments: parseInt(totalAppointments.rows[0].count),
        appointment_stats: appointmentStats.rows,
        monthly_appointments: monthlyAppointments.rows,
        doctor_performance: doctorPerformance.rows
      }
    });
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const getAuditLogs = async (req, res) => {
  try {
    const { user_id, resource_type, start_date, end_date } = req.query;
    
    const filters = {};
    if (user_id) filters.user_id = user_id;
    if (resource_type) filters.resource_type = resource_type;
    if (start_date) filters.start_date = start_date;
    if (end_date) filters.end_date = end_date;

    const logs = await Audit.find(filters);

    res.json({ logs });
  } catch (error) {
    console.error('Get audit logs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

export const verifyDoctor = async (req, res) => {
  try {
    const { doctor_id } = req.params;
    
    await pool.query(
      'UPDATE users SET is_verified = true WHERE id = $1 AND role = $2',
      [doctor_id, 'doctor']
    );

    // Create audit log
    await Audit.create({
      user_id: req.user.userId,
      action: 'DOCTOR_VERIFICATION',
      resource_type: 'user',
      resource_id: doctor_id,
      new_values: { is_verified: true },
      ip_address: req.ip,
      user_agent: req.get('User-Agent')
    });

    res.json({ message: 'Doctor verified successfully' });
  } catch (error) {
    console.error('Verify doctor error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};