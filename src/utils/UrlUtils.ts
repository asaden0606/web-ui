export default class UrlUtils {
  public static isHttpUrl(url: string | null | undefined): boolean {
    if (!url) return false;
    return /^https?:\/\//i.test(url.trim());
  }

  public static isSafeUrl(url: string | null | undefined): boolean {
    if (!url) return false;
    const trimmed = url.trim();
    return /^https?:\/\//i.test(trimmed) || (trimmed.startsWith("/") && !trimmed.startsWith("//"));
  }

  public static safeHttpUrl(url: string | null | undefined): string | null {
    if (!url) return null;
    const trimmed = url.trim();
    return /^https?:\/\//i.test(trimmed) ? trimmed : null;
  }

  public static safeUrl(url: string | null | undefined): string | null {
    if (!url) return null;
    const trimmed = url.trim();
    return this.isSafeUrl(trimmed) ? trimmed : null;
  }
}
