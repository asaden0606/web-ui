import { describe, expect, it } from "vitest";
import UrlUtils from "@/utils/UrlUtils";

describe("UrlUtils", () => {
  it("safeHttpUrl: http/httpsのみ許可しjavascriptや制御文字・バックスラッシュを拒否する", () => {
    expect(UrlUtils.safeHttpUrl("https://example.com/path?a=1")).toBe("https://example.com/path?a=1");
    expect(UrlUtils.safeHttpUrl("  http://localhost:3001/test  ")).toBe("http://localhost:3001/test");
    expect(UrlUtils.safeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(UrlUtils.safeHttpUrl("data:text/html,<script>")).toBeNull();
    expect(UrlUtils.safeHttpUrl("/relative/path")).toBeNull();
    expect(UrlUtils.safeHttpUrl("https://example.com/\nfoo")).toBeNull();
    expect(UrlUtils.safeHttpUrl("https://example.com\\evil")).toBeNull();
  });

  it("safeUrl: http/httpsと安全な相対パスのみ許可し//やバックスラッシュを拒否する", () => {
    expect(UrlUtils.safeUrl("/news/123")).toBe("/news/123");
    expect(UrlUtils.safeUrl("//evil.com")).toBeNull();
    expect(UrlUtils.safeUrl("/\\evil.com")).toBeNull();
    expect(UrlUtils.safeUrl("javascript:void(0)")).toBeNull();
  });
});
