<script lang='ts' setup>
import type { HamburgerItem } from "../types/HamburgerItem";
import { onBeforeUnmount, onMounted, ref } from "vue";
import { Menu } from "@lucide/vue";

defineProps<{
  items: HamburgerItem[];
}>();

const emit = defineEmits<{
  selected: [key: string]
}>();

const showMenu = ref(false);
const root = ref<HTMLElement>();
const clickItem = (item: HamburgerItem) => {
  showMenu.value = false;
  emit('selected', item.key);
};

const onDocumentClick = (event: MouseEvent) => {
  if (event.target instanceof Node && !root.value?.contains(event.target)) {
    showMenu.value = false;
  }
};

onMounted(() => document.addEventListener("click", onDocumentClick));
onBeforeUnmount(() => document.removeEventListener("click", onDocumentClick));
</script>

<template>
  <div v-if="items && 0 < items.length" ref="root" class="menu-hamburger">
    <button
      type="button"
      class="btn-hamburger"
      aria-label="メニューを開く"
      @click="showMenu = !showMenu"
    >
      <Menu class="bars" />
    </button>
    <div v-if="showMenu" class="dropdown-menus">
      <div
        v-for="(item, key) of items"
        :key="key"
        class="dropdown-item"
        @click="clickItem(item)"
      >
        {{ item.view }}
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.menu-hamburger {
  position: relative;
  display: inline-flex;
  align-items: center;

  .btn-hamburger {
    background: transparent;
    border: none;
    padding: 0.2em;
    margin: 0;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--ui-text-sub, #666666);
    border-radius: 4px;
    transition: background-color 0.15s ease, color 0.15s ease;

    &:hover {
      background-color: rgba(0, 0, 0, 0.06);
      color: var(--ui-text, #333333);
    }

    .bars {
      width: 1.25em;
      height: 1.25em;
      display: block;
    }
  }

  .dropdown-menus {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 0.3em;
    z-index: 50;
    min-width: 8em;
    background-color: var(--ui-bg-surface, #ffffff);
    border: 1px solid var(--ui-border, #cccccc);
    border-radius: 6px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    overflow: hidden;

    .dropdown-item {
      padding: 0.55em 1em;
      font-size: 0.85rem;
      color: var(--ui-text, #333333);
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.15s ease;

      &:hover {
        background-color: var(--ui-bg-light, #f9fafb);
        color: var(--ui-primary, #974545);
      }

      &:not(:last-child) {
        border-bottom: 1px solid var(--ui-border-light, #e5e7eb);
      }
    }
  }
}
</style>
