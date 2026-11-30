<script lang='ts' setup>
import { CircleArrowLeft, CircleArrowRight } from '@lucide/vue';

const emit = defineEmits<{
  before: []
  after: []
}>();


const onBefore = () => {
  emit("before");
}

const onAfter = () => {
  emit("after");
}
</script>
<template>
  <div class="root">
    <div @click="onBefore" class="buttonable arrowButton">
      <CircleArrowLeft />
    </div>
    <div @click="onAfter" class="buttonable arrowButton">
      <CircleArrowRight />
    </div>
  </div>
</template>
<style lang="scss" scoped>
.root {
  display: flex;
  justify-content: space-between;
  align-items: top;

  .arrowButton {
    font-size: 3rem;
    user-select: none;

    :deep(svg) {
      width: 1em;
      height: 1em;
      display: block;
    }
  }
}
</style>
