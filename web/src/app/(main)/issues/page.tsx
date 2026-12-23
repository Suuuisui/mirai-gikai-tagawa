import type { Metadata } from "next";
import { IssueListPage } from "@/features/issues/server/components/issue-list-page";
import { routes } from "@/lib/routes";
import { PAGE_COPY } from "@/lib/seo/page-copy";
import { buildPageShareMetadata } from "@/lib/seo/share-metadata";

// ISR: 論点は静的データ、会議へのリンクは委員会記録のタグで更新される
export const revalidate = false;

export const metadata: Metadata = {
  title: PAGE_COPY.issues.title,
  description: PAGE_COPY.issues.description,
  alternates: {
    canonical: routes.issues(),
  },
  ...buildPageShareMetadata({
    ...PAGE_COPY.issues,
    path: routes.issues(),
  }),
};

export default function IssuesPage() {
  return <IssueListPage />;
}
