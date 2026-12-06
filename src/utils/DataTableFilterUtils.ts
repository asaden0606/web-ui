import type {
  DataTableCellValue,
  DataTableColumn,
  DataTableRow,
} from "../types/DataTable";

/**
 * セル値をフィルタ比較・選択肢キー用の文字列へ正規化する。
 */
export function normalizeFilterCellValue(value: DataTableCellValue): string {
  if (value === null || value === undefined) {
    return "";
  }
  if (typeof value === "number" && !Number.isFinite(value)) {
    return "";
  }
  return String(value);
}

/**
 * フィルタ選択肢の表示ラベルを返す（空文字は "(空白)"）。
 */
export function formatFilterOptionLabel(normalizedValue: string): string {
  return normalizedValue === "" ? "(空白)" : normalizedValue;
}

/**
 * 1セルがテキストフィルタまたは選択値セットの条件に一致するか判定する。
 */
export function matchesRowFilter(
  cellValue: DataTableCellValue,
  textFilter: string,
  selectedValues?: Set<string> | null
): boolean {
  const normalized = normalizeFilterCellValue(cellValue);
  if (selectedValues != null) {
    return selectedValues.has(normalized);
  }
  const keyword = textFilter.trim().toLowerCase();
  if (!keyword) {
    return true;
  }
  return normalized.toLowerCase().includes(keyword);
}

/**
 * 対象列以外のフィルタを適用した行から、対象列のユニークな選択肢一覧をソート済みで抽出する。
 */
export function collectFilterOptions(
  rows: DataTableRow[],
  columns: DataTableColumn[],
  targetKey: string,
  textFilters: Record<string, string>,
  valueFilters: Record<string, Set<string> | null>
): string[] {
  const values = new Set<string>();

  for (const row of rows) {
    const matchesOtherColumns = columns.every((col) => {
      if (!col.filterable || col.key === targetKey) {
        return true;
      }
      return matchesRowFilter(
        row.cells[col.key],
        textFilters[col.key] ?? "",
        valueFilters[col.key]
      );
    });
    if (matchesOtherColumns) {
      values.add(normalizeFilterCellValue(row.cells[targetKey]));
    }
  }

  const currentSelected = valueFilters[targetKey];
  if (currentSelected) {
    for (const selected of currentSelected) {
      values.add(selected);
    }
  }

  return Array.from(values).sort((a, b) => {
    if (a === "" && b === "") return 0;
    if (a === "") return 1;
    if (b === "") return -1;

    const numA = Number(a);
    const numB = Number(b);
    if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
      return numA - numB;
    }
    return a.localeCompare(b, "ja");
  });
}
