import { useSyncExternalStore } from 'react'
import type { AppSettings } from '../domain/types'
import { loadSettings } from '../lib/settingsStore'
import { subscribeStorageUpdate } from '../lib/storageEvents'

/**
 * 앱 설정을 구독합니다.
 */
export function useSyncedSettings(): AppSettings {
  return useSyncExternalStore(subscribeStorageUpdate, loadSettings, loadSettings)
}
