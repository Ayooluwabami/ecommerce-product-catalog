import { PaginationQuery, PaginationMeta, PaginatedResult } from '../interfaces/pagination.interface';

export function calculatePagination(
  query: PaginationQuery,
  totalItems: number,
): PaginationMeta {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 10));
  const totalPages = Math.ceil(totalItems / limit);

  return {
    currentPage: page,
    itemsPerPage: limit,
    totalItems,
    totalPages,
    itemCount: Math.min(limit, totalItems - (page - 1) * limit),
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

export function createPaginatedResult<T>(
  data: T[],
  meta: PaginationMeta,
): PaginatedResult<T> {
  return {
    data,
    meta,
  };
}

export function getPaginationParams(query: PaginationQuery) {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(100, Math.max(1, query.limit || 10));
  const offset = (page - 1) * limit;

  return { page, limit, offset };
}