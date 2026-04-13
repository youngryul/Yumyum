export const YUMYUM_STORAGE_EVENT = 'yumyum-storage'

/** 다른 화면·탭이 같은 저장소를 다시 읽도록 알립니다. */
export function emitStorageUpdate(): void {
  window.dispatchEvent(new Event(YUMYUM_STORAGE_EVENT))
}

/** 저장소 변경을 구독합니다. */
export function subscribeStorageUpdate(handler: () => void): () => void {
  const wrapped = () => handler()
  window.addEventListener(YUMYUM_STORAGE_EVENT, wrapped)
  window.addEventListener('storage', wrapped)
  return () => {
    window.removeEventListener(YUMYUM_STORAGE_EVENT, wrapped)
    window.removeEventListener('storage', wrapped)
  }
}
