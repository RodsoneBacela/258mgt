// app/(dashboard)/layout.tsx
import { getCurrentUser } from '@/lib/session'
import { Sidebar } from '@/components/layout/sidebar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()

  return (
    <div className="flex min-h-screen bg-[#F5EFE4]">
      <Sidebar userName={user.name ?? ''} userRole={user.role} />
      <main
        className="flex-1 overflow-y-auto p-8"
        style={{ marginLeft: '224px' }}
      >
        {children}
      </main>
    </div>
  )
}