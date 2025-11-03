import { format as dateFnsFormat } from 'date-fns';

export function formatDate(date: string | Date, formatStr = 'MMM d, yyyy'): string {
  return dateFnsFormat(new Date(date), formatStr);
}

export function formatDateTime(date: string | Date): string {
  return dateFnsFormat(new Date(date), 'MMM d, yyyy HH:mm:ss');
}

export function formatTime(date: string | Date): string {
  return dateFnsFormat(new Date(date), 'HH:mm:ss');
}

export function formatRelativeTime(date: string | Date): string {
  const now = new Date();
  const target = new Date(date);
  const diffInSeconds = Math.floor((now.getTime() - target.getTime()) / 1000);

  if (diffInSeconds < 60) return 'just now';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
  
  return formatDate(date);
}
