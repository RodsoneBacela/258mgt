// app/(dashboard)/incidents/new/page.tsx
import { getCurrentUser } from '@/lib/session'
import { findUsersForOrganization } from '@/lib/repositories/incident.repository'
import { NewIncidentForm } from './form'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default async function NewIncidentPage() {
  const user  = await getCurrentUser()
  const users = await findUsersForOrganization(user.organizationId)

  return (
    <div style={{ padding: '40px 48px', maxWidth: '800px' }}>
      <div style={{ marginBottom: '40px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
        <Link
          href="/incidents"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', textDecoration: 'none', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1.5px' }}
        >
          <ArrowLeft size={11} /> Voltar
        </Link>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
          ISO 45001 · Cláusula 10.2
        </span>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', color: 'var(--bark)', lineHeight: 1.2 }}>
          Registar Incidente
        </h1>
      </div>

      <NewIncidentForm users={users} />
    </div>
  )
}