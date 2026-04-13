import { STORAGE_KEY_RECIPES } from '../constants/storageKeys'
import type { Recipe } from '../domain/types'
import { emitStorageUpdate } from './storageEvents'
import { createListSnapshotLoader } from './storageSnapshot'

const loadSnapshot = createListSnapshotLoader<Recipe>(
  STORAGE_KEY_RECIPES,
  (v) => (Array.isArray(v) ? (v as Recipe[]) : null),
)

/** 레시피 목록을 읽습니다. */
export function loadRecipes(): Recipe[] {
  return loadSnapshot()
}

function persist(items: Recipe[]): void {
  localStorage.setItem(STORAGE_KEY_RECIPES, JSON.stringify(items))
  emitStorageUpdate()
}

/** 레시피를 추가합니다. */
export function addRecipe(recipe: Recipe): void {
  persist([recipe, ...loadRecipes()])
}

/** 레시피를 삭제합니다. */
export function deleteRecipe(id: string): void {
  persist(loadRecipes().filter((r) => r.id !== id))
}
