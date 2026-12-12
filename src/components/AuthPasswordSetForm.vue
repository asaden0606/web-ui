<script lang="ts" setup>
import { computed, ref } from "vue";
import Button from "./Button.vue";
import PasswordStrengthMeter from "./PasswordStrengthMeter.vue";

const props = withDefaults(
  defineProps<{
    title?: string;
    email: string;
    showUserName?: boolean;
    userNameLabel?: string;
    emailLabel?: string;
    passwordLabel?: string;
    passwordConfirmLabel?: string;
    submitLabel?: string;
    loading?: boolean;
    errorMessage?: string;
  }>(),
  {
    title: "",
    showUserName: false,
    userNameLabel: "ユーザー名",
    emailLabel: "Email",
    passwordLabel: "パスワード",
    passwordConfirmLabel: "パスワード(確認)",
    submitLabel: "送信",
    loading: false,
    errorMessage: "",
  }
);

const emit = defineEmits<{
  submit: [payload: { email: string; userName: string; password: string }];
}>();

const userName = ref("");
const password = ref("");
const passwordConfirm = ref("");
const localError = ref("");

const canSubmit = computed(() => {
  return (
    Boolean(props.email && password.value && passwordConfirm.value) &&
    !props.loading
  );
});

const displayError = computed(() => localError.value || props.errorMessage);

const onSubmit = () => {
  localError.value = "";
  if (!canSubmit.value) return;
  if (password.value !== passwordConfirm.value) {
    localError.value = "パスワードが異なります";
    return;
  }
  emit("submit", {
    email: props.email,
    userName: userName.value,
    password: password.value,
  });
};
</script>

<template>
  <form class="ui-auth-password-form" @submit.prevent="onSubmit">
    <h2 v-if="title" class="auth-title">{{ title }}</h2>

    <div v-if="showUserName" class="auth-field">
      <label for="ui-auth-username">{{ userNameLabel }}</label>
      <input
        id="ui-auth-username"
        v-model="userName"
        type="text"
        autocomplete="username"
        class="auth-input"
      />
    </div>

    <div class="auth-field">
      <label for="ui-auth-readonly-email">{{ emailLabel }}</label>
      <input
        id="ui-auth-readonly-email"
        :value="email"
        type="email"
        class="auth-input is-readonly"
        readonly
      />
    </div>

    <div class="auth-field">
      <label for="ui-auth-password">{{ passwordLabel }}</label>
      <input
        id="ui-auth-password"
        v-model="password"
        type="password"
        autocomplete="new-password"
        class="auth-input"
      />
      <PasswordStrengthMeter :password="password" />
    </div>

    <div class="auth-field">
      <label for="ui-auth-password-confirm">{{ passwordConfirmLabel }}</label>
      <input
        id="ui-auth-password-confirm"
        v-model="passwordConfirm"
        type="password"
        autocomplete="new-password"
        class="auth-input"
      />
    </div>

    <p v-if="displayError" class="auth-error" role="alert">{{ displayError }}</p>

    <div class="auth-actions">
      <Button
        type="submit"
        isPrimary
        :disabled="!canSubmit"
        :text="loading ? '送信中...' : submitLabel"
      />
    </div>
  </form>
</template>

<style lang="scss" scoped>
.ui-auth-password-form {
  color: var(--ui-text, #333333);

  .auth-title {
    margin: 0 0 1.25em;
    text-align: center;
    font-size: 1.25rem;
  }

  .auth-field {
    margin-bottom: 1em;

    label {
      display: block;
      margin-bottom: 0.25em;
      font-size: 0.85rem;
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

    &.is-readonly {
      background: transparent;
      border-color: transparent;
      padding-left: 0;
    }
  }

  .auth-error {
    margin: 0.5em 0;
    color: var(--ui-danger, #c62828);
    font-size: 0.85rem;
  }

  .auth-actions {
    margin-top: 1.25em;
  }
}
</style>
