// app/(dashboard)/risks/page.tsx
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { findAllRisks } from '@/lib/repositories/risk.repository'
import { Badge, riskLevelBadge } from '@/components/ui/badge'
import { can } from '@/lib/permissions'
import { formatDate } from '@/lib/utils'
import { Plus, ShieldAlert } from 'lucide-react'
import { HAZARD_TYPE_LABELS, RISK_STATUS_LABELS } from '@/lib/schemas/risk.schema'
import { RISK_LEVEL_LABELS } from '@/lib/services/risk.calculator'

type SearchParams = {
  riskLevel?:  string
  hazardType?: string
  status?:     string
  search?:     string
}

export default async function RisksPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const user    = await getCurrentUser()
  const filters = await searchParams

  const risks     = await findAllRisks({ organizationId: user.organizationId, ...filters })
  const canCreate = can(user.role, 'create', 'risks')

  // Contagem por nível para o resumo
  const byLevel = {
    CRITICAL: risks.filter(r => r.riskLevel === 'CRITICAL').length,
    HIGH:     risks.filter(r => r.riskLevel === 'HIGH').length,
    MEDIUM:   risks.filter(r => r.riskLevel === 'MEDIUM').length,
    LOW:      risks.filter(r => r.riskLevel === 'LOW').length,
  }

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1400px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '32px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
        <div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
            ISO 45001 · Cláusula 6.1
          </span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', color: 'var(--bark)', lineHeight: 1.2, marginBottom: '6px' }}>
            Registo de Riscos
          </h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
            {risks.length} risco{risks.length !== 1 ? 's' : ''} identificado{risks.length !== 1 ? 's' : ''}
          </p>
        </div>
        {canCreate && (
          <Link
            href="/risks/new"
            style={{ padding: '10px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', textDecoration: 'none', borderRadius: '3px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Plus size={13} /> Novo Risco
          </Link>
        )}
      </div>

      {/* Resumo por nível */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '32px' }}>
        {([['CRITICAL', '#A85040', '#F5EFE4'], ['HIGH', '#D4896A', '#3A1000'], ['MEDIUM', '#E8D48C', '#3A2A00'], ['LOW', '#C8D8B0', '#2A3A1A']] as const).map(([level, bg, color]) => (
          <div key={level} style={{ background: bg, borderRadius: '3px', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color }}>
              {RISK_LEVEL_LABELS[level]}
            </span>
            <span style={{ fontFamily: 'var(--font-serif)', fontSize: '28px', color, lineHeight: 1 }}>
              {byLevel[level]}
            </span>
          </div>
        ))}
      </div>

      {/* Filtros */}
      <form style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <input
          name="search"
          defaultValue={filters.search}
          placeholder="Pesquisar por código, descrição, área..."
          style={{ flex: 1, minWidth: '220px', border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}
        />
        <select name="riskLevel" defaultValue={filters.riskLevel ?? ''} style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}>
          <option value="">Todos os níveis</option>
          <option value="CRITICAL">Crítico</option>
          <option value="HIGH">Alto</option>
          <option value="MEDIUM">Médio</option>
          <option value="LOW">Baixo</option>
        </select>
        <select name="hazardType" defaultValue={filters.hazardType ?? ''} style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}>
          <option value="">Todos os tipos</option>
          {Object.entries(HAZARD_TYPE_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <select name="status" defaultValue={filters.status ?? ''} style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}>
          <option value="">Todos os status</option>
          {Object.entries(RISK_STATUS_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <button type="submit" style={{ padding: '8px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
          Filtrar
        </button>
        {(filters.search || filters.riskLevel || filters.hazardType || filters.status) && (
          <Link href="/risks" style={{ padding: '8px 16px', color: 'var(--iron)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            Limpar
          </Link>
        )}
      </form>

      {/* Tabela */}
      {risks.length === 0 ? (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '64px', textAlign: 'center' }}>
          <ShieldAlert size={32} style={{ color: 'var(--clay)', margin: '0 auto 16px' }} />
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
            Nenhum risco identificado
          </p>
        </div>
      ) : (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '110px 1fr 120px 110px 80px 80px 120px', background: 'var(--slate)', padding: '10px 20px', gap: '16px' }}>
            {['Código', 'Descrição / Área', 'Perigo', 'Status', 'Prob.', 'Sev.', 'Nível'].map((h) => (
              <span key={h} style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--sand)' }}>
                {h}
              </span>
            ))}
          </div>

          {risks.map((risk, i) => {
            const levelInfo = riskLevelBadge(risk.riskLevel)
            return (
              <Link
                key={risk.id}
                href={`/risks/${risk.id}`}
                className="table-row-link"
                style={{
                  gridTemplateColumns: '110px 1fr 120px 110px 80px 80px 120px',
                  padding: '14px 20px',
                  gap: '16px',
                  alignItems: 'center',
                  borderBottom: i < risks.length - 1 ? '1px solid var(--line)' : 'none',
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--clay)', fontWeight: 600 }}>
                  {risk.code}
                </span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                  <span style={{ fontSize: '13px', color: 'var(--charcoal)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {risk.description}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                    {risk.area}{risk.process ? ` · ${risk.process}` : ''}
                  </span>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)' }}>
                  {HAZARD_TYPE_LABELS[risk.hazardType]}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--slate)' }}>
                  {RISK_STATUS_LABELS[risk.status]}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--slate)', textAlign: 'center' }}>
                  {risk.probability}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: 'var(--slate)', textAlign: 'center' }}>
                  {risk.severity}
                </span>
                <Badge variant={levelInfo.variant}>{levelInfo.label}</Badge>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}