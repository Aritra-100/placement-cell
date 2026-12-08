import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { jobParamSchema, shortlistOneSchema, shortlistBulkSchema, listQuerySchema } from './shortlist.schema.js';
import * as controller from './shortlist.controller.js';

const router = Router();
router.use(authenticate);

// shortlisting is the recruiter's decision
router.post('/', authorize('recruiter', 'coordinator'), validate(shortlistOneSchema), controller.shortlistOne);
router.post('/bulk', authorize('recruiter', 'coordinator'), validate(shortlistBulkSchema), controller.shortlistMany);

router.get('/job/:jobId', authorize('recruiter', 'coordinator', 'dev'), validate(jobParamSchema, 'params'), validate(listQuerySchema, 'query'), controller.listForJob);

export default router;