import { useCallback, useMemo, useState } from 'react'
import { BarcodeScanModal } from '../components/inventory/BarcodeScanModal'
import { CATEGORY_LABEL, CATEGORY_ORDER } from '../components/inventory/categoryLabels'
import { InventoryEditorModal } from '../components/inventory/InventoryEditorModal'
import type { InventoryItem, StorageCategory, WasteReason } from '../domain/types'
import { useSyncedInventory } from '../hooks/useSyncedInventory'
import { daysUntilExpiry, isExpired } from '../lib/expiry'
import {
  addInventoryItem,
  deleteInventoryItem,
  updateInventoryItem,
} from '../lib/inventoryStore'
import { requestNotificationPermission } from '../lib/notifications'
import { appendWasteEvent } from '../lib/wasteStore'
import { createId } from '../lib/ids'

function expiryBadge(expiryDate: string | undefined): {
  label: string
  className: string
} | null {
  if (!expiryDate) return null
  if (isExpired(expiryDate)) {
    return { label: '만료', className: 'bg-red-100 text-red-700' }
  }
  const d = daysUntilExpiry(expiryDate)
  if (d === null) return null
  if (d === 0) return { label: 'D-day', className: 'bg-peach-soft text-peach' }
  if (d <= 3)
    return { label: `D-${d}`, className: 'bg-butter/80 text-text' }
  return { label: `D-${d}`, className: 'bg-mint-soft text-text-muted' }
}

/**
 * 재고 등록(수동·바코드), 카테고리, 검색·필터, 유통기한 표시를 제공합니다.
 */
export function InventoryPage() {
  const items = useSyncedInventory()
  const [filterCat, setFilterCat] = useState<StorageCategory | 'all'>('all')
  const [query, setQuery] = useState('')
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<InventoryItem | null>(null)
  const [barcodeOpen, setBarcodeOpen] = useState(false)
  const [barcodeSession, setBarcodeSession] = useState(0)
  const [editorNonce, setEditorNonce] = useState(0)
  const [pendingBarcode, setPendingBarcode] = useState<string | undefined>()
  const [removeTarget, setRemoveTarget] = useState<InventoryItem | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items
      .filter((i) => filterCat === 'all' || i.category === filterCat)
      .filter(
        (i) =>
          !q ||
          i.name.toLowerCase().includes(q) ||
          (i.barcode && i.barcode.includes(q)),
      )
      .sort((a, b) => {
        const da = daysUntilExpiry(a.expiryDate)
        const db = daysUntilExpiry(b.expiryDate)
        if (da === null && db === null) return a.name.localeCompare(b.name)
        if (da === null) return 1
        if (db === null) return -1
        return da - db
      })
  }, [items, filterCat, query])

  const openCreate = () => {
    setEditing(null)
    setPendingBarcode(undefined)
    setEditorNonce((n) => n + 1)
    setEditorOpen(true)
  }

  const openEdit = (item: InventoryItem) => {
    setPendingBarcode(undefined)
    setEditing(item)
    setEditorNonce((n) => n + 1)
    setEditorOpen(true)
  }

  const onSaveItem = (item: InventoryItem) => {
    if (items.some((i) => i.id === item.id)) {
      updateInventoryItem(item)
    } else {
      addInventoryItem(item)
    }
  }

  const applyBarcode = useCallback((value: string) => {
    setPendingBarcode(value)
    setEditing(null)
    setEditorNonce((n) => n + 1)
    setEditorOpen(true)
  }, [])

  const confirmRemove = (reason: 'consumed' | WasteReason | 'none') => {
    if (!removeTarget) return
    if (reason === 'expired' || reason === 'spoiled' || reason === 'other') {
      appendWasteEvent({
        id: createId(),
        itemName: removeTarget.name,
        quantity: removeTarget.quantity,
        unit: removeTarget.unit,
        at: new Date().toISOString(),
        reason,
      })
    }
    deleteInventoryItem(removeTarget.id)
    setRemoveTarget(null)
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl text-text">냉장고</h1>
          <p className="mt-1 text-sm text-text-muted">
            냉장·냉동·팬트리와 유통기한을 한눈에
          </p>
        </div>
        <button
          type="button"
          className="rounded-2xl bg-peach-soft px-3 py-2 text-sm font-medium text-text"
          onClick={() => void requestNotificationPermission()}
        >
          알림 켜기
        </button>
      </header>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-2xl bg-mint px-4 py-2 text-sm font-medium text-text shadow-sm"
          onClick={openCreate}
        >
          + 수동 등록
        </button>
        <button
          type="button"
          className="rounded-2xl border border-stroke bg-surface-elevated px-4 py-2 text-sm font-medium text-text"
          onClick={() => {
            setBarcodeSession((n) => n + 1)
            setBarcodeOpen(true)
          }}
        >
          바코드 스캔
        </button>
      </div>

      <input
        type="search"
        className="w-full rounded-2xl border border-stroke bg-surface-elevated px-4 py-2 text-sm text-text outline-none focus:border-mint"
        placeholder="이름·바코드 검색"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="재고 검색"
      />

      <div className="flex gap-2 overflow-x-auto pb-1">
        <FilterChip
          active={filterCat === 'all'}
          onClick={() => setFilterCat('all')}
          label="전체"
        />
        {CATEGORY_ORDER.map((c) => (
          <FilterChip
            key={c}
            active={filterCat === c}
            onClick={() => setFilterCat(c)}
            label={CATEGORY_LABEL[c]}
          />
        ))}
      </div>

      <ul className="flex flex-col gap-2">
        {filtered.length === 0 ? (
          <li className="rounded-[var(--radius-card)] border-2 border-dashed border-stroke bg-surface-elevated px-4 py-10 text-center text-sm text-text-muted">
            표시할 재고가 없어요
          </li>
        ) : (
          filtered.map((item) => {
            const badge = expiryBadge(item.expiryDate)
            return (
              <li
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-[var(--radius-card)] border border-stroke bg-surface-elevated px-4 py-3 shadow-[var(--shadow-card)]"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-text">{item.name}</span>
                    <span className="rounded-full bg-mint-soft px-2 py-0.5 text-xs text-text-muted">
                      {CATEGORY_LABEL[item.category]}
                    </span>
                    {badge ? (
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm text-text-muted">
                    {item.quantity}
                    {item.unit}
                    {item.barcode ? ` · ${item.barcode}` : ''}
                    {item.expiryDate ? ` · ${item.expiryDate}` : ''}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col gap-1">
                  <button
                    type="button"
                    className="rounded-xl px-2 py-1 text-xs text-mint hover:bg-mint-soft"
                    onClick={() => openEdit(item)}
                  >
                    수정
                  </button>
                  <button
                    type="button"
                    className="rounded-xl px-2 py-1 text-xs text-text-muted hover:bg-peach-soft"
                    onClick={() => setRemoveTarget(item)}
                  >
                    제거
                  </button>
                </div>
              </li>
            )
          })
        )}
      </ul>

      <InventoryEditorModal
        open={editorOpen}
        formKey={editorNonce}
        initial={editing}
        defaultCategory={
          filterCat === 'all' ? 'fridge' : filterCat
        }
        onClose={() => {
          setEditorOpen(false)
          setPendingBarcode(undefined)
        }}
        onSave={onSaveItem}
        barcodeSeed={pendingBarcode}
      />

      <BarcodeScanModal
        key={barcodeSession}
        open={barcodeOpen}
        onClose={() => setBarcodeOpen(false)}
        onDetected={applyBarcode}
      />

      {removeTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="remove-title"
        >
          <div className="w-full max-w-sm rounded-[var(--radius-card)] bg-surface-elevated p-4 shadow-[var(--shadow-card)]">
            <h2 id="remove-title" className="font-display text-lg text-text">
              어떻게 정리할까요?
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              {removeTarget.name} — 분석에 반영할 수 있어요
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                className="rounded-2xl bg-mint py-3 text-sm font-medium text-text"
                onClick={() => confirmRemove('consumed')}
              >
                다 먹었어요 (기록 없음)
              </button>
              <button
                type="button"
                className="rounded-2xl bg-peach-soft py-3 text-sm text-text"
                onClick={() => confirmRemove('expired')}
              >
                유통기한 지나서 버렸어요
              </button>
              <button
                type="button"
                className="rounded-2xl border border-stroke py-3 text-sm text-text"
                onClick={() => confirmRemove('none')}
              >
                목록에서만 지우기
              </button>
            </div>
            <button
              type="button"
              className="mt-3 w-full py-2 text-sm text-text-muted"
              onClick={() => setRemoveTarget(null)}
            >
              취소
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${
        active ? 'bg-peach text-white' : 'bg-mint-soft text-text'
      }`}
    >
      {label}
    </button>
  )
}
