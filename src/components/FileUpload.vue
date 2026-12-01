<script lang='ts' setup>
const emit = defineEmits<{
  select: [file: File | undefined]
}>();

const uploadFile = (event: Event) => {
  const input = event.currentTarget;
  if (!(input instanceof HTMLInputElement)) {
    return;
  }

  const file = input.files?.[0];
  emit("select", file);
}

</script>
<template>
  <input type="file" @change="uploadFile" />
</template>