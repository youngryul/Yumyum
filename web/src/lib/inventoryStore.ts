import { STORAGE_KEY_INVENTORY } from '../constants/storageKeys'
import type { InventoryItem } from '../domain/types'
import { emitStorageUpdate } from './storageEvents'
import { createListSnapshotLoader } from './storageSnapshot'

const loadSnapshot = createListSnapshotLoader<InventoryItem>(
  STORAGE_KEY_INVENTORY,
  (v) => (Array.isArray(v) ? (v as InventoryItem[]) : null),
)

/** 저장소에서 재고 목록을 읽습니다. */
export function loadInventory(): InventoryItem[] {
  return loadSnapshot()
}

function persist(items: InventoryItem[]): void {
  localStorage.setItem(STORAGE_KEY_INVENTORY, JSON.stringify(items))
  emitStorageUpdate()
}

/** 재고를 통째로 덮어씁니다. */
export function saveInventory(items: InventoryItem[]): void {
  persist(items)
}

/** 항목을 추가합니다. */
export function addInventoryItem(item: InventoryItem): void {
  const items = loadInventory()
  persist([item, ...items])
}

/** 항목을 수정합니다. */
export function updateInventoryItem(updated: InventoryItem): void {
  const items = loadInventory().map((i) =>
    i.id === updated.id ? updated : i,
  )
  persist(items)
}

/** 항목을 삭제합니다. */
export function deleteInventoryItem(id: string): void {
  persist(loadInventory().filter((i) => i.id !== id))
}

/** OCR·가져오기 등으로 여러 줄을 한 번에 넣습니다. */
export function mergeInventoryItems(newItems: InventoryItem[]): void {
  const existing = loadInventory()
  persist([...newItems, ...existing])
}
