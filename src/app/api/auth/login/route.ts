import { NextRequest } from "next/server";
import { loginSchema } from "@/lib/validations";
import { loginUser } from "@/services/auth-service";
import { setAuthCookie } from "@/lib/auth";
import { ok, handleApiError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = loginSchema.parse(body);

    const { user, token } = await loginUser(input);
    await setAuthCookie(token);

    return ok({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
