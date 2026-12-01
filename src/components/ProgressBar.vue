<script lang="ts" setup>
import { computed } from 'vue';

export type ProgressBarVariant =
  | 'default'
  | 'bottom'
  | 'top'
  | 'lead-bottom'
  | 'lead-top'
  | 'bottleneck'
  | 'verification';

const props = withDefaults(
  defineProps<{
    value?: number | null;
    minPercent?: number;
    variant?: ProgressBarVariant;
    size?: 'sm' | 'md';
    track?: 'subtle' | 'neutral' | 'theme1';
  }>(),
  {
    value: 0,
    minPercent: 0,
    variant: 'default',
    size: 'sm',
    track: 'subtle',
  }
);

const clampedValue = computed(() => {
  const num = Number(props.value ?? 0);
  if (!Number.isFinite(num)) return 0;
  return Math.min(100, Math.max(0, num));
});

const barWidthPercent = computed(() => {
  const min = Math.min(100, Math.max(0, props.minPercent));
  return Math.min(100, Math.max(clampedValue.value, min));
});
</script>

<template>
  <div
    class="progress-bar-bg"
    :class="[`size-${size}`, `track-${track}`]"
    role="progressbar"
    :aria-valuenow="clampedValue"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div
      class="progress-bar-fill"
      :class="`variant-${variant}`"
      :style="{ width: `${barWidthPercent}%` }"
    ></div>
  </div>
</template>

<style lang="scss" scoped>
.progress-bar-bg {
  width: 100%;
  overflow: hidden;

  &.size-sm {
    height: 8px;
    border-radius: 4px;
  }

  &.size-md {
    height: 12px;
    border-radius: 6px;
  }

  &.track-subtle {
    background-color: rgba(0, 0, 0, 0.08);
  }

  &.track-neutral {
    background-color: var(--ui-btn-neutral-bg, #f3f4f6);
  }

  &.track-theme1 {
    background-color: var(--ui-bg, #d9fad9);
  }

  .progress-bar-fill {
    height: 100%;
    border-radius: inherit;
    transition: width 0.3s ease;

    &.variant-default {
      background-color: var(--ui-primary, #974545);
    }

    &.variant-bottom {
      background-color: var(--ui-buy, red);
    }

    &.variant-top {
      background-color: var(--ui-sell, blue);
    }

    &.variant-lead-bottom {
      background-color: var(--ui-lead-bottom, #f97316);
    }

    &.variant-lead-top {
      background-color: var(--ui-lead-top, #a855f7);
    }

    &.variant-bottleneck {
      background-color: var(--ui-bg-danger, #ffc2b9);
    }

    &.variant-verification {
      background-color: var(--ui-verification-border, #f59e0b);
    }
  }
}
</style>
