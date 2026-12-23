/**
 * web アプリの内部ルート定義
 *
 * app/ ディレクトリの page.tsx と 1:1 対応する。
 * Link href や router.push には必ずこのファイルの関数を使うこと。
 * 新しいページを追加したらここにもルートを追加し、テストを通すこと。
 */

/** 委員会記録一覧でテーマ絞り込みを載せるクエリ名（routes.committeesByTopic と CommitteeExplorer が共有） */
export const COMMITTEE_TOPIC_PARAM = "topic";

export const routes = {
  // ── 静的ルート ──────────────────────────────────────
  home: () => "/" as const,
  terms: () => "/terms" as const,
  privacy: () => "/privacy" as const,
  search: () => "/search" as const,
  /** 情報のもと（出典）の種類と読み方の説明 */
  sources: () => "/sources" as const,

  // ── 議案 ──────────────────────────────────────────
  billDetail: (billId: string) => `/bills/${billId}` as const,
  billOpinions: (billId: string) => `/bills/${billId}/opinions` as const,
  billTopics: (billId: string) => `/bills/${billId}/topics` as const,
  billTopicDetail: (billId: string, topicId: string, filter?: string) =>
    filter && filter !== "all"
      ? (`/bills/${billId}/topics/${topicId}?filter=${encodeURIComponent(filter)}` as const)
      : (`/bills/${billId}/topics/${topicId}` as const),

  // ── インタビュー ──────────────────────────────────
  interviewLP: (billId: string) => `/bills/${billId}/interview` as const,
  interviewDisclosure: (billId: string) =>
    `/bills/${billId}/interview/disclosure` as const,
  interviewChat: (billId: string) => `/bills/${billId}/interview/chat` as const,

  // ── プレビュー（token 付き） ──────────────────────
  previewBillDetail: (billId: string, token: string) =>
    `/preview/bills/${billId}?token=${encodeURIComponent(token)}` as const,
  previewInterviewLP: (billId: string, token: string) =>
    `/preview/bills/${billId}/interview?token=${encodeURIComponent(token)}` as const,
  previewInterviewDisclosure: (billId: string, token: string) =>
    `/preview/bills/${billId}/interview/disclosure?token=${encodeURIComponent(token)}` as const,
  previewInterviewChat: (billId: string, token: string) =>
    `/preview/bills/${billId}/interview/chat?token=${encodeURIComponent(token)}` as const,

  // ── レポート ──────────────────────────────────────
  publicReport: (reportId: string) => `/report/${reportId}` as const,
  reportComplete: (reportId: string) => `/report/${reportId}/complete` as const,
  legacyReportChatLog: (reportId: string) =>
    `/report/${reportId}/chat-log` as const,

  // ── 田川市議会セッション（過去の議案アーカイブ） ─────────────
  archive: () => "/archive" as const,
  archiveSessionBills: (slug: string) => `/archive/${slug}/bills` as const,

  // ── 会期まとめ ────────────────────────────────────
  sessionArchive: () => "/sessions" as const,
  sessionSummary: (id: string) => `/sessions/${id}` as const,

  // ── 市長・選挙 ────────────────────────────────────
  mayor: () => "/mayor" as const,
  elections: () => "/elections" as const,
  attendance: () => "/attendance" as const,

  // ── 一般質問・請願陳情 ────────────────────────────
  questions: () => "/questions" as const,
  /** いま話題のこと（論点ごとの状況と経緯） */
  issues: () => "/issues" as const,
  /** 定例会1回分の一般質問（sessionKey は diet_sessions.slug と同じ形式） */
  questionSession: (sessionKey: string) => `/questions/${sessionKey}` as const,
  petitions: () => "/petitions" as const,

  // ── 委員会 ────────────────────────────────────────
  committees: () => "/committees" as const,
  /** テーマで絞り込み済みの委員会記録一覧（CommitteeExplorer がクエリを読む） */
  committeesByTopic: (topicId: string) =>
    `/committees?${COMMITTEE_TOPIC_PARAM}=${encodeURIComponent(topicId)}` as const,
  committeeMeeting: (id: string) => `/committees/${id}` as const,
  /**
   * 委員会ごとの記録ページ（その委員会の全会議を年ごとに並べる）。
   * slug は getCommitteeSlug の戻り値。未登録の委員会は委員会名そのものなのでエンコードする
   */
  committeeGroup: (slug: string) =>
    `/committees/group/${encodeURIComponent(slug)}` as const,

  // ── タグ ──────────────────────────────────────────
  tagBills: (tagId: string) => `/tags/${tagId}` as const,

  // ── 議員・提出者 ──────────────────────────────────
  memberArchive: () => "/members" as const,
  memberDetail: (name: string) =>
    `/members/${encodeURIComponent(name)}` as const,
  proposerBills: (proposer: string) => `/proposers/${proposer}` as const,
} as const;
