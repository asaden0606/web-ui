<script lang="ts" setup>
import { computed } from "vue";
import type { DateTime, Duration } from "luxon";

const p = withDefaults(
  defineProps<{
    date: DateTime;
    openTime?: Duration;
    closeTime?: Duration;
    isOpen?: boolean;
    marketName?: string;
    size?: number;
  }>(),
  {
    openTime: undefined,
    closeTime: undefined,
    isOpen: false,
    marketName: "",
    size: 160,
  }
);

const hourAngle = computed(() => {
  const h = p.date.hour % 12;
  const m = p.date.minute;
  const s = p.date.second;
  return (h + m / 60 + s / 3600) * 30;
});

const minuteAngle = computed(() => {
  const m = p.date.minute;
  const s = p.date.second;
  return (m + s / 60) * 6;
});

const secondAngle = computed(() => {
  return p.date.second * 6;
});

const digitalTime = computed(() => {
  return p.date.toFormat("HH:mm:ss");
});

interface ClockNumber {
  num: number;
  x: number;
  y: number;
}

const clockNumbers = computed<ClockNumber[]>(() => {
  const res: ClockNumber[] = [];
  const r = 68;
  for (let i = 1; i <= 12; i++) {
    const rad = ((i * 30 - 90) * Math.PI) / 180;
    res.push({
      num: i,
      x: 100 + r * Math.cos(rad),
      y: 100 + r * Math.sin(rad),
    });
  }
  return res;
});

interface TickMark {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  isMajor: boolean;
}

const tickMarks = computed<TickMark[]>(() => {
  const res: TickMark[] = [];
  for (let i = 0; i < 60; i++) {
    const isMajor = i % 5 === 0;
    const rOuter = 88;
    const rInner = isMajor ? 80 : 84;
    const rad = ((i * 6 - 90) * Math.PI) / 180;
    res.push({
      x1: 100 + rInner * Math.cos(rad),
      y1: 100 + rInner * Math.sin(rad),
      x2: 100 + rOuter * Math.cos(rad),
      y2: 100 + rOuter * Math.sin(rad),
      isMajor,
    });
  }
  return res;
});

const tradingHoursArc = computed(() => {
  if (!p.openTime || !p.closeTime) return "";
  const startDeg = ((p.openTime.hours % 12) + p.openTime.minutes / 60) * 30;
  const endDeg = ((p.closeTime.hours % 12) + p.closeTime.minutes / 60) * 30;
  const diff = (endDeg - startDeg + 360) % 360;
  if (diff === 0) return "";

  const cx = 100;
  const cy = 100;
  const rIn = 81;
  const rOut = 88;
  const largeArc = diff > 180 ? 1 : 0;

  const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const sRad = toRad(startDeg);
  const eRad = toRad(endDeg);

  const x1Out = cx + rOut * Math.cos(sRad);
  const y1Out = cy + rOut * Math.sin(sRad);
  const x2Out = cx + rOut * Math.cos(eRad);
  const y2Out = cy + rOut * Math.sin(eRad);

  const x1In = cx + rIn * Math.cos(sRad);
  const y1In = cy + rIn * Math.sin(sRad);
  const x2In = cx + rIn * Math.cos(eRad);
  const y2In = cy + rIn * Math.sin(eRad);

  return [
    `M ${x1Out.toFixed(2)} ${y1Out.toFixed(2)}`,
    `A ${rOut} ${rOut} 0 ${largeArc} 1 ${x2Out.toFixed(2)} ${y2Out.toFixed(2)}`,
    `L ${x2In.toFixed(2)} ${y2In.toFixed(2)}`,
    `A ${rIn} ${rIn} 0 ${largeArc} 0 ${x1In.toFixed(2)} ${y1In.toFixed(2)}`,
    "Z",
  ].join(" ");
});
</script>

<template>
  <div
    class="analog-clock-wrapper"
    :aria-label="marketName ? `${marketName}の時計` : 'アナログ時計'"
  >
    <svg
      class="analog-clock-svg"
      viewBox="0 0 200 200"
      :style="{ width: `${size}px`, height: `${size}px` }"
    >
      <circle cx="100" cy="100" r="92" class="clock-face" />
      <circle cx="100" cy="100" r="92" class="clock-rim" />

      <path
        v-if="tradingHoursArc"
        :d="tradingHoursArc"
        class="trading-arc"
        :class="{ 'is-open': isOpen }"
      />

      <line
        v-for="(tick, idx) in tickMarks"
        :key="idx"
        :x1="tick.x1"
        :y1="tick.y1"
        :x2="tick.x2"
        :y2="tick.y2"
        class="tick-line"
        :class="{ 'tick-major': tick.isMajor }"
      />

      <text
        v-for="item in clockNumbers"
        :key="item.num"
        :x="item.x"
        :y="item.y"
        class="clock-num"
        :class="{ 'num-cardinal': item.num % 3 === 0 }"
      >
        {{ item.num }}
      </text>

      <circle
        cx="100"
        cy="45"
        r="3"
        class="status-dot"
        :class="{ open: isOpen }"
      />

      <line
        x1="100"
        y1="106"
        x2="100"
        y2="54"
        class="hand hour-hand"
        :transform="`rotate(${hourAngle}, 100, 100)`"
      />

      <line
        x1="100"
        y1="110"
        x2="100"
        y2="32"
        class="hand minute-hand"
        :transform="`rotate(${minuteAngle}, 100, 100)`"
      />

      <line
        x1="100"
        y1="116"
        x2="100"
        y2="24"
        class="hand second-hand"
        :transform="`rotate(${secondAngle}, 100, 100)`"
      />

      <circle cx="100" cy="100" r="4.5" class="center-cap" />
      <circle cx="100" cy="100" r="1.8" class="center-inner" />
    </svg>

    <div class="digital-time-display">
      <span class="digital-time">{{ digitalTime }}</span>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.analog-clock-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 0.3em 0;
  user-select: none;

  .analog-clock-svg {
    filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.08));
    display: block;
  }

  .clock-face {
    fill: var(--ui-clock-face-bg, var(--ui-bg-sub, #eeffee));
  }

  .clock-rim {
    fill: none;
    stroke: var(--ui-border, #cccccc);
    stroke-width: 2.5;
  }

  .trading-arc {
    fill: var(--ui-clock-arc-bg, rgba(165, 214, 167, 0.35));
    stroke: none;
    transition: fill 0.3s ease;

    &.is-open {
      fill: var(--ui-clock-arc-open-bg, rgba(46, 125, 50, 0.45));
    }
  }

  .tick-line {
    stroke: var(--ui-text-sub, #666666);
    stroke-width: 1;
    stroke-linecap: round;

    &.tick-major {
      stroke: var(--ui-text, #333333);
      stroke-width: 1.8;
    }
  }

  .clock-num {
    text-anchor: middle;
    dominant-baseline: central;
    font-size: 11px;
    font-weight: 500;
    fill: var(--ui-text-sub, #666666);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;

    &.num-cardinal {
      font-weight: 700;
      font-size: 12px;
      fill: var(--ui-text, #333333);
    }
  }

  .status-dot {
    fill: var(--ui-border, #cccccc);
    transition: fill 0.2s ease;

    &.open {
      fill: var(--ui-clock-open-color, #2e7d32);
    }
  }

  .hand {
    stroke-linecap: round;
  }

  .hour-hand {
    stroke: var(--ui-text, #333333);
    stroke-width: 3.8;
  }

  .minute-hand {
    stroke: var(--ui-text, #333333);
    stroke-width: 2.2;
  }

  .second-hand {
    stroke: var(--ui-primary, #e53935);
    stroke-width: 1.2;
  }

  .center-cap {
    fill: var(--ui-primary, #e53935);
  }

  .center-inner {
    fill: var(--ui-bg, #ffffff);
  }

  .digital-time-display {
    margin-top: 4px;
    line-height: 1.2;

    .digital-time {
      font-size: 0.95rem;
      font-weight: 600;
      color: var(--ui-text, #333333);
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.05em;
    }
  }
}
</style>
