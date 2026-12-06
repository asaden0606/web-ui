import { describe, expect, it } from "vitest";
import {
  collectFilterOptions,
  formatFilterOptionLabel,
  matchesRowFilter,
  normalizeFilterCellValue,
} from "../../src/utils/DataTableFilterUtils";
import type { DataTableColumn, DataTableRow } from "../../src/types/DataTable";

describe("DataTableFilterUtils", () => {
  const columns: DataTableColumn[] = [
    { key: "market", label: "市場", filterable: true },
    { key: "name", label: "銘柄名", filterable: true },
    { key: "score", label: "スコア", filterable: true },
  ];

  const rows: DataTableRow[] = [
    { key: 1, cells: { market: "東証P", name: "トヨタ", score: 100 } },
    { key: 2, cells: { market: "東証S", name: "テスト株", score: 20 } },
    { key: 3, cells: { market: "東証P", name: "ソニー", score: 5 } },
    { key: 4, cells: { market: null, name: "未分類", score: undefined } },
  ];

  it("normalizes cell values and formats blank label", () => {
    expect(normalizeFilterCellValue(null)).toBe("");
    expect(normalizeFilterCellValue(undefined)).toBe("");
    expect(normalizeFilterCellValue(Number.NEGATIVE_INFINITY)).toBe("");
    expect(normalizeFilterCellValue(Number.NaN)).toBe("");
    expect(normalizeFilterCellValue(123)).toBe("123");
    expect(formatFilterOptionLabel("")).toBe("(空白)");
    expect(formatFilterOptionLabel("東証P")).toBe("東証P");
  });

  it("matches text filter and selected value set filter", () => {
    expect(matchesRowFilter("東証P", "東証", null)).toBe(true);
    expect(matchesRowFilter("東証P", "名証", null)).toBe(false);

    const selected = new Set(["東証P", ""]);
    expect(matchesRowFilter("東証P", "", selected)).toBe(true);
    expect(matchesRowFilter("東証S", "", selected)).toBe(false);
    expect(matchesRowFilter(null, "", selected)).toBe(true);
  });

  it("collects unique sorted options respecting other column filters", () => {
    const optionsAll = collectFilterOptions(rows, columns, "score", {}, {});
    expect(optionsAll).toEqual(["5", "20", "100", ""]);

    const optionsFilteredByMarket = collectFilterOptions(
      rows,
      columns,
      "name",
      {},
      { market: new Set(["東証P"]) }
    );
    expect(optionsFilteredByMarket).toEqual(["ソニー", "トヨタ"]);
  });

  it("retains currently selected values in options even if filtered out by other columns", () => {
    const options = collectFilterOptions(
      rows,
      columns,
      "name",
      { market: "東証P" },
      { name: new Set(["テスト株"]) }
    );
    expect(options).toEqual(["ソニー", "テスト株", "トヨタ"]);
  });
});
