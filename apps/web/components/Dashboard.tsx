'use client';

import { useDashboardStats } from '@/hooks/useDashboard';
import { Activity, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import TaskList from './TaskList';
import RecentLogs from './RecentLogs';
import StatsCard from './StatsCard';
import Link from 'next/link';

export default function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const statsData = stats?.data;

  const statCards = [
    {
      name: 'Total Tasks',
      value: statsData?.tasks.total || 0,
      icon: Activity,
      color: 'bg-blue-500',
    },
    {
      name: 'Active Tasks',
      value: statsData?.tasks.active || 0,
      icon: TrendingUp,
      color: 'bg-green-500',
    },
    {
      name: 'Successful Executions',
      value: statsData?.logs.success || 0,
      icon: CheckCircle,
      color: 'bg-emerald-500',
    },
    {
      name: 'Failed Executions',
      value: statsData?.logs.failed || 0,
      icon: XCircle,
      color: 'bg-red-500',
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Monitor your scheduled Discord webhooks</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <StatsCard key={stat.name} {...stat} />
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Tasks */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Active Tasks</h2>
            <Link
              href="/tasks"
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              View all
            </Link>
          </div>
          <TaskList limit={5} statusFilter="active" />
        </div>

        {/* Recent Logs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Executions</h2>
            <Link
              href="/logs"
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
            >
              View all
            </Link>
          </div>
          <RecentLogs logs={statsData?.recentLogs || []} />
        </div>
      </div>
    </div>
  );
}
