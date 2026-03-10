// components/layout/topbar.tsx
import { getCurrentUser } from '@/lib/session'
import { formatDate } from '@/lib/utils'

type TopbarProps = {
  title: string
}

export async function Topbar({ title }: TopbarProps) {
  const user = await getCurrentUser()
  const today = formatDate(new Date())

  return (
    <header className="h-12 border-b border-(--line) bg-white flex items-center justify-between px-8 shrink-0">
      <span className="font-mono text-[10px] tracking-widest uppercase text-(--iron)">
        {title}
      </span>
      <div className="flex items-center gap-6">
        <span className="font-mono text-[10px] text-(--iron)">
          {today}
        </span>
        <span className="font-mono text-[10px] font-bold text-(--bark)">
          {user.name}
        </span>
      </div>
    </header>
  )
}