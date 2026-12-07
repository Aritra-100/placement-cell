import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { idParamSchema, listQuerySchema } from './audit.schema.js';
import * as controller from './audit.controller.js';

const router = Router();

// read-only
router.use(authenticate, authorize('coordinator', 'dev'));

router.get('/', validate(listQuerySchema, 'query'), controller.list);
router.get('/verify', controller.verify); // before '/:id' so "verify" is not read as an id
router.get('/:id', validate(idParamSchema, 'params'), controller.getOne);

export default router;