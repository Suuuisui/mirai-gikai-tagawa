import { describe, expect, it } from "vitest";
import type { CommitteeMeetingListItem } from "../types";
import { pickRecentMeetings } from "./recent-meetings";

function item(
  id: string,
  meeting_date: string,
  overrides: Partial<CommitteeMeetingListItem> = {}
): CommitteeMeetingListItem {
  return {
    id,
    committee_name: "厚生委員会",
    meeting_date,
    headline: "見出し",
    topics: ["welfare"],
    source_type: "youtube",
    ...overrides,
  };
}

describe("pickRecentMeetings", () => {
  it("新しい順に指定件数だけ返し、元の配列は変えない", () => {
    const meetings = [
      item("a", "2026-12-01"),
      item("b", "2026-12-18"),
      item("c", "2026-12-09"),
    ];
    expect(pickRecentMeetings(meetings, 2).map((m) => m.id)).toEqual([
      "b",
      "c",
    ]);
    expect(meetings[0].id).toBe("a");
  });

  it("議会運営だけの会議と、見出しの無い記録を除く", () => {
    const meetings = [
      item("a", "2026-12-18", { topics: ["assembly"] }),
      item("b", "2026-12-17", { headline: null }),
      item("c", "2026-12-16", { topics: ["assembly", "money"] }),
    ];
    expect(pickRecentMeetings(meetings, 5).map((m) => m.id)).toEqual(["c"]);
  });
});
