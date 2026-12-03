<script lang="ts" setup>
import { computed, watch } from "vue";
import { useVfm } from "vue-final-modal";
import Button from "./Button.vue";
import ModalSlot from "./ModalSlot.vue";

const p = withDefaults(
  defineProps<{
    name?: string;
    title?: string;
    text?: string;
    okText?: string;
    cancelText?: string;
    isDanger?: boolean;
    width?: string;
  }>(),
  {
    name: "confirm-modal",
    title: "確認",
    text: "",
    okText: "OK",
    cancelText: "キャンセル",
    isDanger: false,
    width: "420px",
  }
);

const emit = defineEmits<{
  confirm: [];
  cancel: [];
  closed: [];
}>();

const vfm = useVfm();

const isOpened = computed(() =>
  vfm.openedModals.some((modal) => modal.props.modalId === p.name)
);

watch(isOpened, (opened, prevOpened) => {
  if (prevOpened && !opened) {
    emit("closed");
  }
});

const onConfirm = () => {
  emit("confirm");
  vfm.close(p.name);
};

const onCancel = () => {
  emit("cancel");
  vfm.close(p.name);
};
</script>

<template>
  <ModalSlot :name="name" :title="title" :width="width" height="auto">
    <div class="confirm-modal-content">
      <div class="confirm-message" :class="{ 'is-danger': isDanger }">
        <p class="confirm-text">{{ text }}</p>
      </div>
      <div class="confirm-actions">
        <Button :isPrimary="false" :text="cancelText" @click="onCancel" />
        <Button :text="okText" @click="onConfirm" />
      </div>
    </div>
  </ModalSlot>
</template>

<style lang="scss" scoped>
.confirm-modal-content {
  padding: 0.5em 0 0.25em;

  .confirm-message {
    padding: 0.75rem 0.9rem;
    border-radius: 0.5rem;
    background-color: var(--ui-bg-light, #f9fafb);
    border: 1px solid var(--ui-border-light, #e5e7eb);
    color: var(--ui-text, #333333);

    &.is-danger {
      background-color: var(--ui-danger-bg, #fef0f0);
      border-color: var(--ui-danger-border, #fde2e2);
      color: var(--ui-text, #333333);
    }
  }

  .confirm-text {
    margin: 0;
    font-size: 0.95rem;
    line-height: 1.6;
    white-space: pre-line;
    word-break: break-word;
  }

  .confirm-actions {
    margin-top: 1.25em;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 0.75em;
  }
}
</style>
