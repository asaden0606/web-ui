import type { DateTime } from "luxon";

export interface Users {
  userId: number;
  userName: string;
  passwordHash: string;
  email: string;
  isAdmin: boolean;
  isNormal: boolean;
  remaingTime: number;
}

export interface AdminUserListItem {
  userId: number;
  userName: string;
  role: string;
  email: string;
}

export interface AutoLoginResponse {
  users: Users;
  expireDate: DateTime;
  token: string;
}

export interface HasResponse {
  users: Users;
  login: boolean;
  expireDate: DateTime;
}

export interface LoginResponse {
  users: Users;
  expireDate: DateTime;
  token: string;
}

export interface LogoutResponse {}

export interface ProfileResponse {
  userId: number;
  userName: string;
  email: string;
  isAdmin: boolean;
}

export interface Signup {
  signupKey: string;
  email: string;
  createdAt: DateTime;
  enabled: boolean;
}

export interface ResetPasswordInfoResponse extends Signup {}

export interface SignupCreate2Response {
  users: Users;
  expireDate: DateTime;
  token: string;
}

export interface SignupInfoResponse extends Signup {}

export interface UserData {
  userName: string;
  userId?: number;
  isAdmin: boolean;
}
