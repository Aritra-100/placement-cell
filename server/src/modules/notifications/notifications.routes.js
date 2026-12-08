import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { idParamSchema, listQuerySchema } from './notifications.schema.js';
import * as controller from './notifications.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', validate(listQuerySchema, 'query'), controller.list);
router.get('/unread-count', controller.unreadCount);
router.patch('/read-all', controller.markAllRead); // fixed paths before '/:id'
router.patch('/:id/read', validate(idParamSchema, 'params'), controller.markRead);
router.delete('/:id', validate(idParamSchema, 'params'), controller.remove);

export default router;