import { ApiResponse } from '../interfaces/api-response.interface';

export function createSuccessResponse<T>(
  data: T,
  message?: string,
  path?: string,
): ApiResponse<T> {
  return {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
    path: path || '',
  };
}

export function createErrorResponse(
  error: string,
  message?: string,
  path?: string,
): ApiResponse {
  return {
    success: false,
    error,
    message,
    timestamp: new Date().toISOString(),
    path: path || '',
  };
}