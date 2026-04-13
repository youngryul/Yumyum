import { STORAGE_KEY_WASTE } from '../constants/storageKeys'
import type { WasteEvent } from '../domain/types'
import { emitStorageUpdate } from './storageEvents'
import { createListSnapshotLoader } from './storageSnapshot'

const loadSnapshot = createListSnapshotLoader<WasteEvent>(
  STORAGE_KEY_WASTE,
  (v) => (Array.isArray(v) ? (v as WasteEvent[]) : null),
)

/** 폐기 기록을 읽습니다. */
export function loadWasteEvents(): WasteEvent[] {
  return loadSnapshot()
}

function persist(events: WasteEvent[]): void {
  localStorage.setItem(STORAGE_KEY_WASTE, JSON.stringify(events))
  emitStorageUpdate()
}

/** 폐기 기록을 추가합니다. */
export function appendWasteEvent(event: WasteEvent): void {
  persist([event, ...loadWasteEvents()])
}
