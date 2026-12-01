<script lang='ts' setup>
import type { SwitchFilterItem } from "../types/SwitchFilterItem";
import { computed } from "vue";

const p = defineProps<{
  items: SwitchFilterItem[];
  selected: string;
}>();

const emit = defineEmits<{
  onSelected: [select: string];
}>();

const onSelected = (select: string) => {
  emit('onSelected', select);
};

const nextIndex = () => {
  const index = p.items.findIndex(current => p.selected === current.key);
  return (index + 1) % p.items.length;
};

const nextIcon = computed(() => {
  if (!p.items || p.items.length === 0) {
    return null;
  }
  const next = p.items[nextIndex()];
  return next ? next.icon : null;
});

const clickItem = () => {
  if (!p.items || p.items.length === 0) {
    return;
  }
  const next = p.items[nextIndex()];
  onSelected(next.key);
};

</script>
<template>
  <div class="root">
    <component
      v-if="nextIcon"
      :is="nextIcon"
      class="setting"
      @click="clickItem"
    />
  </div>
</template> 
<style lang="scss" scoped>
.root {
  display: flex;
  justify-content: flex-end;

  .setting {
    cursor: pointer;
    font-size: 1.5rem;
    width: 1em;
    height: 1em;
  }
}
</style>
