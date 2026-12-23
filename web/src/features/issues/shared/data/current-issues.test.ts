import { describe, expect, it } from "vitest";
import { COMMITTEE_PROFILES } from "@/features/committees/shared/data/committee-profiles";
import { CURRENT_ISSUES } from "./current-issues";

describe("CURRENT_ISSUES", () => {
  it("id が重複せず、アンカーに使える文字だけでできている", () => {
    const ids = CURRENT_ISSUES.map((issue) => issue.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
  });

  it("見出しと状況がカードに収まる長さである", () => {
    for (const issue of CURRENT_ISSUES) {
      expect(issue.title.length, issue.id).toBeLessThanOrEqual(28);
      expect(issue.now.length, issue.id).toBeLessThanOrEqual(90);
    }
  });

  it("経緯は新しい順で、登録済みの会議を出典に持つ", () => {
    for (const issue of CURRENT_ISSUES) {
      const dates = issue.events.map((event) => event.source.meetingDate);
      expect(dates.length, issue.id).toBeGreaterThan(0);
      expect(dates, issue.id).toEqual([...dates].sort().reverse());
      for (const event of issue.events) {
        expect(COMMITTEE_PROFILES, event.text).toHaveProperty([
          event.source.committeeName,
        ]);
      }
    }
  });

  it("状況の確認日は、経緯の最新の日付より前にならない", () => {
    for (const issue of CURRENT_ISSUES) {
      expect(issue.asOf >= issue.events[0].source.meetingDate, issue.id).toBe(
        true
      );
    }
  });

  it("前市長に触れるときは氏名を書く", () => {
    for (const issue of CURRENT_ISSUES) {
      const texts = [issue.now, ...issue.events.map((event) => event.text)];
      for (const text of texts.filter((t) => t.includes("前市長"))) {
        expect(text).toContain("村上卓哉");
      }
    }
  });
});
