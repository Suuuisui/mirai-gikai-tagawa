"use client";

import type { LucideIcon } from "lucide-react";
import {
  ClipboardList,
  Landmark,
  MessageSquareText,
  Newspaper,
  ScrollText,
  Search,
  UserCheck,
  Users,
  Vote,
} from "lucide-react";
import type { Route } from "next";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { InterviewHeaderActions } from "@/features/interview-session/client/components/interview-header-actions";
import { isInterviewPage } from "@/lib/page-layout-utils";
import { routes } from "@/lib/routes";
import { HamburgerMenu } from "./hamburger-menu";
import { useHideOnScroll } from "./use-hide-on-scroll";

type NavLinkItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

// lg以上（デスクトップ）: ロゴ右側に主要ページへのテキストリンクを並べる
// （「みらい議会とは」「選挙の投票率」はハンバーガーメニューとフッターに残し、幅を空けている）
const DESKTOP_NAV_LINKS: NavLinkItem[] = [
  { label: "いま話題のこと", href: routes.issues(), icon: Newspaper },
  { label: "議案を検索", href: routes.search(), icon: Search },
  {
    label: "議会まとめ",
    href: routes.sessionArchive(),
    icon: Landmark,
  },
  { label: "一般質問", href: routes.questions(), icon: MessageSquareText },
  {
    label: "議員",
    href: routes.memberArchive(),
    icon: Users,
  },
  { label: "委員会の記録", href: routes.committees(), icon: ClipboardList },
  { label: "請願・陳情", href: routes.petitions(), icon: ScrollText },
  { label: "新市長の動き", href: routes.mayor(), icon: UserCheck },
];

// lg未満（モバイル）: ヘッダー2段目の横スクロールクイックナビ
const MOBILE_QUICK_LINKS: NavLinkItem[] = [
  { label: "いま話題のこと", href: routes.issues(), icon: Newspaper },
  { label: "議会まとめ", href: routes.sessionArchive(), icon: Landmark },
  { label: "一般質問", href: routes.questions(), icon: MessageSquareText },
  { label: "新市長の動き", href: routes.mayor(), icon: UserCheck },
  { label: "議案を検索", href: routes.search(), icon: Search },
  {
    label: "議員・提出者から見る",
    href: routes.memberArchive(),
    icon: Users,
  },
  { label: "委員会の記録", href: routes.committees(), icon: ClipboardList },
  { label: "請願・陳情", href: routes.petitions(), icon: ScrollText },
  { label: "選挙の投票率", href: routes.elections(), icon: Vote },
];

// 難易度切り替え（説明をもっと詳しく）は、田川市版では hard 難易度の
// 議案本文を用意していないため一時的に非表示にしている。
// hard 版コンテンツを用意した際に DifficultySelector を復活させること。
export function HeaderClient() {
  const pathname = usePathname();
  const showInterviewActions = isInterviewPage(pathname);
  // モバイルではヘッダーが画面の約15%を占めるため、下スクロール中は隠して
  // 本文を広く見せる（上スクロールで即座に再表示）。lg以上では常に表示
  const isHidden = useHideOnScroll();

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 bg-white border-b border-mirai-border-muted transition-transform duration-300 lg:translate-y-0 ${
        isHidden ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2">
          {/* Logo / Site Title */}
          <Link
            href={routes.home()}
            className="flex min-w-0 flex-1 items-center space-x-2 lg:flex-none"
            aria-label="ホーム"
          >
            <Image
              src="/img/logo.svg"
              alt="みらい議会＠田川市"
              width={42}
              height={36}
              className="shrink-0"
            />
            <Image
              src="/img/service-logo.svg"
              alt="みらい議会＠田川市"
              width={115}
              height={21}
              className="h-auto w-[96px] shrink-0 sm:w-[115px]"
            />
          </Link>

          <div className="flex shrink-0 items-center gap-1">
            {/* デスクトップ用テキストナビ（lg以上のみ表示） */}
            <nav
              className="hidden items-center gap-1 lg:flex"
              aria-label="主要ナビゲーション"
            >
              {/* lg（1024px）では7項目が収まらないため、アイコンは xl 以上でだけ出し、余白も詰める */}
              {DESKTOP_NAV_LINKS.map(({ label, href, icon: Icon }) => (
                <Link
                  key={label}
                  href={href as Route}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-2 text-[13px] font-medium text-mirai-text transition-colors hover:bg-muted/50 xl:px-3 xl:text-sm"
                >
                  <Icon className="hidden h-4 w-4 shrink-0 text-primary-accent xl:block" />
                  {label}
                </Link>
              ))}
            </nav>

            {/* モバイル用検索アイコン（lg未満のみ表示） */}
            <Button
              asChild
              variant="ghost"
              size="icon"
              className="h-10 w-10 lg:hidden"
            >
              <Link href={routes.search()} aria-label="議案を検索">
                <Search className="h-5 w-5" />
              </Link>
            </Button>

            {showInterviewActions && <InterviewHeaderActions />}
            <HamburgerMenu />
          </div>
        </div>

        {/* モバイル用クイックナビ（lg未満のみ表示、横スクロール） */}
        <div className="relative lg:hidden">
          <nav
            className="flex items-center gap-1.5 overflow-x-auto pt-0.5 pb-2.5 pr-6 scrollbar-hide"
            aria-label="クイックナビゲーション"
          >
            {MOBILE_QUICK_LINKS.map(({ label, href, icon: Icon }) => (
              <Link
                key={label}
                href={href as Route}
                className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-mirai-border bg-white px-3 py-1.5 text-sm font-medium text-mirai-text transition-all hover:bg-mirai-surface-key active:scale-95"
              >
                <Icon className="h-4 w-4 shrink-0 text-primary-accent" />
                {label}
              </Link>
            ))}
          </nav>
          {/* 右端のフェード: ナビが横スクロールできることを視覚的に示す */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-white to-transparent"
          />
        </div>
      </div>
    </header>
  );
}
