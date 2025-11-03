import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api';

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => dashboardApi.getStats(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}

export function useDashboardHistory(days = 7) {
  return useQuery({
    queryKey: ['dashboard-history', days],
    queryFn: () => dashboardApi.getHistory(days),
  });
}
