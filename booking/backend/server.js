import app from './src/app.js';
import { testConnection } from './src/config/database.js';
import dotenv from 'dotenv';
import { logger } from './src/utils/logger.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Test database connection before starting server
const startServer = async () => {
  try {
    await testConnection();

    const server = app.listen(PORT, () => {
      logger.info('Server started', {
        port: PORT,
        env: process.env.NODE_ENV || 'development',
        health: `/health`,
        apiBase: `/api`,
      });
    });

    server.on('error', (err) => {
      // Prevent Node from printing an unhandled error stack.
      logger.error('Server failed to listen', {
        code: err?.code,
        port: PORT,
        message: err?.message,
      });
      process.exit(1);
    });
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
};

startServer();
