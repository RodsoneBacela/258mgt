// app/(dashboard)/non-conformities/page.tsx
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { findAllNcrs } from '@/lib/repositories/ncr.repository'
import { formatDate } from '@/lib/utils'
import { XCircle, Plus } from 'lucide-react'
import {
  NCR_STATUS_LABELS,
  NCR_SEVERITY_LABELS,
  NCR_STATUS_COLORS,
  NCR_SEVERITY_COLORS,
} from '@/lib/schemas/ncr.schema'
import { can } from '@/lib/permissions'

type SearchParams = { status?: string; severity?: string; search?: string }

export default async function NonConformitiesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const user    = await getCurrentUser()
  const filters = await searchParams
  const ncrs    = await findAllNcrs({ organizationId: user.organizationId, ...filters })

  const canCreate = can(user.role, 'create', 'non-conformities')
  // Contagem por status
  const byStatus = {
    OPEN:         ncrs.filter(n => n.status === 'OPEN').length,
    IN_TREATMENT: ncrs.filter(n => n.status === 'IN_TREATMENT').length,
    VERIFIED:     ncrs.filter(n => n.status === 'VERIFIED').length,
    CLOSED:       ncrs.filter(n => n.status === 'CLOSED').length,
  }

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1400px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '32px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
  <div>
    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
      ISO 45001 · Cláusula 10.2
    </span>
    <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', color: 'var(--bark)', lineHeight: 1.2, marginBottom: '6px' }}>
      Não Conformidades
    </h1>
    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
      {ncrs.length} não conformidade{ncrs.length !== 1 ? 's' : ''} registada{ncrs.length !== 1 ? 's' : ''}
    </p>
  </div>
  {canCreate && (
    <Link
      href="/non-conformities/new"
      style={{ padding: '10px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', textDecoration: 'none', borderRadius: '3px', display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}
    >
      <Plus size={13} /> Nova NC
    </Link>
  )}
</div>

      {/* Resumo por status */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '32px' }}>
        {(Object.entries(byStatus) as [string, number][]).map(([status, count]) => {
          const colors = NCR_STATUS_COLORS[status]
          return (
            <div key={status} style={{ background: colors.bg, borderRadius: '3px', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: colors.color }}>
                {NCR_STATUS_LABELS[status as keyof typeof NCR_STATUS_LABELS]}
              </span>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', color: colors.color, lineHeight: 1 }}>
                {count}
              </span>
            </div>
          )
        })}
      </div>

      {/* Filtros */}
      <form style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <input
          name="search"
          defaultValue={filters.search}
          placeholder="Pesquisar por código, descrição, cláusula..."
          style={{ flex: 1, minWidth: '220px', border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}
        />
        <select name="status" defaultValue={filters.status ?? ''} style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}>
          <option value="">Todos os status</option>
          {Object.entries(NCR_STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select name="severity" defaultValue={filters.severity ?? ''} style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}>
          <option value="">Todas as severidades</option>
          {Object.entries(NCR_SEVERITY_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button type="submit" style={{ padding: '8px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
          Filtrar
        </button>
        {(filters.search || filters.status || filters.severity) && (
          <Link href="/non-conformities" style={{ padding: '8px 16px', color: 'var(--iron)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            Limpar
          </Link>
        )}
      </form>

      {/* Lista */}
      {ncrs.length === 0 ? (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '64px', textAlign: 'center' }}>
          <XCircle size={32} style={{ color: 'var(--clay)', margin: '0 auto 16px' }} />
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
            Nenhuma não conformidade registada
          </p>
        </div>
      ) : (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr 90px 100px 120px 100px 80px', background: 'var(--slate)', padding: '10px 20px', gap: '16px' }}>
            {['Código', 'Descrição', 'Cláusula', 'Severidade', 'Responsável', 'Prazo', 'Status'].map(h => (
              <span key={h} style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--sand)' }}>{h}</span>
            ))}
          </div>

          {ncrs.map((ncr, i) => {
            const statusColors   = NCR_STATUS_COLORS[ncr.status]
            const severityColors = NCR_SEVERITY_COLORS[ncr.severity]
            const isOverdue      = new Date(ncr.dueDate) < new Date() && ncr.status !== 'CLOSED'

            return (
              <Link
                key={ncr.id}
                href={`/non-conformities/${ncr.id}`}
                className="table-row-link"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '110px 1fr 90px 100px 120px 100px 80px',
                  padding: '14px 20px',
                  gap: '16px',
                  alignItems: 'center',
                  borderBottom: i < ncrs.length - 1 ? '1px solid var(--line)' : 'none',
                  borderLeft: `3px solid ${statusColors.bg}`,
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--clay)', fontWeight: 600 }}>
                  {ncr.code}
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                  <span style={{ fontSize: '12px', color: 'var(--charcoal)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {ncr.description}
                  </span>
                  {(ncr.audit || ncr.incident) && (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)' }}>
                      {ncr.audit    ? `Auditoria: ${ncr.audit.code}`    : ''}
                      {ncr.incident ? `Incidente: ${ncr.incident.code}` : ''}
                    </span>
                  )}
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, color: 'var(--clay)' }}>
                  {ncr.isoClause}
                </span>
                <div style={{ padding: '3px 8px', background: severityColors.bg, color: severityColors.color, fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', borderRadius: '2px', display: 'inline-flex', width: 'fit-content' }}>
                  {NCR_SEVERITY_LABELS[ncr.severity]}
                </div>
                <span style={{ fontSize: '12px', color: 'var(--slate)' }}>
                  {ncr.responsible.name}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: isOverdue ? 'var(--rust)' : 'var(--slate)', fontWeight: isOverdue ? 700 : 400 }}>
                  {formatDate(ncr.dueDate)}
                  {isOverdue && <span style={{ display: 'block', fontSize: '9px', color: 'var(--rust)' }}>ATRASADO</span>}
                </span>
                <div style={{ padding: '3px 8px', background: statusColors.bg, color: statusColors.color, fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', borderRadius: '2px' }}>
                  {NCR_STATUS_LABELS[ncr.status]}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}