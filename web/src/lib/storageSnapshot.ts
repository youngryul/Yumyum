/**
 * useSyncExternalStore의 getSnapshot은 참조 안정성이 필요합니다.
 * localStorage 원문이 같으면 이전에 파싱한 배열 참조를 그대로 반환합니다.
 */
export function createListSnapshotLoader<T>(
  storageKey: string,
  coerce: (parsed: unknown) => T[] | null,
): () => T[] {
  const empty: T[] = []
  let lastRaw: string | null | undefined = undefined
  let snapshot: T[] = empty

  return (): T[] => {
    const raw = localStorage.getItem(storageKey)
    if (raw === lastRaw) return snapshot
    lastRaw = raw
    if (!raw) {
      snapshot = empty
      return snapshot
    }
    try {
      const parsed: unknown = JSON.parse(raw)
      const next = coerce(parsed)
      snapshot = next && Array.isArray(next) ? next : empty
      return snapshot
    } catch {
      snapshot = empty
      return snapshot
    }
  }
}
