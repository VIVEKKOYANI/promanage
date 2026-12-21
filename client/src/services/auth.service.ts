
import { api, setAccessToken } from "./api";

import type {
  ApiResponse,
  AuthResponse,
  LoginCredentials,
} from "../types/auth.types";

export const loginApi = async (
  credentials: LoginCredentials
): Promise<AuthResponse> => {
  const response = await api.post<ApiResponse<AuthResponse>>(
    "/auth/login",
    credentials
  );

  const authData = response.data.data;

  setAccessToken(authData.accessToken);

  return authData;
};

export const refreshApi = async (): Promise<AuthResponse> => {
  const response = await api.post<ApiResponse<AuthResponse>>(
    "/auth/refresh"
  );

  const authData = response.data.data;

  setAccessToken(authData.accessToken);

  return authData;
};

export const logoutApi = async (): Promise<void> => {
  try {
    await api.post("/auth/logout");
  } finally {
    setAccessToken(null);
  }
};
