<script lang='ts' setup>
import { nextTick, onMounted, ref, watch } from "vue";

const p = defineProps<{
  value: string;
  width?: string;
  minHeight?: string;
}>();

const emit = defineEmits<{
  (e: 'change', text: string): void;
  (e: 'update:value', text: string): void;
}>();

const textarea = ref<HTMLTextAreaElement>();
const work = ref(p.value ?? "");

const handleInput = () => {
  if (textarea.value) {
    work.value = textarea.value.value;
  }
  adjustHeight();
};

const adjustHeight = async () => {
  await nextTick();
  if (!textarea.value) {
    return;
  }
  textarea.value.style.height = 'auto';
  textarea.value.style.height = `${textarea.value.scrollHeight}px`;
  emit('change', work.value);
  emit('update:value', work.value);
};

watch(
  () => p.value,
  (newVal) => {
    if (newVal !== work.value) {
      work.value = newVal ?? "";
      adjustHeight();
    }
  }
);

onMounted(() => {
  adjustHeight();
});

</script>

<template>
  <textarea
    :style="{ width: width || '100%', minHeight: minHeight || '5em' }"
    ref="textarea"
    v-model="work"
    @input="handleInput"
    @change="handleInput"
    @compositionend="handleInput"
    @keydown="adjustHeight"
  ></textarea>
</template>

<style lang='scss' scoped></style>
