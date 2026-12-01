import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import MessageCard from "../../src/components/MessageCard.vue";

describe("MessageCard", () => {
  it("renders text safely, links, metadata, attachments, and the actions slot", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            MessageCard,
            {
              author: "投稿者",
              timeLabel: "2026-12-01 12:30:00",
              text: "<script>unsafe</script> https://example.com/path",
              attachments: ["/api/image?name=file.png"],
              highlighted: true,
            },
            { actions: () => h("button", "編集") }
          ),
      })
    );

    expect(html).toContain("投稿者");
    expect(html).toContain("2026-12-01 12:30:00");
    expect(html).toContain("&lt;script&gt;unsafe&lt;/script&gt;");
    expect(html).toContain('href="https://example.com/path"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("編集");
    expect(html).toContain("file.png");
    expect(html).toContain("is-highlighted");
  });

  it("renders built-in hamburger menu when canEdit or canDelete is true", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(MessageCard, {
            author: "投稿者",
            timeLabel: "2026-12-01 12:30:00",
            text: "本文",
            canEdit: true,
            canDelete: true,
          }),
      })
    );

    expect(html).toContain("menu-hamburger");
    expect(html).toContain("メニューを開く");
  });
});
