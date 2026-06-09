import { getCurrentUser } from "@/lib/auth";
import { ApiError } from "@/lib/api-response";
import type { JwtPayload } from "@/types/user";

/**
 * Use inside API route handlers to enforce authentication.
 * Throws a 401 ApiError when there is no valid session, which handleApiError
 * converts into a clean response.
 */
export async function requireUser(): Promise<JwtPayload> {
  const user = await getCurrentUser();
  if (!user) {
    throw new ApiError(401, "You must be signed in to do that");
  }
  return user;
}
