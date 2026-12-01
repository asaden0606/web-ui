<script lang="ts" setup>
import { computed } from "vue";
import AttachFile from "./AttachFile.vue";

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
  }>(),
  {
    attachments: () => [],
    highlighted: false,
  }
);

const messageParts = computed<MessagePart[]>(() => {
  const parts: MessagePart[] = [];
  const linkPattern = /\bhttps?:\/\/[-A-Z0-9+&@#\/%?=~_|!:,.;]*[-A-Z0-9+&@#\/%=~_|]/ig;
  let cursor = 0;
  let match: RegExpExecArray | null;

  while ((match = linkPattern.exec(props.text)) !== null) {
    if (match.index > cursor) {
      parts.push({ type: "text", text: props.text.slice(cursor, match.index) });
    }
    parts.push({ type: "link", text: match[0] });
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
        <slot name="actions" />
      </div>
    </header>
    <div class="message-body">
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
}
</style>
