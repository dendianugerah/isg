import { db } from '../db';
import { taskLogs } from '../db/schema';

export interface DiscordPayload {
  content?: string;
  username?: string;
  avatar_url?: string;
  embeds?: Array<{
    title?: string;
    description?: string;
    color?: number;
    fields?: Array<{ name: string; value: string; inline?: boolean }>;
    timestamp?: string;
  }>;
}

interface WebhookResult {
  success: boolean;
  status?: number;
  message: string;
  responseBody?: string;
}

export class DiscordWebhookService {
  private timeout: number;

  constructor() {
    this.timeout = parseInt(process.env.TASK_EXECUTION_TIMEOUT || '30000');
  }

  async sendWebhook(
    webhookUrl: string,
    payload: DiscordPayload,
    taskId: number,
    retryCount: number = 0
  ): Promise<WebhookResult> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.timeout);

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const responseBody = await response.text();

      // Log the execution
      await db.insert(taskLogs).values({
        taskId,
        status: response.ok ? 'success' : 'failed',
        retryCount,
        message: response.ok ? 'Webhook sent successfully' : `Webhook failed with status ${response.status}`,
        responseStatus: response.status,
        responseBody: responseBody.substring(0, 1000), // Limit response body size
      });

      return {
        success: response.ok,
        status: response.status,
        message: response.ok ? 'Webhook sent successfully' : `Webhook failed with status ${response.status}`,
        responseBody,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';

      // Log the failed execution
      await db.insert(taskLogs).values({
        taskId,
        status: 'failed',
        retryCount,
        message: `Error: ${errorMessage}`,
        responseStatus: 0,
        responseBody: errorMessage,
      });

      return {
        success: false,
        message: `Error: ${errorMessage}`,
      };
    }
  }

  async sendWithRetry(
    webhookUrl: string,
    payload: DiscordPayload,
    taskId: number,
    maxRetry: number
  ): Promise<WebhookResult> {
    let lastError = '';

    for (let attempt = 0; attempt <= maxRetry; attempt++) {
      const result = await this.sendWebhook(webhookUrl, payload, taskId, attempt);

      if (result.success) {
        return { success: true, message: result.message };
      }

      lastError = result.message;

      // Wait before retrying (exponential backoff)
      if (attempt < maxRetry) {
        const waitTime = Math.min(1000 * Math.pow(2, attempt), 10000);
        await new Promise(resolve => setTimeout(resolve, waitTime));
        
        // Log retry attempt
        await db.insert(taskLogs).values({
          taskId,
          status: 'retrying',
          retryCount: attempt + 1,
          message: `Retrying... (attempt ${attempt + 1}/${maxRetry})`,
        });
      }
    }

    return {
      success: false,
      message: `Failed after ${maxRetry + 1} attempts. Last error: ${lastError}`,
    };
  }
}

export const discordWebhookService = new DiscordWebhookService();
