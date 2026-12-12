<script lang="ts" setup>
import { computed } from "vue";
import { evaluatePasswordStrength } from "../utils/PasswordStrength";

const props = defineProps<{
  password: string;
}>();

const result = computed(() => evaluatePasswordStrength(props.password));
</script>

<template>
  <div
    v-if="result.level !== 'none'"
    class="ui-password-strength"
    :class="`is-${result.level}`"
    aria-live="polite"
  >
    <div class="strength-header">
      <span class="strength-title">セキュリティ強度:</span>
      <span class="strength-label">{{ result.label }}</span>
    </div>
    <div class="strength-bars" aria-hidden="true">
      <span
        v-for="index in 3"
        :key="index"
        class="strength-bar"
        :class="{ 'is-active': index <= result.bars }"
      />
    </div>
    <p v-if="result.hint" class="strength-hint">{{ result.hint }}</p>
  </div>
</template>

<style scoped>
.ui-password-strength {
  margin-top: 0.35rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.strength-header {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.8rem;
}

.strength-title {
  color: var(--ui-text-sub, #555555);
}

.strength-label {
  font-weight: 700;
}

.strength-bars {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.25rem;
}

.strength-bar {
  height: 4px;
  border-radius: 999px;
  background-color: var(--ui-border, #d1d5db);
  transition: background-color 0.2s ease;
}

.strength-hint {
  margin: 0;
  font-size: 0.75rem;
  color: var(--ui-text-sub, #555555);
  line-height: 1.35;
}

.is-low .strength-label {
  color: var(--ui-danger, #d9534f);
}

.is-low .strength-bar.is-active {
  background-color: var(--ui-danger, #d9534f);
}

.is-medium .strength-label {
  color: #b45309;
}

.is-medium .strength-bar.is-active {
  background-color: #f59e0b;
}

.is-high .strength-label {
  color: #2e7d32;
}

.is-high .strength-bar.is-active {
  background-color: #2e7d32;
}
</style>
