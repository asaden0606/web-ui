import { describe, expect, it } from "vitest";
import { DateTime } from "luxon";
import { formatDateLabel, toDateText } from "@/utils/DateText";

describe("DateText", () => {
  it("toDateText: JSTローカル00:00:00のDateでもUTC変換で1日ズレない", () => {
    const jstMidnight = DateTime.fromISO("2026-12-12T00:00:00", {
      zone: "Asia/Tokyo",
    }).toJSDate();
    expect(toDateText(jstMidnight)).toBe("2026-12-12");
  });

  it("toDateText: DateTimeや文字列を正しく処理する", () => {
    const dt = DateTime.fromISO("2026-12-12", { zone: "Asia/Tokyo" });
    expect(toDateText(dt)).toBe("2026-12-12");
    expect(toDateText("2026-12-12")).toBe("2026-12-12");
    expect(toDateText(null)).toBe("");
    expect(toDateText(undefined)).toBe("");
  });

  it("formatDateLabel: 日付のみと時刻ありをJST基準で整形する", () => {
    const dtDateOnly = DateTime.fromISO("2026-12-12", { zone: "Asia/Tokyo" });
    expect(formatDateLabel(dtDateOnly)).toBe("2026-12-12");

    const dtWithTime = DateTime.fromISO("2026-12-12T09:15:30", {
      zone: "Asia/Tokyo",
    });
    expect(formatDateLabel(dtWithTime)).toBe("2026-12-12 09:15:30");

    expect(formatDateLabel("")).toBe("-");
    expect(formatDateLabel(null, "N/A")).toBe("N/A");
  });
});
