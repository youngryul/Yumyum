import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import { useSyncedInventory } from '../hooks/useSyncedInventory'
import { useSyncedShopping } from '../hooks/useSyncedShopping'
import { daysUntilExpiry, isExpired } from '../lib/expiry'

/**
 * 앱 홈 — 요약 수치와 주요 기능 진입.
 */
export function HomePage() {
  const inventory = useSyncedInventory()
  const shopping = useSyncedShopping()

  const stats = useMemo(() => {
    const expiring = inventory.filter((i) => {
      const d = daysUntilExpiry(i.expiryDate)
      return d !== null && d >= 0 && d <= 3
    }).length
    const expired = inventory.filter((i) => isExpired(i.expiryDate)).length
    const shopLeft = shopping.filter((i) => !i.checked).length
    return { total: inventory.length, expiring, expired, shopLeft }
  }, [inventory, shopping])

  return (
    <div className="flex flex-1 flex-col gap-6">
      <header className="text-center">
        <p className="font-display text-3xl text-text">
          <span className="text-peach">Yumyum</span>과 함께
        </p>
        <p className="mt-2 text-sm text-text-muted">
          자취·가정 모두를 위한 냉장고·쇼핑·레시피
        </p>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatPill label="재고" value={stats.total} tone="mint" />
        <StatPill label="임박(3일)" value={stats.expiring} tone="butter" />
        <StatPill label="만료" value={stats.expired} tone="peach" />
        <StatPill label="쇼핑 남음" value={stats.shopLeft} tone="muted" />
      </div>

      <div className="grid gap-3">
        <Link
          to="/inventory"
          className="rounded-[var(--radius-card)] bg-mint-soft p-5 shadow-[var(--shadow-card)] transition-transform active:scale-[0.99]"
        >
          <span className="text-2xl" aria-hidden>
            🧊
          </span>
          <h2 className="font-display mt-2 text-xl text-text">냉장고 재고</h2>
          <p className="mt-1 text-sm text-text-muted">
            수동·바코드 등록, 냉장/냉동/팬트리, 유통기한 알림
          </p>
        </Link>

        <Link
          to="/shopping"
          className="rounded-[var(--radius-card)] bg-butter/50 p-5 shadow-[var(--shadow-card)] transition-transform active:scale-[0.99]"
        >
          <span className="text-2xl" aria-hidden>
            🛒
          </span>
          <h2 className="font-display mt-2 text-xl text-text">쇼핑 리스트</h2>
          <p className="mt-1 text-sm text-text-muted">
            임박·부족 재고로 자동 생성
          </p>
        </Link>

        <Link
          to="/recipes"
          className="rounded-[var(--radius-card)] bg-peach-soft p-5 shadow-[var(--shadow-card)] transition-transform active:scale-[0.99]"
        >
          <span className="text-2xl" aria-hidden>
            📖
          </span>
          <h2 className="font-display mt-2 text-xl text-text">레시피 & AI</h2>
          <p className="mt-1 text-sm text-text-muted">
            노트 저장 + 재고 기반 추천(데모)
          </p>
        </Link>

        <Link
          to="/more"
          className="rounded-[var(--radius-card)] border-2 border-dashed border-stroke bg-surface-elevated p-5 shadow-[var(--shadow-card)] transition-transform active:scale-[0.99]"
        >
          <span className="text-2xl" aria-hidden>
            ✨
          </span>
          <h2 className="font-display mt-2 text-xl text-text">더보기</h2>
          <p className="mt-1 text-sm text-text-muted">
            영수증 OCR, 가족 공유, 마트 연동, 절감 분석
          </p>
        </Link>
      </div>
    </div>
  )
}

function StatPill({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone: 'mint' | 'butter' | 'peach' | 'muted'
}) {
  const bg =
    tone === 'mint'
      ? 'bg-mint-soft'
      : tone === 'butter'
        ? 'bg-butter/40'
        : tone === 'peach'
          ? 'bg-peach-soft'
          : 'bg-surface-elevated border border-stroke'
  return (
    <div className={`rounded-2xl px-3 py-3 text-center ${bg}`}>
      <p className="text-xs text-text-muted">{label}</p>
      <p className="font-display text-xl text-text">{value}</p>
    </div>
  )
}
