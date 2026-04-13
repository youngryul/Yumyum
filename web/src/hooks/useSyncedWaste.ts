import { useSyncExternalStore } from 'react'
import type { WasteEvent } from '../domain/types'
import { loadWasteEvents } from '../lib/wasteStore'
import { subscribeStorageUpdate } from '../lib/storageEvents'

/**
 * 폐기 기록을 구독합니다.
 */
export function useSyncedWaste(): WasteEvent[] {
  return useSyncExternalStore(
    subscribeStorageUpdate,
    loadWasteEvents,
    loadWasteEvents,
  )
}
