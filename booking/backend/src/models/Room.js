import { pool } from '../config/database.js';

class Room {
  /**
   * Create a new room with images and facilities
   */
  static async create(roomData) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const { ownerId, title, description, price, location, image, type, facilities = [], images = [] } = roomData;

      // Insert room
      const [result] = await connection.execute(
        'INSERT INTO rooms (owner_id, title, description, price, location, image, type) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [ownerId, title, description || null, price, location, image || null, type]
      );
      const roomId = result.insertId;

      // Insert facilities
      if (facilities.length > 0) {
        const facilityValues = facilities.map(f => [roomId, f]);
        await connection.query(
          'INSERT INTO room_facilities (room_id, facility_name) VALUES ?',
          [facilityValues]
        );
      }

      // Insert images
      if (images.length > 0) {
        const imageValues = images.map((img, index) => [roomId, img, index]);
        await connection.query(
          'INSERT INTO room_images (room_id, image_url, display_order) VALUES ?',
          [imageValues]
        );
      }

      await connection.commit();
      return roomId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Get room by ID with all details
   */
  static async findById(id) {
    const [rooms] = await pool.execute(
      `SELECT r.*, u.name as owner_name, u.email as owner_email, u.phone as owner_phone
       FROM rooms r
       JOIN users u ON r.owner_id = u.id
       WHERE r.id = ?`,
      [id]
    );

    if (rooms.length === 0) return null;

    const room = rooms[0];

    // Get facilities
    const [facilities] = await pool.execute(
      'SELECT facility_name FROM room_facilities WHERE room_id = ?',
      [id]
    );
    room.facilities = facilities.map(f => f.facility_name);

    // Get images
    const [images] = await pool.execute(
      'SELECT image_url FROM room_images WHERE room_id = ? ORDER BY display_order',
      [id]
    );
    room.images = images.map(img => img.image_url);

    return room;
  }

  /**
   * Get all rooms with filters and pagination
   */
  static async getAll(filters = {}) {
    const { page = 1, limit = 20, location, minPrice, maxPrice, type, facilities, ownerId, available } = filters;
    const offset = (page - 1) * limit;

    let query = 'SELECT r.*, u.name as owner_name, u.email as owner_email, u.phone as owner_phone FROM rooms r JOIN users u ON r.owner_id = u.id WHERE 1=1';
    const params = [];

    if (location) {
      query += ' AND r.location LIKE ?';
      params.push(`%${location}%`);
    }

    if (minPrice !== undefined) {
      query += ' AND r.price >= ?';
      params.push(minPrice);
    }

    if (maxPrice !== undefined) {
      query += ' AND r.price <= ?';
      params.push(maxPrice);
    }

    if (type) {
      query += ' AND r.type = ?';
      params.push(type);
    }

    if (ownerId) {
      query += ' AND r.owner_id = ?';
      params.push(ownerId);
    }

    if (available !== undefined) {
      query += ' AND r.available = ?';
      params.push(available ? 1 : 0);
    }

    // Handle facilities filter - separate query
    let facilityRoomIds = null;
    if (facilities && facilities.length > 0) {
      const facilityPlaceholders = facilities.map(() => '?').join(',');
      const facilityQuery = `SELECT room_id FROM room_facilities
                             WHERE facility_name IN (${facilityPlaceholders})
                             GROUP BY room_id
                             HAVING COUNT(DISTINCT facility_name) = ?`;
      const facilityParams = [...facilities, facilities.length];
      const [facilityRows] = await pool.execute(facilityQuery, facilityParams);
      facilityRoomIds = facilityRows.map(r => r.room_id);

      if (facilityRoomIds.length === 0) {
        // No rooms with these facilities, return empty
        return { rooms: [], total: 0 };
      }

      const roomPlaceholders = facilityRoomIds.map(() => '?').join(',');
      query += ` AND r.id IN (${roomPlaceholders})`;
      params.push(...facilityRoomIds);
    }

    query += ` ORDER BY r.created_at DESC LIMIT ${limit} OFFSET ${offset}`;

    const [rooms] = await pool.execute(query, params);

    // Get facilities and images for each room
    for (const room of rooms) {
      const [facilityRows] = await pool.execute(
        'SELECT facility_name FROM room_facilities WHERE room_id = ?',
        [room.id]
      );
      room.facilities = facilityRows.map(f => f.facility_name);

      const [imageRows] = await pool.execute(
        'SELECT image_url FROM room_images WHERE room_id = ? ORDER BY display_order',
        [room.id]
      );
      room.images = imageRows.map(img => img.image_url);
    }

    // Get total count
    let countQuery = 'SELECT COUNT(DISTINCT r.id) as total FROM rooms r WHERE 1=1';
    const countParams = [];

    if (location) {
      countQuery += ' AND r.location LIKE ?';
      countParams.push(`%${location}%`);
    }
    if (minPrice !== undefined) {
      countQuery += ' AND r.price >= ?';
      countParams.push(minPrice);
    }
    if (maxPrice !== undefined) {
      countQuery += ' AND r.price <= ?';
      countParams.push(maxPrice);
    }
    if (type) {
      countQuery += ' AND r.type = ?';
      countParams.push(type);
    }
    if (ownerId) {
      countQuery += ' AND r.owner_id = ?';
      countParams.push(ownerId);
    }
    if (available !== undefined) {
      countQuery += ' AND r.available = ?';
      countParams.push(available ? 1 : 0);
    }
    if (facilityRoomIds && facilityRoomIds.length > 0) {
      const roomPlaceholders = facilityRoomIds.map(() => '?').join(',');
      countQuery += ` AND r.id IN (${roomPlaceholders})`;
      countParams.push(...facilityRoomIds);
    }

    const [countRows] = await pool.execute(countQuery, countParams);

    return {
      rooms,
      total: countRows[0].total
    };
  }

  /**
   * Update room
   */
  static async update(id, roomData) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const { title, description, price, location, image, type, available, facilities, images } = roomData;

      // Update room basic info
      const updateFields = [];
      const updateValues = [];

      if (title !== undefined) {
        updateFields.push('title = ?');
        updateValues.push(title);
      }
      if (description !== undefined) {
        updateFields.push('description = ?');
        updateValues.push(description);
      }
      if (price !== undefined) {
        updateFields.push('price = ?');
        updateValues.push(price);
      }
      if (location !== undefined) {
        updateFields.push('location = ?');
        updateValues.push(location);
      }
      if (image !== undefined) {
        updateFields.push('image = ?');
        updateValues.push(image);
      }
      if (type !== undefined) {
        updateFields.push('type = ?');
        updateValues.push(type);
      }
      if (available !== undefined) {
        updateFields.push('available = ?');
        updateValues.push(available);
      }

      if (updateFields.length > 0) {
        updateValues.push(id);
        await connection.execute(
          `UPDATE rooms SET ${updateFields.join(', ')} WHERE id = ?`,
          updateValues
        );
      }

      // Update facilities if provided
      if (facilities !== undefined && Array.isArray(facilities)) {
        await connection.execute('DELETE FROM room_facilities WHERE room_id = ?', [id]);
        if (facilities.length > 0) {
          const facilityValues = facilities.map(f => [id, f]);
          await connection.query(
            'INSERT INTO room_facilities (room_id, facility_name) VALUES ?',
            [facilityValues]
          );
        }
      }

      // Update images if provided
      if (images !== undefined && Array.isArray(images)) {
        await connection.execute('DELETE FROM room_images WHERE room_id = ?', [id]);
        if (images.length > 0) {
          const imageValues = images.map((img, index) => [id, img, index]);
          await connection.query(
            'INSERT INTO room_images (room_id, image_url, display_order) VALUES ?',
            [imageValues]
          );
        }
      }

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Delete room
   */
  static async delete(id) {
    const [result] = await pool.execute(
      'DELETE FROM rooms WHERE id = ?',
      [id]
    );
    return result.affectedRows > 0;
  }

  /**
   * Check if user owns the room
   */
  static async isOwner(roomId, userId) {
    const [rows] = await pool.execute(
      'SELECT owner_id FROM rooms WHERE id = ?',
      [roomId]
    );
    return rows.length > 0 && rows[0].owner_id === userId;
  }
}

export default Room;
