// app/(dashboard)/incidents/page.tsx
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { findAllIncidents } from '@/lib/repositories/incident.repository'
import { Badge, incidentStatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import { can } from '@/lib/permissions'
import { Plus, AlertTriangle } from 'lucide-react'
import {
  INCIDENT_TYPE_LABELS,
  INCIDENT_SEVERITY_LABELS,
} from '@/lib/schemas/incident.schema'

type SearchParams = {
  status?:   string
  type?:     string
  severity?: string
  search?:   string
}

export default async function IncidentsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const user    = await getCurrentUser()
  const filters = await searchParams

  const incidents = await findAllIncidents({
    organizationId: user.organizationId,
    ...filters,
  })

  const canCreate = can(user.role, 'create', 'incidents')
  const canDelete = can(user.role, 'delete', 'incidents')

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1400px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '40px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
        <div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
            ISO 45001 · Cláusula 10.2
          </span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', color: 'var(--bark)', lineHeight: 1.2, marginBottom: '6px' }}>
            Incidentes
          </h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
            {incidents.length} registo{incidents.length !== 1 ? 's' : ''} encontrado{incidents.length !== 1 ? 's' : ''}
          </p>
        </div>
        {canCreate && (
          <Link href="/incidents/new">
            <Button>
              <Plus size={13} /> Novo Incidente
            </Button>
          </Link>
        )}
      </div>

      {/* Filtros */}
      <form style={{ display: 'flex', gap: '12px', marginBottom: '28px', flexWrap: 'wrap' }}>
        <input
          name="search"
          defaultValue={filters.search}
          placeholder="Pesquisar por código, título, local..."
          style={{
            flex: 1, minWidth: '220px',
            border: '1px solid var(--line)', borderRadius: '3px',
            padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px',
            color: 'var(--charcoal)', background: 'white', outline: 'none',
          }}
        />
        <select
          name="status"
          defaultValue={filters.status ?? ''}
          style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}
        >
          <option value="">Todos os status</option>
          <option value="OPEN">Aberto</option>
          <option value="INVESTIGATING">Investigando</option>
          <option value="CLOSED">Fechado</option>
        </select>
        <select
          name="severity"
          defaultValue={filters.severity ?? ''}
          style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}
        >
          <option value="">Todas as severidades</option>
          <option value="FATAL">Fatal</option>
          <option value="SERIOUS">Grave</option>
          <option value="MODERATE">Moderado</option>
          <option value="MINOR">Leve</option>
        </select>
        <select
          name="type"
          defaultValue={filters.type ?? ''}
          style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}
        >
          <option value="">Todos os tipos</option>
          <option value="ACCIDENT">Acidente</option>
          <option value="NEAR_MISS">Quase Acidente</option>
          <option value="UNSAFE_ACT">Ato Inseguro</option>
          <option value="UNSAFE_CONDITION">Condição Insegura</option>
        </select>
        <button
          type="submit"
          style={{ padding: '8px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
        >
          Filtrar
        </button>
        {(filters.search || filters.status || filters.severity || filters.type) && (
          <Link
            href="/incidents"
            style={{ padding: '8px 16px', background: 'transparent', color: 'var(--iron)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}
          >
            Limpar
          </Link>
        )}
      </form>

      {/* Tabela */}
      {incidents.length === 0 ? (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '64px', textAlign: 'center' }}>
          <AlertTriangle size={32} style={{ color: 'var(--clay)', margin: '0 auto 16px' }} />
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
            Nenhum incidente encontrado
          </p>
        </div>
      ) : (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', overflow: 'hidden' }}>
          {/* Table header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '120px 1fr 140px 100px 110px 80px',
            background: 'var(--slate)',
            padding: '10px 20px',
            gap: '16px',
          }}>
            {['Código', 'Título / Local', 'Data', 'Tipo', 'Severidade', 'Status'].map((h) => (
              <span key={h} style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--sand)' }}>
                {h}
              </span>
            ))}
          </div>

          {/* Rows */}
          {incidents.map((inc, i) => {
  const statusInfo = incidentStatusBadge(inc.status)
  return (
    <Link
      key={inc.id}
      href={`/incidents/${inc.id}`}
      className="table-row-link"
      style={{
        gridTemplateColumns: '120px 1fr 140px 100px 110px 80px',
        padding: '14px 20px',
        gap: '16px',
        alignItems: 'center',
        borderBottom: i < incidents.length - 1 ? '1px solid var(--line)' : 'none',
      }}
    >
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--clay)', fontWeight: 600 }}>
        {inc.code}
      </span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
        <span style={{ fontSize: '13px', color: 'var(--charcoal)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {inc.title}
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
          {inc.location}
        </span>
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--slate)' }}>
        {formatDate(inc.occurredAt)}
      </span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
        {INCIDENT_TYPE_LABELS[inc.type]}
      </span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--slate)', fontWeight: 600 }}>
        {INCIDENT_SEVERITY_LABELS[inc.severity]}
      </span>
      <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
    </Link>
  )
})}
        </div>
      )}
    </div>
  )
}