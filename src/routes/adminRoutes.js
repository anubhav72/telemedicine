import express from 'express';
import { 
  getAnalytics, 
  getAuditLogs, 
  verifyDoctor 
} from '../controllers/adminController.js';
import { auth, requireRole } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(auth);
router.use(requireRole(['admin']));

router.get('/analytics', getAnalytics);
router.get('/audit-logs', getAuditLogs);
router.patch('/verify-doctor/:doctor_id', verifyDoctor);

export default router;