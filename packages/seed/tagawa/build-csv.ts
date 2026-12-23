/**
 * 田川市議会 実データ → seed:csv 用CSV変換スクリプト【田川市専用】
 *
 * `packages/seed/tagawa/data/sessions.json`（scrape.ts が田川市公式サイトから
 * 生成した会期・議案の事実データ）と `data/ongoing-sessions.json`（議決結果ページが
 * まだ無い会期中の会期。手で管理）を、`pnpm seed:csv`
 * （`packages/seed/csv/import-csv.ts`）が読み込む形式のCSVへ変換し、
 * `packages/seed/csv/data/` 配下に書き出す。
 *
 * 議案の平易な解説文はAI生成せず、公式サイト記載の事実（議案番号・件名・
 * 提出者区分・議決結果・議決日）のみを転記する方針のため、bill_contents の
 * content は事実を列挙したMarkdownのみを機械的に生成する。
 *
 * 実行方法:
 *   pnpm --filter @mirai-gikai/seed tagawa:build-csv
 *
 * 実行後、`pnpm seed:csv` でローカルDBに投入できる。
 */

import fs from "node:fs";
import path from "node:path";
import { buildBillSourceSection } from "@mirai-gikai/shared/council/bill-source-section";
import {
  loadOngoingSessions,
  loadTagawaSessions,
  type BillSource,
  type Proposer,
} from "./source-data";
import { BILL_DESCRIPTIONS, billDescriptionKey } from "./bill-descriptions";
import {
  buildBillName,
  buildDefaultSummary,
  buildStatusNote,
  mergeSessions,
  pickActiveSessionKey,
} from "./session-data-utils";
import { BATCH_B_OVERRIDES } from "./bill-descriptions-batch-b";
import { BATCH_C_OVERRIDES } from "./bill-descriptions-batch-c";
import { BATCH_D_OVERRIDES } from "./bill-descriptions-batch-d";
import { BATCH_E_OVERRIDES } from "./bill-descriptions-batch-e";
import { BATCH_F_OVERRIDES } from "./bill-descriptions-batch-f";
import { BATCH_G_OVERRIDES } from "./bill-descriptions-batch-g";
import { BATCH_H_OVERRIDES } from "./bill-descriptions-batch-h";
import { BATCH_I_OVERRIDES } from "./bill-descriptions-batch-i";
import { FEATURED_BILLS } from "./featured-bills-data";
import { MEMBER_VOTES } from "./member-votes-data";
import { BILL_SPONSORS } from "./bill-sponsors-data";
import { uuidv5 } from "./uuidv5";

// みらい議会＠田川市のシードID採番専用の名前空間UUID（ランダム生成した固定値）。
// 変更すると全ID（bill_id等）が別値になり `/bills/{id}` のURLが全て変わるため、
// 一度決めたら変更しないこと。
const TAGAWA_SEED_NAMESPACE = "bca7c2b2-c956-4dc0-905c-7c6e312deb68";

/** namespace固定でuuidv5を呼び出すための薄いラッパー */
function seedId(name: string): string {
  return uuidv5(TAGAWA_SEED_NAMESPACE, name);
}

// 並列バッチ（batch-b/batch-c/batch-d）の解説文を統合する。batch-b/batch-cは
// 担当会期が排他的なためキーの衝突は発生しない想定（build-csv実行時にログで
// 確認する）。batch-dのみ例外で、r8-2-teireiの一部議案についてbatch-cの
// 会議録ベース解説を説明資料PDFで厚くする目的で意図的にキーを衝突させ、
// 後勝ち（spread順）で上書きしている（bill-descriptions-batch-d.ts冒頭参照）。
const ALL_BILL_DESCRIPTIONS = {
  ...BILL_DESCRIPTIONS,
  ...BATCH_B_OVERRIDES,
  ...BATCH_C_OVERRIDES,
  ...BATCH_D_OVERRIDES,
  // batch-e: 令和8年8月臨時会、batch-f: 令和8年9月定例会（会期中）、
  // batch-g: 同定例会で9月29日に上程された令和7年度決算（認定第1〜6号）
  ...BATCH_E_OVERRIDES,
  ...BATCH_F_OVERRIDES,
  ...BATCH_G_OVERRIDES,
  ...BATCH_H_OVERRIDES,
  // batch-i: 令和8年11月臨時会・12月定例会
  ...BATCH_I_OVERRIDES,
};

const CSV_DATA_DIR = path.join(import.meta.dirname, "../csv/data");

// 議案の議決結果表記 → bills.status（DBスキーマの enum は
// enacted/rejected 等の粗い区分のみのため、詳細な議決結果は status_note に別途保持する）
// - 議決結果が不明な場合は introduced（提出済み）
// - 継続審議（閉会中審査に付されたもの）は in_originating_house（委員会審議中）
function resultToStatus(
  resultLabel: string | null
): "enacted" | "rejected" | "introduced" | "in_originating_house" {
  if (resultLabel === null) return "introduced";
  if (/継続審議|継続審査/.test(resultLabel)) return "in_originating_house";
  // 否定形を先に判定する（「不認定」が「認定」に一致しないように）
  if (/不認定|不同意|不採択|否決/.test(resultLabel)) return "rejected";
  if (
    /原案可決|修正可決|修正議決|可決|同意|承認|認定|採択|適任|懲罰を科す/.test(
      resultLabel
    )
  ) {
    return "enacted";
  }
  throw new Error(`未知の議決結果です: ${resultLabel}`);
}

const PROPOSER_LABEL: Record<Proposer, string> = {
  mayor: "市長提出",
  member: "議員提出",
  committee: "委員会提出",
};

// categorize() が判定するタグ種別の一覧（FEATURED_TAG_CONFIG のキーをこの型に
// 制約することで、タグ名の変更時に両者が食い違うことをコンパイル時に検出する）
type CategoryLabel =
  | "専決処分承認"
  | "決算"
  | "請願・陳情"
  | "予算"
  | "条例"
  | "人事"
  | "意見書"
  | "決議"
  | "契約・工事"
  | "財産処分・取得"
  | "一部事務組合"
  | "計画・構想"
  | "その他";

// 件名から議案の種別タグを機械的に判定する（AI生成ではなく単純なパターンマッチ）
function categorize(bill: BillSource): CategoryLabel {
  const { billNumberLabel, title } = bill;
  if (billNumberLabel?.startsWith("報告")) return "専決処分承認";
  if (billNumberLabel?.startsWith("認定")) return "決算";
  if (
    billNumberLabel?.startsWith("陳情") ||
    billNumberLabel?.startsWith("請願")
  ) {
    return "請願・陳情";
  }
  if (title.includes("予算")) return "予算";
  if (title.includes("条例")) return "条例";
  if (
    billNumberLabel?.startsWith("諮問") ||
    /選任|任命|推薦/.test(title)
  ) {
    return "人事";
  }
  if (/意見書/.test(title)) return "意見書";
  if (/決議/.test(title)) return "決議";
  if (/契約|工事/.test(title)) return "契約・工事";
  if (/財産/.test(title)) return "財産処分・取得";
  if (/組合|規約/.test(title)) return "一部事務組合";
  if (/計画|構想/.test(title)) return "計画・構想";
  return "その他";
}

// ホームページのタグ横断セクションに表示するタグと、その優先度・説明文
// （団体運営者の判断として選定済み。優先度は小さい数字ほど上位表示）
const FEATURED_TAG_CONFIG: Partial<
  Record<CategoryLabel, { priority: number; description: string }>
> = {
  決議: {
    priority: 1,
    description:
      "議長・市長への不信任、辞職勧告など、政治的に注目度の高い決議案",
  },
  予算: { priority: 2, description: "毎年度の市の使いみちを決める予算案" },
  決算: {
    priority: 3,
    description: "前年度の税金の使われ方が適切だったかを審査する決算案",
  },
  条例: { priority: 4, description: "市民生活に直接関わるルールを定める条例改正" },
  意見書: {
    priority: 5,
    description: "国・県などへ田川市議会としての意見を提出する意見書",
  },
};

// カテゴリ別のサムネイル画像（`web/public/img/bill-thumbnails/` に配置済みの静的イラスト）。
// 議案ごとに個別のAI生成画像は用意せず、カテゴリ共通の画像を割り当てる
// （コスト・運用負荷を抑えるため。将来的にadmin画面から個別画像への差し替えは可能）
const CATEGORY_THUMBNAIL: Record<CategoryLabel, string> = {
  予算: "/img/bill-thumbnails/budget.webp",
  条例: "/img/bill-thumbnails/ordinance.webp",
  "計画・構想": "/img/bill-thumbnails/plan.webp",
  人事: "/img/bill-thumbnails/personnel.webp",
  意見書: "/img/bill-thumbnails/opinion.webp",
  決議: "/img/bill-thumbnails/resolution.webp",
  決算: "/img/bill-thumbnails/settlement.webp",
  一部事務組合: "/img/bill-thumbnails/union.webp",
  専決処分承認: "/img/bill-thumbnails/special-disposition.webp",
  "契約・工事": "/img/bill-thumbnails/contract.webp",
  財産処分・取得: "/img/bill-thumbnails/property.webp",
  "請願・陳情": "/img/bill-thumbnails/petition.webp",
  その他: "/img/bill-thumbnails/other.webp",
};

function csvField(value: string | number | boolean | null): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(headers: string[], rows: Array<Record<string, unknown>>): string {
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(
      headers
        .map((h) =>
          csvField(row[h] as string | number | boolean | null | undefined ?? null)
        )
        .join(",")
    );
  }
  return `${lines.join("\n")}\n`;
}

function writeCsv(filename: string, headers: string[], rows: Array<Record<string, unknown>>) {
  const content = toCsv(headers, rows);
  fs.writeFileSync(path.join(CSV_DATA_DIR, filename), content, "utf-8");
  console.log(`✅ ${filename}: ${rows.length}件`);
}

function main() {
  // 公式の議決結果ページから取り込んだ会期に、会期中として手で置いた議案を合わせる。
  // 公式ページにまだ載っていない議案（会期の途中で公開されたページに無い最終日の議決分など）は
  // bill.ongoingSourceUrl が入り、出典を「提出議案」ページにする
  const allSessions = mergeSessions(
    loadTagawaSessions(),
    loadOngoingSessions()
  );
  const activeSessionKey = pickActiveSessionKey(allSessions);
  const dietSessionRows: Array<Record<string, unknown>> = [];
  const billRows: Array<Record<string, unknown>> = [];
  const billContentRows: Array<Record<string, unknown>> = [];
  const tagLabelToId = new Map<string, string>();
  const tagRows: Array<Record<string, unknown>> = [];
  const billsTagRows: Array<Record<string, unknown>> = [];
  // MEMBER_VOTES のキーが実際にどこかの議案とマッチしたかを記録する
  // （データ投入時のタイポ検出用。マッチしなかったキーは実行後にwarnする）
  const matchedMemberVoteKeys = new Set<string>();
  const matchedSponsorKeys = new Set<string>();
  const matchedDescriptionKeys = new Set<string>();
  // FEATURED_BILLS のタイポ検出用（全議案のキー集合）
  const allBillKeys = new Set<string>();

  for (const session of allSessions) {
    const dietSessionId = seedId(`session:${session.key}`);
    const now = `${session.startDate}T00:00:00.000Z`;

    dietSessionRows.push({
      id: dietSessionId,
      name: session.name,
      start_date: session.startDate,
      end_date: session.endDate,
      created_at: now,
      updated_at: now,
      slug: session.key,
      shugiin_url: session.sourceUrl,
      is_active: session.key === activeSessionKey,
    });

    for (const bill of session.bills) {
      // 同一会期内で「議案番号ラベル（無ければ件名）+ 提出者」の組は一意
      // （提出者区分ごとに番号採番が独立しているため、番号のみでは同一会期内で
      // 重複するケースがある。例: r3-1-teirei の市長提出「議案第2号」と
      // 委員会提出「議案第2号」）
      const billKey = bill.billNumberLabel ?? bill.title;
      const billId = seedId(
        `bill:${session.key}:${billKey}:${bill.proposer}`
      );
      const status = resultToStatus(bill.resultLabel);
      const proposerLabel = PROPOSER_LABEL[bill.proposer];
      const name = buildBillName(bill.billNumberLabel, bill.title);
      const decidedAt = `${bill.resolvedDate}T00:00:00.000Z`;
      const category = categorize(bill);

      // 議員別の賛否（賛否が分かれた案件のみ市が公開。無ければnull）。
      // 会期によっては市長提出と議員提出で同じ議案番号が使われるため
      // （例: r7-6の議案第44号）、キーにproposerを含めて衝突を防ぐ
      const memberVoteKey = `${session.key}:${bill.billNumberLabel}:${bill.proposer}`;
      const memberVotes = MEMBER_VOTES[memberVoteKey];
      if (memberVotes) {
        matchedMemberVoteKeys.add(memberVoteKey);
      }

      // 議員・委員会提出議案の提出者・賛成者（公式PDFからの転記。無ければnull）。
      // キー形式は member_votes と同じ
      const sponsors = BILL_SPONSORS[memberVoteKey];
      if (sponsors) {
        matchedSponsorKeys.add(memberVoteKey);
      }

      // 注目の議案での位置（-1なら注目対象外）
      allBillKeys.add(`${session.key}:${bill.billNumberLabel}`);
      const featuredIndex = FEATURED_BILLS.indexOf(
        `${session.key}:${bill.billNumberLabel}`
      );

      billRows.push({
        id: billId,
        name,
        originating_house: "HR",
        status,
        status_note: buildStatusNote(bill),
        submitted_date: bill.resolvedDate,
        created_at: decidedAt,
        updated_at: decidedAt,
        thumbnail_url: CATEGORY_THUMBNAIL[category],
        publish_status: "published",
        is_featured: featuredIndex >= 0,
        // 注目の議案の表示順（FEATURED_BILLS配列の並び順。小さいほど上位）
        featured_priority: featuredIndex >= 0 ? featuredIndex + 1 : null,
        share_thumbnail_url: null,
        shugiin_url: bill.ongoingSourceUrl ?? session.sourceUrl,
        diet_session_id: dietSessionId,
        knowledge_source: null,
        use_knowledge_source_in_chat: false,
        // 提出時の議案説明資料PDF（公式サイト掲載分）。jsonbカラムのため
        // JSON文字列として出力する（無い議案はnull）
        explanation_material_urls: bill.explanationMaterialUrls
          ? JSON.stringify(bill.explanationMaterialUrls)
          : null,
        // 議員別の賛否（田川市議会公開分）。jsonbカラムのためJSON文字列として
        // 出力する（賛否が分かれず市が公開していない議案はnull）
        member_votes: memberVotes ? JSON.stringify(memberVotes) : null,
        // 提出者・賛成者（議員・委員会提出議案のみ）。jsonbカラムのため
        // JSON文字列として出力する
        sponsors: sponsors ? JSON.stringify(sponsors) : null,
      });

      let tagId = tagLabelToId.get(category);
      if (!tagId) {
        tagId = seedId(`tag:${category}`);
        tagLabelToId.set(category, tagId);
        const featuredConfig = FEATURED_TAG_CONFIG[category];
        tagRows.push({
          id: tagId,
          label: category,
          created_at: now,
          updated_at: now,
          featured_priority: featuredConfig?.priority ?? null,
          description: featuredConfig?.description ?? null,
        });
      }
      billsTagRows.push({
        bill_id: billId,
        tag_id: tagId,
        created_at: decidedAt,
      });

      const descriptionKey = billDescriptionKey(
        session.key,
        bill.billNumberLabel,
        bill.title,
        bill.proposer
      );
      const descriptionOverride = ALL_BILL_DESCRIPTIONS[descriptionKey];
      if (descriptionOverride) {
        matchedDescriptionKeys.add(descriptionKey);
      }

      // 議決結果。会期中で結果がまだ無い議案は statusNote（審議中〜）を結果の代わりに使う
      const outcome = bill.resultLabel ?? bill.statusNote ?? null;
      const summary =
        descriptionOverride?.summary ??
        buildDefaultSummary(session.name, proposerLabel, bill);
      const content = [
        ...(descriptionOverride
          ? ["## 解説", "", descriptionOverride.body, ""]
          : []),
        "## 議案情報",
        "",
        `- **議案番号**: ${bill.billNumberLabel ?? "（番号なし）"}`,
        `- **件名**: ${bill.title}`,
        `- **提出者**: ${proposerLabel}`,
        `- **会期**: ${session.name}（${session.startDate}〜${session.endDate}）`,
        `- **議決結果**: ${outcome ?? "出典に記載なし（不明）"}`,
        ...(bill.resultLabel ? [`- **議決日**: ${bill.resolvedDate}`] : []),
        "",
        ...buildBillSourceSection({
          sessionName: session.name,
          sourceUrl: bill.ongoingSourceUrl ?? session.sourceUrl,
          isOngoing: bill.ongoingSourceUrl !== undefined,
          descriptionSource: descriptionOverride?.source ?? null,
          resultSource: bill.resultSource,
        }),
      ].join("\n");

      const difficultyLevel = "normal";
      billContentRows.push({
        id: seedId(`bill_content:${billId}:${difficultyLevel}`),
        bill_id: billId,
        difficulty_level: difficultyLevel,
        title: bill.title,
        summary,
        content,
        created_at: decidedAt,
        updated_at: decidedAt,
      });
    }
  }

  writeCsv(
    "diet_sessions_rows.csv",
    [
      "id",
      "name",
      "start_date",
      "end_date",
      "created_at",
      "updated_at",
      "slug",
      "shugiin_url",
      "is_active",
    ],
    dietSessionRows
  );

  writeCsv(
    "tags_rows.csv",
    ["id", "label", "created_at", "updated_at", "featured_priority", "description"],
    tagRows
  );

  writeCsv(
    "bills_rows.csv",
    [
      "id",
      "name",
      "originating_house",
      "status",
      "status_note",
      "submitted_date",
      "created_at",
      "updated_at",
      "thumbnail_url",
      "publish_status",
      "is_featured",
      "featured_priority",
      "share_thumbnail_url",
      "shugiin_url",
      "diet_session_id",
      "knowledge_source",
      "use_knowledge_source_in_chat",
      "explanation_material_urls",
      "member_votes",
      "sponsors",
    ],
    billRows
  );

  writeCsv(
    "bill_contents_rows.csv",
    ["id", "bill_id", "difficulty_level", "title", "summary", "content", "created_at", "updated_at"],
    billContentRows
  );

  writeCsv("bills_tags_rows.csv", ["bill_id", "tag_id", "created_at"], billsTagRows);

  // 田川市版では議案に紐づくインタビュー機能のデータは対象外（事実データのみ投入する）
  writeCsv(
    "interview_configs_rows.csv",
    ["id", "bill_id", "name", "status", "themes", "created_at", "updated_at"],
    []
  );
  writeCsv(
    "interview_questions_rows.csv",
    [
      "id",
      "interview_config_id",
      "question",
      "follow_up_guide",
      "quick_replies",
      "question_order",
      "created_at",
      "updated_at",
    ],
    []
  );

  // 解説文のキーがどの議案にもマッチしなかった場合はwarnする（会期キー・議案番号のタイポ検出）
  const unmatchedDescriptionKeys = Object.keys(ALL_BILL_DESCRIPTIONS).filter(
    (key) => !matchedDescriptionKeys.has(key)
  );
  if (unmatchedDescriptionKeys.length > 0) {
    console.warn(
      `\n⚠️ 解説文のキーがどの議案ともマッチしませんでした（${unmatchedDescriptionKeys.length}件）:`
    );
    for (const key of unmatchedDescriptionKeys) console.warn(`  - ${key}`);
  }

  // MEMBER_VOTES のキーがどの議案にもマッチしなかった場合はwarnする
  // （会期key・議案番号ラベルのタイポ検出用）
  const unmatchedMemberVoteKeys = Object.keys(MEMBER_VOTES).filter(
    (key) => !matchedMemberVoteKeys.has(key)
  );
  if (unmatchedMemberVoteKeys.length > 0) {
    console.warn(
      `\n⚠️ MEMBER_VOTES のキーがどの議案ともマッチしませんでした（${unmatchedMemberVoteKeys.length}件）:`
    );
    for (const key of unmatchedMemberVoteKeys) {
      console.warn(`  - ${key}`);
    }
  }

  // BILL_SPONSORS のキーがどの議案にもマッチしなかった場合はwarnする
  const unmatchedSponsorKeys = Object.keys(BILL_SPONSORS).filter(
    (key) => !matchedSponsorKeys.has(key)
  );
  if (unmatchedSponsorKeys.length > 0) {
    console.warn(
      `\n⚠️ BILL_SPONSORS のキーがどの議案ともマッチしませんでした（${unmatchedSponsorKeys.length}件）:`
    );
    for (const key of unmatchedSponsorKeys) {
      console.warn(`  - ${key}`);
    }
  }

  // FEATURED_BILLS のキーがどの議案にもマッチしなかった場合はwarnする
  // （注目の議案が意図せず表示されないことに気づけるように）
  const unmatchedFeaturedKeys = FEATURED_BILLS.filter(
    (key) => !allBillKeys.has(key)
  );
  if (unmatchedFeaturedKeys.length > 0) {
    console.warn(
      `\n⚠️ FEATURED_BILLS のキーがどの議案ともマッチしませんでした（${unmatchedFeaturedKeys.length}件）:`
    );
    for (const key of unmatchedFeaturedKeys) {
      console.warn(`  - ${key}`);
    }
  }

  console.log(
    `\n🎉 変換完了: 会期${dietSessionRows.length}件 / 議案${billRows.length}件 / タグ${tagRows.length}件`
  );
}

main();
