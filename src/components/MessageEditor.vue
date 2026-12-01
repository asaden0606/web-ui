<script lang="ts" setup>
import { computed, ref, watch } from "vue";
import { ChevronDown, ChevronUp, Paperclip } from "@lucide/vue";
import Button from "./Button.vue";
import FlextextArea from "./FlextextArea.vue";
import FileUpload from "./FileUpload.vue";
import AttachFile from "./AttachFile.vue";
import type { MessageEditorAttachment } from "../types/MessageEditor";

const props = withDefaults(
  defineProps<{
    text: string;
    attachments?: MessageEditorAttachment[];
    placeholder?: string;
    minHeight?: string;
    showAttachments?: boolean;
    collapsibleAttachments?: boolean;
    attachmentToggleLabel?: string;
  }>(),
  {
    attachments: () => [],
    placeholder: "",
    minHeight: "5em",
    showAttachments: true,
    collapsibleAttachments: false,
    attachmentToggleLabel: "ファイルを添付する",
  }
);

const emit = defineEmits<{
  "update:text": [text: string];
  "update:attachments": [attachments: MessageEditorAttachment[]];
}>();

const attachmentsExpanded = ref(false);

const attachedCount = computed(
  () => props.attachments.filter((attachment) => Boolean(attachment.file)).length
);

const isAttachmentsVisible = computed(() =>
  props.collapsibleAttachments ? attachmentsExpanded.value : props.showAttachments
);

watch(
  () => props.attachments,
  (next) => {
    if (props.collapsibleAttachments && next.every((attachment) => !attachment.file && !attachment.previewUrl)) {
      attachmentsExpanded.value = false;
    }
  }
);

const onSelectAttachment = (index: number, file: File | undefined) => {
  emit(
    "update:attachments",
    props.attachments.map((attachment, attachmentIndex) =>
      attachmentIndex === index ? { ...attachment, file } : attachment
    )
  );
};
</script>

<template>
  <div class="ui-message-editor">
    <div class="text-editor">
      <slot name="text-label" />
      <FlextextArea
        :value="text"
        width="100%"
        :minHeight="minHeight"
        :placeholder="placeholder"
        @change="emit('update:text', $event)"
        @update:value="emit('update:text', $event)"
      />
    </div>
    <div class="attachments">
      <slot name="attachments-label">
        <div v-if="collapsibleAttachments && attachments.length > 0" class="attachment-toggle">
          <Button
            :isPrimary="false"
            :icon="Paperclip"
            @click="attachmentsExpanded = !attachmentsExpanded"
          >
            <span>{{ attachmentToggleLabel }}</span>
            <span v-if="attachedCount > 0" class="badge-count">({{ attachedCount }}件選択中)</span>
            <ChevronUp v-if="attachmentsExpanded" class="arrow-icon" />
            <ChevronDown v-else class="arrow-icon" />
          </Button>
        </div>
      </slot>
      <div v-if="isAttachmentsVisible" class="attachment-box">
        <div
          v-for="(attachment, index) in attachments"
          :key="attachment.label ?? index"
          class="file-item"
        >
          <span class="file-label">{{ attachment.label ?? `File ${index + 1}` }}:</span>
          <FileUpload @select="onSelectAttachment(index, $event)" />
          <AttachFile v-if="attachment.previewUrl" :link="attachment.previewUrl" />
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.ui-message-editor {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  color: var(--ui-text, #333333);

  .text-editor,
  .attachments {
    width: 100%;
  }

  .text-editor :deep(textarea) {
    box-sizing: border-box;
    width: 100%;
    padding: 0.6em 0.8em;
    border: 1px solid var(--ui-border, #cccccc);
    border-radius: var(--ui-input-radius, 6px);
    background: var(--ui-bg, #ffffff);
    color: var(--ui-text, #333333);
    font-family: inherit;
    font-size: var(--ui-input-font-size, 0.95rem);
    line-height: 1.5;
    resize: vertical;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;

    &:focus {
      outline: none;
      border-color: var(--ui-focus-border, var(--ui-border, #cccccc));
      box-shadow: var(--ui-focus-shadow, none);
    }
  }

  .attachment-toggle {
    margin-bottom: 0.5rem;

    .badge-count {
      color: var(--ui-primary, #974545);
      font-weight: bold;
    }

    .arrow-icon {
      width: 1em;
      height: 1em;
    }
  }

  .attachment-box {
    display: flex;
    flex-direction: column;
    gap: 0.5em;
    padding: 0.75em 1em;
    border: 1px dashed var(--ui-border, #cccccc);
    border-radius: 6px;
    background: var(--ui-editor-attachment-bg, var(--ui-bg-light, #f3f4f6));
  }

  .file-item {
    display: flex;
    align-items: center;
    gap: 0.5em;
    flex-wrap: wrap;
    font-size: 0.85rem;
  }

  .file-label {
    min-width: 5.5em;
    color: var(--ui-text-sub, #666666);
    font-weight: 500;
  }
}
</style>
