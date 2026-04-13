/** 오늘 기준 YYYY-MM-DD (로컬). */
export function todayIsoDate(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** 유통기한까지 남은 일수. 없으면 null. */
export function daysUntilExpiry(expiryDate: string | undefined): number | null {
  if (!expiryDate) return null
  const [y, m, d] = expiryDate.split('-').map(Number)
  if (!y || !m || !d) return null
  const end = new Date(y, m - 1, d)
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  end.setHours(0, 0, 0, 0)
  return Math.round((end.getTime() - start.getTime()) / 86400000)
}

/** 만료 여부. */
export function isExpired(expiryDate: string | undefined): boolean {
  const n = daysUntilExpiry(expiryDate)
  return n !== null && n < 0
}

/** N일 이내 만료(당일 포함). */
export function isExpiringWithin(
  expiryDate: string | undefined,
  days: number,
): boolean {
  const n = daysUntilExpiry(expiryDate)
  return n !== null && n >= 0 && n <= days
}
