import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import MessageEditor from "../../src/components/MessageEditor.vue";

describe("MessageEditor", () => {
  it("renders the text editor, attachment inputs, and preview links", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            MessageEditor,
            {
              text: "本文",
              placeholder: "入力してください",
              attachments: [
                { label: "ファイル1", previewUrl: "/files/first.png" },
                { label: "ファイル2" },
              ],
            },
            {
              "text-label": () => h("label", "本文"),
              "attachments-label": () => h("label", "添付ファイル"),
            }
          ),
      })
    );

    expect(html).toContain("本文");
    expect(html).toContain('placeholder="入力してください"');
    expect(html).toContain("添付ファイル");
    expect(html).toContain("ファイル1:");
    expect(html).toContain("ファイル2:");
    expect(html).toContain('href="/files/first.png"');
    expect(html.match(/type="file"/g)).toHaveLength(2);
  });

  it("can hide attachments while retaining the text editor", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(MessageEditor, {
            text: "本文",
            attachments: [{ label: "ファイル1" }],
            showAttachments: false,
          }),
      })
    );

    expect(html).toContain("本文");
    expect(html).not.toContain('type="file"');
  });

  it("renders collapsible attachment toggle when collapsibleAttachments is true", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(MessageEditor, {
            text: "本文",
            attachments: [{ label: "ファイル1" }],
            collapsibleAttachments: true,
            attachmentToggleLabel: "ファイルを添付する",
          }),
      })
    );

    expect(html).toContain("ファイルを添付する");
    expect(html).not.toContain('type="file"');
  });
});
