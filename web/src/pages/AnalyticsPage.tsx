import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useSyncedInventory } from '../hooks/useSyncedInventory'
import { useSyncedSettings } from '../hooks/useSyncedSettings'
import { useSyncedWaste } from '../hooks/useSyncedWaste'
import { computeWasteAnalytics } from '../lib/wasteAnalytics'

const REASON_LABEL: Record<string, string> = {
  expired: '유통기한',
  spoiled: '상한',
  other: '기타',
}

/**
 * 폐기 기록·만료·임박 재고를 바탕으로 절감 인사이트를 보여줍니다.
 */
export function AnalyticsPage() {
  const waste = useSyncedWaste()
  const inventory = useSyncedInventory()
  const settings = useSyncedSettings()

  const summary = useMemo(
    () =>
      computeWasteAnalytics(waste, inventory, settings.expiryWarnDays),
    [waste, inventory, settings.expiryWarnDays],
  )

  const maxReason = Math.max(
    1,
    ...Object.values(summary.byReason).map((n) => n || 0),
  )

  return (
    <div className="flex flex-1 flex-col gap-4">
      <Link to="/more" className="text-sm text-text-muted hover:text-peach">
        ← 더보기
      </Link>
      <header>
        <h1 className="font-display text-2xl text-text">절감 분석</h1>
        <p className="mt-1 text-sm text-text-muted">
          최근 30일 폐기와 지금 재고 상태를 함께 봅니다
        </p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <StatCard
          title="관리 점수"
          value={`${summary.careScore}`}
          hint="0~100 · 폐기·만료·임박에 따라 감점(가이드용)"
        />
        <StatCard
          title="30일 폐기 기록"
          value={`${summary.wasteLast30}건`}
          hint="제거 시 ‘버렸어요’로 남긴 건수"
        />
        <StatCard
          title="만료된 재고"
          value={`${summary.expiredInventoryCount}개`}
          hint="유통기한이 지난 품목"
        />
        <StatCard
          title="임박 재고"
          value={`${summary.expiringSoonCount}개`}
          hint={`${settings.expiryWarnDays}일 이내`}
        />
      </div>

      <section className="rounded-[var(--radius-card)] border border-stroke bg-surface-elevated p-4">
        <h2 className="font-display text-lg text-text">폐기 사유 (30일)</h2>
        <div className="mt-4 flex flex-col gap-3">
          {Object.keys(summary.byReason).length === 0 ? (
            <p className="text-sm text-text-muted">기록이 없어요 — 좋아요!</p>
          ) : (
            Object.entries(summary.byReason).map(([k, n]) => (
              <div key={k}>
                <div className="flex justify-between text-sm text-text">
                  <span>{REASON_LABEL[k] ?? k}</span>
                  <span>{n}건</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-mint-soft">
                  <div
                    className="h-full rounded-full bg-peach"
                    style={{ width: `${(n / maxReason) * 100}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-[var(--radius-card)] bg-mint-soft/50 p-4 text-sm text-text-muted">
        <p className="font-medium text-text">팁</p>
        <ul className="mt-2 list-inside list-disc space-y-1">
          <li>임박 품목은 쇼핑 리스트 자동 채우기로 소진 계획을 세워 보세요.</li>
          <li>영수증 OCR로 들어온 이름은 한 번만 다듬으면 검색이 쉬워져요.</li>
          <li>실제 절감 리포트는 POS·배달앱 연동 시 더 정확해집니다.</li>
        </ul>
      </section>
    </div>
  )
}

function StatCard({
  title,
  value,
  hint,
}: {
  title: string
  value: string
  hint: string
}) {
  return (
    <div className="rounded-[var(--radius-card)] border border-stroke bg-surface-elevated p-4 shadow-[var(--shadow-card)]">
      <p className="text-sm text-text-muted">{title}</p>
      <p className="mt-1 font-display text-2xl text-text">{value}</p>
      <p className="mt-2 text-xs text-text-muted">{hint}</p>
    </div>
  )
}
