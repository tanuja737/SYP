import { pool } from '../config/database.js';

class Favorite {
  /**
   * Add a room to favorites
   */
  static async add(userId, roomId) {
    try {
      const [result] = await pool.execute(
        'INSERT INTO favorites (user_id, room_id) VALUES (?, ?)',
        [userId, roomId]
      );
      return result.insertId;
    } catch (error) {
      // Handle duplicate entry error
      if (error.code === 'ER_DUP_ENTRY') {
        return null;
      }
      throw error;
    }
  }

  /**
   * Remove a room from favorites
   */
  static async remove(userId, roomId) {
    const [result] = await pool.execute(
      'DELETE FROM favorites WHERE user_id = ? AND room_id = ?',
      [userId, roomId]
    );
    return result.affectedRows > 0;
  }

  /**
   * Get all favorite rooms for a user
   */
  static async getUserFavorites(userId, page = 1, limit = 20) {
    const limitNum = Number(limit) || 20;
    const pageNum = Number(page) || 1;
    const offsetNum = (pageNum - 1) * limitNum;
    
    if (userId === undefined || userId === null) {
      throw new Error("Missing userId in getUserFavorites");
    }

    let rooms = [];

    try {
      const [rows] = await pool.execute(
        `SELECT r.*, u.name as owner_name, f.created_at as favorited_at
         FROM favorites f
         JOIN rooms r ON f.room_id = r.id
         JOIN users u ON r.owner_id = u.id
         WHERE f.user_id = ?
         ORDER BY f.created_at DESC
         LIMIT ${limitNum} OFFSET ${offsetNum}`,
        [userId]
      );
      rooms = rows;
    } catch (error) {
      if (error.code === 'ER_NO_SUCH_TABLE') {
        return { favorites: [], total: 0 };
      }
      throw error;
    }

    // Get facilities and images for each room
    for (const room of rooms) {
      try {
        const [facilities] = await pool.execute(
          'SELECT facility_name FROM room_facilities WHERE room_id = ?',
          [room.id]
        );
        room.facilities = facilities.map(f => f.facility_name);
      } catch (error) {
        if (error.code === 'ER_NO_SUCH_TABLE') {
          room.facilities = [];
        } else {
          throw error;
        }
      }

      try {
        const [images] = await pool.execute(
          'SELECT image_url FROM room_images WHERE room_id = ? ORDER BY display_order',
          [room.id]
        );
        room.images = images.map(img => img.image_url);
      } catch (error) {
        if (error.code === 'ER_NO_SUCH_TABLE') {
          room.images = [];
        } else {
          throw error;
        }
      }
    }

    // Get total count
    let countRows = [{ total: 0 }];
    try {
      const [rows] = await pool.execute(
        'SELECT COUNT(*) as total FROM favorites WHERE user_id = ?',
        [userId]
      );
      countRows = rows;
    } catch (error) {
      if (error.code !== 'ER_NO_SUCH_TABLE') {
        throw error;
      }
    }

    return {
      favorites: rooms,
      total: countRows[0].total
    };
  }

  /**
   * Check if a room is in user's favorites
   */
  static async isFavorite(userId, roomId) {
    const [rows] = await pool.execute(
      'SELECT id FROM favorites WHERE user_id = ? AND room_id = ?',
      [userId, roomId]
    );
    return rows.length > 0;
  }

  /**
   * Get favorite room IDs for a user
   */
  static async getUserFavoriteIds(userId) {
    const [rows] = await pool.execute(
      'SELECT room_id FROM favorites WHERE user_id = ?',
      [userId]
    );
    return rows.map(row => row.room_id);
  }
}

export default Favorite;
