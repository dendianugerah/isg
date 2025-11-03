export interface Task {
  id: number;
  name: string;
  description?: string;
  schedule: string;
  webhookUrl: string;
  payloadJson: DiscordPayload;
  maxRetry: number;
  status: 'active' | 'paused' | 'completed' | 'failed';
  createdAt: string;
  updatedAt: string;
  lastExecutedAt?: string;
}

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

export interface TaskLog {
  id: number;
  taskId: number;
  executionTime: string;
  status: 'success' | 'failed' | 'retrying';
  retryCount: number;
  message?: string;
  responseStatus?: number;
  responseBody?: string;
  createdAt: string;
  task?: Task;
}

export interface DashboardStats {
  tasks: {
    total: number;
    active: number;
    paused: number;
    failed: number;
  };
  logs: {
    success: number;
    failed: number;
    retrying: number;
  };
  recentLogs: TaskLog[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateTaskInput {
  name: string;
  description?: string;
  schedule: string;
  webhookUrl: string;
  payloadJson: DiscordPayload;
  maxRetry?: number;
}

export interface UpdateTaskInput {
  name?: string;
  description?: string;
  schedule?: string;
  webhookUrl?: string;
  payloadJson?: DiscordPayload;
  maxRetry?: number;
  status?: 'active' | 'paused' | 'completed' | 'failed';
}
