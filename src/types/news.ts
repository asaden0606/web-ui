import type { DateTime } from "luxon";

export interface CronInfo {
  key: string;
  view: string;
  initVal: string;
  typeVal: string;
  captions: string[];
}

export interface NewsArticle {
  newsCronId: number;
  url: string;
  urlToImage: string;
  title: string;
  source: string;
  description?: string;
  publishedAt: DateTime;
  img?: string;
  timeText?: string;
  isFavorite?: boolean;
}

export interface NewsArticleResponse {
  articles: NewsArticle[];
}

export interface NewsCron {
  newsCronId: number;
  cronName: string;
  cronType: string;
  cronVal: string;
  userId?: number;
  articles: NewsArticle[];
  max?: number;
}

export interface TopNewsResponse {
  crons: NewsCron[];
  favorites: string[];
}
