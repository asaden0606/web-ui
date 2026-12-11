import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthService } from "@/services/AuthService";

function createFakeJwt(payload: Record<string, unknown>): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${header}.${body}.signature`;
}

describe("AuthService", () => {
  const store = new Map<string, string>();
  const dispatchEvent = vi.fn();

  beforeEach(() => {
    store.clear();
    dispatchEvent.mockClear();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
      clear: () => store.clear(),
    });
    vi.stubGlobal("window", { dispatchEvent });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("parseJwt: 不正フォーマットのトークンでnullを返す", () => {
    const auth = new AuthService();
    expect(auth.parseJwt("invalid-token")).toBeNull();
    expect(auth.parseJwt("only.two")).toBeNull();
  });

  it("isTokenValid / getUserDataFromToken: 有効・期限切れトークンを判定する", () => {
    const auth = new AuthService();
    expect(auth.isTokenValid()).toBe(false);
    expect(auth.getUserDataFromToken()).toBeUndefined();

    const futureExp = Math.floor(Date.now() / 1000) + 3600;
    localStorage.setItem(
      "token",
      createFakeJwt({ userName: "tester", userId: 42, isAdmin: true, exp: futureExp })
    );
    expect(auth.isTokenValid()).toBe(true);
    expect(auth.getUserDataFromToken()).toEqual({
      userName: "tester",
      userId: 42,
      isAdmin: true,
    });

    const pastExp = Math.floor(Date.now() / 1000) - 60;
    localStorage.setItem("token", createFakeJwt({ exp: pastExp }));
    expect(auth.isTokenValid()).toBe(false);
  });

  it("clearSession: localStorageのtokenを削除しauth-changedイベントを発火する", () => {
    const auth = new AuthService();
    localStorage.setItem("token", "dummy.token.value");

    auth.clearSession();

    expect(localStorage.getItem("token")).toBeNull();
    expect(dispatchEvent).toHaveBeenCalledTimes(1);
    expect(dispatchEvent.mock.calls[0][0].type).toBe("auth-changed");
  });
});
