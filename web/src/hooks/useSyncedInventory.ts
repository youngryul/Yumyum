import { useSyncExternalStore } from 'react'
import type { InventoryItem } from '../domain/types'
import { loadInventory } from '../lib/inventoryStore'
import { subscribeStorageUpdate } from '../lib/storageEvents'

/**
 * 재고 목록을 구독합니다(탭·화면 간 동기화).
 */
export function useSyncedInventory(): InventoryItem[] {
  return useSyncExternalStore(
    subscribeStorageUpdate,
    loadInventory,
    loadInventory,
  )
}
