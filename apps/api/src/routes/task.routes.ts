import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { db } from '../db';
import { tasks, taskLogs } from '../db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { createTaskSchema, updateTaskSchema, taskIdSchema, querySchema } from '../validators/task.validator';
import { taskScheduler } from '../services/scheduler.service';
import cron from 'node-cron';

const taskRoutes = new Hono();

// Get all tasks with pagination
taskRoutes.get('/', zValidator('query', querySchema), async (c) => {
  const { page, limit, status } = c.req.valid('query');
  const offset = (page - 1) * limit;

  const where = status ? eq(tasks.status, status) : undefined;

  const [taskList, totalCount] = await Promise.all([
    db.query.tasks.findMany({
      where,
      limit,
      offset,
      orderBy: [desc(tasks.createdAt)],
    }),
    db.query.tasks.findMany({ where }).then((res: any[]) => res.length),
  ]);

  return c.json({
    success: true,
    data: taskList,
    pagination: {
      page,
      limit,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limit),
    },
  });
});

// Get single task by ID
taskRoutes.get('/:id', zValidator('param', taskIdSchema), async (c) => {
  const { id } = c.req.valid('param');

  const task = await db.query.tasks.findFirst({
    where: eq(tasks.id, id),
    with: {
      logs: {
        limit: 10,
        orderBy: [desc(taskLogs.createdAt)],
      },
    },
  });

  if (!task) {
    return c.json({ success: false, message: 'Task not found' }, 404);
  }

  return c.json({ success: true, data: task });
});

// Create new task
taskRoutes.post('/', zValidator('json', createTaskSchema), async (c) => {
  const data = c.req.valid('json');

  // Validate cron expression
  if (!cron.validate(data.schedule)) {
    return c.json({ success: false, message: 'Invalid cron expression' }, 400);
  }

  const [task] = await db
    .insert(tasks)
    .values({
      name: data.name,
      description: data.description,
      schedule: data.schedule,
      webhookUrl: data.webhookUrl,
      payloadJson: data.payloadJson,
      maxRetry: data.maxRetry,
      status: 'active',
    })
    .returning();

  // Schedule the task
  await taskScheduler.scheduleTask(
    task.id,
    task.schedule,
    task.webhookUrl,
    task.payloadJson as any,
    task.maxRetry
  );

  return c.json({ success: true, data: task, message: 'Task created successfully' }, 201);
});

// Update task
taskRoutes.put('/:id', zValidator('param', taskIdSchema), zValidator('json', updateTaskSchema), async (c) => {
  const { id } = c.req.valid('param');
  const data = c.req.valid('json');

  // Check if task exists
  const existingTask = await db.query.tasks.findFirst({
    where: eq(tasks.id, id),
  });

  if (!existingTask) {
    return c.json({ success: false, message: 'Task not found' }, 404);
  }

  // Validate cron expression if provided
  if (data.schedule && !cron.validate(data.schedule)) {
    return c.json({ success: false, message: 'Invalid cron expression' }, 400);
  }

  const [updatedTask] = await db
    .update(tasks)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(eq(tasks.id, id))
    .returning();

  // Reschedule the task
  await taskScheduler.rescheduleTask(id);

  return c.json({ success: true, data: updatedTask, message: 'Task updated successfully' });
});

// Delete task
taskRoutes.delete('/:id', zValidator('param', taskIdSchema), async (c) => {
  const { id } = c.req.valid('param');

  const existingTask = await db.query.tasks.findFirst({
    where: eq(tasks.id, id),
  });

  if (!existingTask) {
    return c.json({ success: false, message: 'Task not found' }, 404);
  }

  // Unschedule the task
  taskScheduler.unscheduleTask(id);

  // Delete the task
  await db.delete(tasks).where(eq(tasks.id, id));

  return c.json({ success: true, message: 'Task deleted successfully' });
});

// Execute task manually
taskRoutes.post('/:id/execute', zValidator('param', taskIdSchema), async (c) => {
  const { id } = c.req.valid('param');

  const task = await db.query.tasks.findFirst({
    where: eq(tasks.id, id),
  });

  if (!task) {
    return c.json({ success: false, message: 'Task not found' }, 404);
  }

  // Execute task in background
  taskScheduler.executeTask(task.id, task.webhookUrl, task.payloadJson as any, task.maxRetry);

  return c.json({ success: true, message: 'Task execution started' });
});

export default taskRoutes;
