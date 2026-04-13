import { STORAGE_KEY_SETTINGS } from '../constants/storageKeys'
import type { AppSettings } from '../domain/types'
import { emitStorageUpdate } from './storageEvents'

const DEFAULT_SETTINGS: AppSettings = {
  expiryWarnDays: 3,
  lowQuantityThreshold: 1,
  lastNotifiedSignature: '',
  martProvider: 'none',
  martLinked: false,
  familyCode: null,
  martLastSyncAt: null,
}

function generateFamilyCode(): string {
  const n = Math.random().toString(36).slice(2, 8).toUpperCase()
  return `YUM-${n}`
}

function parseSettings(raw: string): AppSettings {
  try {
    const v = JSON.parse(raw) as Partial<AppSettings>
    return {
      ...DEFAULT_SETTINGS,
      ...v,
      familyCode: v.familyCode ?? generateFamilyCode(),
    }
  } catch {
    return { ...DEFAULT_SETTINGS, familyCode: generateFamilyCode() }
  }
}

let lastSettingsRaw: string | null | undefined = undefined
let settingsSnapshot: AppSettings | null = null

/**
 * 최초 실행 시 설정 키가 없으면 기본값을 저장합니다.
 * getSnapshot(loadSettings) 안에서 쓰기·emit을 하면 구독 루프가 날 수 있어 부팅 시 한 번만 호출합니다.
 */
export function ensureDefaultSettings(): void {
  if (localStorage.getItem(STORAGE_KEY_SETTINGS)) return
  const s: AppSettings = {
    ...DEFAULT_SETTINGS,
    familyCode: generateFamilyCode(),
  }
  localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(s))
}

/** 설정을 읽습니다. 동일한 localStorage 문자열이면 같은 객체 참조를 반환합니다. */
export function loadSettings(): AppSettings {
  const raw = localStorage.getItem(STORAGE_KEY_SETTINGS)
  if (raw === lastSettingsRaw && settingsSnapshot) return settingsSnapshot
  lastSettingsRaw = raw
  if (!raw) {
    settingsSnapshot = {
      ...DEFAULT_SETTINGS,
      familyCode: generateFamilyCode(),
    }
    return settingsSnapshot
  }
  settingsSnapshot = parseSettings(raw)
  return settingsSnapshot
}

/** 설정을 저장합니다. */
export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings))
  emitStorageUpdate()
}

/** 가족 공유 코드를 새로 발급합니다. */
export function regenerateFamilyCode(): AppSettings {
  const s = loadSettings()
  const next = { ...s, familyCode: generateFamilyCode() }
  saveSettings(next)
  return next
}

/** 마트 연동 상태를 갱신합니다(데모용). */
export function setMartLinked(linked: boolean, provider: string): AppSettings {
  const s = loadSettings()
  const next: AppSettings = {
    ...s,
    martLinked: linked,
    martProvider: provider,
    martLastSyncAt: linked ? new Date().toISOString() : null,
  }
  saveSettings(next)
  return next
}

/** 알림 시그니처를 저장합니다. */
export function setLastNotifiedSignature(signature: string): void {
  const s = loadSettings()
  saveSettings({ ...s, lastNotifiedSignature: signature })
}

/**보내기용 스냅샷. */
export function exportAppSnapshot(): string {
  const keys = [
    'yumyum:inventory:v1',
    'yumyum:shopping:v1',
    'yumyum:recipes:v1',
    'yumyum:settings:v1',
    'yumyum:waste:v1',
  ] as const
  const data: Record<string, string | null> = {}
  for (const k of keys) {
    data[k] = localStorage.getItem(k)
  }
  return JSON.stringify(
    { version: 1, exportedAt: new Date().toISOString(), data },
    null,
    2,
  )
}

/** 가족 공유용 가져오기(덮어쓰기). */
export function importAppSnapshot(json: string): { ok: boolean; error?: string } {
  try {
    const parsed = JSON.parse(json) as {
      version?: number
      data?: Record<string, string | null>
    }
    if (!parsed.data || typeof parsed.data !== 'object') {
      return { ok: false, error: '형식이 올바르지 않아요.' }
    }
    for (const [k, v] of Object.entries(parsed.data)) {
      if (v == null) localStorage.removeItem(k)
      else localStorage.setItem(k, v)
    }
    emitStorageUpdate()
    return { ok: true }
  } catch {
    return { ok: false, error: 'JSON을 읽을 수 없어요.' }
  }
}
