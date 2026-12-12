<script lang="ts" setup>
import { computed, ref, watch } from "vue";
import AttachFile from "./AttachFile.vue";
import Button from "./Button.vue";
import MenuHamburger from "./MenuHamburger.vue";
import MessageEditor from "./MessageEditor.vue";
import SendButton from "./SendButton.vue";
import UrlUtils from "../utils/UrlUtils";
import type { HamburgerItem } from "../types/HamburgerItem";
import type { MessageEditorAttachment } from "../types/MessageEditor";

interface MessagePart {
  type: "text" | "link";
  text: string;
}

const props = withDefaults(
  defineProps<{
    author: string;
    timeLabel: string;
    text: string;
    attachments?: string[];
    highlighted?: boolean;
    canEdit?: boolean;
    canDelete?: boolean;
    editLabel?: string;
    deleteLabel?: string;
    editAttachments?: MessageEditorAttachment[];
    attachmentsLabel?: string;
    minEditHeight?: string;
    requireText?: boolean;
    saveLabel?: string;
    cancelLabel?: string;
  }>(),
  {
    attachments: () => [],
    highlighted: false,
    canEdit: false,
    canDelete: false,
    editLabel: "Edit",
    deleteLabel: "Delete",
    editAttachments: () => [],
    attachmentsLabel: "添付ファイル",
    minEditHeight: "5em",
    requireText: true,
    saveLabel: "保存",
    cancelLabel: "キャンセル",
  }
);

const emit = defineEmits<{
  save: [payload: { text: string; attachments: MessageEditorAttachment[] }, finish: () => void];
  remove: [];
}>();

const isEditing = ref(false);
const draftText = ref(props.text);
const draftAttachments = ref<MessageEditorAttachment[]>(
  props.editAttachments.map((attachment) => ({ ...attachment }))
);

watch(
  () => props.text,
  (nextText) => {
    draftText.value = nextText;
  },
  { immediate: true }
);

watch(
  () => props.editAttachments,
  (nextAttachments) => {
    draftAttachments.value = nextAttachments.map((attachment) => ({ ...attachment }));
  }
);

const hamburgerItems = computed<HamburgerItem[]>(() => {
  const items: HamburgerItem[] = [];
  if (props.canEdit) {
    items.push({ key: "edit", view: props.editLabel });
  }
  if (props.canDelete) {
    items.push({ key: "delete", view: props.deleteLabel });
  }
  return items;
});

const canSave = computed(() => !props.requireText || Boolean(draftText.value));

const startEdit = () => {
  draftText.value = props.text;
  draftAttachments.value = props.editAttachments.map((attachment) => ({
    ...attachment,
    file: undefined,
  }));
  isEditing.value = true;
};

const cancelEdit = () => {
  isEditing.value = false;
};

const saveEdit = (finish: () => void) => {
  isEditing.value = false;
  emit(
    "save",
    {
      text: draftText.value,
      attachments: draftAttachments.value,
    },
    finish
  );
};

const onSelectedHamburger = (selected: string) => {
  if (selected === "edit") {
    startEdit();
  } else if (selected === "delete") {
    emit("remove");
  }
};

const messageParts = computed<MessagePart[]>(() => {
  const parts: MessagePart[] = [];
  const linkPattern = /\bhttps?:\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|]/ig;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = linkPattern.exec(props.text)) !== null) {
    if (match.index > cursor) {
      parts.push({ type: "text", text: props.text.slice(cursor, match.index) });
    }
    const safeLink = UrlUtils.safeHttpUrl(match[0]);
    parts.push(
      safeLink
        ? { type: "link", text: safeLink }
        : { type: "text", text: match[0] }
    );
    cursor = match.index + match[0].length;
  }

  if (cursor < props.text.length) {
    parts.push({ type: "text", text: props.text.slice(cursor) });
  }
  return parts;
});
</script>

<template>
  <article class="ui-message-card">
    <header class="message-header" :class="{ 'is-highlighted': highlighted }">
      <span class="author">{{ author }}</span>
      <div class="header-actions">
        <time>{{ timeLabel }}</time>
        <slot name="actions">
          <MenuHamburger
            v-if="hamburgerItems.length > 0"
            :items="hamburgerItems"
            @selected="onSelectedHamburger"
          />
        </slot>
      </div>
    </header>
    <div class="message-body">
      <div v-if="isEditing" class="message-edit-area">
        <MessageEditor
          v-model:text="draftText"
          v-model:attachments="draftAttachments"
          :minHeight="minEditHeight"
        >
          <template v-if="attachmentsLabel" #attachments-label>
            <label class="edit-attachments-label">{{ attachmentsLabel }}</label>
          </template>
        </MessageEditor>
        <div class="edit-actions">
          <Button :isPrimary="false" :text="cancelLabel" @click="cancelEdit" />
          <SendButton :isOk="canSave" :text="saveLabel" @click="saveEdit" />
        </div>
      </div>
      <template v-else>
        <p class="message-text">
          <template v-for="(part, index) in messageParts" :key="index">
            <a
              v-if="part.type === 'link'"
              :href="part.text"
              target="_blank"
              rel="noopener noreferrer"
            >{{ part.text }}</a>
            <span v-else>{{ part.text }}</span>
          </template>
        </p>
        <AttachFile
          v-for="(attachment, index) in attachments"
          :key="index"
          class="attachment"
          :link="attachment"
        />
      </template>
    </div>
  </article>
</template>

<style lang="scss" scoped>
.ui-message-card {
  width: 100%;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid var(--ui-message-border, var(--ui-border-green, #a5d6a7));
  border-radius: 8px;
  color: var(--ui-text, #333333);

  .message-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    box-sizing: border-box;
    width: 100%;
    padding: 0.6rem 0.75rem 0.6rem 1rem;
    background: var(--ui-message-header-bg, var(--ui-bg-sub, #eeffee));

    &.is-highlighted {
      background: var(--ui-message-highlight-bg, var(--ui-primary-soft, #f5eaea));
    }
  }

  .header-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;

    time {
      color: var(--ui-text-sub, #666666);
      font-size: 0.8rem;
      white-space: nowrap;
    }
  }

  .message-body {
    box-sizing: border-box;
    width: 100%;
    padding: 1rem;
    background: var(--ui-message-body-bg, var(--ui-bg, #ffffff));
  }

  .message-text {
    width: 100%;
    margin: 0 0 1rem;
    overflow-wrap: anywhere;
    white-space: pre-wrap;
  }

  .attachment {
    margin-right: 1rem;
  }

  .edit-attachments-label {
    display: block;
    margin-bottom: 0.4rem;
    font-size: 0.85rem;
    color: var(--ui-text-sub, #666666);
  }

  .edit-actions {
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 0.6em;
    margin-top: 1em;
  }
}
</style>
