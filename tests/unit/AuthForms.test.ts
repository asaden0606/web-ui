import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import AuthLoginForm from "../../src/components/AuthLoginForm.vue";
import AuthEmailForm from "../../src/components/AuthEmailForm.vue";
import AuthPasswordSetForm from "../../src/components/AuthPasswordSetForm.vue";

describe("Auth forms", () => {
  it("renders AuthLoginForm with title, inputs, error message, and footer slot", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            AuthLoginForm,
            {
              title: "Ku29",
              errorMessage: "認証に失敗しました",
            },
            {
              footer: () => h("a", { href: "/auth/reset_password" }, "パスワードのリセット"),
            }
          ),
      })
    );

    expect(html).toContain("Ku29");
    expect(html).toContain("Eメール");
    expect(html).toContain("パスワード");
    expect(html).toContain("認証に失敗しました");
    expect(html).toContain("パスワードのリセット");
  });

  it("renders AuthEmailForm with optional confirmation field", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(AuthEmailForm, {
            requireConfirm: true,
            emailLabel: "メールアドレス",
            confirmLabel: "メールアドレス(確認)",
          }),
      })
    );

    expect(html).toContain("メールアドレス");
    expect(html).toContain("メールアドレス(確認)");
  });

  it("renders AuthPasswordSetForm with readonly email and optional userName", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(AuthPasswordSetForm, {
            title: "新規登録",
            email: "user@example.com",
            showUserName: true,
          }),
      })
    );

    expect(html).toContain("新規登録");
    expect(html).toContain("ユーザー名");
    expect(html).toContain("user@example.com");
    expect(html).toContain("readonly");
    expect(html).toContain("パスワード(確認)");
  });
});
