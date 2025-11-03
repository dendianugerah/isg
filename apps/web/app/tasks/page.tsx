'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { Plus } from 'lucide-react';
import TaskList from '@/components/TaskList';
import TaskModal from '@/components/TaskModal';
import { FilterBar } from '@/components/FilterBar';

const TASK_FILTERS = [
  { label: 'All', value: '', colorClass: 'indigo' },
  { label: 'Active', value: 'active', colorClass: 'green' },
  { label: 'Paused', value: 'paused', colorClass: 'yellow' },
  { label: 'Failed', value: 'failed', colorClass: 'red' },
];

export default function TasksPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
            <p className="text-gray-600 mt-1">Manage your scheduled Discord webhooks</p>
          </div>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            <Plus className="h-5 w-5 mr-2" />
            Create Task
          </button>
        </div>

        <FilterBar
          filters={TASK_FILTERS}
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
        />

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <TaskList statusFilter={statusFilter} limit={50} />
        </div>

        {isCreateModalOpen && (
          <TaskModal
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
          />
        )}
      </main>
    </div>
  );
}
