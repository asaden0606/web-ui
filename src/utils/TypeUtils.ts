import { DateTime } from "luxon";

//型変換を行うクラス
export default class TypeUtils {
  public static toPercentText(val: number): string {
    return val || val === 0
      ? String((val * 100).toFixed(1)) + "%"
      : "";
  }

  public static toFloatText(val: number): string {
    return val || val === 0 ? String(val.toFixed(2)) : "";
  }

  public static toInt(val: number): number {
    return parseInt(String(val));
  }

  public static jpTimeToDate(val: string): DateTime | null {
    const years = val.split("年");
    if (years.length <= 1) {
      return null;
    }
    const year = years[0];
    const months = years[1].split("月");
    if (months.length <= 1) {
      return null;
    }
    const month = months[0];
    const days = months[1].split("日");
    if (days.length <= 1) {
      return null;
    }
    const day = days[0];

    return DateTime.local(Number(year), Number(month), Number(day));
  }
}
