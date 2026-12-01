<script lang="ts" setup>
import { computed, ref } from "vue";
import Button from "./Button.vue";

const props = withDefaults(
  defineProps<{
    title?: string;
    loading?: boolean;
    errorMessage?: string;
  }>(),
  {
    title: "ログイン",
    loading: false,
    errorMessage: "",
  }
);

const emit = defineEmits<{
  submit: [payload: { email: string; password: string }];
}>();

const email = ref("");
const password = ref("");

const canSubmit = computed(() => {
  return Boolean(email.value && password.value) && !props.loading;
});

const onSubmit = () => {
  if (!canSubmit.value) return;
  emit("submit", {
    email: email.value,
    password: password.value,
  });
};

const onReset = () => {
  email.value = "";
  password.value = "";
};
</script>

<template>
  <div class="ui-auth-card">
    <h1 v-if="title" class="auth-title is-login">{{ title }}</h1>

    <form class="auth-form" @submit.prevent="onSubmit" @reset.prevent="onReset">
      <div class="auth-field">
        <label for="ui-auth-login-email">Eメール</label>
        <input
          id="ui-auth-login-email"
          v-model="email"
          type="text"
          autocomplete="email"
          class="auth-input"
        />
      </div>

      <div class="auth-field">
        <label for="ui-auth-login-password">パスワード</label>
        <input
          id="ui-auth-login-password"
          v-model="password"
          type="password"
          autocomplete="current-password"
          class="auth-input"
        />
      </div>

      <p v-if="errorMessage" class="auth-error" role="alert">{{ errorMessage }}</p>

      <div class="auth-actions">
        <Button
          type="submit"
          isPrimary
          :disabled="!canSubmit"
          :text="loading ? '送信中...' : 'login'"
        />
        <Button type="reset" text="reset" :disabled="loading" />
      </div>

      <div v-if="$slots.footer" class="auth-footer">
        <slot name="footer" />
      </div>
    </form>
  </div>
</template>

<style lang="scss" scoped>
.ui-auth-card {
  margin: auto;
  width: 240px;
  max-width: 100%;
  box-sizing: border-box;
  background-color: var(--ui-auth-bg, var(--ui-bg-sub, #eeffee));
  color: var(--ui-text, #333333);
  border-radius: 2em;
  padding: 1.5em;

  .auth-title {
    margin: 0 0 1em;
    text-align: center;
    font-size: 1.5rem;

    &.is-login {
      font-style: oblique;
    }
  }

  .auth-field {
    margin-bottom: 0.75em;

    label {
      display: block;
      margin-bottom: 0.25em;
      font-size: 0.9rem;
      font-weight: 600;
    }
  }

  .auth-input {
    width: 100%;
    box-sizing: border-box;
    padding: 0.4em 0.5em;
    border: 1px solid var(--ui-border, #cccccc);
    border-radius: 4px;
    background: var(--ui-bg, #ffffff);
    color: var(--ui-text, #333333);
  }

  .auth-error {
    margin: 0.5em 0;
    color: var(--ui-danger, #c62828);
    font-size: 0.85rem;
  }

  .auth-actions {
    display: flex;
    gap: 0.75em;
    margin-top: 1em;
  }

  .auth-footer {
    display: flex;
    justify-content: flex-end;
    margin-top: 1em;
    font-size: 0.9rem;
  }
}
</style>
