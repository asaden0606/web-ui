<script lang="ts" setup>
import { computed, ref } from "vue";
import { Lock } from "@lucide/vue";
import type { AuthService } from "../services/AuthService";
import Card from "./Card.vue";
import SendButton from "./SendButton.vue";
import PasswordStrengthMeter from "./PasswordStrengthMeter.vue";

const props = defineProps<{
  userId: number;
  authService: AuthService;
}>();

const emit = defineEmits<{
  success: [message: string];
  error: [error: unknown];
}>();

const password = ref("");
const passwordConfirm = ref("");

const isMismatch = computed(() => {
  return passwordConfirm.value !== "" && password.value !== passwordConfirm.value;
});

const isOk = computed(() => {
  return !!(
    password.value &&
    passwordConfirm.value &&
    password.value === passwordConfirm.value
  );
});

const onChange = async (finish: () => void) => {
  try {
    if (password.value !== passwordConfirm.value) {
      throw new Error("パスワードが一致しません");
    }

    await props.authService.editPassword(props.userId, password.value);
    emit("success", "パスワードを変更しました");
    password.value = "";
    passwordConfirm.value = "";
  } catch (e) {
    emit("error", e);
  } finally {
    finish();
  }
};
</script>

<template>
  <Card title="パスワード変更" variant="setting">
    <template #icon>
      <Lock :size="20" />
    </template>

    <div class="ui-form-row">
      <label class="ui-label" for="new-password">
        新規パスワード
        <span class="ui-required-badge">必須</span>
      </label>
      <input
        id="new-password"
        v-model="password"
        type="password"
        class="ui-input"
        placeholder="新しいパスワードを入力"
        autocomplete="new-password"
        required
      />
      <PasswordStrengthMeter :password="password" />
    </div>

    <div class="ui-form-row">
      <label class="ui-label" for="new-password-confirm">
        新規パスワード (確認)
        <span class="ui-required-badge">必須</span>
      </label>
      <input
        id="new-password-confirm"
        v-model="passwordConfirm"
        type="password"
        class="ui-input"
        :class="{ 'is-error': isMismatch }"
        placeholder="新しいパスワードを再入力"
        autocomplete="new-password"
        required
      />
      <span v-if="isMismatch" class="ui-field-error">パスワードが一致しません</span>
    </div>

    <template #footer>
      <SendButton text="変更" :isOk="isOk" @click="onChange" />
    </template>
  </Card>
</template>

<style scoped>
.ui-form-row {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-bottom: 1rem;
}

.ui-label {
  font-size: 0.9rem;
  font-weight: bold;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.ui-required-badge {
  font-size: 0.75rem;
  padding: 0.1rem 0.45rem;
  border-radius: 4px;
  background: var(--ui-danger, #d9534f);
  color: #fff;
}

.ui-input {
  padding: 0.5rem 0.7rem;
  border: 1px solid var(--ui-border, #ccc);
  border-radius: 6px;
  font-size: 0.95rem;
  background: var(--ui-bg, #fff);
  color: var(--ui-text, #222);
}

.ui-input.is-error {
  border-color: var(--ui-danger, #d9534f);
}

.ui-field-error {
  font-size: 0.8rem;
  color: var(--ui-danger, #d9534f);
}
</style>
