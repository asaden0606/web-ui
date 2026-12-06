<script lang='ts' setup>
import Ring from "./Ring.vue";
const props = withDefaults(
  defineProps<{
    state: number;
    loadingState?: number;
    readyState?: number;
    color?: string;
  }>(),
  {
    loadingState: 0,
    readyState: 1,
    color: "blue",
  }
);
</script>
<template>
    <div v-if="state === props.loadingState" class="loading-container">
        <Ring :color="props.color" />
    </div>
    <div v-if="state === props.readyState">
        <slot></slot>
    </div>
</template>
<style lang='scss' scoped>
.loading-container {
    min-height: inherit;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2em 0;
}
</style>

  


  