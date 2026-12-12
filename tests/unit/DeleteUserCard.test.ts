import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import DeleteUserCard from "@/components/DeleteUserCard.vue";
import type { AuthService } from "@/services/AuthService";

describe("DeleteUserCard", () => {
  it("警告文と削除ボタンをレンダリングし、初期状態ではインライン確認UIを非表示にする", async () => {
    const authService = {
      getUserDataFromToken: () => ({ userId: 10, userName: "u", isAdmin: false }),
    } as unknown as AuthService;

    const html = await renderToString(
      createSSRApp({
        render: () => h(DeleteUserCard, { userId: 10, authService }),
      })
    );

    expect(html).toContain("アカウント削除");
    expect(html).toContain("ui-alert-danger");
    expect(html).not.toContain("ui-inline-confirm");
  });
});
