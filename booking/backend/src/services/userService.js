import User from '../models/User.js';

class UserService {
  /**
   * Get all users (admin only)
   */
  static async getAllUsers(page = 1, limit = 20, role = null) {
    const { users, total } = await User.getAll(page, limit, role);
    return { users, total, page, limit };
  }

  /**
   * Get user by ID
   */
  static async getUserById(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  /**
   * Update user status
   */
  static async updateUserStatus(userId, status) {
    if (!['active', 'suspended'].includes(status)) {
      throw new Error('Invalid status');
    }

    const updated = await User.updateStatus(userId, status);
    if (!updated) {
      throw new Error('User not found');
    }

    return { message: 'User status updated successfully' };
  }

  /**
   * Delete user
   */
  static async deleteUser(userId) {
    const deleted = await User.delete(userId);
    if (!deleted) {
      throw new Error('User not found');
    }

    return { message: 'User deleted successfully' };
  }
}

export default UserService;
