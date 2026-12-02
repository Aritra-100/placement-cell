import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { createProfileSchema } from './recruiters.schema.js';
import * as controller from './recruiters.controller.js';

const router = Router();
router.use(authenticate, authorize('recruiter'));

router.post('/me', validate(createProfileSchema), controller.createProfile);
router.get('/me', controller.getProfile);

export default router;
