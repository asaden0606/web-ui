import { DateTime } from "luxon";
import type { AxiosInstance, AxiosRequestConfig } from "axios";
import axios from "axios";

// 本文やタイトルなどの自由入力テキストキー（日付と誤認させないための除外リスト）
const EXCLUDED_DATE_KEYS = new Set([
  "text",
  "content",
  "body",
  "comment",
  "message",
  "userName",
  "name",
  "title",
  "description",
  "reason",
  "detail",
  "query",
  "redirect",
  "experimentTag",
  "memo",
  "label",
  "profileName",
  "profileNameSnapshot",
]);

function dateParseChallenge(key: string, val: unknown): unknown {
  if (typeof val === "string" && !EXCLUDED_DATE_KEYS.has(key)) {
    let parsed: DateTime | null = null;
    if (val.match(/^\d{4}-\d{1,2}-\d{1,2} \d{1,2}:\d{1,2}:\d{1,2}(\.\d+)?$/)) {
      parsed = DateTime.fromSQL(val);
    } else if (val.match(/^\d{4}-\d{1,2}-\d{1,2}[T ]\d{1,2}:\d{1,2}:\d{1,2}(\.\d+)?$/)) {
      parsed = DateTime.fromISO(val.replace(" ", "T"));
    } else if (val.match(/^\d{4}-\d{1,2}-\d{1,2}$/)) {
      parsed = DateTime.fromISO(val);
    }

    if (parsed && parsed.isValid) {
      return parsed;
    }
  }
  return val;
}

export const DEFAULT_AXIOS_CONFIG: AxiosRequestConfig = {
  transformResponse: (data: unknown) => {
    if (typeof data === "string") {
      try {
        return JSON.parse(data, dateParseChallenge);
      } catch {
        // Ignore error
      }
    }
    return data;
  },
};

let AXIOS: AxiosInstance = axios.create(DEFAULT_AXIOS_CONFIG);

export type HeaderProvider = () => Record<string, string>;

const headerProviders: HeaderProvider[] = [];
let apiPrefix = "/api/";
let tokenStorageKey = "token";

export default class ServiceBase {
  public static setAxiosInstance(instance: AxiosInstance): void {
    AXIOS = instance;
  }

  public static getAxiosInstance(): AxiosInstance {
    return AXIOS;
  }

  public static setBaseUrl(url: string): void {
    AXIOS.defaults.baseURL = url;
  }

  public static getBaseUrl(): string | undefined {
    return AXIOS.defaults.baseURL;
  }

  public static setApiPrefix(prefix: string): void {
    apiPrefix = prefix.endsWith("/") ? prefix : `${prefix}/`;
  }

  public static setTokenStorageKey(key: string): void {
    tokenStorageKey = key;
  }

  public static registerHeaderProvider(provider: HeaderProvider): void {
    headerProviders.push(provider);
  }

  public static clearHeaderProviders(): void {
    headerProviders.length = 0;
  }

  public static addExcludedDateKeys(keys: string[]): void {
    for (const key of keys) {
      EXCLUDED_DATE_KEYS.add(key);
    }
  }

  private resolveUrl(path: string): string {
    const cleanPath = path.startsWith("/") ? path.substring(1) : path;
    return `${apiPrefix}${cleanPath}`;
  }

  private getAuthConfig(config?: AxiosRequestConfig): AxiosRequestConfig {
    const token = localStorage.getItem(tokenStorageKey);
    const headers: Record<string, string> = {};

    for (const provider of headerProviders) {
      try {
        Object.assign(headers, provider());
      } catch {
        // ignore provider error
      }
    }

    Object.assign(headers, (config?.headers as Record<string, string>) || {});

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    return {
      ...config,
      headers,
    };
  }

  private checkResponseError(responseData: unknown): void {
    if (responseData && typeof responseData === "object" && "error" in responseData) {
      const err = (responseData as { error: unknown }).error;
      if (err) {
        throw new Error(String(err));
      }
    }
  }

  public async post<T>(path: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const payload = typeof data === "object" && data !== null ? { ...data } : (data ?? {});
    const getURL = this.resolveUrl(path);

    const mergedConfig: AxiosRequestConfig = this.getAuthConfig({
      ...config,
      headers: {
        "Content-Type": "application/json",
        ...(config?.headers || {}),
      },
    });

    const resp = await AXIOS.post(getURL, payload, mergedConfig);
    const respdata = resp.data;
    this.checkResponseError(respdata);

    return respdata as T;
  }

  public async postWithParams<T>(
    path: string,
    params?: Record<string, unknown>,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const getURL = this.resolveUrl(path);

    const mergedConfig: AxiosRequestConfig = this.getAuthConfig({
      ...config,
      params: params,
      headers: {
        "Content-Type": "application/json",
        ...(config?.headers || {}),
      },
    });

    const resp = await AXIOS.post(getURL, null, mergedConfig);
    const respdata = resp.data;
    this.checkResponseError(respdata);

    return respdata as T;
  }

  public async postFile<T>(
    path: string,
    hash: Record<string, unknown>,
    config?: AxiosRequestConfig
  ): Promise<T> {
    const params = new FormData();
    for (const key in hash) {
      if (Object.prototype.hasOwnProperty.call(hash, key)) {
        const value = hash[key];
        if (value !== undefined && value !== null && value !== "") {
          params.append(key, value as Blob | string);
        }
      }
    }

    const baseConfig = config || {
      headers: {
        "content-type": "multipart/form-data",
      },
    };
    const mergedConfig = this.getAuthConfig(baseConfig);

    const getURL = this.resolveUrl(path);
    const resp = await AXIOS.post(getURL, params, mergedConfig);
    const respdata = resp.data;
    this.checkResponseError(respdata);

    return respdata as T;
  }

  toQueryString(map: Record<string, unknown>): string {
    const pairs: string[] = [];
    for (const key in map) {
      if (Object.prototype.hasOwnProperty.call(map, key)) {
        const value = map[key];
        if (value !== undefined && value !== null) {
          pairs.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
        }
      }
    }
    return pairs.join("&");
  }

  public async get<TSrc>(path: string, config?: AxiosRequestConfig): Promise<TSrc> {
    const getURL = this.resolveUrl(path);
    const mergedConfig = this.getAuthConfig(config);

    const resp = await AXIOS.get(getURL, mergedConfig);
    const respdata = resp.data;
    this.checkResponseError(respdata);

    return respdata as TSrc;
  }

  public async put<T>(path: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    const payload = typeof data === "object" && data !== null ? { ...data } : (data ?? {});
    const getURL = this.resolveUrl(path);

    const mergedConfig: AxiosRequestConfig = this.getAuthConfig({
      ...config,
      headers: {
        "Content-Type": "application/json",
        ...(config?.headers || {}),
      },
    });

    const resp = await AXIOS.put(getURL, payload, mergedConfig);
    const respdata = resp.data;
    this.checkResponseError(respdata);

    return respdata as T;
  }

  public async delete<T = void>(path: string, config?: AxiosRequestConfig): Promise<T> {
    const getURL = this.resolveUrl(path);
    const mergedConfig = this.getAuthConfig(config);

    const resp = await AXIOS.delete(getURL, mergedConfig);
    const respdata = resp.data;
    this.checkResponseError(respdata);

    return respdata as T;
  }

  public getParam<TSrc>(
    path: string,
    params?: Record<string, unknown>,
    config?: AxiosRequestConfig
  ): Promise<TSrc> {
    const option = this.toQueryString(params ?? {});
    const url = option ? `${path}?${option}` : path;
    return this.get<TSrc>(url, config);
  }
}
