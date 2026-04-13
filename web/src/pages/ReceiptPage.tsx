import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { StorageCategory } from '../domain/types'
import { CATEGORY_LABEL, CATEGORY_ORDER } from '../components/inventory/categoryLabels'
import { mergeInventoryItems } from '../lib/inventoryStore'
import {
  parseReceiptLinesToItems,
  splitOcrText,
} from '../lib/receiptParse'

/**
 * 영수증 이미지 OCR로 품목을 추출해 재고에 합칩니다(Tesseract.js).
 */
export function ReceiptPage() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [category, setCategory] = useState<StorageCategory>('pantry')
  const [status, setStatus] = useState<'idle' | 'working' | 'done' | 'error'>(
    'idle',
  )
  const [message, setMessage] = useState('')
  const [previewCount, setPreviewCount] = useState(0)

  const onFile = async (file: File | null) => {
    if (!file) return
    setStatus('working')
    setMessage('이미지를 읽는 중이에요… 처음엔 언어 팩을 받아서 시간이 걸릴 수 있어요.')
    setPreviewCount(0)
    try {
      const { createWorker } = await import('tesseract.js')
      const worker = await createWorker('kor+eng')
      const {
        data: { text },
      } = await worker.recognize(file)
      await worker.terminate()

      const lines = splitOcrText(text)
      const items = parseReceiptLinesToItems(lines, category)
      setPreviewCount(items.length)
      if (items.length) {
        mergeInventoryItems(items)
        setMessage(`${items.length}개 품목을 재고에 추가했어요. 이름을 한 번 확인해 주세요.`)
      } else {
        setMessage(
          '읽은 줄에서 품목을 찾지 못했어요. 더 선명한 사진으로 다시 시도해 보세요.',
        )
      }
      setStatus('done')
    } catch {
      setStatus('error')
      setMessage('OCR 처리에 실패했어요. 네트워크와 이미지 형식을 확인해 주세요.')
    }
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <Link
        to="/more"
        className="text-sm text-text-muted hover:text-peach"
      >
        ← 더보기
      </Link>
      <header>
        <h1 className="font-display text-2xl text-text">영수증 OCR</h1>
        <p className="mt-1 text-sm text-text-muted">
          마트 영수증을 찍으면 품목 후보를 팬트리 등에 넣어 드려요
        </p>
      </header>

      <fieldset className="rounded-[var(--radius-card)] border border-stroke bg-surface-elevated p-4">
        <legend className="px-1 text-sm font-medium text-text">
          넣을 보관 위치
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {CATEGORY_ORDER.map((c) => (
            <label
              key={c}
              className={`cursor-pointer rounded-full px-3 py-1 text-sm ${
                category === c ? 'bg-peach text-white' : 'bg-mint-soft text-text'
              }`}
            >
              <input
                type="radio"
                className="sr-only"
                name="rcat"
                checked={category === c}
                onChange={() => setCategory(c)}
              />
              {CATEGORY_LABEL[c]}
            </label>
          ))}
        </div>
      </fieldset>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void onFile(e.target.files?.[0] ?? null)}
      />

      <button
        type="button"
        disabled={status === 'working'}
        className="rounded-2xl bg-mint py-4 text-sm font-medium text-text disabled:opacity-50"
        onClick={() => inputRef.current?.click()}
      >
        {status === 'working' ? '인식 중…' : '영수증 사진 선택'}
      </button>

      {message ? (
        <p
          className={`rounded-2xl px-3 py-2 text-sm ${
            status === 'error' ? 'bg-peach-soft text-peach' : 'bg-mint-soft text-text'
          }`}
        >
          {message}
          {previewCount > 0 ? ` (추정 ${previewCount}건)` : ''}
        </p>
      ) : null}
    </div>
  )
}
