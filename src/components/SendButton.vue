<script lang='ts' setup>
import { ref } from "vue";
import Button from "./Button.vue";
import Ring from "./Ring.vue";

withDefaults(defineProps<{
  text?: string;
  isOk?: boolean;
}>(), {
  text: "送信",
  isOk: true
});

const emit = defineEmits<{
  click: [finish: () => void]
}>();

const isWaiting = ref(true);
const finish = () => {
  isWaiting.value = true;
}

const onClick = () => {
  isWaiting.value = false;
  emit('click', finish);
}

</script>
<style scoped>
.send-btn-root {
  display: inline-flex;
}
</style>
<template>
  <span class="send-btn-root">
    <Button :disabled="!(isWaiting && isOk)" @click="onClick">
      <span>{{ text }}</span>
      <span v-if="!isWaiting">
        <span>&nbsp;</span>
        <Ring size='10px' />
      </span>
    </Button>
  </span>
</template>