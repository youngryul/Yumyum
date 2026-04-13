import type { InventoryItem } from '../domain/types'
import { isExpiringWithin, isExpired } from './expiry'

/**
 * 브라우저 알림 권한을 요청합니다.
 * @returns 허용 여부
 */
export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  const p = await Notification.requestPermission()
  return p === 'granted'
}

/**
 * 임박·만료 품목에 대한 알림 시그니처를 만듭니다.
 */
export function buildExpirySignature(
  items: InventoryItem[],
  warnDays: number,
): string {
  const lines = items
    .filter(
      (i) =>
        i.expiryDate &&
        (isExpired(i.expiryDate) || isExpiringWithin(i.expiryDate, warnDays)),
    )
    .map((i) => `${i.id}:${i.expiryDate}`)
    .sort()
    .join('|')
  return `${warnDays}:${lines}`
}

/**
 * 유통기한 임박 품목을 한 번에 알림으로 보냅니다(중복은 시그니처로 방지).
 */
export function notifyExpiringItems(
  items: InventoryItem[],
  warnDays: number,
  lastSignature: string,
): { signature: string; notified: boolean } {
  const signature = buildExpirySignature(items, warnDays)
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    return { signature, notified: false }
  }
  if (signature === lastSignature || signature === `${warnDays}:`) {
    return { signature, notified: false }
  }

  const soon = items.filter(
    (i) => i.expiryDate && isExpiringWithin(i.expiryDate, warnDays),
  )
  const expired = items.filter((i) => i.expiryDate && isExpired(i.expiryDate))

  const title = 'Yumyum · 유통기한 알림'
  let body = ''
  if (expired.length) {
    body += `만료 ${expired.length}건 `
  }
  if (soon.length) {
    body += `임박 ${soon.length}건`
  }
  if (!body) {
    return { signature: lastSignature, notified: false }
  }

  new Notification(title, {
    body: body.trim(),
    icon: '/favicon.svg',
  })
  return { signature, notified: true }
}
