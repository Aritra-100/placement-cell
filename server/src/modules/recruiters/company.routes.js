import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { authorize } from '../../middleware/authorize.js';
import { validate } from '../../middleware/validate.js';
import { idParamSchema, listCompaniesSchema, companyApprovalSchema } from './recruiters.schema.js';
import * as controller from './recruiters.controller.js';

const router = Router();
router.use(authenticate);

router.get('/', authorize('coordinator', 'dev'), validate(listCompaniesSchema, 'query'), controller.listCompanies);
router.patch('/:id/approval', authorize('coordinator'), validate(idParamSchema, 'params'), validate(companyApprovalSchema), controller.setCompanyApproval);

export default router;
