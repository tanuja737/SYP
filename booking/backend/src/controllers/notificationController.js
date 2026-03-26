import NotificationService from '../services/notificationService.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/responseHelper.js';

class NotificationController {
  /**
   * Get notifications for current user
   */
  static async getNotifications(req, res) {
    try {
      const { page = 1, limit = 20, unread } = req.query;
      const unreadOnly = unread === 'true';
      const { notifications, total } = await NotificationService.getNotifications(
        req.user.id,
        parseInt(page),
        parseInt(limit),
        unreadOnly
      );

      return sendPaginated(res, notifications, page, limit, total, 'Notifications retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Mark one notification as read
   */
  static async markRead(req, res) {
    try {
      const result = await NotificationService.markRead(req.user.id, parseInt(req.params.id));
      return sendSuccess(res, result, 'Notification marked as read');
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }

  /**
   * Mark all notifications as read
   */
  static async markAllRead(req, res) {
    try {
      const result = await NotificationService.markAllRead(req.user.id);
      return sendSuccess(res, result, 'All notifications marked as read');
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }
}

export default NotificationController;
