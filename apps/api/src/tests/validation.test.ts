import { describe, test, expect } from 'bun:test';
import { createTaskSchema, updateTaskSchema } from '../validators/task.validator';

describe('Task Validation', () => {
  test('should validate create task schema', () => {
    const validTask = {
      name: 'Test Task',
      description: 'This is a test task',
      schedule: '*/5 * * * *',
      webhookUrl: 'https://discord.com/api/webhooks/123/abc',
      payloadJson: {
        content: 'Test message',
      },
      maxRetry: 3,
    };

    const result = createTaskSchema.safeParse(validTask);
    expect(result.success).toBe(true);
  });

  test('should reject invalid webhook URL', () => {
    const invalidTask = {
      name: 'Test Task',
      schedule: '*/5 * * * *',
      webhookUrl: 'not-a-url',
      payloadJson: {
        content: 'Test',
      },
    };

    const result = createTaskSchema.safeParse(invalidTask);
    expect(result.success).toBe(false);
  });

  test('should validate update task schema', () => {
    const validUpdate = {
      name: 'Updated Task',
      status: 'paused' as const,
    };

    const result = updateTaskSchema.safeParse(validUpdate);
    expect(result.success).toBe(true);
  });

  test('should reject invalid status', () => {
    const invalidUpdate = {
      status: 'invalid-status',
    };

    const result = updateTaskSchema.safeParse(invalidUpdate);
    expect(result.success).toBe(false);
  });
});
