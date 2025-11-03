import axios, { AxiosError } from 'axios';
import { Task, TaskLog, DashboardStats, ApiResponse, CreateTaskInput, UpdateTaskInput } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const API_KEY = process.env.NEXT_PUBLIC_API_KEY || '';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': API_KEY,
  },
});

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Task APIs
export const taskApi = {
  getAll: async (page = 1, limit = 10, status?: string) => {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    if (status) params.append('status', status);
    const { data } = await api.get<ApiResponse<Task[]>>(`/api/tasks?${params}`);
    return data;
  },

  getById: async (id: number) => {
    const { data } = await api.get<ApiResponse<Task>>(`/api/tasks/${id}`);
    return data;
  },

  create: async (input: CreateTaskInput) => {
    const { data } = await api.post<ApiResponse<Task>>('/api/tasks', input);
    return data;
  },

  update: async (id: number, input: UpdateTaskInput) => {
    const { data } = await api.put<ApiResponse<Task>>(`/api/tasks/${id}`, input);
    return data;
  },

  delete: async (id: number) => {
    const { data } = await api.delete<ApiResponse<void>>(`/api/tasks/${id}`);
    return data;
  },

  execute: async (id: number) => {
    const { data } = await api.post<ApiResponse<void>>(`/api/tasks/${id}/execute`);
    return data;
  },
};

// Log APIs
export const logApi = {
  getAll: async (page = 1, limit = 20, taskId?: number, status?: string) => {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    if (taskId) params.append('taskId', taskId.toString());
    if (status) params.append('status', status);
    const { data } = await api.get<ApiResponse<TaskLog[]>>(`/api/logs?${params}`);
    return data;
  },

  getByTaskId: async (taskId: number, page = 1, limit = 20) => {
    const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
    const { data } = await api.get<ApiResponse<TaskLog[]>>(`/api/logs/task/${taskId}?${params}`);
    return data;
  },
};

// Dashboard APIs
export const dashboardApi = {
  getStats: async () => {
    const { data } = await api.get<ApiResponse<DashboardStats>>('/api/dashboard/stats');
    return data;
  },

  getHistory: async (days = 7) => {
    const { data } = await api.get<ApiResponse<Array<{ date: string; status: string; count: number }>>>(`/api/dashboard/history?days=${days}`);
    return data;
  },
};

export default api;
