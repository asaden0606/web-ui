import { describe, expect, it } from "vitest";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { evaluatePasswordStrength } from "../../src/utils/PasswordStrength";
import PasswordStrengthMeter from "../../src/components/PasswordStrengthMeter.vue";

describe("evaluatePasswordStrength", () => {
  it("returns none when password is empty", () => {
    expect(evaluatePasswordStrength("")).toEqual({
      level: "none",
      label: "",
      bars: 0,
      hint: "",
    });
  });

  it("evaluates short or single-type passwords as low", () => {
    expect(evaluatePasswordStrength("12345").level).toBe("low");
    expect(evaluatePasswordStrength("12345678").level).toBe("low");
    expect(evaluatePasswordStrength("aaaaaaaaaaaa").level).toBe("low");
  });

  it("evaluates mixed 8+ char passwords as medium", () => {
    expect(evaluatePasswordStrength("Abcd1234").level).toBe("medium");
    expect(evaluatePasswordStrength("abcdefghijkl").level).toBe("medium");
  });

  it("evaluates strong passwords as high", () => {
    expect(evaluatePasswordStrength("Abcd1234!").level).toBe("high");
    expect(evaluatePasswordStrength("Abcdefgh1234").level).toBe("high");
  });
});

describe("PasswordStrengthMeter", () => {
  it("renders nothing when password is empty", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () => h(PasswordStrengthMeter, { password: "" }),
      })
    );
    expect(html).not.toContain("セキュリティ強度");
  });

  it("renders strength label when password is provided", async () => {
    const html = await renderToString(
      createSSRApp({
        render: () => h(PasswordStrengthMeter, { password: "Abcd1234!" }),
      })
    );
    expect(html).toContain("セキュリティ強度:");
    expect(html).toContain("高");
  });
});
