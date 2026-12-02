import type { BBSListItem } from "../types/bbs";
import { formatDateLabel } from "./DateText";

export const DEFAULT_BBS_KIND_LABELS: Readonly<Record<string, string>> = {
  bug: "バグ",
  request: "要望",
  question: "質問",
};

export const DEFAULT_BBS_STATUS_LABELS: Readonly<Record<string, string>> = {
  active: "アクティブ",
  close: "解決済み",
};

const getDisplayValue = (
  thread: BBSListItem,
  key: string,
  kindLabels: Readonly<Record<string, string>>,
  statusLabels: Readonly<Record<string, string>>
): string => {
  switch (key) {
    case "threadId":
      return String(thread.threadId);
    case "title":
      return thread.title;
    case "requestKind":
      return kindLabels[thread.requestKind] ?? thread.requestKind;
    case "status":
      return statusLabels[thread.status] ?? thread.status;
    case "resNum":
      return thread.resNum === null ? "" : String(thread.resNum);
    case "userName":
      return thread.userName ?? "";
    case "updateTime":
      return formatDateLabel(thread.updateTime, "");
    default:
      return "";
  }
};

const getSortValue = (thread: BBSListItem, key: keyof BBSListItem): string | number | null => {
  if (key === "updateTime") {
    return thread.updateTime?.toMillis() ?? null;
  }
  const value = thread[key];
  return typeof value === "number" || typeof value === "string" ? value : null;
};

export const sortAndFilterBbsThreads = (
  threads: readonly BBSListItem[],
  filters: Readonly<Record<string, string>>,
  sortKey: keyof BBSListItem,
  sortOrder: "asc" | "desc",
  kindLabels: Readonly<Record<string, string>> = DEFAULT_BBS_KIND_LABELS,
  statusLabels: Readonly<Record<string, string>> = DEFAULT_BBS_STATUS_LABELS
): BBSListItem[] => {
  const filtered = threads.filter((thread) =>
    Object.entries(filters).every(([key, rawFilter]) => {
      const filter = rawFilter.trim().toLocaleLowerCase();
      return (
        !filter ||
        getDisplayValue(thread, key, kindLabels, statusLabels).toLocaleLowerCase().includes(filter)
      );
    })
  );

  const direction = sortOrder === "asc" ? 1 : -1;
  return filtered.sort((left, right) => {
    const leftValue = getSortValue(left, sortKey);
    const rightValue = getSortValue(right, sortKey);
    if (leftValue === null) return rightValue === null ? 0 : 1;
    if (rightValue === null) return -1;
    if (typeof leftValue === "number" && typeof rightValue === "number") {
      return (leftValue - rightValue) * direction;
    }
    return (
      String(leftValue).localeCompare(String(rightValue), "ja", {
        numeric: true,
        sensitivity: "base",
      }) * direction
    );
  });
};
