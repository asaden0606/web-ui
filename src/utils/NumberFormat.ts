/**
 * パーセント値（0〜100 スケール）をフォーマットする。
 */
export function formatPercent(val: number | null | undefined, digits = 1): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return "-";
  return `${val.toFixed(digits)}%`;
}

/**
 * 比率（0〜1 スケール）を 100 倍してパーセント文字列にフォーマットする。
 */
export function formatRatioPercent(val: number | null | undefined, digits = 1): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return "-";
  return `${(val * 100).toFixed(digits)}%`;
}

/**
 * 符号付きパーセント値（0〜100 スケール）をフォーマットする。
 */
export function formatSignedPercent(val: number | null | undefined, digits = 1): string {
  if (val === null || val === undefined || !Number.isFinite(val)) return "-";
  const sign = val > 0 ? "+" : "";
  return `${sign}${val.toFixed(digits)}%`;
}
