import { useSyncExternalStore } from 'react'
import type { ShoppingListItem } from '../domain/types'
import { loadShoppingList } from '../lib/shoppingStore'
import { subscribeStorageUpdate } from '../lib/storageEvents'

/**
 * 쇼핑 리스트를 구독합니다.
 */
export function useSyncedShopping(): ShoppingListItem[] {
  return useSyncExternalStore(
    subscribeStorageUpdate,
    loadShoppingList,
    loadShoppingList,
  )
}
