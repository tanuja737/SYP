import UserService from '../services/userService.js';
import { sendSuccess, sendError, sendPaginated } from '../utils/responseHelper.js';

class UserController {
  /**
   * Get all users (Admin only)
   */
  static async getAllUsers(req, res) {
    try {
      const { page = 1, limit = 20, role } = req.query;
      const { users, total } = await UserService.getAllUsers(
        parseInt(page),
        parseInt(limit),
        role
      );

      return sendPaginated(res, users, page, limit, total, 'Users retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 500);
    }
  }

  /**
   * Get user by ID
   */
  static async getUserById(req, res) {
    try {
      const user = await UserService.getUserById(parseInt(req.params.id));
      return sendSuccess(res, user, 'User retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }

  /**
   * Update user status (Admin only)
   */
  static async updateUserStatus(req, res) {
    try {
      const { status } = req.body;
      const result = await UserService.updateUserStatus(
        parseInt(req.params.id),
        status
      );

      return sendSuccess(res, result, 'User status updated successfully');
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Delete user (Admin only)
   */
  static async deleteUser(req, res) {
    try {
      const result = await UserService.deleteUser(parseInt(req.params.id));
      return sendSuccess(res, result, 'User deleted successfully');
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }
}

export default UserController;
