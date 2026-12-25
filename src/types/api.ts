export type ApiErrorKind =
  | 'not_configured'
  | 'network_error'
  | 'unauthorized'
  | 'validation_error'
  | 'server_error'
  | 'unknown';

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;
  readonly fieldErrors?: Record<string, string>;

  constructor(
    kind: ApiErrorKind,
    message: string,
    options?: { status?: number; fieldErrors?: Record<string, string> }
  ) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = options?.status;
    this.fieldErrors = options?.fieldErrors;
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}
