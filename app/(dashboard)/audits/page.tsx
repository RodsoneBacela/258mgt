// app/(dashboard)/audits/page.tsx
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { findAllAudits } from '@/lib/repositories/audit.repository'
import { can } from '@/lib/permissions'
import { formatDate } from '@/lib/utils'
import { Plus, ClipboardCheck } from 'lucide-react'
import { AUDIT_STATUS_LABELS } from '@/lib/schemas/audit.schema'

type SearchParams = { status?: string; search?: string }

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  PLANNED:     { bg: '#E8DCC8', color: '#5C4A32' },
  IN_PROGRESS: { bg: '#E8D48C', color: '#3A2A00' },
  COMPLETED:   { bg: '#C8D8B0', color: '#2A3A1A' },
  CANCELLED:   { bg: '#D4CFC8', color: '#3D3830' },
}

export default async function AuditsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const user    = await getCurrentUser()
  const filters = await searchParams
  const audits  = await findAllAudits({ organizationId: user.organizationId, ...filters })
  const canCreate = can(user.role, 'create', 'audits')

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1400px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '32px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
        <div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
            ISO 45001 · Cláusula 9.2
          </span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', color: 'var(--bark)', lineHeight: 1.2, marginBottom: '6px' }}>
            Auditorias Internas
          </h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
            {audits.length} auditoria{audits.length !== 1 ? 's' : ''} registada{audits.length !== 1 ? 's' : ''}
          </p>
        </div>
        {canCreate && (
          <Link
            href="/audits/new"
            style={{ padding: '10px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', textDecoration: 'none', borderRadius: '3px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={13} /> Nova Auditoria
          </Link>
        )}
      </div>

      {/* Filtros */}
      <form style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <input
          name="search"
          defaultValue={filters.search}
          placeholder="Pesquisar por código, título, âmbito..."
          style={{ flex: 1, minWidth: '220px', border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}
        />
        <select
          name="status"
          defaultValue={filters.status ?? ''}
          style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}
        >
          <option value="">Todos os status</option>
          {Object.entries(AUDIT_STATUS_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <button type="submit" style={{ padding: '8px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
          Filtrar
        </button>
        {(filters.search || filters.status) && (
          <Link href="/audits" style={{ padding: '8px 16px', color: 'var(--iron)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            Limpar
          </Link>
        )}
      </form>

      {/* Lista */}
      {audits.length === 0 ? (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '64px', textAlign: 'center' }}>
          <ClipboardCheck size={32} style={{ color: 'var(--clay)', margin: '0 auto 16px' }} />
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
            Nenhuma auditoria registada
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {audits.map((audit) => {
            const statusStyle = STATUS_COLORS[audit.status] ?? STATUS_COLORS.PLANNED
            return (
              <Link
                key={audit.id}
                href={`/audits/${audit.id}`}
                className="table-row-link"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '20px',
                  padding: '20px 24px',
                  border: '1px solid var(--line)',
                  borderRadius: '3px',
                  borderLeft: `3px solid ${statusStyle.bg}`,
                }}
              >
                {/* Código + data */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: '120px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--clay)', fontWeight: 600 }}>
                    {audit.code}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                    {formatDate(audit.scheduledAt)}
                  </span>
                </div>

                {/* Título + âmbito */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--charcoal)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {audit.title}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {audit.scope}
                  </span>
                </div>

                {/* Auditor */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '120px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '1px' }}>Auditor</span>
                  <span style={{ fontSize: '12px', color: 'var(--slate)', fontWeight: 500 }}>{audit.auditor.name}</span>
                </div>

                {/* Contagens */}
                <div style={{ display: 'flex', gap: '16px', minWidth: '120px' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: 'var(--bark)' }}>{audit._count.items}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '1px' }}>Itens</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700, color: audit._count.nonConformities > 0 ? 'var(--rust)' : 'var(--bark)' }}>{audit._count.nonConformities}</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '1px' }}>NCs</span>
                  </div>
                </div>

                {/* Status badge */}
                <div style={{ padding: '5px 12px', background: statusStyle.bg, color: statusStyle.color, fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', borderRadius: '2px', flexShrink: 0 }}>
                  {AUDIT_STATUS_LABELS[audit.status]}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}