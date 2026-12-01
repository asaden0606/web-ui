export type DataTableSortOrder = "asc" | "desc";

export type DataTableCellValue = string | number | boolean | null | undefined;

export interface DataTableColumn {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  filterable?: boolean;
  filtered?: boolean;
  headerClass?: string;
  cellClass?: string;
}

export interface DataTableRow<T = unknown> {
  key: string | number;
  cells: Record<string, DataTableCellValue>;
  rowClass?: string | Record<string, boolean> | Array<string | Record<string, boolean>>;
  cellClasses?: Record<string, string | Record<string, boolean>>;
  raw?: T;
}
