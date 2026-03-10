// app/(dashboard)/users/new/page.tsx
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { ArrowLeft } from 'lucide-react'
import { NewUserForm } from './form'

export default async function NewUserPage() {
  const user = await getCurrentUser()
  if (user.role !== 'ADMIN') return null

  return (
    <div style={{ padding: '40px 48px', maxWidth: '600px' }}>
      <div style={{ marginBottom: '40px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
        <Link
          href="/users"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', textDecoration: 'none', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1.5px' }}
        >
          <ArrowLeft size={11} /> Utilizadores
        </Link>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', color: 'var(--bark)', lineHeight: 1.2 }}>
          Novo Utilizador
        </h1>
      </div>
      <NewUserForm />
    </div>
  )
}