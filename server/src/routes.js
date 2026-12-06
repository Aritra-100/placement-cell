import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes.js';
import recruiterRoutes from './modules/recruiters/recruiters.routes.js';
import companyRoutes from './modules/recruiters/company.routes.js';
import studentRoutes from './modules/students/students.routes.js';
import jobRoutes from './modules/jobs/jobs.routes.js';
import interviewRoutes from './modules/interviews/interviews.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/recruiters', recruiterRoutes);
router.use('/company', companyRoutes);
router.use('/students', studentRoutes);
router.use('/jobs', jobRoutes);
router.use('/interviews', interviewRoutes);
// For later we hav to do this:
// router.use('/students', ...), router.use('/jobs', ...), etc...

export default router;