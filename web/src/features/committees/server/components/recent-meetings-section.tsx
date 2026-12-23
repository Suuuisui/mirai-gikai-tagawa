import { TOP_SECTION_IDS } from "@/components/top/section-jump-nav";
import { SectionHeading } from "@/components/ui/section-heading";
import { TextLink } from "@/components/ui/text-link";
import { routes } from "@/lib/routes";
import { CommitteeMeetingRow } from "../../client/components/committee-meeting-row";
import { pickRecentMeetings } from "../../shared/utils/recent-meetings";
import { getCommitteeMeetingListItems } from "../loaders/get-committee-meeting-list-items";

const RECENT_MEETING_COUNT = 5;

/** トップページの「最近の会議で話されたこと」。会議の見出しを新しい順に並べる */
export async function RecentMeetingsSection() {
  const meetings = pickRecentMeetings(
    await getCommitteeMeetingListItems(),
    RECENT_MEETING_COUNT
  );
  if (meetings.length === 0) return null;

  return (
    <section
      id={TOP_SECTION_IDS.recentMeetings}
      className="flex flex-col gap-4 scroll-mt-36"
    >
      <div className="flex flex-col gap-1.5">
        <SectionHeading>最近の会議で話されたこと</SectionHeading>
        <p className="text-xs font-medium text-mirai-text-muted">
          本会議と委員会の記録を、新しい順に
        </p>
      </div>
      <ul className="flex flex-col divide-y divide-mirai-border-muted border-y border-mirai-border-muted">
        {meetings.map((meeting) => (
          <li key={meeting.id}>
            <CommitteeMeetingRow meeting={meeting} showCommitteeName />
          </li>
        ))}
      </ul>
      <TextLink
        href={routes.committees()}
        className="self-end text-sm font-bold"
      >
        会議の記録をすべて見る
      </TextLink>
    </section>
  );
}
