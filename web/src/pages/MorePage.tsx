import { Link } from 'react-router-dom'

const LINKS = [
  { to: '/receipt', emoji: '📸', title: '영수증 OCR', desc: '사진에서 품목 추출' },
  { to: '/family', emoji: '👨‍👩‍👧', title: '가족 공유', desc: '코드·백업으로 맞춤 동기화' },
  { to: '/mart', emoji: '🛒', title: '마트 연동', desc: '구매 데이터(준비 중)' },
  { to: '/analytics', emoji: '📊', title: '절감 분석', desc: '폐기·임박 한눈에' },
] as const

/**
 * 부가 기능 허브(영수증·가족·마트·분석).
 */
export function MorePage() {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <header>
        <h1 className="font-display text-2xl text-text">더보기</h1>
        <p className="mt-1 text-sm text-text-muted">
          트렌드 기능과 가족·분석 도구
        </p>
      </header>

      <ul className="grid gap-3">
        {LINKS.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              className="flex items-center gap-4 rounded-[var(--radius-card)] border border-stroke bg-surface-elevated p-4 shadow-[var(--shadow-card)] transition-transform active:scale-[0.99]"
            >
              <span className="text-3xl" aria-hidden>
                {item.emoji}
              </span>
              <div>
                <p className="font-display text-lg text-text">{item.title}</p>
                <p className="text-sm text-text-muted">{item.desc}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
