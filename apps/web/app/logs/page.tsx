'use client';

import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import LogTable from '@/components/LogTable';
import Pagination from '@/components/Pagination';
import { FilterBar } from '@/components/FilterBar';
import { useLogs } from '@/hooks/useLogs';

const LOG_FILTERS = [
  { label: 'All', value: '', colorClass: 'indigo' },
  { label: 'Success', value: 'success', colorClass: 'green' },
  { label: 'Failed', value: 'failed', colorClass: 'red' },
  { label: 'Retrying', value: 'retrying', colorClass: 'yellow' },
];

export default function LogsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useLogs(page, 20, undefined, statusFilter);

  const logs = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Execution Logs</h1>
          <p className="text-gray-600 mt-1">View webhook execution history</p>
        </div>

        <FilterBar
          filters={LOG_FILTERS}
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
        />

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <LogTable logs={logs} isLoading={isLoading} />
          {pagination && (
            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          )}
        </div>
      </main>
    </div>
  );
}
