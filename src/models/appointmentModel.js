import pool from '../config/db.js';

export const Appointment = {
  // Create new appointment
  create: async (appointmentData) => {
    const { patient_id, doctor_id, appointment_date, appointment_time, symptoms } = appointmentData;
    
    const result = await pool.query(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, symptoms) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
      [patient_id, doctor_id, appointment_date, appointment_time, symptoms]
    );
    
    return result.rows[0];
  },

  // Find appointment by ID
  findById: async (id) => {
    const result = await pool.query(
      `SELECT a.*, 
              p.first_name as patient_first_name, p.last_name as patient_last_name,
              d.first_name as doctor_first_name, d.last_name as doctor_last_name, d.specialization
       FROM appointments a
       JOIN users p ON a.patient_id = p.id
       JOIN users d ON a.doctor_id = d.id
       WHERE a.id = $1`,
      [id]
    );
    return result.rows[0];
  },

  // Get appointments by user
  findByUser: async (userId, userRole) => {
    const field = userRole === 'patient' ? 'patient_id' : 'doctor_id';
    
    const result = await pool.query(
      `SELECT a.*, 
              p.first_name as patient_first_name, p.last_name as patient_last_name,
              d.first_name as doctor_first_name, d.last_name as doctor_last_name, d.specialization
       FROM appointments a
       JOIN users p ON a.patient_id = p.id
       JOIN users d ON a.doctor_id = d.id
       WHERE a.${field} = $1
       ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
      [userId]
    );
    
    return result.rows;
  },

  // Update appointment status
  updateStatus: async (id, status, diagnosis = null, notes = null) => {
    const result = await pool.query(
      `UPDATE appointments 
       SET status = $1, diagnosis = $2, notes = $3, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $4 
       RETURNING *`,
      [status, diagnosis, notes, id]
    );
    
    return result.rows[0];
  },

  // Check doctor availability
  checkAvailability: async (doctorId, date, time) => {
    const result = await pool.query(
      `SELECT * FROM appointments 
       WHERE doctor_id = $1 AND appointment_date = $2 AND appointment_time = $3 
       AND status != 'cancelled'`,
      [doctorId, date, time]
    );
    
    return result.rows.length === 0;
  }
};