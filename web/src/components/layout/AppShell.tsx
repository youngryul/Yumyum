import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useExpiryNotifications } from '../../hooks/useExpiryNotifications'
import { useSyncedInventory } from '../../hooks/useSyncedInventory'
import { useSyncedSettings } from '../../hooks/useSyncedSettings'

const MAIN_NAV: {
  to: string
  label: string
  emoji: string
  end?: boolean
}[] = [
  { to: '/', label: '홈', emoji: '🏠', end: true },
  { to: '/inventory', label: '냉장고', emoji: '🧊' },
  { to: '/shopping', label: '쇼핑', emoji: '🛒' },
  { to: '/recipes', label: '레시피', emoji: '📖' },
]

const MORE_PATHS = ['/more', '/receipt', '/family', '/mart', '/analytics']

/**
 * 하단 탭 내비게이션과 자식 라우트 영역을 감싸는 앱 뼈대입니다.
 */
export function AppShell() {
  const location = useLocation()
  const inventory = useSyncedInventory()
  const settings = useSyncedSettings()

  useExpiryNotifications(
    inventory,
    settings.expiryWarnDays,
    settings.lastNotifiedSignature,
  )

  const moreActive = MORE_PATHS.includes(location.pathname)

  return (
    <div className="mx-auto flex min-h-svh max-w-lg flex-col bg-surface">
      <main className="flex flex-1 flex-col px-4 pb-24 pt-6">
        <Outlet />
      </main>

      <nav
        className="fixed bottom-0 left-0 right-0 z-10 border-t border-stroke bg-surface-elevated/95 backdrop-blur-md"
        aria-label="주요 메뉴"
      >
        <ul className="mx-auto flex max-w-lg justify-around px-1 py-1.5">
          {MAIN_NAV.map(({ to, label, emoji, end }) => (
            <li key={to} className="min-w-0 flex-1">
              <NavLink
                to={to}
                end={Boolean(end)}
                className={({ isActive }) =>
                  [
                    'flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-medium transition-colors sm:text-xs',
                    isActive
                      ? 'text-peach'
                      : 'text-text-muted hover:text-text',
                  ].join(' ')
                }
              >
                <span className="text-base leading-none sm:text-lg" aria-hidden>
                  {emoji}
                </span>
                {label}
              </NavLink>
            </li>
          ))}
          <li className="min-w-0 flex-1">
            <Link
              to="/more"
              className={[
                'flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-medium transition-colors sm:text-xs',
                moreActive ? 'text-peach' : 'text-text-muted hover:text-text',
              ].join(' ')}
            >
              <span className="text-base leading-none sm:text-lg" aria-hidden>
                ✨
              </span>
              더보기
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  )
}
