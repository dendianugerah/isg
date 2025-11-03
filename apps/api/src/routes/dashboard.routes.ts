import { Hono } from 'hono';
import { db } from '../db';
import { tasks, taskLogs } from '../db/schema';
import { eq, desc, sql } from 'drizzle-orm';

const dashboardRoutes = new Hono();

// Get dashboard statistics
dashboardRoutes.get('/stats', async (c) => {
  const [totalTasks, activeTasks, pausedTasks, failedTasks, recentLogs, taskStats] = await Promise.all([
    db.query.tasks.findMany().then((res: any[]) => res.length),
    db.query.tasks.findMany({ where: eq(tasks.status, 'active') }).then((res: any[]) => res.length),
    db.query.tasks.findMany({ where: eq(tasks.status, 'paused') }).then((res: any[]) => res.length),
    db.query.tasks.findMany({ where: eq(tasks.status, 'failed') }).then((res: any[]) => res.length),
    db.query.taskLogs.findMany({
      limit: 10,
      orderBy: [desc(taskLogs.createdAt)],
      with: {
        task: true,
      },
    }),
    db
      .select({
        status: taskLogs.status,
        count: sql<number>`count(*)::int`,
      })
      .from(taskLogs)
      .groupBy(taskLogs.status),
  ]);

  const logStats = taskStats.reduce((acc: Record<string, number>, stat: any) => {
    acc[stat.status] = stat.count;
    return acc;
  }, {} as Record<string, number>);

  return c.json({
    success: true,
    data: {
      tasks: {
        total: totalTasks,
        active: activeTasks,
        paused: pausedTasks,
        failed: failedTasks,
      },
      logs: {
        success: logStats.success || 0,
        failed: logStats.failed || 0,
        retrying: logStats.retrying || 0,
      },
      recentLogs,
    },
  });
});

// Get task execution history (for charts)
dashboardRoutes.get('/history', async (c) => {
  const days = parseInt(c.req.query('days') || '7');
  
  const history = await db
    .select({
      date: sql<string>`DATE(${taskLogs.executionTime})`,
      status: taskLogs.status,
      count: sql<number>`count(*)::int`,
    })
    .from(taskLogs)
    .where(sql`${taskLogs.executionTime} >= NOW() - INTERVAL '${sql.raw(days.toString())} days'`)
    .groupBy(sql`DATE(${taskLogs.executionTime})`, taskLogs.status)
    .orderBy(sql`DATE(${taskLogs.executionTime})`);

  return c.json({
    success: true,
    data: history,
  });
});

export default dashboardRoutes;
