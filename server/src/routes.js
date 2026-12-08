import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes.js';
import recruiterRoutes from './modules/recruiters/recruiters.routes.js';
import companyRoutes from './modules/recruiters/company.routes.js';
import studentRoutes from './modules/students/students.routes.js';
import jobRoutes from './modules/jobs/jobs.routes.js';
import interviewRoutes from './modules/interviews/interviews.routes.js';
import applicationRoutes from './modules/applications/applications.routes.js';
import adminRoutes from './modules/admin/admin.routes.js';
import eligibilityRoutes from './modules/eligibility/eligibility.routes.js';
import analyticsRoutes from './modules/analytics/analytics.routes.js';
import announcementRoutes from './modules/anouncements/announcements.routes.js';
import auditRoutes from './modules/audit/audit.routes.js';
import bugRoutes from './modules/bugs/bugs.routes.js';
import notificationRoutes from './modules/notifications/notifications.routes.js';
import shortlistRoutes from './modules/shortlist/shortlist.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/recruiters', recruiterRoutes);
router.use('/company', companyRoutes);
router.use('/students', studentRoutes);
router.use('/jobs', jobRoutes);
router.use('/interviews', interviewRoutes);
router.use('/applications', applicationRoutes);
router.use('/admin', adminRoutes);
router.use('/eligibility', eligibilityRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/announcements', announcementRoutes);
router.use('/audit', auditRoutes); 
router.use('/bugs', bugRoutes); 
router.use('/notifications', notificationRoutes);
router.use('/shortlist', shortlistRoutes);
// For later we hav to do this:
// router.use('/students', ...), router.use('/jobs', ...), etc...

export default router;