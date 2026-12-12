export type PasswordStrengthLevel = "none" | "low" | "medium" | "high";

export interface PasswordStrengthResult {
  level: PasswordStrengthLevel;
  label: string;
  /** 0 (未入力) 〜 3 (高) */
  bars: number;
  hint: string;
}

/**
 * パスワードのセキュリティ強度を評価する（表示・案内用であり入力を拒否しない）。
 */
export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return {
      level: "none",
      label: "",
      bars: 0,
      hint: "",
    };
  }

  const length = password.length;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);
  const typesCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  const isRepeatedChar = /^(.)\1+$/.test(password);

  if (isRepeatedChar || length < 8) {
    return {
      level: "low",
      label: "低",
      bars: 1,
      hint:
        length < 8
          ? "8文字以上にし、英大文字・小文字・数字・記号を組み合わせると安全性が高まります"
          : "同じ文字の連続は避けてください",
    };
  }

  const lengthScore = length >= 12 ? 2 : 1;
  const totalScore = lengthScore + typesCount;

  if (totalScore <= 2) {
    return {
      level: "low",
      label: "低",
      bars: 1,
      hint: "英大文字・小文字・数字・記号を組み合わせると安全性が高まります",
    };
  }

  if (totalScore <= 4) {
    return {
      level: "medium",
      label: "中",
      bars: 2,
      hint: "12文字以上や記号を含めるとさらに安全性が高まります",
    };
  }

  return {
    level: "high",
    label: "高",
    bars: 3,
    hint: "",
  };
}
