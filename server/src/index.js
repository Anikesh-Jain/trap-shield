/**
 * TRAPSHIELD Server Entry Point
 */

import http from 'node:http';
import { app } from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { logger } from './utils/logger.js';

async function startServer() {
  logger.info('Starting TRAPSHIELD backend server...', {
    env: env.NODE_ENV,
    nodeVersion: process.version,
    port: env.PORT,
    allowedOrigins: env.CLIENT_ORIGINS,
  });

  const server = http.createServer(app);

  // Align keep-alive & header timeouts above Render's reverse-proxy idle timeout
  // to prevent intermittent 502 Bad Gateway responses on reused connections.
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;

  // Bind immediately to 0.0.0.0:PORT so Render's health check responds right away
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(env.PORT, '0.0.0.0', () => {
      server.removeListener('error', reject);
      logger.info(`TRAPSHIELD API server listening on 0.0.0.0:${env.PORT}`);
      logger.info(`Health check available at /api/v1/health`);
      resolve();
    });
  });

  // Connect to MongoDB in the background (with automatic retry on transient failure)
  connectDatabase().catch((err) => {
    logger.warn('Initial MongoDB connection attempt failed; operating in degraded mode with retry', {
      reason: err?.message,
    });
  });

  // Graceful shutdown handlers
  async function gracefulShutdown(signal) {
    logger.info(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      logger.info('HTTP server closed.');
      await disconnectDatabase();
      process.exit(0);
    });

    setTimeout(() => {
      logger.error('Graceful shutdown timed out. Forcing process termination.');
      process.exit(1);
    }, 10000).unref();
  }

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Promise Rejection captured', reason instanceof Error ? reason : new Error(String(reason)));
  });

  process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception captured', err);
    gracefulShutdown('UNCAUGHT_EXCEPTION');
  });

  return server;
}

startServer().catch((err) => {
  logger.error('Failed to initialize TRAPSHIELD backend', err);
  process.exit(1);
});
