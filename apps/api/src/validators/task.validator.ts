import { z } from 'zod';

export const discordPayloadSchema = z.object({
  content: z.string().optional(),
  username: z.string().optional(),
  avatar_url: z.string().url().optional(),
  embeds: z.array(
    z.object({
      title: z.string().optional(),
      description: z.string().optional(),
      color: z.number().int().optional(),
      fields: z.array(
        z.object({
          name: z.string(),
          value: z.string(),
          inline: z.boolean().optional(),
        })
      ).optional(),
      timestamp: z.string().optional(),
    })
  ).optional(),
});

export const createTaskSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  schedule: z.string().min(1), // Cron expression
  webhookUrl: z.string().url(),
  payloadJson: discordPayloadSchema,
  maxRetry: z.number().int().min(0).max(10).default(3),
});

export const updateTaskSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  description: z.string().optional(),
  schedule: z.string().min(1).optional(),
  webhookUrl: z.string().url().optional(),
  payloadJson: discordPayloadSchema.optional(),
  maxRetry: z.number().int().min(0).max(10).optional(),
  status: z.enum(['active', 'paused', 'completed', 'failed']).optional(),
});

export const taskIdSchema = z.object({
  id: z.string().transform(Number),
});

export const querySchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('10').transform(Number),
  status: z.enum(['active', 'paused', 'completed', 'failed']).optional(),
});

export const logQuerySchema = z.object({
  page: z.string().optional().default('1').transform(Number),
  limit: z.string().optional().default('20').transform(Number),
  taskId: z.string().optional().transform((val: string | undefined) => val ? Number(val) : undefined),
  status: z.enum(['success', 'failed', 'retrying']).optional(),
});
