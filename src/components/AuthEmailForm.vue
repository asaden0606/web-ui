<script lang="ts" setup>
import { computed, ref } from "vue";
import Button from "./Button.vue";

const props = withDefaults(
  defineProps<{
    title?: string;
    emailLabel?: string;
    confirmLabel?: string;
    requireConfirm?: boolean;
    submitLabel?: string;
    loading?: boolean;
    errorMessage?: string;
  }>(),
  {
    title: "",
    emailLabel: "メールアドレス",
    confirmLabel: "メールアドレス(確認)",
    requireConfirm: false,
    submitLabel: "送信",
    loading: false,
    errorMessage: "",
  }
);

const emit = defineEmits<{
  submit: [email: string];
}>();

const email = ref("");
const emailConfirm = ref("");
const localError = ref("");

const canSubmit = computed(() => {
  if (props.loading) return false;
  if (!email.value) return false;
  if (props.requireConfirm && !emailConfirm.value) return false;
  return true;
});

const displayError = computed(() => localError.value || props.errorMessage);

const onSubmit = () => {
  localError.value = "";
  if (!canSubmit.value) return;
  if (props.requireConfirm && email.value !== emailConfirm.value) {
    localError.value = "メールアドレスが異なります";
    return;
  }
  emit("submit", email.value);
};
</script>

<template>
  <form class="ui-auth-email-form" @submit.prevent="onSubmit">
    <h2 v-if="title" class="auth-title">{{ title }}</h2>

    <div class="auth-field">
      <label for="ui-auth-email">{{ emailLabel }}</label>
      <input
        id="ui-auth-email"
        v-model="email"
        type="email"
        autocomplete="email"
        class="auth-input"
      />
    </div>

    <div v-if="requireConfirm" class="auth-field">
      <label for="ui-auth-email-confirm">{{ confirmLabel }}</label>
      <input
        id="ui-auth-email-confirm"
        v-model="emailConfirm"
        type="email"
        autocomplete="email"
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
.ui-auth-email-form {
  color: var(--ui-text, #333333);

  .auth-title {
    margin: 0 0 1em;
    text-align: center;
    font-size: 1.25rem;
  }

  .auth-field {
    margin-bottom: 0.75em;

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
