import { EXTERNAL_LINKS } from "@/config/external-links";
import { routes } from "@/lib/routes";

export type FooterLink = {
  label: string;
  href: string;
  external?: boolean;
};

export type FooterPolicyLink = {
  label: string;
  href: string;
  external?: boolean;
};

export const primaryLinks: FooterLink[] = [
  {
    label: "TOP",
    href: routes.home(),
  },
  {
    label: "いま話題のこと",
    href: routes.issues(),
  },
  {
    label: "議案を検索",
    href: routes.search(),
  },
  {
    label: "議会ごとのまとめ",
    href: routes.sessionArchive(),
  },
  {
    label: "議員・提出者から見る",
    href: routes.memberArchive(),
  },
  {
    label: "過去の会期",
    href: routes.archive(),
  },
  {
    label: "委員会の記録",
    href: routes.committees(),
  },
  {
    label: "一般質問",
    href: routes.questions(),
  },
  {
    label: "請願・陳情",
    href: routes.petitions(),
  },
  {
    label: "新市長の動き",
    href: routes.mayor(),
  },
  {
    label: "選挙の投票率",
    href: routes.elections(),
  },
  {
    label: "本会議の傍聴者数",
    href: routes.attendance(),
  },
  {
    label: "情報のもと（出典）",
    href: routes.sources(),
  },
  {
    label: "みらい議会とは",
    href: EXTERNAL_LINKS.ABOUT_NOTE,
    external: true,
  },
];

export const policyLinks: FooterPolicyLink[] = [
  {
    label: "よくあるご質問",
    href: EXTERNAL_LINKS.FAQ,
    external: true,
  },
  {
    label: "利用規約",
    href: routes.terms(),
  },
  {
    label: "プライバシーポリシー",
    href: routes.privacy(),
  },
  {
    label: "自主制作ガイドライン",
    href: EXTERNAL_LINKS.FORK_GUIDELINES_NOTE,
    external: true,
  },
];
