<script lang='ts' setup>
import { useVfm, VueFinalModal } from "vue-final-modal";
import { X } from "@lucide/vue";

const vfm = useVfm()
const p = withDefaults(defineProps<{
  name: string;
  title: string;
  width?: string;
  height?: string;
}>(), { width: "400px", height: "80vh" });

const emit = defineEmits<{
  beforeOpen: [];
}>();

const onClose = () => {
  vfm.close(p.name);
}

</script>
<template>
  <VueFinalModal :modalId="name" :reserveScrollBarGap="false" @before-open="emit('beforeOpen')">
    <div class="modal" :style="{ width: width, height: height }">
      <div class="header">
        <h2>{{ title }}</h2>
        <div>
          <button type="button" class="close-btn" aria-label="閉じる" @click="onClose">
            <X class="close" />
          </button>
        </div>
      </div>
      <hr />
      <div class="content">
        <slot></slot>
      </div>
    </div>
  </VueFinalModal>
</template>
<style lang='scss' scoped>
.modal {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  max-height: calc(100vh - 40px);
  background: var(--ui-bg-surface, #ffffff);
  margin: auto;
  top: 20px;
  position: relative;

  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-shrink: 0;
    padding: 0.7em 1em 0.5em;

    .close-btn {
      background: transparent;
      border: none;
      padding: 0;
      color: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .close {
      cursor: pointer;
      font-size: 1.5rem;
      width: 1em;
      height: 1em;
      display: block;
    }
  }

  hr {
    flex-shrink: 0;
    margin: 0;
  }

  .content {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 0.4em 1em 1em;
  }
}
</style>
