<script lang='ts' setup>
import type { MenuFilterItem } from "../types/MenuFilterItem";

defineProps<{
  items: MenuFilterItem[];
  selected: string;
}>()
const emit = defineEmits<{
  onSelected: [key: string]
}>();

const clickItem = (item: MenuFilterItem) => {
  emit('onSelected', item.key);
}

</script>
<template>
  <div class="filter">
    <span v-for="(item, key) of items" :key="key" @click="clickItem(item)" class="item">
      <span :class="{ selected: selected === item.key }">{{ item.view }}</span>
    </span>
  </div>
</template>
<style lang='scss' scoped>
.filter {
  @media all and (max-width: 599px) {
    font-size: initial;
  }

  padding-bottom:0.3em;

  .item {
    cursor: pointer;
    margin-right: 1em;

    .selected {
      border-bottom: solid 0.25em var(--ui-primary, #974545);
      color: var(--ui-primary, #974545);
    }
  }
}
</style>
