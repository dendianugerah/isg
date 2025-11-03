import cron from 'node-cron';
import { db } from '../db';
import { tasks } from '../db/schema';
import { eq } from 'drizzle-orm';
import { discordWebhookService, DiscordPayload } from './discord.service';
import Redis from 'ioredis';

export class TaskSchedulerService {
  private scheduledTasks: Map<number, cron.ScheduledTask> = new Map();
  private redis: Redis;

  constructor() {
    this.redis = new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD || undefined,
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
    });

    this.redis.on('error', (err: Error) => {
      console.error('Redis error:', err);
    });
  }

  async initialize() {
    console.log('Initializing task scheduler...');
    
    // Load all active tasks from database
    const activeTasks = await db.query.tasks.findMany({
      where: eq(tasks.status, 'active'),
    });

    console.log(`Found ${activeTasks.length} active tasks`);

    // Schedule each task
    for (const task of activeTasks) {
      await this.scheduleTask(task.id, task.schedule, task.webhookUrl, task.payloadJson as DiscordPayload, task.maxRetry);
    }

    console.log('Task scheduler initialized');
  }

  async scheduleTask(
    taskId: number,
    schedule: string,
    webhookUrl: string,
    payload: DiscordPayload,
    maxRetry: number
  ) {
    // Unschedule if already scheduled
    this.unscheduleTask(taskId);

    // Validate cron expression
    if (!cron.validate(schedule)) {
      console.error(`Invalid cron expression for task ${taskId}: ${schedule}`);
      return;
    }

    // Create scheduled task
    const scheduledTask = cron.schedule(schedule, async () => {
      await this.executeTask(taskId, webhookUrl, payload, maxRetry);
    });

    this.scheduledTasks.set(taskId, scheduledTask);
    console.log(`Scheduled task ${taskId} with cron: ${schedule}`);
  }

  async executeTask(taskId: number, webhookUrl: string, payload: DiscordPayload, maxRetry: number) {
    const lockKey = `task:lock:${taskId}`;
    const lockValue = Date.now().toString();
    const lockTTL = 300; // 5 minutes

    try {
      // Try to acquire lock using Redis
      const acquired = await this.redis.set(lockKey, lockValue, 'EX', lockTTL, 'NX');

      if (!acquired) {
        console.log(`Task ${taskId} is already running, skipping...`);
        return;
      }

      console.log(`Executing task ${taskId}...`);

      // Send webhook with retry logic
      const result = await discordWebhookService.sendWithRetry(webhookUrl, payload, taskId, maxRetry);

      // Update last executed timestamp
      await db
        .update(tasks)
        .set({ lastExecutedAt: new Date() })
        .where(eq(tasks.id, taskId));

      console.log(`Task ${taskId} execution completed. Success: ${result.success}`);
    } catch (error: any) {
      console.error(`Error executing task ${taskId}:`, error.message);
    } finally {
      // Release lock
      const currentValue = await this.redis.get(lockKey);
      if (currentValue === lockValue) {
        await this.redis.del(lockKey);
      }
    }
  }

  unscheduleTask(taskId: number) {
    const scheduledTask = this.scheduledTasks.get(taskId);
    if (scheduledTask) {
      scheduledTask.stop();
      this.scheduledTasks.delete(taskId);
      console.log(`Unscheduled task ${taskId}`);
    }
  }

  async rescheduleTask(taskId: number) {
    const task = await db.query.tasks.findFirst({
      where: eq(tasks.id, taskId),
    });

    if (!task) {
      console.error(`Task ${taskId} not found`);
      return;
    }

    if (task.status === 'active') {
      await this.scheduleTask(
        task.id,
        task.schedule,
        task.webhookUrl,
        task.payloadJson as DiscordPayload,
        task.maxRetry
      );
    } else {
      this.unscheduleTask(taskId);
    }
  }

  async shutdown() {
    console.log('Shutting down task scheduler...');
    
    // Stop all scheduled tasks
    this.scheduledTasks.forEach((scheduledTask, taskId) => {
      scheduledTask.stop();
      console.log(`Stopped task ${taskId}`);
    });

    this.scheduledTasks.clear();

    // Close Redis connection
    await this.redis.quit();

    console.log('Task scheduler shutdown complete');
  }
}

export const taskScheduler = new TaskSchedulerService();
