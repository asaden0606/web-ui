import { describe, expect, it } from "vitest";
import { DeviationUtils } from "@/utils/DeviationUtils";

describe("DeviationUtils", () => {
  it("空配列でクラッシュせず安全値を返す", () => {
    expect(DeviationUtils.average([])).toBe(0);
    expect(DeviationUtils.standardDeviation(0, [])).toBe(0);
    expect(DeviationUtils.deviationScore(10, [])).toBe(50);
  });

  it("標準偏差0のときゼロ除算せず50を返す", () => {
    expect(DeviationUtils.standardDeviation(100, [100, 100, 100])).toBe(0);
    expect(DeviationUtils.deviationScore(100, [100, 100, 100])).toBe(50);
  });

  it("通常の偏差値計算が正しい", () => {
    expect(DeviationUtils.average([40, 60])).toBe(50);
    expect(DeviationUtils.standardDeviation(50, [40, 60])).toBe(10);
    expect(DeviationUtils.deviationScore(60, [40, 60])).toBe(60);
  });
});
