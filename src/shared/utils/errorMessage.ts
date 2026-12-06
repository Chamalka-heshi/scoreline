import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import type { SerializedError } from '@reduxjs/toolkit';

/** Turns an RTK Query error into a short, human-readable message. */
export const getErrorMessage = (
  error: FetchBaseQueryError | SerializedError | undefined,
  fallback = 'Please check your connection and try again.',
): string => {
  if (!error) return fallback;

  if ('status' in error) {
    if (error.status === 'FETCH_ERROR') return 'No internet connection. Please try again.';
    if (error.status === 'TIMEOUT_ERROR') return 'The request timed out. Please try again.';
    if (error.status === 429) return 'Too many requests. Please wait a moment and try again.';

    const data = error.data as { message?: unknown } | undefined;
    if (data && typeof data.message === 'string') return data.message;
    if (typeof error.status === 'number' && error.status >= 500) {
      return 'The server is having trouble. Please try again later.';
    }
    return fallback;
  }

  return error.message ?? fallback;
};
