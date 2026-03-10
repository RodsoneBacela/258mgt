// app/(dashboard)/corrective-actions/page.tsx
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { findAllCorrectiveActions } from '@/lib/repositories/corrective-action.repository'
import { formatDate } from '@/lib/utils'
import { Wrench } from 'lucide-react'
import {
  ACTION_TYPE_LABELS,
  ACTION_STATUS_LABELS,
  ACTION_STATUS_COLORS,
} from '@/lib/schemas/corrective-action.schema'

type SearchParams = { status?: string; search?: string }

export default async function CorrectiveActionsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const user    = await getCurrentUser()
  const filters = await searchParams
  const actions = await findAllCorrectiveActions(user.organizationId, filters)

  const byStatus = {
    PLANNED:     actions.filter(a => a.status === 'PLANNED').length,
    IN_PROGRESS: actions.filter(a => a.status === 'IN_PROGRESS').length,
    OVERDUE:     actions.filter(a => a.status === 'OVERDUE').length,
    COMPLETED:   actions.filter(a => a.status === 'COMPLETED').length,
  }

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1400px' }}>

      {/* Header */}
      <div style={{ marginBottom: '32px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
          ISO 45001 · Cláusula 10.2
        </span>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', color: 'var(--bark)', lineHeight: 1.2, marginBottom: '6px' }}>
          Ações Corretivas
        </h1>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
          Vista centralizada de todas as ações corretivas, preventivas e de melhoria
        </p>
      </div>

      {/* Resumo */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '32px' }}>
        {([ ['PLANNED', 'Planeadas'], ['IN_PROGRESS', 'Em Curso'], ['OVERDUE', 'Atrasadas'], ['COMPLETED', 'Concluídas'] ] as const).map(([key, label]) => {
          const colors = ACTION_STATUS_COLORS[key]
          return (
            <div key={key} style={{ background: colors.bg, borderRadius: '3px', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: colors.color }}>{label}</span>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', color: colors.color, lineHeight: 1 }}>{byStatus[key]}</span>
            </div>
          )
        })}
      </div>

      {/* Filtros */}
      <form style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <input
          name="search"
          defaultValue={filters.search}
          placeholder="Pesquisar por código, descrição..."
          style={{ flex: 1, minWidth: '220px', border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}
        />
        <select name="status" defaultValue={filters.status ?? ''} style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}>
          <option value="">Todos os status</option>
          {Object.entries(ACTION_STATUS_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <button type="submit" style={{ padding: '8px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
          Filtrar
        </button>
        {(filters.search || filters.status) && (
          <Link href="/corrective-actions" style={{ padding: '8px 16px', color: 'var(--iron)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            Limpar
          </Link>
        )}
      </form>

      {/* Tabela */}
      {actions.length === 0 ? (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '64px', textAlign: 'center' }}>
          <Wrench size={32} style={{ color: 'var(--clay)', margin: '0 auto 16px' }} />
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
            Nenhuma ação corretiva registada
          </p>
        </div>
      ) : (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr 100px 120px 120px 90px 90px', background: 'var(--slate)', padding: '10px 20px', gap: '16px' }}>
            {['Código', 'Descrição', 'Tipo', 'NC Origem', 'Responsável', 'Prazo', 'Status'].map(h => (
              <span key={h} style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--sand)' }}>{h}</span>
            ))}
          </div>

          {actions.map((ac, i) => {
            const statusColors = ACTION_STATUS_COLORS[ac.status]
            const isOverdue    = ac.status === 'OVERDUE' || (new Date(ac.dueDate) < new Date() && !['COMPLETED', 'VERIFIED'].includes(ac.status))
            return (
              <Link
                key={ac.id}
                href={`/non-conformities/${ac.nonConformity.id}`}
                className="table-row-link"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '110px 1fr 100px 120px 120px 90px 90px',
                  padding: '13px 20px',
                  gap: '16px',
                  alignItems: 'center',
                  borderBottom: i < actions.length - 1 ? '1px solid var(--line)' : 'none',
                  borderLeft: `3px solid ${statusColors.bg}`,
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--clay)', fontWeight: 600 }}>{ac.code}</span>
                <span style={{ fontSize: '12px', color: 'var(--charcoal)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ac.description}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>{ACTION_TYPE_LABELS[ac.type]}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--clay)', fontWeight: 600 }}>{ac.nonConformity.code}</span>
                <span style={{ fontSize: '12px', color: 'var(--slate)' }}>{ac.responsible.name}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: isOverdue ? 'var(--rust)' : 'var(--slate)', fontWeight: isOverdue ? 700 : 400 }}>{formatDate(ac.dueDate)}</span>
                <div style={{ padding: '3px 8px', background: statusColors.bg, color: statusColors.color, fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', borderRadius: '2px' }}>
                  {ACTION_STATUS_LABELS[ac.status]}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}