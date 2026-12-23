import type { PetitionRecord } from "@mirai-gikai/shared/council/types";
import { describe, expect, it } from "vitest";
import { PETITION_BROADCAST_RESULTS } from "../data/petition-broadcast-results";
import { PETITIONS } from "../data/petitions-data";
import { applyBroadcastResults } from "./apply-broadcast-results";

const record: PetitionRecord = {
  ...PETITIONS[0],
  id: "p1",
  decidedDate: null,
  status: "pending",
  result: null,
};
const broadcast = {
  id: "p1",
  decidedDate: "2026-12-18",
  status: "adopted",
  result: "採択",
} as const;

describe("applyBroadcastResults", () => {
  it("公式の結果がまだ無ければ中継の結果を出典つきで重ねる", () => {
    const [applied] = applyBroadcastResults([record], [broadcast]);
    expect(applied.status).toBe("adopted");
    expect(applied.decidedDate).toBe("2026-12-18");
    expect(applied.result).toContain("中継映像");
  });

  it("公式に同じ日以降の結果が載れば公式を優先する", () => {
    const official: PetitionRecord = {
      ...record,
      decidedDate: "2026-12-18",
      status: "adopted",
      result: "採択",
    };
    expect(applyBroadcastResults([official], [broadcast])[0]).toBe(official);
  });

  it("登録した id は請願・陳情の記録に存在する", () => {
    const ids = new Set(PETITIONS.map((petition) => petition.id));
    for (const { id } of PETITION_BROADCAST_RESULTS) {
      expect(ids.has(id), id).toBe(true);
    }
  });
});
