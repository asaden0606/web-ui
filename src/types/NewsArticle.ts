import type { DateTime } from "luxon";

export interface NewsArticleViewItem {
  key?: string | number;
  title: string;
  url: string;
  source: string;
  publishedAt: DateTime | string;
  imageUrl?: string | null;
}
