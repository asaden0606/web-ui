<script lang="ts" setup>
import type { StateHandler } from "v3-infinite-loading/lib/types";
import NewsArticleItem from "./NewsArticleItem.vue";
import ReadMore from "./ReadMore.vue";
import type { NewsArticleViewItem } from "../types/NewsArticle";

const props = withDefaults(
  defineProps<{
    articles: NewsArticleViewItem[];
    favoriteSources?: string[];
    hasMore?: boolean;
    showFavorite?: boolean;
    emptyText?: string;
  }>(),
  {
    favoriteSources: () => [],
    hasMore: false,
    showFavorite: true,
    emptyText: "ニュース記事はありません。",
  }
);

const emit = defineEmits<{
  loadMore: [state: StateHandler];
  toggleFavorite: [article: NewsArticleViewItem];
  select: [article: NewsArticleViewItem];
}>();

const toKey = (article: NewsArticleViewItem, index: number) =>
  article.key ?? `${article.source}-${article.url}-${index}`;
</script>

<template>
  <div class="ui-news-article-list">
    <NewsArticleItem
      v-for="(article, index) in articles"
      :key="toKey(article, index)"
      :article="article"
      :isFavorite="favoriteSources.includes(article.source)"
      :showFavorite="showFavorite"
      class="article-item"
      @toggleFavorite="emit('toggleFavorite', $event)"
      @select="emit('select', $event)"
    />
    <div v-if="articles.length === 0" class="no-articles">
      <p>{{ emptyText }}</p>
    </div>
    <ReadMore v-if="hasMore" @infinite="emit('loadMore', $event)" />
  </div>
</template>

<style lang="scss" scoped>
.ui-news-article-list {
  .article-item {
    margin-bottom: 0.5em;
  }

  .no-articles {
    padding: 1.5em 1em;
    color: var(--ui-text-sub, #666666);
    font-size: 0.9rem;
    text-align: center;
  }
}
</style>
