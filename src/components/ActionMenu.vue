<script lang="ts" setup>
import { nextTick, onUnmounted, ref, type Component } from "vue";
import { ChevronDown } from "@lucide/vue";
import Button from "./Button.vue";

export interface ActionMenuItem {
  label: string;
  icon?: Component;
  disabled?: boolean;
  danger?: boolean;
  dividerBefore?: boolean;
  onClick: () => void;
}

const props = withDefaults(
  defineProps<{
    items: ActionMenuItem[];
    text?: string;
    isPrimary?: boolean;
    disabled?: boolean;
  }>(),
  {
    text: "操作",
    isPrimary: false,
    disabled: false,
  }
);

const isOpen = ref(false);
const triggerWrapRef = ref<HTMLElement | null>(null);
const menuRef = ref<HTMLElement | null>(null);
const menuStyle = ref<Record<string, string>>({});

const closeMenu = () => {
  isOpen.value = false;
  removeListeners();
};

const onDocumentPointerDown = (e: Event) => {
  const target = e.target as Node | null;
  if (!target) return;
  if (triggerWrapRef.value?.contains(target) || menuRef.value?.contains(target)) {
    return;
  }
  closeMenu();
};

const onDocumentKeyDown = (e: KeyboardEvent) => {
  if (e.key === "Escape") {
    closeMenu();
  }
};

const onWindowScrollOrResize = () => {
  closeMenu();
};

const addListeners = () => {
  document.addEventListener("pointerdown", onDocumentPointerDown, true);
  document.addEventListener("keydown", onDocumentKeyDown, true);
  window.addEventListener("scroll", onWindowScrollOrResize, true);
  window.addEventListener("resize", onWindowScrollOrResize, true);
};

const removeListeners = () => {
  document.removeEventListener("pointerdown", onDocumentPointerDown, true);
  document.removeEventListener("keydown", onDocumentKeyDown, true);
  window.removeEventListener("scroll", onWindowScrollOrResize, true);
  window.removeEventListener("resize", onWindowScrollOrResize, true);
};

const updatePosition = () => {
  const triggerEl = triggerWrapRef.value;
  if (!triggerEl) return;
  const rect = triggerEl.getBoundingClientRect();
  const menuHeight = menuRef.value?.offsetHeight || props.items.length * 36 + 16;
  const right = Math.max(8, window.innerWidth - rect.right);
  const spaceBelow = window.innerHeight - rect.bottom;

  if (spaceBelow < menuHeight + 8 && rect.top > menuHeight + 8) {
    menuStyle.value = {
      position: "fixed",
      bottom: `${window.innerHeight - rect.top + 4}px`,
      right: `${right}px`,
      zIndex: "9999",
    };
  } else {
    menuStyle.value = {
      position: "fixed",
      top: `${rect.bottom + 4}px`,
      right: `${right}px`,
      zIndex: "9999",
    };
  }
};

const toggleMenu = async () => {
  if (props.disabled) return;
  if (isOpen.value) {
    closeMenu();
    return;
  }
  isOpen.value = true;
  addListeners();
  await nextTick();
  updatePosition();
};

const handleItemClick = (item: ActionMenuItem) => {
  if (item.disabled) return;
  closeMenu();
  item.onClick();
};

onUnmounted(() => {
  removeListeners();
});
</script>

<template>
  <div ref="triggerWrapRef" class="action-menu-trigger">
    <Button
      :isPrimary="isPrimary"
      :icon="ChevronDown"
      :text="text"
      :disabled="disabled"
      @click="toggleMenu"
    />
    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="menuRef"
        class="action-menu-popup"
        data-ui-action-menu
        :style="menuStyle"
        role="menu"
        @click.stop
      >
        <template v-for="(item, idx) in items" :key="idx">
          <div v-if="item.dividerBefore && idx > 0" class="action-menu-divider" />
          <button
            type="button"
            class="action-menu-item"
            :class="{ 'is-danger': item.danger }"
            :disabled="item.disabled"
            role="menuitem"
            @click="handleItemClick(item)"
          >
            <component :is="item.icon" v-if="item.icon" class="menu-item-icon" aria-hidden="true" />
            <span>{{ item.label }}</span>
          </button>
        </template>
      </div>
    </Teleport>
  </div>
</template>

<style lang="scss" scoped>
.action-menu-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
</style>

<style lang="scss">
.action-menu-popup[data-ui-action-menu] {
  min-width: 11.5rem;
  padding: 0.35rem 0;
  background-color: var(--ui-btn-sub-bg, #ffffff);
  border: 1px solid var(--ui-border-green-dark, #b8e2b8);
  border-radius: 8px;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.14);
  display: flex;
  flex-direction: column;

  .action-menu-divider {
    height: 1px;
    margin: 0.3rem 0.5rem;
    background-color: var(--ui-border-light, #e5e7eb);
  }

  .action-menu-item {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    padding: 0.5rem 0.9rem;
    border: none;
    border-radius: 0;
    background: transparent;
    color: var(--ui-text, #333333);
    font-size: 0.85rem;
    text-align: left;
    white-space: nowrap;
    cursor: pointer;
    transition: background-color 0.12s ease;

    .menu-item-icon {
      width: 1em;
      height: 1em;
      flex-shrink: 0;
    }

    &:hover:not(:disabled) {
      background-color: var(--ui-bg-sub, #eeffee);
      color: var(--ui-primary, #974545);
    }

    &.is-danger {
      color: var(--ui-status-danger, #f56c6c);

      &:hover:not(:disabled) {
        background-color: var(--ui-status-danger-bg, #fef0f0);
        color: var(--ui-status-danger, #f56c6c);
      }
    }

    &:disabled {
      background: transparent;
      color: var(--ui-border, #cccccc);
      cursor: not-allowed;
    }
  }
}
</style>
