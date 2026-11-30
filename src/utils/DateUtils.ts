import { DateTime } from "luxon";

export default class DateUtils {
  static readonly YOUBI_MAP = new Map<number, string>([
    [1, "月"],
    [2, "火"],
    [3, "水"],
    [4, "木"],
    [5, "金"],
    [6, "土"],
    [7, "日"],
  ]);

  public static getYoubi(val: number): string | undefined {
    return DateUtils.YOUBI_MAP.get(val);
  }

  static sundayFirstWeekday(date: DateTime): number {
    return date.weekday % 7;
  }

  static dateTimeText(date: DateTime): string {
    return date.toFormat("yyyy-MM-dd HH:mm:ss");
  }

  static monthDayText(date: DateTime): string {
    return `${date.month}/${date.day}`;
  }

  static paddedMonthDayText(date: DateTime): string {
    return `${String(date.month).padStart(2, "0")}/${String(date.day).padStart(2, "0")}`;
  }

  static isSameDay(a: DateTime, b: DateTime): boolean {
    return a.toISODate() === b.toISODate();
  }

  static isWeekend(date: DateTime): boolean {
    return date.weekday === 6 || date.weekday === 7;
  }

  static jpText(date: DateTime): string {
    return date.year + "年" + date.month + "月" + date.day + "日";
  }

  static jpMonthText(date: DateTime): string {
    return date.month + "月" + date.day + "日";
  }

  public static max(a: DateTime, b: DateTime): DateTime {
    return a < b ? b : a;
  }

  public static min(a: DateTime, b: DateTime): DateTime {
    return b < a ? b : a;
  }
}
