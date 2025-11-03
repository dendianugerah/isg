import { pgTable, serial, varchar, text, timestamp, integer, jsonb, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const taskStatusEnum = pgEnum('task_status', ['active', 'paused', 'completed', 'failed']);
export const logStatusEnum = pgEnum('log_status', ['success', 'failed', 'retrying']);

// Tasks Table
export const tasks = pgTable('tasks', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  schedule: varchar('schedule', { length: 100 }).notNull(), // Cron expression
  webhookUrl: text('webhook_url').notNull(),
  payloadJson: jsonb('payload_json').notNull(),
  maxRetry: integer('max_retry').notNull().default(3),
  status: taskStatusEnum('status').notNull().default('active'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
  lastExecutedAt: timestamp('last_executed_at'),
});

// Task Logs Table
export const taskLogs = pgTable('task_logs', {
  id: serial('id').primaryKey(),
  taskId: integer('task_id').notNull().references(() => tasks.id, { onDelete: 'cascade' }),
  executionTime: timestamp('execution_time').notNull().defaultNow(),
  status: logStatusEnum('status').notNull(),
  retryCount: integer('retry_count').notNull().default(0),
  message: text('message'),
  responseStatus: integer('response_status'),
  responseBody: text('response_body'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

// Relations
export const tasksRelations = relations(tasks, ({ many }) => ({
  logs: many(taskLogs),
}));

export const taskLogsRelations = relations(taskLogs, ({ one }) => ({
  task: one(tasks, {
    fields: [taskLogs.taskId],
    references: [tasks.id],
  }),
}));

// Types
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type TaskLog = typeof taskLogs.$inferSelect;
export type NewTaskLog = typeof taskLogs.$inferInsert;
