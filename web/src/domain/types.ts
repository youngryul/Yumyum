/** 보관 위치(냉장/냉동/팬트리). */
export type StorageCategory = 'fridge' | 'freezer' | 'pantry'

/** 재고 한 줄. */
export interface InventoryItem {
  id: string
  name: string
  category: StorageCategory
  quantity: number
  unit: string
  barcode?: string
  expiryDate?: string
  createdAt: string
  updatedAt: string
}

/** 쇼핑 리스트 항목 출처. */
export type ShoppingItemSource = 'manual' | 'auto_expiry' | 'auto_low'

/** 쇼핑 리스트 항목. */
export interface ShoppingListItem {
  id: string
  name: string
  quantity: number
  unit: string
  checked: boolean
  source: ShoppingItemSource
}

/** 저장된 레시피. */
export interface Recipe {
  id: string
  title: string
  body: string
  tags: string[]
  createdAt: string
}

/** 폐기·버림 기록(분석용). */
export type WasteReason = 'expired' | 'spoiled' | 'other'

export interface WasteEvent {
  id: string
  itemName: string
  quantity: number
  unit: string
  at: string
  reason: WasteReason
}

/** 앱 설정(알림·자동 쇼핑·가족·마트). */
export interface AppSettings {
  expiryWarnDays: number
  lowQuantityThreshold: number
  /** 동일 알림 중복 방지용 시그니처. */
  lastNotifiedSignature: string
  martProvider: string
  martLinked: boolean
  familyCode: string | null
  martLastSyncAt: string | null
}
