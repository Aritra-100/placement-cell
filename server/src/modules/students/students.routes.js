import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { uploadResume } from '../../middleware/upload.js';
import { profileSchema, idParamSchema, listQuerySchema, placementStatusSchema, verificationSchema } from './students.schema.js';
import * as c from './students.controller.js';

const router = Router();

router.use(authenticate);

// Student end (information adding)
router.get('/me', authorize('student'), c.getMe);
router.put('/me', authorize('student'), validate(profileSchema), c.putMe);
router.post('/me/resume', authorize('student'), uploadResume, c.postResume);
router.get('/me/resume', authorize('student'), c.getMyResume);

// Coordinator end (info check)
router.get('/', authorize('coordinator'), validate(listQuerySchema, 'query'), c.list);
router.get('/:id', authorize('coordinator'), validate(idParamSchema, 'params'), c.getOne);
router.patch('/:id/placement-status', authorize('coordinator'), validate(idParamSchema, 'params'), validate(placementStatusSchema), c.setPlacementStatus);
router.patch('/:id/verification', authorize('coordinator'), validate(idParamSchema, 'params'), validate(verificationSchema), c.setVerification);
router.get('/:id/resume', authorize('coordinator'), validate(idParamSchema, 'params'), c.getOneResume);

export default router;