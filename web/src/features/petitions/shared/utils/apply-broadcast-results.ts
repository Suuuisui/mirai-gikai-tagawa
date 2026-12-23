import type { PetitionRecord } from "@mirai-gikai/shared/council/types";
import type { PetitionBroadcastResult } from "../data/petition-broadcast-results";

/**
 * 公式ページの記録に、中継で確認した結果を重ねる。
 * 公式ページに同じ日以降の結果が載っていれば、公式の表記をそのまま使う
 */
export function applyBroadcastResults(
  records: readonly PetitionRecord[],
  results: readonly PetitionBroadcastResult[]
): PetitionRecord[] {
  const byId = new Map(results.map((result) => [result.id, result]));
  return records.map((record) => {
    const broadcast = byId.get(record.id);
    if (
      !broadcast ||
      (record.decidedDate !== null &&
        record.decidedDate >= broadcast.decidedDate)
    ) {
      return record;
    }
    return {
      ...record,
      decidedDate: broadcast.decidedDate,
      status: broadcast.status,
      result: `${broadcast.result}・本会議の中継映像より`,
    };
  });
}
