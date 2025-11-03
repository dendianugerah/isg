'use client';

import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { taskApi } from '@/lib/api';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import type { Task, CreateTaskInput } from '@/lib/types';

interface TaskFormProps {
  task?: Task | null;
  onClose: () => void;
}

export default function TaskForm({ task, onClose }: TaskFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!task;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTaskInput>({
    defaultValues: task
      ? {
          name: task.name,
          description: task.description || '',
          schedule: task.schedule,
          webhookUrl: task.webhookUrl,
          payloadJson: task.payloadJson,
          maxRetry: task.maxRetry,
        }
      : {
          maxRetry: 3,
          payloadJson: {
            content: '',
            username: 'Task Bot',
            embeds: [
              {
                title: '',
                description: '',
                color: 3066993,
              },
            ],
          },
        },
  });

  const mutation = useMutation({
    mutationFn: (data: CreateTaskInput) =>
      isEditing ? taskApi.update(task.id, data) : taskApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success(isEditing ? 'Task updated' : 'Task created');
      onClose();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to save task');
    },
  });

  const onSubmit = (data: any) => {
    try {
      // Parse JSON payload if it's a string
      if (typeof data.payloadJson === 'string') {
        data.payloadJson = JSON.parse(data.payloadJson);
      }
      mutation.mutate(data);
    } catch (err) {
      toast.error('Invalid JSON payload');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">
            {isEditing ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Task Name *
            </label>
            <input
              {...register('name', { required: 'Name is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="e.g., Daily Reminder"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              {...register('description')}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Optional description"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Schedule (Cron Expression) *
            </label>
            <input
              {...register('schedule', { required: 'Schedule is required' })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
              placeholder="*/5 * * * *"
            />
            {errors.schedule && (
              <p className="mt-1 text-sm text-red-600">
                {errors.schedule.message}
              </p>
            )}
            <p className="mt-1 text-xs text-gray-500">
              Example: */5 * * * * (every 5 minutes)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Discord Webhook URL *
            </label>
            <input
              {...register('webhookUrl', {
                required: 'Webhook URL is required',
                pattern: {
                  value: /^https:\/\/discord\.com\/api\/webhooks\/.+/,
                  message: 'Must be a valid Discord webhook URL',
                },
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://discord.com/api/webhooks/..."
            />
            {errors.webhookUrl && (
              <p className="mt-1 text-sm text-red-600">
                {errors.webhookUrl.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payload JSON *
            </label>
            <textarea
              {...register('payloadJson', {
                required: 'Payload is required',
              })}
              rows={10}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
              placeholder='{"content": "Hello!", "username": "Bot"}'
              defaultValue={JSON.stringify(task?.payloadJson || {
                content: 'Task executed successfully!',
                username: 'Task Bot',
                embeds: [
                  {
                    title: 'Task Completed',
                    description: 'Your scheduled task has been completed',
                    color: 3066993,
                  },
                ],
              }, null, 2)}
            />
            {errors.payloadJson && (
              <p className="mt-1 text-sm text-red-600">
                {errors.payloadJson.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Max Retry Attempts
            </label>
            <input
              {...register('maxRetry', { valueAsNumber: true })}
              type="number"
              min="0"
              max="10"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={mutation.isPending}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              {mutation.isPending
                ? 'Saving...'
                : isEditing
                ? 'Update Task'
                : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
