import { pool } from '../config/database.js';

class Booking {
  /**
   * Create a new booking
   */
  static async create(bookingData) {
    const { roomId, userId, tenantName, tenantEmail, tenantPhone, checkInDate, message } = bookingData;
    const [result] = await pool.execute(
      `INSERT INTO bookings (room_id, user_id, tenant_name, tenant_email, tenant_phone, check_in_date, message)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [roomId, userId, tenantName, tenantEmail, tenantPhone, checkInDate, message || null]
    );
    return result.insertId;
  }

  /**
   * Get booking by ID
   */
  static async findById(id) {
    const [rows] = await pool.execute(
      `SELECT b.*, r.title as room_title, r.price, r.location, r.image,
              u.name as user_name, u.email as user_email
       FROM bookings b
       JOIN rooms r ON b.room_id = r.id
       JOIN users u ON b.user_id = u.id
       WHERE b.id = ?`,
      [id]
    );
    return rows[0];
  }

  /**
   * Get all bookings with filters
   */
  static async getAll(filters = {}) {
    const { page = 1, limit = 20, userId, ownerId, roomId, status } = filters;
    const offset = (page - 1) * limit;

    let query = `SELECT b.*, r.title as room_title, r.price, r.location, r.image,
                        u.name as user_name, u.email as user_email
                 FROM bookings b
                 JOIN rooms r ON b.room_id = r.id
                 JOIN users u ON b.user_id = u.id
                 WHERE 1=1`;
    const params = [];

    if (userId) {
      query += ' AND b.user_id = ?';
      params.push(userId);
    }

    if (ownerId) {
      query += ' AND r.owner_id = ?';
      params.push(ownerId);
    }

    if (roomId) {
      query += ' AND b.room_id = ?';
      params.push(roomId);
    }

    if (status) {
      query += ' AND b.status = ?';
      params.push(status);
    }

    query += ` ORDER BY b.created_at DESC LIMIT ${limit} OFFSET ${offset}`;

    const [bookings] = await pool.execute(query, params);

    // Get total count
    let countQuery = `SELECT COUNT(*) as total FROM bookings b
                      JOIN rooms r ON b.room_id = r.id
                      WHERE 1=1`;
    const countParams = [];

    if (userId) {
      countQuery += ' AND b.user_id = ?';
      countParams.push(userId);
    }
    if (ownerId) {
      countQuery += ' AND r.owner_id = ?';
      countParams.push(ownerId);
    }
    if (roomId) {
      countQuery += ' AND b.room_id = ?';
      countParams.push(roomId);
    }
    if (status) {
      countQuery += ' AND b.status = ?';
      countParams.push(status);
    }

    const [countRows] = await pool.execute(countQuery, countParams);

    return {
      bookings,
      total: countRows[0].total
    };
  }

  /**
   * Update booking status
   */
  static async updateStatus(id, status) {
    const [result] = await pool.execute(
      'UPDATE bookings SET status = ? WHERE id = ?',
      [status, id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Delete booking
   */
  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM bookings WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Get room owner ID for a booking
   */
  static async getRoomOwnerId(bookingId) {
    const [rows] = await pool.execute(
      `SELECT r.owner_id FROM bookings b
       JOIN rooms r ON b.room_id = r.id
       WHERE b.id = ?`,
      [bookingId]
    );
    return rows.length > 0 ? rows[0].owner_id : null;
  }

  /**
   * Check if user owns the booking
   */
  static async isUserBooking(bookingId, userId) {
    const [rows] = await pool.execute(
      'SELECT user_id FROM bookings WHERE id = ?',
      [bookingId]
    );
    return rows.length > 0 && rows[0].user_id === userId;
  }
}

export default Booking;
