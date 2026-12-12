import ServiceBase from "./ServiceBase";
import type {
  AutoLoginResponse,
  HasResponse,
  LoginResponse,
  LogoutResponse,
  ProfileResponse,
  ResetPasswordInfoResponse,
  SignupCreate2Response,
  SignupInfoResponse,
  UserData,
} from "../types/auth";

export interface JwtPayload {
  userName?: string;
  userId?: number | string;
  isAdmin?: boolean;
  exp?: number;
  [key: string]: unknown;
}

export class AuthService extends ServiceBase {
  public isTokenValid(): boolean {
    const token = localStorage.getItem("token");
    if (!token) {
      return false;
    }
    const payload = this.parseJwt(token);
    if (!payload || typeof payload.exp !== "number") {
      return false;
    }
    if (payload.exp * 1000 <= Date.now()) {
      return false;
    }
    return true;
  }

  public getUserDataFromToken(): UserData | undefined {
    const token = localStorage.getItem("token");
    if (!token) {
      return undefined;
    }

    const payload = this.parseJwt(token);
    if (!payload) {
      return undefined;
    }

    return {
      userName: payload.userName || "",
      userId: payload.userId ? Number(payload.userId) : undefined,
      isAdmin: payload.isAdmin ?? false,
    };
  }

  parseJwt(token: string): JwtPayload | null {
    try {
      const parts = token.split(".");
      if (parts.length !== 3) {
        return null;
      }
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      const parsed: unknown = JSON.parse(jsonPayload);
      return parsed && typeof parsed === "object" ? (parsed as JwtPayload) : null;
    } catch {
      return null;
    }
  }

  async login(email: string, password: string) {
    return this.post<LoginResponse>("auth/login", {
      email,
      password,
    });
  }

  public clearSession(): void {
    localStorage.removeItem("token");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("auth-changed"));
    }
  }

  async logout() {
    try {
      await this.post<LogoutResponse>("auth/logout", {});
    } finally {
      this.clearSession();
    }
  }

  async resetPassswordInfo(key: string) {
    return this.getParam<ResetPasswordInfoResponse>("auth/reset_password/getInfo", { key });
  }

  async signupInfo(key: string) {
    return this.getParam<SignupInfoResponse>("auth/signup/getInfo", { key });
  }

  async signupCreate2(userName: string, key: string, password: string) {
    return this.post<SignupCreate2Response>("auth/signup/create2", {
      key,
      password,
      userName,
    });
  }

  async autoLogin(userId: number, passwordHash: string) {
    return this.postWithParams<AutoLoginResponse>("auth/auto_login", {
      userId,
      passwordHash,
    });
  }

  async signupCreate1(emailAddress: string) {
    return this.postWithParams("auth/signup/create1", {
      emailAddress,
    });
  }

  async resetPasswordCreate1(emailAddress: string) {
    return this.postWithParams("auth/reset_password/create1", {
      emailAddress,
    });
  }

  async resetPassword2(key: string, password: string) {
    return this.post("auth/reset_password/create2", {
      key,
      password,
    });
  }

  async editUser(userId: number, userName: string, email: string, isAdmin: boolean) {
    return this.post("setting/users/edit_user", {
      userId,
      userName,
      email,
      isAdmin,
    });
  }

  async getProfile(userId: number) {
    return this.getParam<ProfileResponse>("auth/profile", { userId });
  }

  async editPassword(userId: number, password: string) {
    return this.post("setting/users/edit_password", {
      userId,
      password,
    });
  }

  async deleteUser(userId: number) {
    return this.post("setting/users/delete_user", {
      deletedUserId: userId,
    });
  }

  async has() {
    return this.get<HasResponse>("auth/has");
  }
}
