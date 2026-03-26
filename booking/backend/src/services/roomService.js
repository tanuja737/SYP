import Room from '../models/Room.js';

class RoomService {
  /**
   * Create a new room
   */
  static async createRoom(ownerId, roomData) {
    const roomId = await Room.create({
      ownerId,
      ...roomData
    });

    const room = await Room.findById(roomId);
    return room;
  }

  /**
   * Get all rooms with filters
   */
  static async getAllRooms(filters = {}) {
    const { rooms, total } = await Room.getAll(filters);
    return {
      rooms,
      total,
      page: parseInt(filters.page) || 1,
      limit: parseInt(filters.limit) || 20
    };
  }

  /**
   * Get room by ID
   */
  static async getRoomById(roomId) {
    const room = await Room.findById(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    // Format owner info
    room.owner = {
      name: room.owner_name,
      email: room.owner_email,
      phone: room.owner_phone
    };
    delete room.owner_name;
    delete room.owner_email;
    delete room.owner_phone;

    return room;
  }

  /**
   * Get rooms owned by a specific user
   */
  static async getOwnerRooms(ownerId, page = 1, limit = 20) {
    const { rooms, total } = await Room.getAll({ ownerId, page, limit });
    return { rooms, total, page, limit };
  }

  /**
   * Update room
   */
  static async updateRoom(roomId, userId, userRole, roomData) {
    // Check if room exists
    const room = await Room.findById(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    // Check ownership (unless admin)
    if (userRole !== 'admin') {
      const isOwner = await Room.isOwner(roomId, userId);
      if (!isOwner) {
        throw new Error('Unauthorized to update this room');
      }
    }

    await Room.update(roomId, roomData);
    const updatedRoom = await Room.findById(roomId);
    return updatedRoom;
  }

  /**
   * Delete room
   */
  static async deleteRoom(roomId, userId, userRole) {
    // Check if room exists
    const room = await Room.findById(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    // Check ownership (unless admin)
    if (userRole !== 'admin') {
      const isOwner = await Room.isOwner(roomId, userId);
      if (!isOwner) {
        throw new Error('Unauthorized to delete this room');
      }
    }

    await Room.delete(roomId);
    return { message: 'Room deleted successfully' };
  }

  /**
   * Toggle room availability
   */
  static async toggleAvailability(roomId, userId, userRole) {
    const room = await Room.findById(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    // Check ownership (unless admin)
    if (userRole !== 'admin') {
      const isOwner = await Room.isOwner(roomId, userId);
      if (!isOwner) {
        throw new Error('Unauthorized to update this room');
      }
    }

    await Room.update(roomId, { available: !room.available });
    return { message: 'Room availability updated successfully' };
  }
}

export default RoomService;
