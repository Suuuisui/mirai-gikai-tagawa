import Image from "next/image";
import { Card } from "@/components/ui/card";
import { formatDateWithDots } from "@/lib/utils/date";
import type { BillWithContentLite } from "../../../shared/types";
import { isDefaultThumbnail } from "../../../shared/utils/bill-cover";
import { getBillDateLabel } from "../../../shared/utils/bill-status";
import { ReviewCompleteBadge } from "../bill-detail/review-status-banner";
import { BillCover } from "./bill-cover";
import { BillStatusBadge } from "./bill-status-badge";

interface CompactBillCardProps {
  // 本文（content）は使わないため軽量版で受ける（フル版もそのまま渡せる）
  bill: BillWithContentLite;
  className?: string;
}

/**
 * コンパクトな水平レイアウトの議案カード
 * 過去田川市議会セクションや過去田川市議会議案一覧ページで使用
 */
export function CompactBillCard({ bill, className }: CompactBillCardProps) {
  const displayTitle = bill.bill_content?.title || bill.name;
  const summary = bill.bill_content?.summary;
  const dateLabel = getBillDateLabel(bill.status);

  return (
    <Card
      className={`border-mirai-border rounded-lg shadow-none hover:bg-muted/50 transition-colors overflow-hidden ${className ?? ""}`}
    >
      <div className="flex">
        {/* コンテンツエリア */}
        <div className="flex-1 p-4 flex flex-col gap-2">
          <h3 className="font-bold text-[15px] leading-[1.6] line-clamp-2">
            {displayTitle}
            {bill.is_review_completed && (
              <>
                {" "}
                <ReviewCompleteBadge size={14} top="1px" />
              </>
            )}
          </h3>
          {/* 正式な件名だけでは中身が分からないため、要約の書き出しを添える */}
          {summary && (
            <p className="line-clamp-2 text-[13px] leading-[1.7] text-mirai-text-secondary">
              {summary}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <BillStatusBadge
              status={bill.status}
              statusNote={bill.status_note}
              className="w-fit"
            />
            {bill.submitted_date && (
              <span className="whitespace-nowrap text-xs text-muted-foreground">
                {formatDateWithDots(bill.submitted_date)} {dateLabel}
              </span>
            )}
          </div>
        </div>

        {/* サムネイル（カテゴリ共通のデフォルト画像の場合は動的カバーを表示） */}
        <div className="relative w-24 h-16 flex-shrink-0 self-center mr-4 rounded-lg overflow-hidden">
          {isDefaultThumbnail(bill.thumbnail_url) ? (
            <BillCover bill={bill} compact />
          ) : (
            <Image
              src={bill.thumbnail_url ?? ""}
              alt={bill.name}
              fill
              className="object-cover"
              sizes="96px"
            />
          )}
        </div>
      </div>
    </Card>
  );
}
