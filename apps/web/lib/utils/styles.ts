export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    completed: 'bg-blue-100 text-blue-800',
    failed: 'bg-red-100 text-red-800',
    success: 'bg-green-100 text-green-800',
    retrying: 'bg-yellow-100 text-yellow-800',
  };

  return colors[status] || 'bg-gray-100 text-gray-800';
}

export function getStatusIcon(status: string): string {
  const icons: Record<string, string> = {
    active: 'text-green-500',
    paused: 'text-yellow-500',
    failed: 'text-red-500',
    success: 'text-green-500',
    retrying: 'text-yellow-500',
  };

  return icons[status] || 'text-gray-500';
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
