import { getCurrentUser } from "@/lib/auth";
import { ok, fail, handleApiError } from "@/lib/api-response";

export async function GET() {
  try {
    const current = await getCurrentUser();
    if (!current) {
      return fail("Not authenticated", 401);
    }

    return ok({
      user: {
        id: current.sub,
        name: current.name,
        email: current.email,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
