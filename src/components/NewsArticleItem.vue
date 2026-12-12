<script lang="ts" setup>
import { computed } from "vue";
import { DateTime } from "luxon";
import { Star } from "@lucide/vue";
import TypeUtils from "../utils/TypeUtils";
import UrlUtils from "../utils/UrlUtils";
import type { NewsArticleViewItem } from "../types/NewsArticle";

const props = withDefaults(
  defineProps<{
    article: NewsArticleViewItem;
    isFavorite?: boolean;
    showFavorite?: boolean;
  }>(),
  {
    isFavorite: false,
    showFavorite: true,
  }
);

const emit = defineEmits<{
  toggleFavorite: [article: NewsArticleViewItem];
  select: [article: NewsArticleViewItem];
}>();

const relativeTimeText = (value: number, unit: "分" | "時間" | "日") =>
  `${TypeUtils.toInt(-value)}${unit}前`;

const parsedPublishedAt = computed(() => {
  if (DateTime.isDateTime(props.article.publishedAt)) {
    return props.article.publishedAt;
  }
  return DateTime.fromISO(props.article.publishedAt);
});

const timeText = computed(() => {
  const publishedAt = parsedPublishedAt.value;
  if (!publishedAt.isValid) return "";
  const currentTime = DateTime.local();
  if (currentTime.minus({ hours: 1 }) < publishedAt) {
    return relativeTimeText(publishedAt.diffNow("minutes").minutes, "分");
  }
  if (currentTime.minus({ days: 1 }) < publishedAt) {
    return relativeTimeText(publishedAt.diffNow("hours").hours, "時間");
  }
  return relativeTimeText(publishedAt.diffNow("days").days, "日");
});

const safeArticleUrl = computed(() => UrlUtils.safeHttpUrl(props.article.url));

const resolvedImageUrl = computed(() => {
  const image = props.article.imageUrl;
  if (!image) return null;

  const safeDirect = UrlUtils.safeHttpUrl(image);
  if (safeDirect) {
    return safeDirect;
  }
  if (!image.startsWith("/") || image.startsWith("//")) {
    return null;
  }

  try {
    return UrlUtils.safeHttpUrl(new URL(props.article.url).origin + image);
  } catch {
    return null;
  }
});

const starFill = computed(() => {
  return props.isFavorite
    ? "var(--ui-news-favorite-active, #ff0000)"
    : "var(--ui-news-favorite-inactive, #ffffff)";
});

const onFavoriteClick = () => {
  emit("toggleFavorite", props.article);
};
</script>

<template>
  <component
    :is="safeArticleUrl ? 'a' : 'div'"
    v-bind="
      safeArticleUrl
        ? { href: safeArticleUrl, target: '_blank', rel: 'noopener noreferrer' }
        : {}
    "
    class="ui-news-article-row"
    @click="emit('select', article)"
  >
    <img v-if="resolvedImageUrl" :src="resolvedImageUrl" class="article-icon" alt="" />
    <span class="article-text">
      <span class="article-time">{{ timeText }}</span>
      <span class="article-source">{{ article.source.slice(0, 5) }}</span>
      <span class="article-title">{{ article.title }}</span>
    </span>
    <button
      v-if="showFavorite"
      type="button"
      class="favorite-button"
      :aria-pressed="isFavorite"
      :aria-label="isFavorite ? 'お気に入り解除' : 'お気に入り登録'"
      @click.stop.prevent="onFavoriteClick"
    >
      <Star class="favorite-icon" :fill="starFill" :size="18" :stroke-width="1.5" />
    </button>
  </component>
</template>

<style lang="scss" scoped>
.ui-news-article-row {
  display: flex;
  align-items: center;
  gap: 0.6em;
  color: var(--ui-text, inherit);
  text-decoration: none;
  width: 100%;
  box-sizing: border-box;

  .article-icon {
    width: 38px;
    height: 38px;
    flex-shrink: 0;
    object-fit: cover;
    border-radius: 4px;
  }

  .article-text {
    flex: 1;
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    display: inline-flex;
    align-items: center;
    gap: 0.5em;

    .article-time {
      flex-shrink: 0;
      color: var(--ui-text-sub, #666666);
      font-size: 0.85rem;
    }

    .article-source {
      flex-shrink: 0;
      font-weight: 500;
      font-size: 0.85rem;
    }

    .article-title {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  .favorite-button {
    flex-shrink: 0;
    width: 2rem;
    height: 2rem;
    padding: 0;
    border: none;
    background: transparent;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--ui-text, #333333);

    .favorite-icon {
      display: block;
      width: 1.5rem;
      height: 1.5rem;
    }
  }
}
</style>
