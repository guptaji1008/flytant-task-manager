import { apiFetch } from "@/lib/api-client";
import type { AuthUser } from "@/types/user";
import type { LoginInput, RegisterInput } from "@/lib/validations";

export function register(input: RegisterInput) {
  return apiFetch<{ user: AuthUser }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function login(input: LoginInput) {
  return apiFetch<{ user: AuthUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function logout() {
  return apiFetch<{ success: boolean }>("/api/auth/logout", {
    method: "POST",
  });
}

export function fetchCurrentUser() {
  return apiFetch<{ user: AuthUser }>("/api/auth/me");
}
