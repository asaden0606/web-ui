<script lang='ts' setup>
import { computed } from "vue";

const p = withDefaults(defineProps<{
  ratio: number;
  mark?: boolean;
  isColor?: boolean;
  round?: number;
  head?: string;
  tail?: string;
  comma?: boolean;
  showZero?: boolean;
}>(), {
  mark: false,
  isColor: true,
  round: 2,
  head: "",
  tail: "",
  comma: false,
  showZero: true
});

const toRound = (value: number, base: number) => {
  const pow = Math.pow(10, base);
  return Math.round(value * pow) / pow;
}

const roundText = computed(() => {
  const round = toRound(p.ratio, p.round);
  return p.comma ? round.toLocaleString() : round;
});

</script>
<template>
  <span class="ratio" :class="{ buy: isColor && 0 < ratio, sell: isColor && ratio < 0 }">
    <span v-if="ratio == null || (!showZero && ratio === 0)"></span>
    <span v-else>
      <span>{{ head }}</span>
      <span v-if="mark && 0 < ratio">+</span>
      <span>{{ roundText }}</span>
      <span>{{ tail }}</span>
    </span>
  </span>
</template>
<style lang='scss' scoped>
.ratio{
  font-weight: bold;
}
</style>
