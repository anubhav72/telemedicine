import pool from '../config/db.js';
import bcrypt from 'bcryptjs';

export const User = {
  // Create new user
  create: async (userData) => {
    const {
      email,
      password,
      first_name,
      last_name,
      phone,
      role,
      specialization,
      license_number,
      experience_years,
      bio
    } = userData;

    const hashedPassword = await bcrypt.hash(password, 12);
    
    const result = await pool.query(
      `INSERT INTO users (email, password, first_name, last_name, phone, role, specialization, license_number, experience_years, bio) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
       RETURNING id, email, first_name, last_name, phone, role, specialization, created_at`,
      [email, hashedPassword, first_name, last_name, phone, role, specialization, license_number, experience_years, bio]
    );
    
    return result.rows[0];
  },

  // Find user by email
  findByEmail: async (email) => {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  },

  // Find user by ID
  findById: async (id) => {
    const result = await pool.query(
      `SELECT id, email, first_name, last_name, phone, role, specialization, 
              license_number, experience_years, bio, is_verified, created_at 
       FROM users WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  },

  // Update user
  update: async (id, updateData) => {
    const fields = [];
    const values = [];
    let paramCount = 1;

    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(updateData[key]);
        paramCount++;
      }
    });

    if (fields.length === 0) return null;

    values.push(id);
    
    const result = await pool.query(
      `UPDATE users SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $${paramCount} 
       RETURNING id, email, first_name, last_name, phone, role, specialization, experience_years, bio`,
      values
    );
    
    return result.rows[0];
  },

  // Get all doctors with filters
  findDoctors: async (filters = {}) => {
    let query = `
      SELECT id, first_name, last_name, specialization, experience_years, bio, is_verified
      FROM users 
      WHERE role = 'doctor' AND is_verified = true
    `;
    
    const values = [];
    let paramCount = 1;

    if (filters.specialization) {
      query += ` AND specialization ILIKE $${paramCount}`;
      values.push(`%${filters.specialization}%`);
      paramCount++;
    }

    if (filters.experience) {
      query += ` AND experience_years >= $${paramCount}`;
      values.push(filters.experience);
      paramCount++;
    }

    query += ' ORDER BY first_name, last_name';

    const result = await pool.query(query, values);
    return result.rows;
  }
};