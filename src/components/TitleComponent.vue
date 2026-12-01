<script lang="ts" setup>
withDefaults(
  defineProps<{
    isBig?: boolean;
    title?: string;
  }>(),
  {
    isBig: false,
    title: '',
  }
);
</script>

<template>
  <component
    :is="isBig ? 'h1' : 'h2'"
    class="kabu-title"
    :class="{ 'is-big': isBig }"
  >
    <slot>{{ title }}</slot>
  </component>
</template>

<style lang="scss" scoped>
.kabu-title {
  margin: 0;
  padding: 0 0 0.45em 0;
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.35;
  color: var(--ui-text, #333333);

  &.is-big {
    font-size: 1.4rem;
    padding-bottom: 0.55em;
  }
}
</style>
