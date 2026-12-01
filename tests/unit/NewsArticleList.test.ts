import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { DateTime } from "luxon";
import NewsArticleList from "../../src/components/NewsArticleList.vue";

describe("NewsArticleList", () => {
  it("renders articles with safe links, relative image paths, and favorite state", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(NewsArticleList, {
            articles: [
              {
                key: "1",
                title: "市場ニュース",
                url: "https://example.com/news/1",
                source: "Reuters",
                publishedAt: DateTime.local().minus({ minutes: 10 }),
                imageUrl: "/thumb.png",
              },
              {
                key: "2",
                title: "危険リンク",
                url: "javascript:alert(1)",
                source: "Unknown",
                publishedAt: DateTime.local().minus({ hours: 2 }),
                imageUrl: null,
              },
            ],
            favoriteSources: ["Reuters"],
            hasMore: false,
          }),
      })
    );

    expect(html).toContain("市場ニュース");
    expect(html).toContain('href="https://example.com/news/1"');
    expect(html).toContain('src="https://example.com/thumb.png"');
    expect(html).toContain("Reute");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("危険リンク");
    expect(html).not.toContain("javascript:alert(1)");
  });

  it("renders emptyText when articles are empty", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(NewsArticleList, {
            articles: [],
            emptyText: "ニュース記事はありません。",
          }),
      })
    );

    expect(html).toContain("ニュース記事はありません。");
  });
});
