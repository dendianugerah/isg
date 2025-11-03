'use client';

import { useTasks, useExecuteTask, useDeleteTask } from '@/hooks/useTasks';
import { toast } from 'sonner';
import { Task } from '@/lib/types';
import { handleApiError } from '@/lib/utils/error-handler';
import TaskListItem from './TaskListItem';

interface TaskListProps {
  limit?: number;
  statusFilter?: string;
}

export default function TaskList({ limit, statusFilter }: TaskListProps) {
  const { data, isLoading } = useTasks(1, limit || 10, statusFilter);
  const executeTask = useExecuteTask();
  const deleteTask = useDeleteTask();

  const handleExecute = async (id: number, name: string) => {
    try {
      await executeTask.mutateAsync(id);
      toast.success(`Task "${name}" execution started`);
    } catch (error) {
      toast.error(handleApiError(error, 'Failed to execute task'));
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

    try {
      await deleteTask.mutateAsync(id);
      toast.success(`Task "${name}" deleted successfully`);
    } catch (error) {
      toast.error(handleApiError(error, 'Failed to delete task'));
    }
  };

  if (isLoading) {
    return <div className="text-sm text-gray-500">Loading tasks...</div>;
  }

  const tasks = data?.data || [];

  if (tasks.length === 0) {
    return <p className="text-sm text-gray-500 text-center py-8">No tasks found</p>;
  }

  return (
    <div className="space-y-2">
      {tasks.map((task: Task) => (
        <TaskListItem
          key={task.id}
          task={task}
          onExecute={handleExecute}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}
