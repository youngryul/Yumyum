import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useSyncedSettings } from '../hooks/useSyncedSettings'
import {
  exportAppSnapshot,
  importAppSnapshot,
  regenerateFamilyCode,
} from '../lib/settingsStore'

/**
 * 가족 공유 코드 표시·갱신과 백업 가져오기/보내기.
 */
export function FamilyPage() {
  const settings = useSyncedSettings()
  const fileRef = useRef<HTMLInputElement>(null)
  const [importMsg, setImportMsg] = useState<string | null>(null)

  const copyCode = async () => {
    if (!settings.familyCode) return
    await navigator.clipboard.writeText(settings.familyCode)
    setImportMsg('코드를 복사했어요.')
    window.setTimeout(() => setImportMsg(null), 2000)
  }

  const download = () => {
    const blob = new Blob([exportAppSnapshot()], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `yumyum-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const onPickFile = async () => {
    const f = fileRef.current?.files?.[0]
    if (!f) return
    const text = await f.text()
    const r = importAppSnapshot(text)
    setImportMsg(r.ok ? '가져오기 완료!' : r.error ?? '실패')
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <Link to="/more" className="text-sm text-text-muted hover:text-peach">
        ← 더보기
      </Link>
      <header>
        <h1 className="font-display text-2xl text-text">가족 공유</h1>
        <p className="mt-1 text-sm text-text-muted">
          같은 코드로 백업을 주고받으며 맞춤 동기화를 연습해 보세요. 실시간
          동기화는 서버 연동 시 확장할 수 있어요.
        </p>
      </header>

      <div className="rounded-[var(--radius-card)] border border-stroke bg-surface-elevated p-4 shadow-[var(--shadow-card)]">
        <p className="text-sm text-text-muted">우리 집 코드</p>
        <p className="mt-2 font-mono text-2xl font-bold tracking-wider text-text">
          {settings.familyCode ?? '—'}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-2xl bg-mint px-4 py-2 text-sm font-medium text-text"
            onClick={() => void copyCode()}
          >
            복사
          </button>
          <button
            type="button"
            className="rounded-2xl border border-stroke px-4 py-2 text-sm text-text"
            onClick={() => {
              regenerateFamilyCode()
              setImportMsg('새 코드를 발급했어요.')
            }}
          >
            코드 새로 받기
          </button>
        </div>
      </div>

      <div className="rounded-[var(--radius-card)] border border-stroke bg-surface-elevated p-4">
        <h2 className="font-display text-lg text-text">백업</h2>
        <p className="mt-1 text-sm text-text-muted">
          JSON 파일로 재고·쇼핑·레시피·설정을 통째로 옮길 수 있어요.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-2xl bg-peach py-2 px-4 text-sm font-medium text-white"
            onClick={download}
          >
           보내기
          </button>
          <button
            type="button"
            className="rounded-2xl border border-stroke px-4 py-2 text-sm text-text"
            onClick={() => fileRef.current?.click()}
          >
            가져오기
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={() => void onPickFile()}
          />
        </div>
        {importMsg ? (
          <p className="mt-2 text-sm text-text-muted">{importMsg}</p>
        ) : null}
      </div>
    </div>
  )
}
