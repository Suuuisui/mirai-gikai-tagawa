import { describe, expect, it } from "vitest";
import { answerKey, groupAnswersByMember } from "./question-answers";

describe("groupAnswersByMember", () => {
  it("議員名ごとに要点をまとめ、名前の部分を外す", () => {
    const grouped = groupAnswersByMember([
      "【榊原大祐議員】電子投票を質問→費用を試算と答弁",
      "【榊原大祐議員】新庁舎を質問→検討は継続と答弁",
      "【髙瀬冨士夫議員】街路樹を質問",
      "原田誠議員は欠席した",
    ]);
    expect(grouped.get("榊原大祐")).toEqual([
      "電子投票を質問→費用を試算と答弁",
      "新庁舎を質問→検討は継続と答弁",
    ]);
    expect(grouped.get("髙瀬冨士夫")).toHaveLength(1);
    expect(grouped.size).toBe(2);
  });
});

describe("answerKey", () => {
  it("氏名の空白の有無に左右されない", () => {
    expect(answerKey("2026-12-03", "榊原 大祐")).toBe(
      answerKey("2026-12-03", "榊原大祐")
    );
  });
});
