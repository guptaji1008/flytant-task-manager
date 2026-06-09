import { NextRequest } from "next/server";
import { registerSchema } from "@/lib/validations";
import { registerUser } from "@/services/auth-service";
import { setAuthCookie } from "@/lib/auth";
import { ok, handleApiError } from "@/lib/api-response";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const input = registerSchema.parse(body);

    const { user, token } = await registerUser(input);
    await setAuthCookie(token);

    return ok({ user }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
