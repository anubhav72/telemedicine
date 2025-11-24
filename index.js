// import express from "express";
// import dotenv from "dotenv";
// import cors from "cors";
// import pool from "./src/config/db.js";
// import errorMiddleware from "./src/middleware/errorMiddleware.js";

// dotenv.config();

// const app = express();
// const port = process.env.PORT || 5000;

// // middleware
// app.use(express.json());
// app.use(cors());
// // routes
// app.get("/", async (req, res) => {
//   const result = await pool.query("SELECT current_database()");
//   res.send(result.rows[0]);
// });

// // error handling middleware
// app.use(errorMiddleware);

// // Server running

// app.listen(port, () => {
//   console.log(`Server is rinning on http:localhost:${port}`);
// });


import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import { notFound, errorHandler } from './src/middleware/errorMiddleware.js';

// Routes
import authRoutes from './src/routes/authRoutes.js';
import appointmentRoutes from './src/routes/appointmentRoutes.js';
import doctorRoutes from './src/routes/doctorRoutes.js';
import prescriptionRoutes from './src/routes/prescriptionRoutes.js';
import adminRoutes from './src/routes/adminRoutes.js';
import { logger } from './src/middleware/loggerMiddleware.js';

dotenv.config();

const app = express();


// Middleware
app.use(logger);
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/prescriptions', prescriptionRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Amrutam Telemedicine API is running', 
    timestamp: new Date().toISOString() 
  });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();