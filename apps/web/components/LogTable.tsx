'use client';

import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { TaskLog } from '@/lib/types';
import { formatDate, formatTime } from '@/lib/utils/date-formatter';

interface LogTableProps {
  logs: TaskLog[];
  isLoading: boolean;
}

export default function LogTable({ logs, isLoading }: LogTableProps) {
  if (isLoading) {
    return <div className="p-8 text-center text-gray-500">Loading logs...</div>;
  }

  if (logs.length === 0) {
    return <div className="p-8 text-center text-gray-500">No logs found</div>;
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'failed':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getStatusTextColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'text-green-700';
      case 'failed':
        return 'text-red-700';
      default:
        return 'text-yellow-700';
    }
  };

  return (
    <table className="w-full">
      <thead className="bg-gray-50 border-b border-gray-200">
        <tr>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Status
          </th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Task
          </th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Message
          </th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Retry
          </th>
          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
            Time
          </th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-200">
        {logs.map((log: TaskLog) => (
          <tr key={log.id} className="hover:bg-gray-50 transition-colors">
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="flex items-center">
                {getStatusIcon(log.status)}
                <span className={`ml-2 text-sm font-medium ${getStatusTextColor(log.status)}`}>
                  {log.status}
                </span>
              </div>
            </td>
            <td className="px-6 py-4">
              <div className="text-sm font-medium text-gray-900">
                {log.task?.name || `Task #${log.taskId}`}
              </div>
            </td>
            <td className="px-6 py-4">
              <div className="text-sm text-gray-900 max-w-md truncate">
                {log.message || '-'}
              </div>
              {log.responseStatus && (
                <div className="text-xs text-gray-500 mt-1">HTTP {log.responseStatus}</div>
              )}
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="text-sm text-gray-900">{log.retryCount}</div>
            </td>
            <td className="px-6 py-4 whitespace-nowrap">
              <div className="text-sm text-gray-900">
                {formatDate(log.executionTime, 'MMM d, yyyy')}
              </div>
              <div className="text-xs text-gray-500">{formatTime(log.executionTime)}</div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
