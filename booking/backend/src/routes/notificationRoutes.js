import express from 'express';
import NotificationController from '../controllers/notificationController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { paginationValidation, idParamValidation } from '../utils/validationSchemas.js';
import { validate } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', paginationValidation, validate, NotificationController.getNotifications);
router.patch('/:id/read', idParamValidation, validate, NotificationController.markRead);
router.patch('/read-all', NotificationController.markAllRead);

export default router;
