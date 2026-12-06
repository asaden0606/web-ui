import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import Ring from "../../src/components/Ring.vue";

describe("Ring", () => {
  it("renders 8 animated dots with default size", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () => h(Ring),
      })
    );

    const circleCount = (html.match(/<circle /g) ?? []).length;
    expect(circleCount).toBe(8);
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-label="読み込み中"');
    expect(html).toContain("width:40px;height:40px;color:blue");
    expect(html).not.toContain("<img");
  });

  it("applies custom size and color props", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () => h(Ring, { size: "32px", color: "#974545" }),
      })
    );

    expect(html).toContain("width:32px;height:32px");
    expect(html).toContain("color:#974545");
  });
});
