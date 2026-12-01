import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import DataTable from "../../src/components/DataTable.vue";

describe("DataTable", () => {
  it("renders configured columns, active filter button, rows, and selection action", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(DataTable, {
            columns: [
              { key: "title", label: "タイトル", sortable: true, filterable: true },
              { key: "count", label: "件数", align: "right" },
            ],
            rows: [{ key: 12, cells: { title: "質問", count: 3 } }],
            filters: { title: "質問" },
            sortKey: "title",
            sortOrder: "desc",
            selectLabel: "詳細",
          }),
      })
    );

    expect(html).toContain("タイトル");
    expect(html).toContain('aria-label="タイトルのフィルタ"');
    expect(html).toContain("active filter-toggle-button");
    expect(html).toContain("質問");
    expect(html).toContain("3");
    expect(html).toContain("詳細");
    expect(html).toContain("↓");
  });

  it("does not render filter modal by default when no column is selected", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(DataTable, {
            columns: [{ key: "title", label: "タイトル", filterable: true }],
            rows: [{ key: 1, cells: { title: "テスト" } }],
            filters: {},
          }),
      })
    );

    expect(html).toContain('aria-label="タイトルのフィルタ"');
    expect(html).not.toContain("ui-filter-modal-backdrop");
  });

  it("renders an empty-state row spanning data and action columns", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(DataTable, {
            columns: [
              { key: "title", label: "タイトル" },
              { key: "status", label: "状態" },
            ],
            rows: [],
            emptyText: "該当するデータがありません。",
            selectLabel: "詳細",
          }),
      })
    );

    expect(html).toContain('colspan="3"');
    expect(html).toContain("該当するデータがありません。");
  });
});
