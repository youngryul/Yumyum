import type { InventoryItem, ShoppingListItem } from '../domain/types'
import { createId } from './ids'
import { isExpiringWithin } from './expiry'

/**
 * 재고와 설정을 바탕으로 자동 쇼핑 후보를 만듭니다.
 */
export function buildAutoShoppingCandidates(
  inventory: InventoryItem[],
  expiryWarnDays: number,
  lowQuantityThreshold: number,
): Omit<ShoppingListItem, 'id' | 'checked'>[] {
  const out: Omit<ShoppingListItem, 'id' | 'checked'>[] = []
  const seen = new Set<string>()

  for (const item of inventory) {
    const key = item.name.trim().toLowerCase()
    if (seen.has(key)) continue

    if (
      item.expiryDate &&
      isExpiringWithin(item.expiryDate, expiryWarnDays)
    ) {
      seen.add(key)
      out.push({
        name: item.name,
        quantity: 1,
        unit: item.unit || '개',
        source: 'auto_expiry',
      })
      continue
    }

    if (item.quantity <= lowQuantityThreshold) {
      seen.add(key)
      out.push({
        name: item.name,
        quantity: Math.max(1, 2 - item.quantity),
        unit: item.unit || '개',
        source: 'auto_low',
      })
    }
  }

  return out
}

/**
 * 기존 리스트와 합치되, 같은 이름(대소문자 무시)은 건너뜁니다.
 */
export function mergeAutoIntoShoppingList(
  existing: ShoppingListItem[],
  candidates: Omit<ShoppingListItem, 'id' | 'checked'>[],
): ShoppingListItem[] {
  const names = new Set(
    existing.map((e) => e.name.trim().toLowerCase()),
  )
  const added: ShoppingListItem[] = []
  for (const c of candidates) {
    const k = c.name.trim().toLowerCase()
    if (names.has(k)) continue
    names.add(k)
    added.push({
      ...c,
      id: createId(),
      checked: false,
    })
  }
  return [...existing, ...added]
}
