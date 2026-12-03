import { describe, expect, it, vi } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import ConfirmModal from "../../src/components/ConfirmModal.vue";

vi.mock("vue-final-modal", () => ({
  useVfm: () => ({
    openedModals: [],
    open: vi.fn(),
    close: vi.fn(),
  }),
  VueFinalModal: {
    name: "VueFinalModal",
    props: ["modalId", "reserveScrollBarGap"],
    setup(_props: unknown, { slots }: { slots: { default?: () => unknown } }) {
      return () => h("div", { class: "vfm-stub" }, slots.default?.());
    },
  },
}));

const renderConfirmModal = (props: Record<string, unknown>) => {
  const app = createSSRApp({
    render: () => h(ConfirmModal, props),
  });
  return renderToString(app);
};

describe("ConfirmModal", () => {
  it("renders title, text, and button labels from props", async () => {
    const html = await renderConfirmModal({
      name: "favorite-remove-confirm",
      title: "お気に入り解除の確認",
      text: "テスト銘柄 をお気に入りから解除しますか？\n（登録した設定も削除されます）",
      okText: "解除する",
      cancelText: "戻る",
      isDanger: true,
    });

    expect(html).toContain("お気に入り解除の確認");
    expect(html).toContain("テスト銘柄 をお気に入りから解除しますか？");
    expect(html).toContain("（登録した設定も削除されます）");
    expect(html).toContain("is-danger");
    expect(html).toContain("解除する");
    expect(html).toContain("戻る");
  });

  it("uses default labels when optional props are omitted", async () => {
    const html = await renderConfirmModal({
      text: "実行しますか？",
    });

    expect(html).toContain("確認");
    expect(html).toContain("実行しますか？");
    expect(html).toContain("キャンセル");
    expect(html).toContain("OK");
    expect(html).not.toContain("is-danger");
  });
});
