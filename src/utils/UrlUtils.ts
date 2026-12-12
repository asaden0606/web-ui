export default class UrlUtils {
  private static hasControlOrBackslash(trimmed: string): boolean {
    return /[\u0000-\u001F\u007F\\]/.test(trimmed);
  }

  public static isHttpUrl(url: string | null | undefined): boolean {
    if (!url) return false;
    const trimmed = url.trim();
    if (this.hasControlOrBackslash(trimmed)) return false;
    return /^https?:\/\//i.test(trimmed);
  }

  public static isSafeUrl(url: string | null | undefined): boolean {
    if (!url) return false;
    const trimmed = url.trim();
    if (this.hasControlOrBackslash(trimmed)) return false;
    return /^https?:\/\//i.test(trimmed) || (trimmed.startsWith("/") && !trimmed.startsWith("//"));
  }

  public static safeHttpUrl(url: string | null | undefined): string | null {
    if (!url) return null;
    const trimmed = url.trim();
    return this.isHttpUrl(trimmed) ? trimmed : null;
  }

  public static safeUrl(url: string | null | undefined): string | null {
    if (!url) return null;
    const trimmed = url.trim();
    return this.isSafeUrl(trimmed) ? trimmed : null;
  }
}
