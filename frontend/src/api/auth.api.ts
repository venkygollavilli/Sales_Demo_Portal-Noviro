import api from "./axios";

export type LoginPayload = {
  username: string;
  password: string;
};

export type LoginResponse = {
  access_token: string;
  token_type: string;
  user: {
    id: string;
    username: string;
    role: string;
  };
};

export type UserResponse = {
  id: string;
  username: string;
  role: "ADMIN" | "USER";
  created_at: string;
};

export type UserCreatePayload = {
  username: string;
  password: string;
  role: "ADMIN" | "USER";
};

export const loginApi = async (
  payload: LoginPayload
): Promise<LoginResponse> => {
  const response = await api.post("/auth/login", payload);
  return response.data;
};

/**
 * Register a new user (Admin only)
 * @param data - User data (username, password, role)
 * @returns Promise with created user
 */
export const registerUser = async (
  data: UserCreatePayload
): Promise<UserResponse> => {
  const response = await api.post<UserResponse>("/auth/register", data);
  return response.data;
};

/**
 * Get list of all users (Admin only)
 * @returns Promise with list of users
 */
export const getUsers = async (): Promise<UserResponse[]> => {
  const response = await api.get<UserResponse[]>("/auth/users");
  return response.data;
};

/**
 * Delete a user by ID (Admin only)
 * @param userId - The UUID of the user to delete
 * @returns Promise with deletion confirmation message
 */
export const deleteUser = async (userId: string): Promise<{ message: string }> => {
  const response = await api.delete<{ message: string }>(`/auth/users/${userId}`);
  return response.data;
};
