import { pool } from '../config/database.js';

class User {
  /**
   * Create a new user
   */
  static async create(userData) {
    const { name, email, password, phone, role = 'seeker' } = userData;
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, password, phone, role]
    );
    return result.insertId;
  }

  /**
   * Find user by email
   */
  static async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return rows[0];
  }

  /**
   * Find user by ID
   */
  static async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, name, email, phone, role, status, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  /**
   * Get all users with pagination
   */
  static async getAll(page = 1, limit = 20, role = null) {
    const offset = (page - 1) * limit;
    let query = 'SELECT id, name, email, phone, role, status, created_at FROM users';
    const params = [];

    if (role) {
      query += ' WHERE role = ?';
      params.push(role);
    }

    query += ` ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`;

    const [rows] = await pool.execute(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM users';
    const countParams = [];
    if (role) {
      countQuery += ' WHERE role = ?';
      countParams.push(role);
    }
    const [countRows] = await pool.execute(countQuery, countParams);

    return {
      users: rows,
      total: countRows[0].total
    };
  }

  /**
   * Update user status
   */
  static async updateStatus(id, status) {
    const [result] = await pool.execute(
      'UPDATE users SET status = ? WHERE id = ?',
      [status, id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Delete user
   */
  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM users WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Check if email exists
   */
  static async emailExists(email) {
    const [rows] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [email]
    );
    return rows.length > 0;
  }
}

export default User;
