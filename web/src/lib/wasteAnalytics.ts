import type { InventoryItem, WasteEvent } from '../domain/types'
import { daysUntilExpiry, isExpired } from './expiry'

export interface WasteAnalyticsSummary {
  /** 최근 30일 폐기 건수 */
  wasteLast30: number
  /** 사유별 건수 */
  byReason: Record<string, number>
  /** 현재 만료된 재고 수 */
  expiredInventoryCount: number
  /** N일 내 임박 재고 수 */
  expiringSoonCount: number
  /** 간단 점수 0~100 (높을수록 관리 양호 가정) */
  careScore: number
}

/**
 * 폐기 기록과 재고로 음식물 절감·관리 지표를 계산합니다.
 */
export function computeWasteAnalytics(
  waste: WasteEvent[],
  inventory: InventoryItem[],
  warnDays: number,
): WasteAnalyticsSummary {
  const cutoff = Date.now() - 30 * 86400000
  const recent = waste.filter((w) => new Date(w.at).getTime() >= cutoff)
  const byReason: Record<string, number> = {}
  for (const w of recent) {
    byReason[w.reason] = (byReason[w.reason] ?? 0) + 1
  }

  const expiredInventoryCount = inventory.filter((i) =>
    isExpired(i.expiryDate),
  ).length
  const expiringSoonCount = inventory.filter((i) => {
    const d = daysUntilExpiry(i.expiryDate)
    return d !== null && d >= 0 && d <= warnDays
  }).length

  const wasteLast30 = recent.length
  const careScore = Math.max(
    0,
    Math.min(
      100,
      100 - wasteLast30 * 6 - expiredInventoryCount * 5 - expiringSoonCount * 2,
    ),
  )

  return {
    wasteLast30,
    byReason,
    expiredInventoryCount,
    expiringSoonCount,
    careScore,
  }
}
