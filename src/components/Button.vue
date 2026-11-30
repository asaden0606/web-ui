<script lang="ts" setup>
import type { Component } from "vue";

withDefaults(
  defineProps<{
    text?: string;
    isPrimary?: boolean;
    icon?: Component;
    disabled?: boolean;
    type?: "button" | "submit" | "reset";
  }>(),
  {
    text: "",
    isPrimary: true,
    icon: undefined,
    disabled: false,
    type: "button",
  }
);

const emit = defineEmits<{
  click: [e: MouseEvent];
}>();
</script>

<template>
  <button
    :type="type"
    class="app-btn"
    :class="isPrimary ? 'is-primary' : 'is-sub'"
    :disabled="disabled"
    @click="emit('click', $event)"
  >
    <slot name="icon">
      <component :is="icon" v-if="icon" class="btn-icon" aria-hidden="true" />
    </slot>
    <span v-if="text || $slots.default">
      <slot>{{ text }}</slot>
    </span>
  </button>
</template>

<style lang="scss" scoped>
.app-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35em;
  box-sizing: border-box;
  min-width: 5em;
  padding: 0.25em 1em;
  border-radius: 1.5em;
  border: 1px solid var(--ui-btn-sub-border, #974545);
  font-size: 0.88rem;
  line-height: 1.3;
  white-space: nowrap;
  text-align: center;
  cursor: pointer;
  transition: all 0.15s ease;

  .btn-icon {
    width: 1.1em;
    height: 1.1em;
    flex-shrink: 0;
  }

  &.is-primary {
    background-color: var(--ui-btn-main-bg, #974545);
    color: var(--ui-btn-main-font, #ffffff);

    &:hover:not(:disabled) {
      filter: brightness(0.92);
    }
  }

  &.is-sub {
    background-color: var(--ui-btn-sub-bg, #ffffff);
    color: var(--ui-btn-sub-font, #974545);

    &:hover:not(:disabled) {
      background-color: var(--ui-bg-light, #f9fafb);
    }
  }

  &:disabled {
    background-color: gray;
    border-color: gray;
    color: var(--ui-btn-main-font, #ffffff);
    cursor: not-allowed;
    filter: none;
  }
}
</style>
