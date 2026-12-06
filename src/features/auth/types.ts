export interface AuthUser {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string | null;
}

export interface LoginRequest {
  username: string;
  password: string;
}

/** DummyJSON POST /auth/login response. */
export interface LoginResponse extends AuthUser {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

/** DummyJSON POST /users/add response (simulated - not persisted server-side). */
export interface RegisterResponse {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
}
