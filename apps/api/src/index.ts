import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';
import 'dotenv/config';

import { authMiddleware } from './middleware/auth';
import taskRoutes from './routes/task.routes';
import logRoutes from './routes/log.routes';
import dashboardRoutes from './routes/dashboard.routes';
import { taskScheduler } from './services/scheduler.service';

const app = new Hono();

// Middleware
app.use('*', logger());
app.use('*', prettyJSON());
app.use('*', cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));

// Public routes
app.get('/', (c) => {
  return c.json({
    success: true,
    message: 'Discord Webhook Scheduler API',
    version: '1.0.0',
  });
});

app.get('/health', (c) => {
  return c.json({
    success: true,
    message: 'API is healthy',
    timestamp: new Date().toISOString(),
  });
});

// Protected routes
app.use('/api/*', authMiddleware);
app.route('/api/tasks', taskRoutes);
app.route('/api/logs', logRoutes);
app.route('/api/dashboard', dashboardRoutes);

// Error handling
app.onError((err, c) => {
  console.error('Error:', err);
  return c.json({
    success: false,
    message: err.message || 'Internal server error',
  }, 500);
});

// Initialize task scheduler on startup
const initializeApp = async () => {
  try {
    await taskScheduler.initialize();
    console.log('Application initialized successfully');
  } catch (error) {
    console.error('Failed to initialize application:', error);
    process.exit(1);
  }
};

initializeApp();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\nShutting down gracefully...');
  await taskScheduler.shutdown();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nShutting down gracefully...');
  await taskScheduler.shutdown();
  process.exit(0);
});

const port = parseInt(process.env.PORT || '3001');
console.log(`Server is running on port ${port}`);

export default {
  port,
  fetch: app.fetch,
};