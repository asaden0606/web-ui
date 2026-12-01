<script lang='ts' setup>
import type { NavMenu } from "../../types/NavMenu";
import { computed } from 'vue';

const p = defineProps<{
  menu: NavMenu;
  pathName: string;
}>()
const emit = defineEmits<{
  select: [menu: NavMenu]
}>();

const onSelect = (menu: NavMenu) => {
  emit('select', menu);
}

const selected = computed(() => {
  return p.menu.link === p.pathName;
});
</script>
<template>
  <div @click="onSelect(menu)" class="NavIconTopRoot" :class="{ selected: selected }">
    <component
      v-if="menu.icon"
      :is="menu.icon"
      class="icon"
      :class="{ xrev: menu.xRevIcon }"
    />
    <div class="title">{{ menu.title }}</div>
  </div>
</template>
<style lang='scss' scoped>
.NavIconTopRoot {
  width: 7em;
  display: flex;
  flex-direction: column;
  font-size: 0.8rem;
  cursor: pointer;
  height: 3.2em;

  &:hover {
    background-color: var(--ui-hover, #bbe9ff);
  }

  &.selected {
    color: var(--ui-primary, #974545);
  }

  .icon {
    width: 1.5rem;
    height: 1.5rem;
    margin: auto;
    display: block;
  }

  .xrev {
    transform: scaleX(-1);
  }

  .title {
    text-align: center;
  }
}
</style>
