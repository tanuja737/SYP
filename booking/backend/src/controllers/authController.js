import AuthService from '../services/authService.js';
import { sendSuccess, sendError } from '../utils/responseHelper.js';

class AuthController {
  /**
   * Register a new user
   */
  static async register(req, res) {
    try {
      const { user, token } = await AuthService.register(req.body);

      return sendSuccess(
        res,
        { user, token },
        'User registered successfully',
        201
      );
    } catch (error) {
      return sendError(res, error.message, 400);
    }
  }

  /**
   * Login user
   */
  static async login(req, res) {
    try {
      const { email, password } = req.body;
      const { user, token } = await AuthService.login(email, password);

      return sendSuccess(res, { user, token }, 'Login successful');
    } catch (error) {
      return sendError(res, error.message, 401);
    }
  }

  /**
   * Get current user profile
   */
  static async getProfile(req, res) {
    try {
      const user = await AuthService.getProfile(req.user.id);
      return sendSuccess(res, user, 'Profile retrieved successfully');
    } catch (error) {
      return sendError(res, error.message, 404);
    }
  }
}

export default AuthController;
