import pool from '../config/db.js';

export const Availability = {
  // Set doctor availability
  setAvailability: async (availabilityData) => {
    const { doctor_id, day_of_week, start_time, end_time, is_available } = availabilityData;
    
    // Check if availability already exists for this day
    const existing = await pool.query(
      'SELECT id FROM doctor_availability WHERE doctor_id = $1 AND day_of_week = $2',
      [doctor_id, day_of_week]
    );

    if (existing.rows.length > 0) {
      // Update existing
      const result = await pool.query(
        `UPDATE doctor_availability 
         SET start_time = $1, end_time = $2, is_available = $3 
         WHERE doctor_id = $4 AND day_of_week = $5 
         RETURNING *`,
        [start_time, end_time, is_available, doctor_id, day_of_week]
      );
      return result.rows[0];
    } else {
      // Create new
      const result = await pool.query(
        `INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, is_available) 
         VALUES ($1, $2, $3, $4, $5) 
         RETURNING *`,
        [doctor_id, day_of_week, start_time, end_time, is_available]
      );
      return result.rows[0];
    }
  },

  // Get doctor availability
  getByDoctor: async (doctorId) => {
    const result = await pool.query(
      'SELECT * FROM doctor_availability WHERE doctor_id = $1 ORDER BY day_of_week',
      [doctorId]
    );
    return result.rows;
  },

  // Get available slots for a doctor on specific date
  getAvailableSlots: async (doctorId, date) => {
    const dayOfWeek = new Date(date).getDay();
    
    const availability = await pool.query(
      'SELECT * FROM doctor_availability WHERE doctor_id = $1 AND day_of_week = $2 AND is_available = true',
      [doctorId, dayOfWeek]
    );

    if (availability.rows.length === 0) return [];

    const slots = [];
    const { start_time, end_time } = availability.rows[0];
    
    // Generate 30-minute slots
    let current = new Date(`1970-01-01T${start_time}`);
    const end = new Date(`1970-01-01T${end_time}`);
    
    while (current < end) {
      const slotTime = current.toTimeString().slice(0, 5);
      
      // Check if slot is not booked
      const isAvailable = await pool.query(
        `SELECT id FROM appointments 
         WHERE doctor_id = $1 AND appointment_date = $2 AND appointment_time = $3 
         AND status != 'cancelled'`,
        [doctorId, date, slotTime]
      );

      if (isAvailable.rows.length === 0) {
        slots.push(slotTime);
      }
      
      current.setMinutes(current.getMinutes() + 30);
    }
    
    return slots;
  }
};