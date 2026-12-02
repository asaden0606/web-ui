import ServiceBase from "./ServiceBase";
import type { NewsArticleResponse, TopNewsResponse } from "../types/news";

export class NewsService extends ServiceBase {
  async topNews() {
    return this.get<TopNewsResponse>("news/top");
  }

  async getArticles(newsCronId: number, offset: number) {
    return this.get<NewsArticleResponse>(`news/articles?cronId=${newsCronId}&offset=${offset}`);
  }

  async addFavorite(source: string) {
    return this.postWithParams("news/favorite/add", {
      source,
    });
  }

  async deleteFavorite(source: string) {
    return this.postWithParams("news/favorite/delete", {
      source,
    });
  }

  async addCron(cronName: string, cronType: string, cronVal: string) {
    return this.postWithParams("news/crons/add", {
      cronName,
      cronType,
      cronVal,
    });
  }

  async editCron(cronId: number, cronName: string, cronType: string, cronVal: string) {
    return this.postWithParams("news/crons/edit", {
      cronId,
      cronName,
      cronType,
      cronVal,
    });
  }

  async deleteCron(cronId: string) {
    return this.postWithParams("news/crons/delete", {
      cronId,
    });
  }
}
