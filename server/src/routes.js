import { Router } from 'express';
import authRoutes from './modules/auth/auth.routes.js';
import recruiterRoutes from './modules/recruiters/recruiters.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/recruiters', recruiterRoutes);
// For later we hav to do this:
// router.use('/students', ...), router.use('/jobs', ...), etc...

export default router;