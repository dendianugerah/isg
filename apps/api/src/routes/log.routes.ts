import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { db } from '../db';
import { taskLogs, tasks } from '../db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { z } from 'zod';

const logRoutes = new Hono();

const querySchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('20').transform(Number),
  taskId: z.string().optional().transform((val: string | undefined) => val ? Number(val) : undefined),
  status: z.enum(['success', 'failed', 'retrying']).optional(),
});

const taskIdSchema = z.object({
  id: z.string().transform(Number),
});

// Get all logs with pagination and filters
logRoutes.get('/', zValidator('query', querySchema), async (c) => {
  const { page, limit, taskId, status } = c.req.valid('query');
  const offset = (page - 1) * limit;

  const conditions = [];
  if (taskId) conditions.push(eq(taskLogs.taskId, taskId));
  if (status) conditions.push(eq(taskLogs.status, status));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [logs, totalCount] = await Promise.all([
    db.query.taskLogs.findMany({
      where,
      limit,
      offset,
      orderBy: [desc(taskLogs.createdAt)],
      with: {
        task: true,
      },
    }),
    db.query.taskLogs.findMany({ where }).then((res: any[]) => res.length),
  ]);

  return c.json({
    success: true,
    data: logs,
    pagination: {
      page,
      limit,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limit),
    },
  });
});

// Get logs for a specific task
logRoutes.get('/task/:id', zValidator('param', taskIdSchema), zValidator('query', querySchema), async (c) => {
  const { id } = c.req.valid('param');
  const { page, limit } = c.req.valid('query');
  const offset = (page - 1) * limit;

  const [logs, totalCount] = await Promise.all([
    db.query.taskLogs.findMany({
      where: eq(taskLogs.taskId, id),
      limit,
      offset,
      orderBy: [desc(taskLogs.createdAt)],
    }),
    db.query.taskLogs.findMany({ where: eq(taskLogs.taskId, id) }).then((res: any[]) => res.length),
  ]);

  return c.json({
    success: true,
    data: logs,
    pagination: {
      page,
      limit,
      total: totalCount,
      totalPages: Math.ceil(totalCount / limit),
    },
  });
});

export default logRoutes;
