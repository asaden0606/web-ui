<script lang="ts" setup>
import { computed, ref } from "vue";
import { AlertTriangle, Trash } from "@lucide/vue";
import type { AuthService } from "../services/AuthService";
import Button from "./Button.vue";
import Card from "./Card.vue";

const props = withDefaults(
  defineProps<{
    userId: number;
    authService: AuthService;
    warningText?: string;
    confirmHandler?: (message: string, onAccept: () => Promise<void>) => void;
  }>(),
  {
    warningText:
      "アカウントを削除すると、登録データなどすべての情報が完全に消去されます。この操作は取り消せません。",
    confirmHandler: undefined,
  }
);

const emit = defineEmits<{
  deleted: [deletedUserId: number, isSelf: boolean];
  success: [message: string];
  error: [error: unknown];
}>();

const currentUserId = computed(() => props.authService.getUserDataFromToken()?.userId);

const executeDelete = async () => {
  try {
    await props.authService.deleteUser(props.userId);
    emit("success", "アカウントを削除しました");
    const isSelf = currentUserId.value === props.userId;
    if (isSelf) {
      props.authService.clearSession();
    }
    emit("deleted", props.userId, isSelf);
  } catch (error) {
    emit("error", error);
  }
};

const showInlineConfirm = ref(false);

const onDelete = () => {
  if (typeof props.userId !== "number" || !Number.isInteger(props.userId) || props.userId < 0) {
    return;
  }
  const msg = "本当にアカウントを削除しますか？\nこの操作は元に戻せません。";
  if (props.confirmHandler) {
    props.confirmHandler(msg, executeDelete);
  } else {
    showInlineConfirm.value = true;
  }
};

const confirmInlineDelete = async () => {
  showInlineConfirm.value = false;
  await executeDelete();
};
</script>

<template>
  <Card title="アカウント削除" variant="danger">
    <template #icon>
      <Trash :size="20" />
    </template>

    <div class="ui-alert-danger">
      <AlertTriangle :size="20" style="flex-shrink: 0" />
      <span>{{ warningText }}</span>
    </div>

    <div v-if="showInlineConfirm" class="ui-inline-confirm" role="alertdialog" aria-label="アカウント削除確認">
      <span>本当にアカウントを削除しますか？この操作は元に戻せません。</span>
      <div class="ui-inline-confirm-actions">
        <Button :isPrimary="false" text="キャンセル" @click="showInlineConfirm = false" />
        <Button text="削除を実行" @click="confirmInlineDelete" />
      </div>
    </div>

    <template #footer>
      <Button text="アカウント削除" @click="onDelete" />
    </template>
  </Card>
</template>

<style scoped>
.ui-alert-danger {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  background: rgba(217, 83, 79, 0.1);
  border: 1px solid var(--ui-danger, var(--ui-status-danger, #d9534f));
  color: var(--ui-danger, var(--ui-status-danger, #d9534f));
  font-size: 0.9rem;
  line-height: 1.5;
}

.ui-inline-confirm {
  margin-top: 0.75rem;
  padding: 0.75rem;
  border: 1px solid var(--ui-danger, var(--ui-status-danger, #d9534f));
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  font-size: 0.88rem;
}

.ui-inline-confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}
</style>
