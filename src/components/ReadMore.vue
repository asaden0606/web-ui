<script lang='ts' setup>
import Ring from "./Ring.vue";
import InfiniteLoading from "v3-infinite-loading";
import type { StateHandler } from "v3-infinite-loading/lib/types";

const emit = defineEmits<{
  infinite: [state: StateHandler]
}>();
</script>
<template>
  <InfiniteLoading @infinite="emit('infinite', $event)" :distance="100">
    <template #spinner>
      <Ring />
    </template>
  </InfiniteLoading>
</template> 
<style scoped></style>
