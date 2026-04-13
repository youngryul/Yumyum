import { useSyncExternalStore } from 'react'
import type { Recipe } from '../domain/types'
import { loadRecipes } from '../lib/recipeStore'
import { subscribeStorageUpdate } from '../lib/storageEvents'

/**
 * 저장된 레시피를 구독합니다.
 */
export function useSyncedRecipes(): Recipe[] {
  return useSyncExternalStore(subscribeStorageUpdate, loadRecipes, loadRecipes)
}
