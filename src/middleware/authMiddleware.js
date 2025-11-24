import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("decoded =====> ",decoded);
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

export const requireRole = (roles) => {
  return async (req, res, next) => {
    try {
      // This middleware should be used after auth middleware
      if (!req.user) {
        return res.status(401).json({ message: 'Authentication required' });
      }

      // Get user role from database
      const { rows } = await pool.query('SELECT role FROM users WHERE id = $1', [req.user.userId]);
      
      if (rows.length === 0) {
        return res.status(404).json({ message: 'User not found' });
      }

      const userRole = rows[0].role;

      if (!roles.includes(userRole)) {
        return res.status(403).json({ message: 'Access denied: insufficient permissions' });
      }

      req.user.role = userRole;
      next();
    } catch (error) {
      console.error('Role middleware error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  };
};