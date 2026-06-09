import { clearAuthCookie } from "@/lib/auth";
import { ok, handleApiError } from "@/lib/api-response";

export async function POST() {
  try {
    await clearAuthCookie();
    return ok({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
