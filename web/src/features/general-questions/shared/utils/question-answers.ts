import { compactMemberName } from "./group-questions";

const MEMBER_POINT = /^【(.+?)議員】\s*(.+)$/;

/**
 * 本会議（一般質問）の記録の要点（「【榊原大祐議員】〜を質問→〜と答弁」）を
 * 議員ごとに分ける。議員名の付かない要点は含めない。キーは空白を除いた氏名
 */
export function groupAnswersByMember(
  keyPoints: readonly string[]
): Map<string, string[]> {
  const byMember = new Map<string, string[]>();
  for (const point of keyPoints) {
    const match = MEMBER_POINT.exec(point);
    if (!match) continue;
    const name = compactMemberName(match[1]);
    byMember.set(name, [...(byMember.get(name) ?? []), match[2]]);
  }
  return byMember;
}

/** 質問日と議員名から答弁の要点を引くキー */
export function answerKey(date: string, memberName: string): string {
  return `${date}|${compactMemberName(memberName)}`;
}
