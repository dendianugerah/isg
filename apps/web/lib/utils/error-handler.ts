import { AxiosError } from 'axios';

interface ApiErrorResponse {
  response?: {
    data?: {
      message?: string;
    };
  };
}

export function getErrorMessage(error: unknown, fallback = 'An error occurred'): string {
  if (error instanceof Error) {
    if ('response' in error) {
      const axiosError = error as ApiErrorResponse;
      return axiosError.response?.data?.message || fallback;
    }
    return error.message;
  }
  return fallback;
}

export function handleApiError(error: unknown, customMessage?: string): string {
  console.error('API Error:', error);
  return getErrorMessage(error, customMessage);
}
