<script lang="ts" setup>
import { computed, ref, watch } from "vue";
import { UserRound } from "@lucide/vue";
import type { AuthService } from "../services/AuthService";
import Card from "./Card.vue";
import Checkbox from "./Checkbox.vue";
import SendButton from "./SendButton.vue";

const props = defineProps<{
  userId: number;
  authService: AuthService;
}>();

const emit = defineEmits<{
  success: [message: string];
  error: [error: unknown];
}>();

const userName = ref("");
const email = ref("");
const isAdmin = ref(false);

const hasValidUserId = (userId: number | undefined | null): userId is number => {
  return typeof userId === "number" && Number.isInteger(userId) && userId >= 0;
};

const isOk = computed(() => {
  return !!(hasValidUserId(props.userId) && userName.value.trim() && email.value.trim());
});

const onEdit = async (finish: () => void) => {
  try {
    await props.authService.editUser(
      props.userId,
      userName.value.trim(),
      email.value.trim(),
      isAdmin.value
    );
    emit("success", "プロフィールを更新しました");
  } catch (e) {
    emit("error", e);
  } finally {
    finish();
  }
};

const isCurrentUserAdmin = computed(() => {
  return !!props.authService.getUserDataFromToken()?.isAdmin;
});

let profileRequestSeq = 0;

watch(
  () => props.userId,
  async (userId) => {
    if (!hasValidUserId(userId)) return;
    const seq = ++profileRequestSeq;
    try {
      const json = await props.authService.getProfile(userId);
      if (seq !== profileRequestSeq) return;
      email.value = json.email || "";
      userName.value = json.userName || "";
      isAdmin.value = !!json.isAdmin;
    } catch (error) {
      if (seq !== profileRequestSeq) return;
      emit("error", error);
    }
  },
  { immediate: true }
);
</script>

<template>
  <Card title="プロフィール編集" variant="setting">
    <template #icon>
      <UserRound :size="20" />
    </template>

    <div class="ui-form-row">
      <span class="ui-label">ユーザーID</span>
      <div>
        <span class="ui-badge">#{{ userId }}</span>
      </div>
    </div>

    <div class="ui-form-row">
      <label class="ui-label" for="profile-username">
        ユーザー名
        <span class="ui-required-badge">必須</span>
      </label>
      <input
        id="profile-username"
        v-model="userName"
        type="text"
        class="ui-input"
        placeholder="ユーザー名を入力"
      />
    </div>

    <div class="ui-form-row">
      <label class="ui-label" for="profile-email">
        メールアドレス
        <span class="ui-required-badge">必須</span>
      </label>
      <input
        id="profile-email"
        v-model="email"
        type="email"
        class="ui-input"
        placeholder="example@example.com"
      />
    </div>

    <div v-if="isCurrentUserAdmin" class="ui-form-row">
      <span class="ui-label">権限</span>
      <div>
        <Checkbox v-model:checked="isAdmin">
          <span>管理者</span>
        </Checkbox>
      </div>
    </div>

    <template #footer>
      <SendButton :isOk="isOk" text="更新" @click="onEdit" />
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

.ui-badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 6px;
  background: var(--ui-bg-sub, #f0f4f1);
  border: 1px solid var(--ui-border, #ccc);
  font-size: 0.85rem;
}

.ui-input {
  padding: 0.5rem 0.7rem;
  border: 1px solid var(--ui-border, #ccc);
  border-radius: 6px;
  font-size: 0.95rem;
  background: var(--ui-bg, #fff);
  color: var(--ui-text, #222);
}
</style>
