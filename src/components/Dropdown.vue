<script lang="ts" setup>
import { computed } from "vue";

export interface DropdownOption<T = string | number | boolean> {
  label: string;
  value: T;
  disabled?: boolean;
}

const props = withDefaults(
  defineProps<{
    modelValue?: string | number | boolean | null;
    modelModifiers?: { number?: boolean };
    options?: ReadonlyArray<DropdownOption>;
    isPrimary?: boolean;
    disabled?: boolean;
    placeholder?: string;
  }>(),
  {
    modelValue: undefined,
    modelModifiers: () => ({}),
    options: undefined,
    isPrimary: true,
    disabled: false,
    placeholder: undefined,
  }
);

const emit = defineEmits<{
  "update:modelValue": [value: string | number | boolean | null | undefined];
  change: [e: Event];
}>();

const innerValue = computed({
  get: () => props.modelValue,
  set: (value) => {
    if (props.modelModifiers?.number && value !== "" && value != null) {
      const num = Number(value);
      emit("update:modelValue", Number.isNaN(num) ? value : num);
      return;
    }
    emit("update:modelValue", value);
  },
});
</script>

<template>
  <select
    v-model="innerValue"
    class="app-dropdown"
    :class="isPrimary ? 'is-primary' : 'is-sub'"
    :disabled="disabled"
    @change="emit('change', $event)"
  >
    <option v-if="placeholder !== undefined" value="" disabled>
      {{ placeholder }}
    </option>
    <template v-if="options">
      <option
        v-for="opt in options"
        :key="String(opt.value)"
        :value="opt.value"
        :disabled="opt.disabled"
      >
        {{ opt.label }}
      </option>
    </template>
    <slot v-else />
  </select>
</template>

<style lang="scss" scoped>
.app-dropdown {
  box-sizing: border-box;
  height: calc(1.3em + 0.5em + 2px);
  padding: 0.25em 1em;
  border-radius: 1.5em;
  border: 1px solid var(--ui-btn-sub-border, #974545);
  font-size: 0.88rem;
  line-height: 1.3;
  text-align: center;
  cursor: pointer;
  transition: all 0.15s ease;

  &.is-primary {
    background-color: var(--ui-btn-main-bg, #974545);
    color: var(--ui-btn-main-font, #ffffff);

    &:hover:not(:disabled) {
      filter: brightness(0.92);
    }
  }

  &.is-sub {
    background-color: var(--ui-btn-sub-bg, #ffffff);
    color: var(--ui-text, #333333);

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

  option {
    color: var(--ui-text, #333333);
    background-color: var(--ui-btn-sub-bg, #ffffff);
  }
}
</style>
