import { describe, expect, it } from "vitest";
import TypeUtils from "../../src/utils/TypeUtils";

describe("TypeUtils", () => {
  it("formats numbers to percent text with 1 decimal place", () => {
    expect(TypeUtils.toPercentText(0.1234)).toBe("12.3%");
    expect(TypeUtils.toPercentText(0)).toBe("0.0%");
    expect(TypeUtils.toPercentText(-0.055)).toBe("-5.5%");
    expect(TypeUtils.toPercentText(NaN)).toBe("");
  });

  it("formats numbers to float text with 2 decimal places", () => {
    expect(TypeUtils.toFloatText(12.3456)).toBe("12.35");
    expect(TypeUtils.toFloatText(0)).toBe("0.00");
    expect(TypeUtils.toFloatText(-3.1)).toBe("-3.10");
  });

  it("converts floating point numbers to integer using parseInt", () => {
    expect(TypeUtils.toInt(12.34)).toBe(12);
    expect(TypeUtils.toInt(99.99)).toBe(99);
    expect(TypeUtils.toInt(-5.8)).toBe(-5);
  });

  it("parses Japanese date strings into DateTime objects", () => {
    const dt = TypeUtils.jpTimeToDate("2026年10月17日");
    expect(dt).not.toBeNull();
    expect(dt?.year).toBe(2026);
    expect(dt?.month).toBe(10);
    expect(dt?.day).toBe(17);

    // Invalid format fallback
    expect(TypeUtils.jpTimeToDate("2026-10-17")).toBeNull();
    expect(TypeUtils.jpTimeToDate("2026年10月")).toBeNull();
  });
});

