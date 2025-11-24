import pool from '../config/db.js';

export const Prescription = {
  // Create prescription
  create: async (prescriptionData) => {
    const { appointment_id, medication_name, dosage, frequency, duration, instructions } = prescriptionData;
    
    const result = await pool.query(
      `INSERT INTO prescriptions (appointment_id, medication_name, dosage, frequency, duration, instructions) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
      [appointment_id, medication_name, dosage, frequency, duration, instructions]
    );
    
    return result.rows[0];
  },

  // Get prescriptions by appointment
  findByAppointment: async (appointmentId) => {
    const result = await pool.query(
      'SELECT * FROM prescriptions WHERE appointment_id = $1 ORDER BY created_at',
      [appointmentId]
    );
    return result.rows;
  },

  // Get patient prescription history
  findByPatient: async (patientId) => {
    const result = await pool.query(
      `SELECT p.*, a.appointment_date, 
              d.first_name as doctor_first_name, d.last_name as doctor_last_name, d.specialization
       FROM prescriptions p
       JOIN appointments a ON p.appointment_id = a.id
       JOIN users d ON a.doctor_id = d.id
       WHERE a.patient_id = $1
       ORDER BY a.appointment_date DESC`,
      [patientId]
    );
    return result.rows;
  }
};