export enum UserRole {
  EMPLOYEE = 'employee',
  HRD_ADMIN = 'hrd_admin',
}

export interface User {
  id: number;
  username: string;
  role: UserRole;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}
