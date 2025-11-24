import express from 'express';
import { 
  getDoctors, 
  setAvailability, 
  getAvailability 
} from '../controllers/doctorController.js';
import { auth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getDoctors);
router.post('/availability', auth, requireRole(['doctor']), setAvailability);
router.get('/availability/:doctor_id', getAvailability);

export default router;