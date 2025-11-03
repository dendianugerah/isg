'use client';

import Link from 'next/link';
import { Play, Edit, Trash2 } from 'lucide-react';
import { Task } from '@/lib/types';
import { formatDate } from '@/lib/utils/date-formatter';
import { getStatusColor } from '@/lib/utils/styles';

interface TaskListItemProps {
  task: Task;
  onExecute: (id: number, name: string) => void;
  onDelete: (id: number, name: string) => void;
}

export default function TaskListItem({ task, onExecute, onDelete }: TaskListItemProps) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2">
          <h3 className="text-sm font-medium text-gray-900 truncate">{task.name}</h3>
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(task.status)}`}>
            {task.status}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-1">Schedule: {task.schedule}</p>
        {task.lastExecutedAt && (
          <p className="text-xs text-gray-400">
            Last run: {formatDate(task.lastExecutedAt, 'MMM d, HH:mm')}
          </p>
        )}
      </div>
      <div className="flex items-center space-x-1">
        <button
          onClick={() => onExecute(task.id, task.name)}
          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
          title="Execute now"
        >
          <Play className="h-4 w-4" />
        </button>
        <Link
          href={`/tasks/${task.id}`}
          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          title="Edit task"
        >
          <Edit className="h-4 w-4" />
        </Link>
        <button
          onClick={() => onDelete(task.id, task.name)}
          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          title="Delete task"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
