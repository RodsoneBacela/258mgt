// components/layout/sidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { getNavSections } from '@/lib/nav'
import { logoutAction } from '@/actions/auth.actions'
import { LogOut } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { UserRole } from '@prisma/client'

type SidebarProps = {
  userName: string
  userRole: UserRole
}

const ROLE_LABEL: Record<UserRole, string> = {
  ADMIN:          'Administrador',
  SST_TECHNICIAN: 'Técnico SST',
  SUPERVISOR:     'Supervisor',
}

export function Sidebar({ userName, userRole }: SidebarProps) {
  const pathname  = usePathname()
  const sections  = getNavSections(userRole)

  return (
    <aside className="fixed top-0 left-0 h-screen w-56 min-w-[224px] bg-[var(--slate)] border-r border-[var(--bark)] flex flex-col z-50 overflow-y-auto">

      {/* Logo */}
      <div className="px-6 pt-7 pb-5 border-b border-white/5 shrink-0">
        <div className="font-serif text-xl text-(--sand) leading-none">
          258<span className="italic text-(--clay)]">Mgt</span>
        </div>
        <div className="font-mono text-[8px] tracking-[3px] uppercase text-(--iron) mt-1.5">
          SST · ISO 45001
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {Array.from(sections.entries()).map(([section, items]) => (
          <div key={section} className="mb-4">
            <div className="px-6 py-1 font-mono text-[8px] tracking-[2px] uppercase text-(--iron) mb-1">
              {section}
            </div>
            {items.map((item) => {
              const Icon      = item.icon
              const isActive  = pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(item.href))

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-2.5 px-6 py-2 text-xs font-semibold transition-all',
                    'border-l-2',
                    isActive
                      ? 'border-(--clay) bg-white/5 text-(--clay)'
                      : 'border-transparent text-(--fog) hover:text-(--clay) hover:bg-white/5'
                  )}
                >
                  <Icon size={13} strokeWidth={2} />
                  <span className="leading-none">{item.label}</span>
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* User + Logout */}
      <div className="shrink-0 border-t border-white/5 p-4">
        <div className="flex items-center gap-3 px-2 mb-3">
          <div className="w-7 h-7 rounded-sm bg-(--clay) flex items-center justify-center shrink-0">
            <span className="font-mono text-[10px] font-bold text-(--bark)">
              {userName.charAt(0).toUpperCase()}
            </span>
          </div>
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[11px] font-semibold text-(--sand) truncate leading-none">
              {userName}
            </span>
            <span className="font-mono text-[9px] text-(--iron) leading-none">
              {ROLE_LABEL[userRole]}
            </span>
          </div>
        </div>

        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-2 px-2 py-1.5 text-[10px] font-mono font-bold uppercase tracking-widest text-(--iron) hover:text-(--clay) transition-colors rounded-sm hover:bg-white/5"
          >
            <LogOut size={11} />
            Sair
          </button>
        </form>
      </div>

    </aside>
  )
}