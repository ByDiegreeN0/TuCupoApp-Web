/** Paginated response: same shape in the mocks and in the backend contract. */
export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export const PAGE_SIZE = 20;
