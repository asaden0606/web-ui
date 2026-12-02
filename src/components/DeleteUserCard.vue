<script lang="ts" setup>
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

const currentUserId = props.authService.getUserDataFromToken()?.userId;

const executeDelete = async () => {
  try {
    await props.authService.deleteUser(props.userId);
    emit("success", "アカウントを削除しました");
    const isSelf = currentUserId === props.userId;
    if (isSelf) {
      localStorage.removeItem("token");
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("auth-changed"));
      }
    }
    emit("deleted", props.userId, isSelf);
  } catch (error) {
    emit("error", error);
  }
};

const onDelete = () => {
  if (!props.userId) {
    return;
  }
  const msg = "本当にアカウントを削除しますか？\nこの操作は元に戻せません。";
  if (props.confirmHandler) {
    props.confirmHandler(msg, executeDelete);
  } else if (typeof window !== "undefined" && window.confirm(msg)) {
    void executeDelete();
  }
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
  border: 1px solid var(--ui-danger, #d9534f);
  color: var(--ui-danger, #d9534f);
  font-size: 0.9rem;
  line-height: 1.5;
}
</style>
