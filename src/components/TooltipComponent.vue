<script lang="ts" setup>
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    element?: 'span' | 'button';
    variant?: 'neutral' | 'buy' | 'sell' | 'reason';
    strong?: boolean;
    title?: string;
  }>(),
  {
    element: 'span',
    variant: 'neutral',
    strong: false,
  }
);

const variantClass = computed(() => {
  if (props.variant === 'reason') return 'is-theme';
  if (props.variant === 'neutral') return undefined;
  return `is-${props.variant}`;
});
</script>

<template>
  <component
    :is="element"
    class="tooltip-component kabu-badge"
    :class="[variantClass, { strong }]"
    :title="title"
    :type="element === 'button' ? 'button' : undefined"
  >
    <slot />
  </component>
</template>

<style lang="scss" scoped>
.tooltip-component {
  display: inline-flex;
  align-items: center;
  gap: 0.25em;
  padding: 0.15em 0.55em;
  border-radius: 1.5em;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
  border: 1px solid var(--ui-border-light, #e5e7eb);
  background-color: var(--ui-btn-neutral-bg, #f3f4f6);
  color: var(--ui-text, #333333);

  &.is-theme {
    background-color: var(--ui-bg, #d9fad9);
    border-color: var(--ui-border-green, #c2e6c2);
  }

  &.is-buy {
    background-color: var(--ui-buy-bg, #ffc2b9);
    border-color: var(--ui-buy, red);
    color: var(--ui-buy, red);
  }

  &.is-sell {
    background-color: var(--ui-sell-bg, #bbe9ff);
    border-color: var(--ui-sell, blue);
    color: var(--ui-sell, blue);
  }
}

.tooltip-component.strong {
  border-width: 2px;
  font-weight: bold;
}

button.tooltip-component {
  cursor: pointer;
}
</style>
