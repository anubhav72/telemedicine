import pool from '../config/db.js';

export const Audit = {
  // Create audit log
  create: async (auditData) => {
    const { user_id, action, resource_type, resource_id, old_values, new_values, ip_address, user_agent } = auditData;
    
    await pool.query(
      `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, old_values, new_values, ip_address, user_agent) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [user_id, action, resource_type, resource_id, old_values, new_values, ip_address, user_agent]
    );
  },

  // Get audit logs with filters
  find: async (filters = {}) => {
    let query = `
      SELECT al.*, u.first_name, u.last_name, u.email
      FROM audit_logs al
      LEFT JOIN users u ON al.user_id = u.id
      WHERE 1=1
    `;
    
    const values = [];
    let paramCount = 1;

    if (filters.user_id) {
      query += ` AND al.user_id = $${paramCount}`;
      values.push(filters.user_id);
      paramCount++;
    }

    if (filters.resource_type) {
      query += ` AND al.resource_type = $${paramCount}`;
      values.push(filters.resource_type);
      paramCount++;
    }

    if (filters.start_date) {
      query += ` AND al.created_at >= $${paramCount}`;
      values.push(filters.start_date);
      paramCount++;
    }

    if (filters.end_date) {
      query += ` AND al.created_at <= $${paramCount}`;
      values.push(filters.end_date);
      paramCount++;
    }

    query += ' ORDER BY al.created_at DESC LIMIT 100';

    const result = await pool.query(query, values);
    return result.rows;
  }
};