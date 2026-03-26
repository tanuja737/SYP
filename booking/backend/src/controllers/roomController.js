import RoomService from '../services/roomService.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/responseHelper.js';

class RoomController {
  /**
   * Create a new room
   */
  static async createRoom(req, res) {
    try {
      const roomData = { ...req.body };

      // Handle thumbnail image
      if (req.files && req.files.thumbnail) {
        roomData.image = `/uploads/${req.files.thumbnail[0].filename}`;
      }

      // Handle highlight images
      if (req.files && req.files.images) {
        roomData.images = req.files.images.map(file => `/uploads/${file.filename}`);
      }

      const room = await RoomService.createRoom(req.user.id, roomData);
      return sendSuccess(res, room, 'Room created successfully', 201);
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Get all rooms with filters
   */
  static async getAllRooms(req, res) {
    try {
      const { page = 1, limit = 20, location, minPrice, maxPrice, type, facilities, available } = req.query;

      const filters = {
        page: parseInt(page),
        limit: parseInt(limit),
        location,
        minPrice: minPrice ? parseFloat(minPrice) : undefined,
        maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
        type,
        facilities: facilities ? facilities.split(',') : undefined,
        available: available !== undefined ? available === 'true' : undefined
      };

      const { rooms, total } = await RoomService.getAllRooms(filters);

      return sendPaginated(res, rooms, page, limit, total, 'Rooms retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Get room by ID
   */
  static async getRoomById(req, res) {
    try {
      const room = await RoomService.getRoomById(parseInt(req.params.id));
      return sendSuccess(res, room, 'Room retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }

  /**
   * Get rooms owned by current user
   */
  static async getMyRooms(req, res) {
    try {
      const { page = 1, limit = 20 } = req.query;
      const { rooms, total } = await RoomService.getOwnerRooms(
        req.user.id,
        parseInt(page),
        parseInt(limit)
      );

      return sendPaginated(res, rooms, page, limit, total, 'Your rooms retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Update room
   */
  static async updateRoom(req, res) {
    try {
      const roomData = { ...req.body };

      // Handle thumbnail image update
      if (req.files && req.files.thumbnail) {
        roomData.image = `/uploads/${req.files.thumbnail[0].filename}`;
      }

      // Handle highlight images update
      if (req.files && req.files.images) {
        roomData.images = req.files.images.map(file => `/uploads/${file.filename}`);
      }

      const room = await RoomService.updateRoom(
        parseInt(req.params.id),
        req.user.id,
        req.user.role,
        roomData
      );

      return sendSuccess(res, room, 'Room updated successfully');
    } catch (error) {
      return sendError(res, error.message, error.message.includes('Unauthorized') ? 403 : 400);
    }
  }

  /**
   * Delete room
   */
  static async deleteRoom(req, res) {
    try {
      const result = await RoomService.deleteRoom(
        parseInt(req.params.id),
        req.user.id,
        req.user.role
      );

      return sendSuccess(res, result, 'Room deleted successfully');
    } catch (error) {
      return sendError(res, error.message, error.message.includes('Unauthorized') ? 403 : 404);
    }
  }

  /**
   * Toggle room availability
   */
  static async toggleAvailability(req, res) {
    try {
      const result = await RoomService.toggleAvailability(
        parseInt(req.params.id),
        req.user.id,
        req.user.role
      );

      return sendSuccess(res, result, 'Room availability updated successfully');
    } catch (error) {
      return sendError(res, error.message, error.message.includes('Unauthorized') ? 403 : 404);
    }
  }
}

export default RoomController;
