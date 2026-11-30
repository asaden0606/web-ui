import { describe, expect, it } from "vitest";
import { DateTime } from "luxon";
import DateUtils from "../../src/utils/DateUtils";

describe("DateUtils", () => {
  it("converts day-of-week numbers to Japanese weekday names", () => {
    expect(DateUtils.getYoubi(1)).toBe("月");
    expect(DateUtils.getYoubi(5)).toBe("金");
    expect(DateUtils.getYoubi(6)).toBe("土");
    expect(DateUtils.getYoubi(7)).toBe("日");
    expect(DateUtils.getYoubi(0)).toBeUndefined();
  });

  it("calculates sunday-first weekday (0 for Sunday, 1 for Monday, etc.)", () => {
    // 2026-10-18 is Sunday (luxon weekday = 7, 7 % 7 = 0)
    const sunday = DateTime.fromISO("2026-10-18");
    expect(DateUtils.sundayFirstWeekday(sunday)).toBe(0);

    // 2026-10-19 is Monday (luxon weekday = 1, 1 % 7 = 1)
    const monday = DateTime.fromISO("2026-10-19");
    expect(DateUtils.sundayFirstWeekday(monday)).toBe(1);

    // 2026-10-24 is Saturday (luxon weekday = 6, 6 % 7 = 6)
    const saturday = DateTime.fromISO("2026-10-24");
    expect(DateUtils.sundayFirstWeekday(saturday)).toBe(6);
  });

  it("formats date to standard datetime string", () => {
    const dt = DateTime.fromISO("2026-05-03T14:30:25");
    expect(DateUtils.dateTimeText(dt)).toBe("2026-05-03 14:30:25");
  });

  it("formats date to month/day string without padding", () => {
    const dt = DateTime.fromISO("2026-04-05");
    expect(DateUtils.monthDayText(dt)).toBe("4/5");
  });

  it("formats date to month/day string with zero-padding", () => {
    const dt = DateTime.fromISO("2026-04-05");
    expect(DateUtils.paddedMonthDayText(dt)).toBe("04/05");
  });

  it("determines if two DateTime instances represent the same day", () => {
    const a = DateTime.fromISO("2026-10-17T09:00:00");
    const b = DateTime.fromISO("2026-10-17T23:59:59");
    const c = DateTime.fromISO("2026-10-18T00:00:00");

    expect(DateUtils.isSameDay(a, b)).toBe(true);
    expect(DateUtils.isSameDay(a, c)).toBe(false);
  });

  it("determines weekends (Saturday and Sunday)", () => {
    const friday = DateTime.fromISO("2026-10-16");
    const saturday = DateTime.fromISO("2026-10-17");
    const sunday = DateTime.fromISO("2026-10-18");
    const monday = DateTime.fromISO("2026-10-19");

    expect(DateUtils.isWeekend(friday)).toBe(false);
    expect(DateUtils.isWeekend(saturday)).toBe(true);
    expect(DateUtils.isWeekend(sunday)).toBe(true);
    expect(DateUtils.isWeekend(monday)).toBe(false);
  });

  it("formats date in Japanese kanji notation", () => {
    const dt = DateTime.fromISO("2026-01-09");
    expect(DateUtils.jpText(dt)).toBe("2026年1月9日");
    expect(DateUtils.jpMonthText(dt)).toBe("1月9日");
  });

  it("compares dates with min and max", () => {
    const early = DateTime.fromISO("2026-01-01");
    const late = DateTime.fromISO("2026-12-31");

    expect(DateUtils.max(early, late)).toEqual(late);
    expect(DateUtils.min(early, late)).toEqual(early);
  });
});

