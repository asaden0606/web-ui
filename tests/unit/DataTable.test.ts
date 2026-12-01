import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import DataTable from "../../src/components/DataTable.vue";

describe("DataTable", () => {
  it("renders configured columns, active filter button, sort indicator, rows, and selection action", async () => {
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
    expect(html).toContain("sort-icon");
    expect(html).toContain("質問");
    expect(html).toContain("3");
    expect(html).toContain("詳細");
  });

  it("supports clientSide initial sort and custom cell/action slots", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(
            DataTable,
            {
              columns: [
                { key: "id", label: "ID", sortable: true },
                { key: "name", label: "名前_英語", filterable: true },
              ],
              rows: [
                { key: 1, cells: { id: 1, name: "Alpha" }, rowClass: "favorite" },
                { key: 2, cells: { id: 2, name: "Beta" } },
              ],
              clientSide: true,
              defaultSortKey: "id",
              defaultSortOrder: "desc",
            },
            {
              cell: ({ value }: { value: unknown }) => h("strong", String(value)),
            }
          ),
      })
    );

    const betaIndex = html.indexOf("Beta");
    const alphaIndex = html.indexOf("Alpha");
    expect(betaIndex).toBeGreaterThan(-1);
    expect(alphaIndex).toBeGreaterThan(betaIndex);
    expect(html).toContain("<strong>Beta</strong>");
    expect(html).toContain("favorite");
    expect(html).toContain("<br");
    expect(html).toContain("英語");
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
