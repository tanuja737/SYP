import { pool } from '../config/database.js';

class Notification {
  /**
   * Create a notification
   */
  static async create({ userId, title, message, type = 'booking' }) {
    const [result] = await pool.execute(
      `INSERT INTO notifications (user_id, title, message, type)
       VALUES (?, ?, ?, ?)`,
      [userId, title, message, type]
    );
    return result.insertId;
  }

  /**
   * Get notifications for a user
   */
  static async getAllForUser(userId, page = 1, limit = 20, unreadOnly = false) {
    const limitNum = Number(limit) || 20;
    const pageNum = Number(page) || 1;
    const offsetNum = (pageNum - 1) * limitNum;
    
    if (userId === undefined || userId === null) {
      throw new Error("Missing userId in Notification.getAllForUser");
    }

    let query = `SELECT * FROM notifications WHERE user_id = ?`;
    const params = [userId];

    if (unreadOnly) {
      query += ' AND is_read = FALSE';
    }

    query += ` ORDER BY created_at DESC LIMIT ${limitNum} OFFSET ${offsetNum}`;

    let rows = [];
    try {
      [rows] = await pool.execute(query, params);
    } catch (error) {
      if (error.code === 'ER_NO_SUCH_TABLE') {
        return { notifications: [], total: 0 };
      }
      throw error;
    }

    let countRows = [{ total: 0 }];
    try {
      [countRows] = await pool.execute(
        `SELECT COUNT(*) as total FROM notifications WHERE user_id = ?${unreadOnly ? ' AND is_read = FALSE' : ''}`,
        [userId]
      );
    } catch (error) {
      if (error.code !== 'ER_NO_SUCH_TABLE') {
        throw error;
      }
    }

    return {
      notifications: rows,
      total: countRows[0].total
    };
  }

  /**
   * Mark a notification as read
   */
  static async markRead(userId, notificationId) {
    const [result] = await pool.execute(
      'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
      [notificationId, userId]
    );
    return result.affectedRows > 0;
  }

  /**
   * Mark all notifications as read
   */
  static async markAllRead(userId) {
    const [result] = await pool.execute(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = ?',
      [userId]
    );
    return result.affectedRows > 0;
  }
}

export default Notification;
