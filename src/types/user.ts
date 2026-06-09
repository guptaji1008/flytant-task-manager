export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthSession {
  user: AuthUser;
}

/** Payload embedded in the signed JWT. */
export interface JwtPayload {
  sub: string; // user id
  email: string;
  name: string;
}
