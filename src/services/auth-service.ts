import { connectToDatabase } from "@/lib/db";
import { ApiError } from "@/lib/api-response";
import { hashPassword, verifyPassword, signToken } from "@/lib/auth";
import { User } from "@/models/User";
import type { RegisterInput, LoginInput } from "@/lib/validations";
import type { AuthUser } from "@/types/user";

interface AuthResult {
  user: AuthUser;
  token: string;
}

export async function registerUser(input: RegisterInput): Promise<AuthResult> {
  await connectToDatabase();

  const existing = await User.findOne({ email: input.email });
  if (existing) {
    throw new ApiError(409, "An account with that email already exists");
  }

  const password = await hashPassword(input.password);
  const created = await User.create({
    name: input.name,
    email: input.email,
    password,
  });

  const user: AuthUser = {
    id: created._id.toString(),
    name: created.name,
    email: created.email,
  };

  const token = await signToken({
    sub: user.id,
    email: user.email,
    name: user.name,
  });

  return { user, token };
}

export async function loginUser(input: LoginInput): Promise<AuthResult> {
  await connectToDatabase();

  // password has select:false, so explicitly select it for verification.
  const found = await User.findOne({ email: input.email }).select("+password");
  if (!found) {
    throw new ApiError(401, "Invalid email or password");
  }

  const valid = await verifyPassword(input.password, found.password);
  if (!valid) {
    throw new ApiError(401, "Invalid email or password");
  }

  const user: AuthUser = {
    id: found._id.toString(),
    name: found.name,
    email: found.email,
  };

  const token = await signToken({
    sub: user.id,
    email: user.email,
    name: user.name,
  });

  return { user, token };
}
