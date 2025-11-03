import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { TaskLog } from '@/lib/types';
import { formatDateTime } from '@/lib/utils/date-formatter';
import { getStatusIcon } from '@/lib/utils/styles';

interface RecentLogsProps {
  logs: TaskLog[];
}

export default function RecentLogs({ logs }: RecentLogsProps) {
  if (!logs || logs.length === 0) {
    return (
      <p className="text-sm text-gray-500 text-center py-4">No executions yet</p>
    );
  }

  return (
    <div className="space-y-3">
      {logs.slice(0, 5).map((log) => (
        <div
          key={log.id}
          className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className={`mt-0.5 ${getStatusIcon(log.status)}`}>
            {log.status === 'success' ? (
              <CheckCircle className="h-5 w-5" />
            ) : log.status === 'failed' ? (
              <XCircle className="h-5 w-5" />
            ) : (
              <Clock className="h-5 w-5" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {log.task?.name || 'Unknown Task'}
            </p>
            <p className="text-xs text-gray-500 truncate">{log.message}</p>
            <p className="text-xs text-gray-400 mt-1">
              {formatDateTime(log.executionTime)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
