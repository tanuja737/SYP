import Notification from '../models/Notification.js';

class NotificationService {
  /**
   * Create a notification
   */
  static async createNotification(userId, title, message, type = 'booking') {
    return Notification.create({ userId, title, message, type });
  }

  /**
   * Get notifications for user
   */
  static async getNotifications(userId, page = 1, limit = 20, unreadOnly = false) {
    const { notifications, total } = await Notification.getAllForUser(userId, page, limit, unreadOnly);
    return { notifications, total, page, limit };
  }

  /**
   * Mark notification as read
   */
  static async markRead(userId, notificationId) {
    const updated = await Notification.markRead(userId, notificationId);
    if (!updated) {
      throw new Error('Notification not found');
    }
    return { message: 'Notification marked as read' };
  }

  /**
   * Mark all notifications as read
   */
  static async markAllRead(userId) {
    await Notification.markAllRead(userId);
    return { message: 'All notifications marked as read' };
  }
}

export default NotificationService;
