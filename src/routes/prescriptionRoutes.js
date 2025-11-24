import express from 'express';
import { 
  createPrescription, 
  getAppointmentPrescriptions, 
  getPatientPrescriptions 
} from '../controllers/prescriptionController.js';
import { auth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', auth, requireRole(['doctor']), createPrescription);
router.get('/appointment/:appointment_id', auth, getAppointmentPrescriptions);

// Fix: Create separate routes for optional patient_id
router.get('/patient', auth, (req, res) => getPatientPrescriptions(req, res));
router.get('/patient/:patient_id', auth, requireRole(['doctor', 'admin']), getPatientPrescriptions);

export default router;