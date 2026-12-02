export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function badRequest(message: string, details?: unknown) {
  return new ApiError(400, 'BAD_REQUEST', message, details);
}

export function unauthorized(message = 'Authentication is required.') {
  return new ApiError(401, 'UNAUTHORIZED', message);
}

export function forbidden(message = 'You do not have permission to do that.') {
  return new ApiError(403, 'FORBIDDEN', message);
}

export function notFound(message = 'Not found.') {
  return new ApiError(404, 'NOT_FOUND', message);
}

export function conflict(message: string, details?: unknown) {
  return new ApiError(409, 'CONFLICT', message, details);
}

export function unprocessable(message: string, details?: unknown) {
  return new ApiError(422, 'UNPROCESSABLE', message, details);
}

export function tooManyRequests(message: string, details?: unknown) {
  return new ApiError(429, 'RATE_LIMITED', message, details);
}

export function unavailable(message = 'The research database is not configured on this deployment.') {
  return new ApiError(503, 'DATABASE_UNAVAILABLE', message);
}
