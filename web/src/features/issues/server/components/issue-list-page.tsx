import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { JumpNav, jumpTargetClassName } from "@/components/ui/jump-nav";
import { SectionHeading } from "@/components/ui/section-heading";
import { SourceNote } from "@/components/ui/source-note";
import { getCommitteeMeetingListItems } from "@/features/committees/server/loaders/get-committee-meeting-list-items";
import { SourceLink } from "@/features/mayor/server/components/mayor-page/source-link";
import { createSourceResolver } from "@/features/mayor/shared/utils/mayor-activity";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { formatDateWithDots } from "@/lib/utils/date";
import { CURRENT_ISSUES } from "../../shared/data/current-issues";

/** 「いま話題のこと」の一覧ページ（/issues）。論点ごとに、いまの状況・これから・経緯を示す */
export async function IssueListPage() {
  const resolve = createSourceResolver({
    meetings: await getCommitteeMeetingListItems(),
    bills: [],
  });

  return (
    <div data-wide-column>
      <div className="bg-mirai-surface-key md:rounded-lg">
        <Container className="py-8">
          <h1 className="text-2xl font-bold text-mirai-text">いま話題のこと</h1>
          <p className="mt-2 text-sm leading-relaxed text-mirai-text-secondary">
            田川市議会で議論が続いている話を、論点ごとにまとめました。いまの状況と、これまでの経緯をたどれます。
          </p>
        </Container>
      </div>

      <Container className="flex flex-col gap-10 py-8">
        <JumpNav
          entries={CURRENT_ISSUES.map((issue) => ({
            label: issue.title,
            href: `#${issue.id}`,
          }))}
        />
        {CURRENT_ISSUES.map((issue) => (
          <section
            key={issue.id}
            id={issue.id}
            className={cn(jumpTargetClassName, "flex flex-col gap-4")}
          >
            <SectionHeading>{issue.title}</SectionHeading>
            <div className="flex flex-col gap-2 rounded-lg bg-mirai-surface-key-subtle px-4 py-4 text-mirai-text">
              <p className="text-xs font-bold text-primary-accent">
                いまの状況（{formatDateWithDots(issue.asOf)} 時点）
              </p>
              <p className="text-base font-bold leading-relaxed">{issue.now}</p>
              {issue.next && (
                <p className="text-sm leading-relaxed">
                  <span className="mr-2 font-bold">これから</span>
                  {issue.next}
                </p>
              )}
            </div>
            <ol className="flex flex-col divide-y divide-mirai-border-muted">
              {issue.events.map((event) => {
                const link = resolve(event.source);
                return (
                  <li
                    key={event.text}
                    className="flex flex-col gap-1 py-3 first:pt-0 sm:flex-row sm:gap-4"
                  >
                    <time
                      dateTime={event.source.meetingDate}
                      className="shrink-0 text-xs font-bold leading-6 text-primary-accent sm:w-20"
                    >
                      {formatDateWithDots(event.source.meetingDate)}
                    </time>
                    <div className="flex flex-col gap-1.5">
                      <p className="text-sm leading-relaxed text-mirai-text">
                        {event.text}
                      </p>
                      {link && (
                        <SourceLink
                          link={link}
                          showSource
                          className="text-xs"
                        />
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
        <SourceNote>
          公式YouTube中継の文字起こしと開示文書をもとにした当サイトの会議の記録から、運営者がまとめたものです。取り上げる話題は運営者が選んでおり、特定の立場を支持するものではありません。
        </SourceNote>
      </Container>

      <Container className="py-8">
        <Breadcrumb
          items={[
            { label: "TOP", href: routes.home() },
            { label: "いま話題のこと" },
          ]}
        />
      </Container>
    </div>
  );
}
