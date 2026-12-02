import { describe, expect, it } from "vitest";
import { DateTime } from "luxon";
import { sortAndFilterBbsThreads } from "../../src/utils/BbsThreadListUtils";
import type { BBSListItem } from "../../src/types/bbs";

describe("BbsThreadListUtils", () => {
  const sampleThreads: BBSListItem[] = [
    {
      threadId: 1,
      requestKind: "bug",
      title: "表示崩れの修正",
      status: "active",
      resNum: 2,
      userName: "Alice",
      updateTime: DateTime.fromISO("2026-12-01T10:00:00"),
    },
    {
      threadId: 2,
      requestKind: "request",
      title: "検索機能追加",
      status: "close",
      resNum: 5,
      userName: "Bob",
      updateTime: DateTime.fromISO("2026-12-02T10:00:00"),
    },
  ];

  it("filters by localized kind label and sorts descending", () => {
    const result = sortAndFilterBbsThreads(
      sampleThreads,
      { requestKind: "要望" },
      "updateTime",
      "desc"
    );
    expect(result).toHaveLength(1);
    expect(result[0]?.threadId).toBe(2);
  });

  it("sorts by resNum ascending", () => {
    const result = sortAndFilterBbsThreads(sampleThreads, {}, "resNum", "asc");
    expect(result.map((t) => t.threadId)).toEqual([1, 2]);
  });
});
