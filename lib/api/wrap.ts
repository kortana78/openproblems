import type { NextRequest } from 'next/server';
import type { ZodType } from 'zod';
import { badRequest, ApiError } from './errors';
import { errorResponse } from './response';

export function wrap<T = Record<string, string>>(
  handler: (request: NextRequest, context: { params: Promise<T> }) => Promise<Response>,
) {
  return async (request: NextRequest, context: { params: Promise<T> }) => {
    try {
      return await handler(request, context);
    } catch (error) {
      return errorResponse(error);
    }
  };
}

export async function parseJson<T>(request: NextRequest, schema: ZodType<T>): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw badRequest('Send a JSON request body.');
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Check the request fields.', result.error.flatten());
  }
  return result.data;
}

export async function parseOptionalJson<T>(request: NextRequest, schema: ZodType<T>): Promise<T> {
  const text = await request.text();
  if (!text.trim()) {
    const result = schema.safeParse({});
    if (result.success) return result.data;
  }
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw badRequest('Send a JSON request body.');
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new ApiError(422, 'VALIDATION_ERROR', 'Check the request fields.', result.error.flatten());
  }
  return result.data;
}
