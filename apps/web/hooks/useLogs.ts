import { useQuery } from '@tanstack/react-query';
import { logApi } from '@/lib/api';

export function useLogs(page = 1, limit = 20, taskId?: number, status?: string) {
  return useQuery({
    queryKey: ['logs', page, limit, taskId, status],
    queryFn: () => logApi.getAll(page, limit, taskId, status),
  });
}

export function useTaskLogs(taskId: number, page = 1, limit = 20) {
  return useQuery({
    queryKey: ['logs', 'task', taskId, page, limit],
    queryFn: () => logApi.getByTaskId(taskId, page, limit),
    enabled: !!taskId,
  });
}
