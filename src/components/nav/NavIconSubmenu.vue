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
  <div @click="onSelect(menu)" class="NavIconSubmenu" :class="{ selected: selected }">
    <component
      v-if="menu.icon"
      :is="menu.icon"
      class="icon"
      :class="{ xrev: menu.xRevIcon }"
    />
    <div class="tip_title">{{ menu.title }}</div>
  </div>
</template>
<style lang='scss' scoped>
.NavIconSubmenu {
  font-size: 0.8rem;
  cursor: pointer;
  display: flex;
  height: 3.2em;
  align-items: center;
  flex-wrap: nowrap;
  border-bottom: solid 1px var(--ui-btn-main-font, #ffffff);
  padding-top: 0.5em;
  padding-bottom: 0.5em;

  &:hover {
    background-color: var(--ui-hover, #bbe9ff);
  }


  &.selected {
    color: var(--ui-primary, #974545);
  }

  .icon {
    width: 2em;
    height: 2em;
    margin-right: 0.5em;
    padding-left: 0.5em;
    flex-shrink: 0;
  }

  .xrev {
    transform: scaleX(-1);
  }

  .tip_title {
    display: inline;
    padding-left: 0.5em;
  }

}
</style>
