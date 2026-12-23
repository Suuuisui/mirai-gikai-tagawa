/**
 * 公式の審査結果ページにまだ載っていない、本会議の中継で確認した請願・陳情の結果【田川市専用・手で追記】
 *
 * petitions-data.ts は公式ページからの自動生成なので手で直せない。公式ページは
 * 閉会後しばらくして更新されるため、その間だけこの結果を表示する。
 * 公式ページに同じ日以降の結果が載ると、自動で公式の表記に切り替わる
 * （apply-broadcast-results.ts）。切り替わった行は消してよい
 */
import type { PetitionStatus } from "@mirai-gikai/shared/council/types";

export interface PetitionBroadcastResult {
  /** petitions-data.ts の id */
  id: string;
  decidedDate: string;
  status: PetitionStatus;
  /** 結果の表記。出典が中継であることは表示側で添える */
  result: string;
}

export const PETITION_BROADCAST_RESULTS: readonly PetitionBroadcastResult[] = [
  {
    id: "seigan-kiji0038564-4",
    decidedDate: "2026-12-18",
    status: "adopted",
    result: "採択",
  },
  {
    id: "seigan-kiji0038564-5",
    decidedDate: "2026-12-18",
    status: "adopted",
    result: "みなし採択",
  },
  {
    // 総務文教委員会（12月9日）では不採択。本会議の起立採決で採択された
    id: "chinjo-kiji0038564-3",
    decidedDate: "2026-12-18",
    status: "adopted",
    result: "採択（委員会では不採択、本会議で賛成多数）",
  },
];
