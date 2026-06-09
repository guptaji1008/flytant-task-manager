import { NextResponse } from "next/server";
import { ZodError } from "zod";

/** Throw this from any handler to short-circuit with a specific status code. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function fail(message: string, status = 400, details?: unknown) {
  return NextResponse.json({ error: { message, details } }, { status });
}

/**
 * Wraps a route handler so individual handlers can focus on the happy path and
 * simply throw ApiError / ZodError. Everything is mapped to a clean response
 * with a meaningful message and the correct status code.
 */
export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return fail("Validation failed", 422, error.flatten().fieldErrors);
  }

  if (error instanceof ApiError) {
    return fail(error.message, error.status);
  }

  // Mongoose duplicate-key error (e.g. email already registered)
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  ) {
    return fail("A record with that value already exists", 409);
  }

  console.error("Unhandled API error:", error);
  return fail("Something went wrong. Please try again.", 500);
}
