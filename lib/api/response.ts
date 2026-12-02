import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { ApiError } from './errors';

export type PageMeta = {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
};

export function ok<T>(data: T, init?: { status?: number; meta?: PageMeta; headers?: HeadersInit }) {
  return NextResponse.json(
    { data, ...(init?.meta ? { meta: init.meta } : {}) },
    { status: init?.status ?? 200, headers: init?.headers },
  );
}

export function created<T>(data: T, meta?: PageMeta) {
  return ok(data, { status: 201, meta });
}

export function errorResponse(error: unknown) {
  if (error instanceof ApiError) {
    return NextResponse.json(
      { error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) } },
      { status: error.status },
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'That record already exists.' } },
        { status: 409 },
      );
    }
    if (error.code === 'P2025') {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'That record does not exist.' } },
        { status: 404 },
      );
    }
  }

  console.error('Unhandled API error', error);
  return NextResponse.json(
    { error: { code: 'INTERNAL', message: 'An unexpected error occurred.' } },
    { status: 500 },
  );
}

export function parsePagination(searchParams: URLSearchParams, defaultPerPage = 20) {
  const rawPage = Number(searchParams.get('page') ?? '1');
  const rawPerPage = Number(searchParams.get('perPage') ?? String(defaultPerPage));
  const page = Number.isFinite(rawPage) ? Math.max(1, Math.floor(rawPage)) : 1;
  const perPage = Number.isFinite(rawPerPage) ? Math.min(100, Math.max(1, Math.floor(rawPerPage))) : defaultPerPage;
  return { page, perPage, skip: (page - 1) * perPage, take: perPage };
}

export function pageMeta(page: number, perPage: number, total: number): PageMeta {
  return { page, perPage, total, totalPages: Math.max(1, Math.ceil(total / perPage)) };
}
