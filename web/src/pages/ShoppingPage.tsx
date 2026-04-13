import { useMemo, useState } from 'react'
import type { ShoppingListItem } from '../domain/types'
import { useSyncedInventory } from '../hooks/useSyncedInventory'
import { useSyncedSettings } from '../hooks/useSyncedSettings'
import { useSyncedShopping } from '../hooks/useSyncedShopping'
import { createId } from '../lib/ids'
import {
  mergeAutoIntoShoppingList,
  buildAutoShoppingCandidates,
} from '../lib/shoppingAuto'
import {
  addShoppingItem,
  deleteShoppingItem,
  saveShoppingList,
  updateShoppingItem,
} from '../lib/shoppingStore'

const SOURCE_LABEL: Record<ShoppingListItem['source'], string> = {
  manual: '직접',
  auto_expiry: '유통기한',
  auto_low: '부족',
}

/**
 * 쇼핑 리스트(수동 + 재고 기반 자동 후보 병합) 화면입니다.
 */
export function ShoppingPage() {
  const list = useSyncedShopping()
  const inventory = useSyncedInventory()
  const settings = useSyncedSettings()
  const [name, setName] = useState('')
  const [qty, setQty] = useState(1)

  const uncheckedFirst = useMemo(
    () =>
      [...list].sort((a, b) => Number(a.checked) - Number(b.checked)),
    [list],
  )

  const runAutoFill = () => {
    const candidates = buildAutoShoppingCandidates(
      inventory,
      settings.expiryWarnDays,
      settings.lowQuantityThreshold,
    )
    const merged = mergeAutoIntoShoppingList(list, candidates)
    saveShoppingList(merged)
  }

  const addManual = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    addShoppingItem({
      id: createId(),
      name: name.trim(),
      quantity: Math.max(1, qty),
      unit: '개',
      checked: false,
      source: 'manual',
    })
    setName('')
    setQty(1)
  }

  const toggle = (item: ShoppingListItem) => {
    updateShoppingItem({ ...item, checked: !item.checked })
  }

  const clearChecked = () => {
    saveShoppingList(list.filter((i) => !i.checked))
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <header>
        <h1 className="font-display text-2xl text-text">쇼핑 리스트</h1>
        <p className="mt-1 text-sm text-text-muted">
          임박·부족 재고를 한 번에 담을 수 있어요
        </p>
      </header>

      <button
        type="button"
        className="rounded-2xl bg-peach py-3 text-sm font-medium text-white shadow-sm"
        onClick={runAutoFill}
      >
        재고 기반 자동 채우기
      </button>

      <form
        onSubmit={addManual}
        className="flex flex-col gap-2 rounded-[var(--radius-card)] border border-stroke bg-surface-elevated p-3 sm:flex-row sm:items-end"
      >
        <label className="flex-1 text-sm font-medium text-text">
          직접 추가
          <input
            className="mt-1 w-full rounded-xl border border-stroke bg-surface px-3 py-2 text-text outline-none focus:border-mint"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="우유, 계란…"
          />
        </label>
        <label className="w-24 text-sm font-medium text-text">
          수량
          <input
            type="number"
            min={1}
            className="mt-1 w-full rounded-xl border border-stroke bg-surface px-3 py-2 text-text outline-none focus:border-mint"
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
          />
        </label>
        <button
          type="submit"
          className="rounded-2xl bg-mint px-4 py-2 text-sm font-medium text-text"
        >
          추가
        </button>
      </form>

      <div className="flex items-center justify-between">
        <span className="text-sm text-text-muted">
          {list.filter((i) => !i.checked).length}개 남음
        </span>
        <button
          type="button"
          className="text-sm text-peach"
          onClick={clearChecked}
          disabled={!list.some((i) => i.checked)}
        >
          완료 항목 지우기
        </button>
      </div>

      <ul className="flex flex-col gap-2">
        {uncheckedFirst.length === 0 ? (
          <li className="rounded-[var(--radius-card)] border-2 border-dashed border-stroke py-10 text-center text-sm text-text-muted">
            리스트가 비었어요
          </li>
        ) : (
          uncheckedFirst.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-3 rounded-[var(--radius-card)] border border-stroke bg-surface-elevated px-3 py-3"
            >
              <input
                type="checkbox"
                checked={item.checked}
                onChange={() => toggle(item)}
                className="size-5 rounded border-stroke text-peach"
                aria-label={`${item.name} 구매 완료`}
              />
              <div className="min-w-0 flex-1">
                <p
                  className={`font-medium ${item.checked ? 'text-text-muted line-through' : 'text-text'}`}
                >
                  {item.name}{' '}
                  <span className="text-sm font-normal text-text-muted">
                    {item.quantity}
                    {item.unit}
                  </span>
                </p>
                <p className="text-xs text-text-muted">
                  출처: {SOURCE_LABEL[item.source]}
                </p>
              </div>
              <button
                type="button"
                className="text-xs text-text-muted hover:text-peach"
                onClick={() => deleteShoppingItem(item.id)}
              >
                삭제
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
