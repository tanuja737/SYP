import { pool } from '../config/database.js';

class BookingHistory {
  /**
   * Create a booking history record
   */
  static async create({ bookingId, actorId, oldStatus, newStatus, note }) {
    const [result] = await pool.execute(
      `INSERT INTO booking_status_history (booking_id, actor_id, old_status, new_status, note)
       VALUES (?, ?, ?, ?, ?)`,
      [bookingId, actorId, oldStatus, newStatus, note || null]
    );
    return result.insertId;
  }

  /**
   * Get history for a booking
   */
  static async getByBookingId(bookingId) {
    const [rows] = await pool.execute(
      `SELECT h.*, u.name as actor_name, u.email as actor_email
       FROM booking_status_history h
       JOIN users u ON h.actor_id = u.id
       WHERE h.booking_id = ?
       ORDER BY h.created_at DESC`,
      [bookingId]
    );
    return rows;
  }
}

export default BookingHistory;
