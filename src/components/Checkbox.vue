<script lang='ts' setup>
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    checked?: boolean;
  }>(),
  {
    checked: false // デフォルト値を指定
  }
);

const emit = defineEmits<{
  "update:checked": [value: boolean]
}>();

const _checked = computed({
  get: () => props.checked,
  set: (value) => { // 値に変更があると呼ばれるsetter
    emit('update:checked', value);
  },
});
</script>
<template>
  <label class="checkbox">
    <input type="checkbox" v-model="_checked" />
    <slot></slot>
  </label>
</template>
<style scoped></style>