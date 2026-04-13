import { STORAGE_KEY_SHOPPING } from '../constants/storageKeys'
import type { ShoppingListItem } from '../domain/types'
import { emitStorageUpdate } from './storageEvents'
import { createListSnapshotLoader } from './storageSnapshot'

const loadSnapshot = createListSnapshotLoader<ShoppingListItem>(
  STORAGE_KEY_SHOPPING,
  (v) => (Array.isArray(v) ? (v as ShoppingListItem[]) : null),
)

/** 쇼핑 리스트를 읽습니다. */
export function loadShoppingList(): ShoppingListItem[] {
  return loadSnapshot()
}

function persist(items: ShoppingListItem[]): void {
  localStorage.setItem(STORAGE_KEY_SHOPPING, JSON.stringify(items))
  emitStorageUpdate()
}

/** 쇼핑 리스트를 덮어씁니다. */
export function saveShoppingList(items: ShoppingListItem[]): void {
  persist(items)
}

/** 항목을 추가합니다(이름 기준 중복은 호출 측에서 처리). */
export function addShoppingItem(item: ShoppingListItem): void {
  persist([...loadShoppingList(), item])
}

/** 체크 상태만 갱신합니다. */
export function updateShoppingItem(item: ShoppingListItem): void {
  persist(loadShoppingList().map((i) => (i.id === item.id ? item : i)))
}

/** 항목을 삭제합니다. */
export function deleteShoppingItem(id: string): void {
  persist(loadShoppingList().filter((i) => i.id !== id))
}
