// app/(dashboard)/audit-log/page.tsx
import { getCurrentUser } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'
import { Activity } from 'lucide-react'

type SearchParams = {
  entity?:   string
  action?:   string
  userId?:   string
  dateFrom?: string
  dateTo?:   string
  page?:     string
}

const ACTION_LABELS: Record<string, string> = {
  CREATE:         'Criou',
  UPDATE:         'Actualizou',
  DELETE:         'Eliminou',
  STATUS_CHANGE:  'Alterou status',
  LOGIN:          'Autenticou',
  LOGOUT:         'Terminou sessão',
  PASSWORD_RESET: 'Redefiniu password',
  ACTIVATE:       'Activou conta',
  DEACTIVATE:     'Desactivou conta',
  UPLOAD:         'Enviou ficheiro',
  COMPLETE:       'Concluiu',
  START:          'Iniciou',
}

const ACTION_COLORS: Record<string, { bg: string; color: string }> = {
  CREATE:         { bg: '#C8D8B0', color: '#2A3A1A' },
  UPDATE:         { bg: '#E8DCC8', color: '#5C4A32' },
  DELETE:         { bg: '#A85040', color: '#F5EFE4' },
  STATUS_CHANGE:  { bg: '#E8D48C', color: '#3A2A00' },
  LOGIN:          { bg: '#D4CFC8', color: '#3D3830' },
  LOGOUT:         { bg: '#D4CFC8', color: '#3D3830' },
  PASSWORD_RESET: { bg: '#D4896A', color: '#3A1000' },
  ACTIVATE:       { bg: '#C8D8B0', color: '#2A3A1A' },
  DEACTIVATE:     { bg: '#A85040', color: '#F5EFE4' },
  UPLOAD:         { bg: '#E8DCC8', color: '#5C4A32' },
  COMPLETE:       { bg: '#4A5240', color: '#F5EFE4' },
  START:          { bg: '#C4A882', color: '#2A2622' },
}

const ENTITY_LABELS: Record<string, string> = {
  Incident:         'Incidente',
  Risk:             'Risco',
  Audit:            'Auditoria',
  AuditItem:        'Item de Auditoria',
  NonConformity:    'Não Conformidade',
  CorrectiveAction: 'Ação Corretiva',
  User:             'Utilizador',
  Evidence:         'Evidência',
}

// Links para entidades
function entityHref(entityType: string, entityId: string): string | null {
  const map: Record<string, string> = {
    Incident:         `/incidents/${entityId}`,
    Risk:             `/risks/${entityId}`,
    Audit:            `/audits/${entityId}`,
    NonConformity:    `/non-conformities/${entityId}`,
    CorrectiveAction: `/non-conformities`,
    User:             `/users/${entityId}`,
  }
  return map[entityType] ?? null
}

const PAGE_SIZE = 50

export default async function AuditLogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const currentUser = await getCurrentUser()
  if (currentUser.role !== 'ADMIN') return (
    <div style={{ padding: '40px 48px' }}>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--rust)' }}>
        Acesso restrito a administradores.
      </p>
    </div>
  )

  const filters  = await searchParams
  const page     = Math.max(1, parseInt(filters.page ?? '1'))
  const skip     = (page - 1) * PAGE_SIZE
  const orgId    = currentUser.organizationId

  const dateFrom = filters.dateFrom ? new Date(filters.dateFrom)                          : undefined
  const dateTo   = filters.dateTo   ? new Date(`${filters.dateTo}T23:59:59`)              : undefined

  const where = {
    organizationId: orgId,
    ...(filters.entity   && { entityType: filters.entity }),
    ...(filters.action   && { action:     filters.action }),
    ...(filters.userId   && { userId:     filters.userId }),
    ...(dateFrom || dateTo ? {
      createdAt: {
        ...(dateFrom && { gte: dateFrom }),
        ...(dateTo   && { lte: dateTo   }),
      },
    } : {}),
  }

  const [logs, total, users] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take:    PAGE_SIZE,
      include: {
        user: { select: { id: true, name: true, role: true } },
      },
    }),
    prisma.auditLog.count({ where }),
    prisma.user.findMany({
      where:   { organizationId: orgId },
      select:  { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
  ])

  const totalPages = Math.ceil(total / PAGE_SIZE)

  const entities = Object.keys(ENTITY_LABELS)
  const actions  = Object.keys(ACTION_LABELS)

  function buildPageUrl(p: number) {
    const params = new URLSearchParams()
    if (filters.entity)   params.set('entity',   filters.entity)
    if (filters.action)   params.set('action',   filters.action)
    if (filters.userId)   params.set('userId',   filters.userId)
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom)
    if (filters.dateTo)   params.set('dateTo',   filters.dateTo)
    params.set('page', String(p))
    return `/audit-log?${params.toString()}`
  }

  const selectStyle: React.CSSProperties = {
    border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px',
    fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)',
    background: 'white', outline: 'none',
  }

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1400px' }}>

      {/* Header */}
      <div style={{ marginBottom: '32px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
          Administração · ISO 45001 Cláusula 7.5
        </span>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', color: 'var(--bark)', lineHeight: 1.2, marginBottom: '6px' }}>
          Registo de Auditoria
        </h1>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
          {total} evento{total !== 1 ? 's' : ''} registado{total !== 1 ? 's' : ''}
          {totalPages > 1 && ` · Página ${page} de ${totalPages}`}
        </p>
      </div>

      {/* Filtros */}
      <form style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <select name="entity" defaultValue={filters.entity ?? ''} style={selectStyle}>
          <option value="">Todas as entidades</option>
          {entities.map(e => <option key={e} value={e}>{ENTITY_LABELS[e]}</option>)}
        </select>

        <select name="action" defaultValue={filters.action ?? ''} style={selectStyle}>
          <option value="">Todas as acções</option>
          {actions.map(a => <option key={a} value={a}>{ACTION_LABELS[a]}</option>)}
        </select>

        <select name="userId" defaultValue={filters.userId ?? ''} style={selectStyle}>
          <option value="">Todos os utilizadores</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>De</span>
          <input name="dateFrom" type="date" defaultValue={filters.dateFrom ?? ''} style={selectStyle} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>Até</span>
          <input name="dateTo" type="date" defaultValue={filters.dateTo ?? ''} style={selectStyle} />
        </div>

        <button type="submit" style={{ padding: '8px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
          Filtrar
        </button>

        {(filters.entity || filters.action || filters.userId || filters.dateFrom || filters.dateTo) && (
          <Link href="/audit-log" style={{ padding: '8px 16px', color: 'var(--iron)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            Limpar
          </Link>
        )}
      </form>

      {/* Lista */}
      {logs.length === 0 ? (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '64px', textAlign: 'center' }}>
          <Activity size={32} style={{ color: 'var(--clay)', margin: '0 auto 16px' }} />
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
            Nenhum evento encontrado
          </p>
        </div>
      ) : (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', overflow: 'hidden' }}>

          {/* Cabeçalho */}
          <div style={{ display: 'grid', gridTemplateColumns: '160px 90px 120px 130px 1fr 100px', background: 'var(--slate)', padding: '10px 20px', gap: '16px' }}>
            {['Data / Hora', 'Acção', 'Entidade', 'Utilizador', 'Detalhes', 'IP'].map(h => (
              <span key={h} style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--sand)' }}>{h}</span>
            ))}
          </div>

          {logs.map((log, i) => {
            const actionColors = ACTION_COLORS[log.action] ?? { bg: 'var(--fog)', color: 'var(--iron)' }
            const href         = entityHref(log.entityType, log.entityId)
            const changes      = log.changes as Record<string, unknown> | null

            return (
              <div
                key={log.id}
                style={{ display: 'grid', gridTemplateColumns: '160px 90px 120px 130px 1fr 100px', padding: '12px 20px', gap: '16px', alignItems: 'start', borderBottom: i < logs.length - 1 ? '1px solid var(--line)' : 'none', background: i % 2 === 0 ? 'white' : '#FAFAF8' }}
              >
                {/* Data / Hora */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--charcoal)', fontWeight: 600 }}>
                    {new Date(log.createdAt).toLocaleDateString('pt-PT')}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                    {new Date(log.createdAt).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>

                {/* Acção */}
                <div style={{ padding: '3px 8px', background: actionColors.bg, color: actionColors.color, fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', borderRadius: '2px', width: 'fit-content' }}>
                  {ACTION_LABELS[log.action] ?? log.action}
                </div>

                {/* Entidade */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {ENTITY_LABELS[log.entityType] ?? log.entityType}
                  </span>
                  {href ? (
                    <Link href={href} style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--clay)', textDecoration: 'none', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {log.entityId.slice(0, 8)}… →
                    </Link>
                  ) : (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)' }}>
                      {log.entityId.slice(0, 8)}…
                    </span>
                  )}
                </div>

                {/* Utilizador */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--charcoal)', fontWeight: 500 }}>
                    {log.user.name}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)' }}>
                    {log.user.role}
                  </span>
                </div>

                {/* Detalhes / Changes */}
                <div>
                  {changes && Object.keys(changes).length > 0 ? (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                      {Object.entries(changes).slice(0, 4).map(([key, val]) => (
                        <span
                          key={key}
                          style={{ padding: '2px 6px', background: 'var(--parchment)', border: '1px solid var(--line)', borderRadius: '2px', fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--slate)' }}
                        >
                          {key}: {typeof val === 'object' ? JSON.stringify(val) : String(val ?? '—')}
                        </span>
                      ))}
                      {Object.keys(changes).length > 4 && (
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)' }}>
                          +{Object.keys(changes).length - 4} mais
                        </span>
                      )}
                    </div>
                  ) : (
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', fontStyle: 'italic' }}>—</span>
                  )}
                </div>

                {/* IP */}
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                  {log.ipAddress ?? '—'}
                </span>
              </div>
            )
          })}
        </div>
      )}

      {/* Paginação */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '24px' }}>
          {page > 1 && (
            <Link href={buildPageUrl(page - 1)} style={{ padding: '8px 16px', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, color: 'var(--bark)', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none' }}>
              ← Anterior
            </Link>
          )}
          {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
            const p = totalPages <= 7
              ? i + 1
              : page <= 4
                ? i + 1
                : page >= totalPages - 3
                  ? totalPages - 6 + i
                  : page - 3 + i
            return (
              <Link
                key={p}
                href={buildPageUrl(p)}
                style={{ padding: '8px 14px', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, color: p === page ? 'var(--sand)' : 'var(--bark)', background: p === page ? 'var(--bark)' : 'white', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none' }}
              >
                {p}
              </Link>
            )
          })}
          {page < totalPages && (
            <Link href={buildPageUrl(page + 1)} style={{ padding: '8px 16px', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, color: 'var(--bark)', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none' }}>
              Seguinte →
            </Link>
          )}
        </div>
      )}

    </div>
  )
}