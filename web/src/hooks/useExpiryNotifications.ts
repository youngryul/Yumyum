import { useEffect, useRef } from 'react'
import type { InventoryItem } from '../domain/types'
import { notifyExpiringItems } from '../lib/notifications'
import { setLastNotifiedSignature } from '../lib/settingsStore'

const INTERVAL_MS = 60_000

/**
 * 유통기한 임박·만료 품목에 대해 주기적으로 데스크톱 알림을 시도합니다.
 */
export function useExpiryNotifications(
  items: InventoryItem[],
  warnDays: number,
  lastSignature: string,
): void {
  const sigRef = useRef(lastSignature)

  useEffect(() => {
    sigRef.current = lastSignature
  }, [lastSignature])

  useEffect(() => {
    const tick = () => {
      const { signature, notified } = notifyExpiringItems(
        items,
        warnDays,
        sigRef.current,
      )
      if (notified) {
        sigRef.current = signature
        setLastNotifiedSignature(signature)
      }
    }

    tick()
    const id = window.setInterval(tick, INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [items, warnDays])
}
