import { ChevronRight } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { TOP_SECTION_IDS } from "@/components/top/section-jump-nav";
import { SectionHeading } from "@/components/ui/section-heading";
import { TextLink } from "@/components/ui/text-link";
import { routes } from "@/lib/routes";
import { formatDateWithDots } from "@/lib/utils/date";
import { CURRENT_ISSUES } from "../../shared/data/current-issues";

/** トップに出す論点の数（残りは「すべて見る」から） */
const TOP_ISSUE_COUNT = 6;

/**
 * トップページの「いま話題のこと」。
 * 議案名ではなく論点の名前と、いまの状況を1〜2文で見せる入口
 */
export function TopIssuesSection() {
  return (
    <section
      id={TOP_SECTION_IDS.issues}
      className="flex flex-col gap-4 scroll-mt-36"
    >
      <div className="flex flex-col gap-1.5">
        <SectionHeading>いま話題のこと</SectionHeading>
        <p className="text-xs font-medium text-mirai-text-muted">
          議会で議論が続いている話を、いまの状況から読めます
        </p>
      </div>
      <ul className="flex flex-col divide-y divide-mirai-border-muted border-y border-mirai-border-muted">
        {CURRENT_ISSUES.slice(0, TOP_ISSUE_COUNT).map((issue) => (
          <li key={issue.id}>
            <Link
              href={`${routes.issues()}#${issue.id}` as Route}
              className="group flex items-center gap-3 py-4 transition-colors hover:bg-mirai-surface-key-subtle"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-base font-bold leading-snug text-mirai-text">
                  {issue.title}
                </span>
                <span className="text-sm leading-relaxed text-mirai-text-secondary">
                  {issue.now}
                </span>
                <span className="text-xs text-mirai-text-muted">
                  {formatDateWithDots(issue.asOf)} 時点
                </span>
              </span>
              <ChevronRight
                aria-hidden
                className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </li>
        ))}
      </ul>
      <TextLink href={routes.issues()} className="self-end text-sm font-bold">
        話題をすべて見る（{CURRENT_ISSUES.length}件）
      </TextLink>
    </section>
  );
}
