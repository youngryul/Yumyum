import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSyncedSettings } from '../hooks/useSyncedSettings'
import { setMartLinked } from '../lib/settingsStore'

const PROVIDERS = [
  { id: 'none', label: '연동 안 함' },
  { id: 'emart', label: '이마트 (데모)' },
  { id: 'coupang', label: '쿠팡 장보기 (데모)' },
  { id: 'homeplus', label: '홈플러스 (데모)' },
] as const

/**
 * 마트 구매 데이터 연동 UI(플레이스홀더). OAuth·영수증 API 연결 시 확장합니다.
 */
export function MartPage() {
  const s = useSyncedSettings()
  const [provider, setProvider] = useState(s.martProvider || 'none')

  const toggle = () => {
    if (s.martLinked) {
      setMartLinked(false, 'none')
      setProvider('none')
      return
    }
    if (provider === 'none') return
    setMartLinked(true, provider)
  }

  return (
    <div className="flex flex-1 flex-col gap-4">
      <Link to="/more" className="text-sm text-text-muted hover:text-peach">
        ← 더보기
      </Link>
      <header>
        <h1 className="font-display text-2xl text-text">마트 연동</h1>
        <p className="mt-1 text-sm text-text-muted">
          실제 결제·멤버십 API는 파트너십 후 연결할 수 있어요. 지금은 UI와
          로컬 플래그만 다룹니다.
        </p>
      </header>

      <label className="block text-sm font-medium text-text">
        제공자 선택
        <select
          className="mt-1 w-full rounded-xl border border-stroke bg-surface-elevated px-3 py-2 text-text outline-none focus:border-mint"
          value={provider}
          onChange={(e) => setProvider(e.target.value)}
        >
          {PROVIDERS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className="rounded-2xl bg-mint py-3 text-sm font-medium text-text"
        onClick={toggle}
        disabled={!s.martLinked && provider === 'none'}
      >
        {s.martLinked ? '연동 끄기' : '연동 켜기 (데모)'}
      </button>

      <div className="rounded-[var(--radius-card)] border border-stroke bg-surface-elevated p-4 text-sm text-text-muted">
        <p>
          상태:{' '}
          <strong className="text-text">
            {s.martLinked ? '연동됨 (로컬)' : '미연동'}
          </strong>
        </p>
        {s.martLastSyncAt ? (
          <p className="mt-1">
            마지막 동기화(로컬 시각):{' '}
            {new Date(s.martLastSyncAt).toLocaleString('ko-KR')}
          </p>
        ) : (
          <p className="mt-1">아직 동기화 기록이 없어요.</p>
        )}
      </div>
    </div>
  )
}
