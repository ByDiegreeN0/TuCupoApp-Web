export type ErrorCode =
  | 'UNAUTHENTICATED'
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_IN_USE'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'PAST_DATE'
  | 'TOO_FAR_AHEAD'
  | 'OUTSIDE_BUSINESS_HOURS'
  | 'SCHEDULE_CONFLICT'
  | 'APPOINTMENT_NOT_PENDING'
  | 'SERVICE_INACTIVE'
  | 'RATE_LIMITED'
  | 'NETWORK'
  | 'UNKNOWN';

/** The only kind of error that crosses from infrastructure and domain to the UI. */
export class AppError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, detail?: string) {
    super(detail ?? code);
    this.name = 'AppError';
    this.code = code;
  }
}

export function errorCodeOf(error: unknown): ErrorCode {
  return error instanceof AppError ? error.code : 'UNKNOWN';
}
