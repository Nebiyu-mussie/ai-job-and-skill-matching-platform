import { Router } from 'express';
import {
  getAllUsers, banUser, unbanUser, verifyEmployer, rejectEmployer,
  getAuditLogs, manageSkills, getSkills, getPendingVerifications, getAdminJobs, deleteJob,
} from '../controllers/admin.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { auditLog } from '../middleware/audit.middleware';

const router = Router();

// All admin routes require admin role
router.use(authenticate, authorize('admin'));

router.get('/users', getAllUsers);
router.patch('/users/:id/ban', auditLog('ban_user', 'user'), banUser);
router.patch('/users/:id/unban', auditLog('unban_user', 'user'), unbanUser);
router.get('/employers/pending', getPendingVerifications);
router.patch('/employers/:id/verify', auditLog('verify_employer', 'employer'), verifyEmployer);
router.patch('/employers/:id/reject', auditLog('reject_employer', 'employer'), rejectEmployer);
router.get('/audit-logs', getAuditLogs);
router.get('/jobs', getAdminJobs);
router.delete('/jobs/:id', auditLog('delete_job', 'job'), deleteJob);
router.get('/skills', getSkills);
router.post('/skills', manageSkills);

export default router;
