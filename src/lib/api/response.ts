/**
 * src/lib/api/response.ts
 *
 * Shared Next.js Response helpers for Coy Discover API routes.
 *
 * Centralises HTTP response construction so every route uses consistent
 * shapes, status codes and headers without boilerplate.
 *
 * SERVER-SIDE ONLY.
 */

import { NextResponse } from "next/server";
import type { ApiError } from "@/types";

// ── Success helpers ───────────────────────────────────────────────────────────

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

// ── Error helpers ─────────────────────────────────────────────────────────────

function errorResponse(message: string, status: number): NextResponse {
  const body: ApiError = { error: message };
  return NextResponse.json(body, { status });
}

export const badRequest = (msg: string) => errorResponse(msg, 400);
export const unauthorized = (msg = "Unauthorized") => errorResponse(msg, 401);
export const notFound = (msg = "Not found") => errorResponse(msg, 404);
export const conflict = (msg: string) => errorResponse(msg, 409);
export const serverError = (msg = "Internal server error") =>
  errorResponse(msg, 500);

// ── Error classifier ──────────────────────────────────────────────────────────

/**
 * Logs the real error server-side and returns a sanitised 500 response so
 * internal database details are never leaked to API consumers.
 */
export function handleUnexpectedError(err: unknown, context: string): NextResponse {
  console.error(`[api/${context}] Unexpected error:`, err);
  return serverError();
}
