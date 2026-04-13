import type { StorageCategory } from '../../domain/types'

export const CATEGORY_LABEL: Record<StorageCategory, string> = {
  fridge: '냉장',
  freezer: '냉동',
  pantry: '팬트리',
}

export const CATEGORY_ORDER: StorageCategory[] = ['fridge', 'freezer', 'pantry']
