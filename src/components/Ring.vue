<script lang="ts" setup>
withDefaults(
  defineProps<{
    size?: string;
    color?: string;
  }>(),
  {
    size: "40px",
    color: "blue",
  }
);

const DOT_COUNT = 8;
const CENTER = 20;
const ORBIT_RADIUS = 13;

const dots = Array.from({ length: DOT_COUNT }, (_, index) => {
  const angleRad = ((index * 360) / DOT_COUNT - 90) * (Math.PI / 180);
  return {
    cx: Number((CENTER + ORBIT_RADIUS * Math.cos(angleRad)).toFixed(3)),
    cy: Number((CENTER + ORBIT_RADIUS * Math.sin(angleRad)).toFixed(3)),
    delay: `${-(((DOT_COUNT - index) % DOT_COUNT) / DOT_COUNT)}s`,
  };
});
</script>

<template>
  <svg
    class="ui-ring"
    viewBox="0 0 40 40"
    role="status"
    aria-label="読み込み中"
    :style="{ width: size, height: size, color: color }"
  >
    <circle
      v-for="(dot, index) in dots"
      :key="index"
      class="ui-ring-dot"
      :cx="dot.cx"
      :cy="dot.cy"
      r="3.2"
      :style="{ animationDelay: dot.delay }"
    />
  </svg>
</template>

<style lang="scss" scoped>
.ui-ring {
  display: block;
}

.ui-ring-dot {
  fill: currentColor;
  transform-box: fill-box;
  transform-origin: center;
  animation: ui-ring-pulse 1s ease-in-out infinite;
}

@keyframes ui-ring-pulse {
  0%,
  100% {
    transform: scale(1.15);
    opacity: 1;
  }
  50% {
    transform: scale(0.35);
    opacity: 0.35;
  }
}
</style>
