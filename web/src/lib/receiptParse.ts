import type { InventoryItem, StorageCategory } from '../domain/types'
import { createId } from './ids'

/**
 * OCR로 읽은 줄들에서 품목 후보를 추출합니다(휴리스틱).
 */
export function parseReceiptLinesToItems(
  lines: string[],
  defaultCategory: StorageCategory = 'pantry',
): InventoryItem[] {
  const now = new Date().toISOString()
  const items: InventoryItem[] = []

  for (const raw of lines) {
    const line = raw.replace(/\s+/g, ' ').trim()
    if (line.length < 2 || line.length > 80) continue
    // 가격만 있는 줄 제외
    if (/^\d{1,3}(,\d{3})*\s*원?$/.test(line)) continue
    if (/^[\d,.\s원]+$/.test(line)) continue

    const priceMatch = line.match(/(\d{1,3}(?:,\d{3})*|\d+)\s*원/)
    let name = line
    if (priceMatch && priceMatch.index != null) {
      name = line.slice(0, priceMatch.index).trim()
    }
    name = name.replace(/^[*\d.)]+\s*/, '').trim()
    if (name.length < 2) continue

    items.push({
      id: createId(),
      name: name.slice(0, 60),
      category: defaultCategory,
      quantity: 1,
      unit: '개',
      createdAt: now,
      updatedAt: now,
    })
  }

  // 이름 기준 중복 제거
  const seen = new Set<string>()
  return items.filter((i) => {
    const k = i.name.toLowerCase()
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

/** OCR 텍스트 블록을 줄 단위로 나눕니다. */
export function splitOcrText(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
}
