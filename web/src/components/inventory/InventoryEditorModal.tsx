import { useState } from 'react'
import type { InventoryItem, StorageCategory } from '../../domain/types'
import { createId } from '../../lib/ids'
import { CATEGORY_LABEL, CATEGORY_ORDER } from './categoryLabels'

type InventoryEditorModalProps = {
  open: boolean
  formKey: number
  initial?: InventoryItem | null
  defaultCategory?: StorageCategory
  barcodeSeed?: string
  onClose: () => void
  onSave: (item: InventoryItem) => void
}

/**
 * 재고 추가·수정 폼 모달.
 */
export function InventoryEditorModal({
  open,
  formKey,
  initial,
  defaultCategory = 'fridge',
  barcodeSeed,
  onClose,
  onSave,
}: InventoryEditorModalProps) {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inv-editor-title"
    >
      <InventoryEditorForm
        key={formKey}
        initial={initial}
        defaultCategory={defaultCategory}
        barcodeSeed={barcodeSeed}
        onClose={onClose}
        onSave={onSave}
      />
    </div>
  )
}

type FormProps = {
  initial?: InventoryItem | null
  defaultCategory: StorageCategory
  barcodeSeed?: string
  onClose: () => void
  onSave: (item: InventoryItem) => void
}

function InventoryEditorForm({
  initial,
  defaultCategory,
  barcodeSeed,
  onClose,
  onSave,
}: FormProps) {
  const [name, setName] = useState(() => initial?.name ?? '')
  const [category, setCategory] = useState<StorageCategory>(
    () => initial?.category ?? defaultCategory,
  )
  const [quantity, setQuantity] = useState(() => initial?.quantity ?? 1)
  const [unit, setUnit] = useState(() => initial?.unit ?? '개')
  const [barcode, setBarcode] = useState(
    () => initial?.barcode ?? barcodeSeed?.trim() ?? '',
  )
  const [expiryDate, setExpiryDate] = useState(
    () => initial?.expiryDate ?? '',
  )

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    const now = new Date().toISOString()
    const item: InventoryItem = {
      id: initial?.id ?? createId(),
      name: name.trim(),
      category,
      quantity: Number.isFinite(quantity) ? Math.max(0, quantity) : 0,
      unit: unit.trim() || '개',
      barcode: barcode.trim() || undefined,
      expiryDate: expiryDate || undefined,
      createdAt: initial?.createdAt ?? now,
      updatedAt: now,
    }
    onSave(item)
    onClose()
  }

  return (
    <form
      onSubmit={submit}
      className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[var(--radius-card)] bg-surface-elevated p-4 shadow-[var(--shadow-card)]"
    >
      <h2 id="inv-editor-title" className="font-display text-xl text-text">
        {initial ? '재고 수정' : '재고 등록'}
      </h2>

      <label className="mt-4 block text-sm font-medium text-text">
        이름
        <input
          className="mt-1 w-full rounded-xl border border-stroke bg-surface px-3 py-2 text-text outline-none focus:border-mint"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="예: 우유 900ml"
          required
        />
      </label>

      <fieldset className="mt-3">
        <legend className="text-sm font-medium text-text">보관</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {CATEGORY_ORDER.map((c) => (
            <label
              key={c}
              className={`cursor-pointer rounded-full px-3 py-1 text-sm ${
                category === c
                  ? 'bg-peach text-white'
                  : 'bg-mint-soft text-text'
              }`}
            >
              <input
                type="radio"
                className="sr-only"
                name="cat"
                checked={category === c}
                onChange={() => setCategory(c)}
              />
              {CATEGORY_LABEL[c]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="text-sm font-medium text-text">
          수량
          <input
            type="number"
            min={0}
            step={0.1}
            className="mt-1 w-full rounded-xl border border-stroke bg-surface px-3 py-2 text-text outline-none focus:border-mint"
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
          />
        </label>
        <label className="text-sm font-medium text-text">
          단위
          <input
            className="mt-1 w-full rounded-xl border border-stroke bg-surface px-3 py-2 text-text outline-none focus:border-mint"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          />
        </label>
      </div>

      <label className="mt-3 block text-sm font-medium text-text">
        바코드 (선택)
        <input
          className="mt-1 w-full rounded-xl border border-stroke bg-surface px-3 py-2 font-mono text-sm text-text outline-none focus:border-mint"
          value={barcode}
          onChange={(e) => setBarcode(e.target.value)}
          placeholder="스캔 또는 직접 입력"
          inputMode="numeric"
        />
      </label>

      <label className="mt-3 block text-sm font-medium text-text">
        유통기한 (선택)
        <input
          type="date"
          max="2099-12-31"
          min="2000-01-01"
          className="mt-1 w-full rounded-xl border border-stroke bg-surface px-3 py-2 text-text outline-none focus:border-mint"
          value={expiryDate}
          onChange={(e) => setExpiryDate(e.target.value)}
        />
      </label>

      <div className="mt-6 flex gap-2">
        <button
          type="button"
          className="flex-1 rounded-2xl border border-stroke py-3 text-text"
          onClick={onClose}
        >
          취소
        </button>
        <button
          type="submit"
          className="flex-1 rounded-2xl bg-mint py-3 font-medium text-text"
        >
          저장
        </button>
      </div>
    </form>
  )
}
