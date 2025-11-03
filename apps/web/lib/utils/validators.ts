import { z } from 'zod';

export const taskFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  schedule: z.string().min(1, 'Schedule is required'),
  webhookUrl: z.string().url('Must be a valid URL'),
  payloadContent: z.string().optional(),
  payloadUsername: z.string().optional(),
  embedTitle: z.string().optional(),
  embedDescription: z.string().optional(),
  embedColor: z.string().optional(),
  maxRetry: z.number().min(0).max(10).default(3),
});

export type TaskFormData = z.infer<typeof taskFormSchema>;

export function validateCronExpression(expression: string): boolean {
  // Basic cron validation - you can use a library for more robust validation
  const cronRegex = /^(\*|([0-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9])|\*\/([0-9]|1[0-9]|2[0-9]|3[0-9]|4[0-9]|5[0-9])) (\*|([0-9]|1[0-9]|2[0-3])|\*\/([0-9]|1[0-9]|2[0-3])) (\*|([1-9]|1[0-9]|2[0-9]|3[0-1])|\*\/([1-9]|1[0-9]|2[0-9]|3[0-1])) (\*|([1-9]|1[0-2])|\*\/([1-9]|1[0-2])) (\*|([0-6])|\*\/([0-6]))$/;
  return cronRegex.test(expression);
}

export const CRON_EXAMPLES = [
  { label: 'Every 5 minutes', value: '*/5 * * * *' },
  { label: 'Every hour', value: '0 * * * *' },
  { label: 'Daily at 9 AM', value: '0 9 * * *' },
  { label: 'Weekly on Monday at 9 AM', value: '0 9 * * 1' },
  { label: 'Monthly on 1st at midnight', value: '0 0 1 * *' },
];
