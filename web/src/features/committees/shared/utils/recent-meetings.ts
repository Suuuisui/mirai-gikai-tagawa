import type { CommitteeMeetingListItem } from "../types";

/**
 * トップページに出す最近の会議を新しい順に選ぶ。
 * 見出しが無い記録と、議会の運営だけを話した会議（議事日程の確認など）は除く
 */
export function pickRecentMeetings(
  meetings: readonly CommitteeMeetingListItem[],
  count: number
): CommitteeMeetingListItem[] {
  return meetings
    .filter(
      (meeting) =>
        meeting.headline !== null &&
        meeting.topics.some((topic) => topic !== "assembly")
    )
    .sort((a, b) => b.meeting_date.localeCompare(a.meeting_date))
    .slice(0, count);
}
