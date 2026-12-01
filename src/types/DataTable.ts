export type DataTableCellValue = string | number | null;
export type DataTableSortOrder = "asc" | "desc";

export interface DataTableColumn {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  filterable?: boolean;
}

export interface DataTableRow {
  key: string | number;
  cells: Record<string, DataTableCellValue>;
}
