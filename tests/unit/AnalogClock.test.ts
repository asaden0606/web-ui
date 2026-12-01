import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { DateTime, Duration } from "luxon";
import AnalogClock from "../../src/components/AnalogClock.vue";

describe("AnalogClock", () => {
  it("renders digital time, trading hours arc, and open status", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () =>
          h(AnalogClock, {
            date: DateTime.fromObject({ year: 2026, month: 12, day: 1, hour: 10, minute: 30, second: 45 }),
            openTime: Duration.fromObject({ hours: 9, minutes: 0 }),
            closeTime: Duration.fromObject({ hours: 15, minutes: 0 }),
            isOpen: true,
            marketName: "東証",
            size: 180,
          }),
      })
    );

    expect(html).toContain("10:30:45");
    expect(html).toContain('aria-label="東証の時計"');
    expect(html).toContain("width:180px;height:180px");
    expect(html).toContain("is-open trading-arc");
    expect(html).toContain("open status-dot");
  });
});
