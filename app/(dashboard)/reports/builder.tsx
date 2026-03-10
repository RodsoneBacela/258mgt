// app/(dashboard)/reports/builder.tsx
'use client'

import { useState } from 'react'
import {
  BarChart3, AlertTriangle, ClipboardList, XCircle,
  FileText, Calendar, ShieldAlert, TrendingUp,
  CheckSquare, Activity, Filter, Download, Eye,
} from 'lucide-react'

type Counts = {
  incidentCount: number
  riskCount:     number
  auditCount:    number
  ncrCount:      number
}

type User = { id: string; name: string; role: string }

const ROLE_LABEL: Record<string, string> = {
  ADMIN: 'Admin', SST_TECHNICIAN: 'Técnico SST', SUPERVISOR: 'Supervisor',
}

// ─── Secções disponíveis ───
const SECTIONS = [
  {
    id:          'kpi_summary',
    label:       'Resumo de KPIs',
    description: 'Indicadores principais em destaque',
    icon:        Activity,
    color:       'var(--bark)',
    always:      true, // sempre incluído
  },
  {
    id:          'incidents',
    label:       'Incidentes',
    description: 'Lista e estatísticas de incidentes',
    icon:        AlertTriangle,
    color:       'var(--rust)',
    always:      false,
  },
  {
    id:          'risks',
    label:       'Matriz de Riscos',
    description: 'Riscos identificados por nível de criticidade',
    icon:        ShieldAlert,
    color:       'var(--moss)',
    always:      false,
  },
  {
    id:          'audits',
    label:       'Auditorias',
    description: 'Resultados e conformidade das auditorias',
    icon:        ClipboardList,
    color:       '#5A7A5A',
    always:      false,
  },
  {
    id:          'ncrs',
    label:       'Não Conformidades',
    description: 'NCs abertas com ações corretivas',
    icon:        XCircle,
    color:       '#A85040',
    always:      false,
  },
  {
    id:          'corrective_actions',
    label:       'Ações Corretivas',
    description: 'Status e eficácia das ações corretivas',
    icon:        CheckSquare,
    color:       '#4A6A8A',
    always:      false,
  },
  {
    id:          'trend_chart',
    label:       'Tendências Mensais',
    description: 'Evolução de incidentes e NCs ao longo do tempo',
    icon:        TrendingUp,
    color:       'var(--clay)',
    always:      false,
  },
] as const

type SectionId = typeof SECTIONS[number]['id']

// ─── Filtros disponíveis ───
const INCIDENT_SEVERITY_OPTIONS = [
  { value: '', label: 'Todas as severidades' },
  { value: 'FATAL',    label: 'Fatal' },
  { value: 'SERIOUS',  label: 'Grave' },
  { value: 'MODERATE', label: 'Moderado' },
  { value: 'MINOR',    label: 'Leve' },
]

const INCIDENT_STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  { value: 'OPEN',          label: 'Aberto' },
  { value: 'INVESTIGATING', label: 'Investigando' },
  { value: 'CLOSED',        label: 'Fechado' },
]

const RISK_LEVEL_OPTIONS = [
  { value: '', label: 'Todos os níveis' },
  { value: 'CRITICAL', label: 'Crítico' },
  { value: 'HIGH',     label: 'Alto' },
  { value: 'MEDIUM',   label: 'Médio' },
  { value: 'LOW',      label: 'Baixo' },
]

const NCR_STATUS_OPTIONS = [
  { value: '', label: 'Todos os status' },
  { value: 'OPEN',         label: 'Aberta' },
  { value: 'IN_TREATMENT', label: 'Em Tratamento' },
  { value: 'VERIFIED',     label: 'Verificada' },
  { value: 'CLOSED',       label: 'Fechada' },
]

const PERIOD_OPTIONS = [
  { value: '30',  label: 'Últimos 30 dias' },
  { value: '90',  label: 'Últimos 90 dias' },
  { value: '180', label: 'Últimos 6 meses' },
  { value: '365', label: 'Último ano' },
  { value: '',    label: 'Todo o período' },
]

const fieldStyle: React.CSSProperties = {
  width: '100%', border: '1px solid var(--line)', borderRadius: '3px',
  padding: '8px 10px', fontFamily: 'var(--font-mono)', fontSize: '11px',
  color: 'var(--charcoal)', background: 'white', outline: 'none',
}

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700,
  textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)',
  display: 'block', marginBottom: '5px',
}

export function ReportBuilder({ counts, users }: { counts: Counts; users: User[] }) {
  const [selectedSections, setSelectedSections] = useState<Set<SectionId>>(
    new Set(['kpi_summary', 'incidents', 'risks', 'ncrs'])
  )
  const [generating, setGenerating] = useState(false)

  // Filtros
  const [reportTitle, setReportTitle]           = useState('Relatório SST')
  const [incidentSeverity, setIncidentSeverity] = useState('')
  const [incidentStatus, setIncidentStatus]     = useState('')
  const [riskLevel, setRiskLevel]               = useState('')
  const [ncrStatus, setNcrStatus]               = useState('')
  const [includeClosedNcrs, setIncludeClosedNcrs] = useState(false)
  const [dateFrom, setDateFrom] = useState('')
    const [dateTo,   setDateTo]   = useState('')
    const [userId,   setUserId]   = useState('')  // utilizador responsável

  function toggleSection(id: SectionId) {
    const s = SECTIONS.find(s => s.id === id)
    if (s?.always) return
    setSelectedSections(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function buildUrl() {
    const params = new URLSearchParams()
    params.set('sections',         Array.from(selectedSections).join(','))
    params.set('title',            reportTitle)
    if (dateFrom)          params.set('dateFrom',         dateFrom)
    if (dateTo)            params.set('dateTo',           dateTo)
    if (userId)            params.set('userId',           userId)
    if (incidentSeverity) params.set('incidentSeverity', incidentSeverity)
    if (incidentStatus)   params.set('incidentStatus',   incidentStatus)
    if (riskLevel)        params.set('riskLevel',        riskLevel)
    if (ncrStatus)        params.set('ncrStatus',        ncrStatus)
    if (includeClosedNcrs) params.set('includeClosedNcrs', '1')
    return `/api/reports/custom?${params.toString()}`
  }

  async function handleGenerate() {
    setGenerating(true)
    const url = buildUrl()
    window.open(url, '_blank')
    setTimeout(() => setGenerating(false), 2000)
  }

  const activeSections = SECTIONS.filter(s => selectedSections.has(s.id))

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>

      {/* ── Coluna esquerda — configuração ── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

        {/* Título do relatório */}
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '24px' }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--clay)', marginBottom: '16px' }}>
            Identificação
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Título do Relatório</label>
              <input
                value={reportTitle}
                onChange={e => setReportTitle(e.target.value)}
                placeholder="Ex: Relatório SST — Q1 2026"
                style={fieldStyle}
              />
            </div>
            {/* Período de — até */}
            <div>
            <label style={labelStyle}>Período</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                <label style={{ ...labelStyle, fontSize: '8px', color: 'var(--iron)', opacity: 0.8 }}>De</label>
                <input
                    type="date"
                    value={dateFrom}
                    onChange={e => setDateFrom(e.target.value)}
                    style={fieldStyle}
                />
                </div>
                <div>
                <label style={{ ...labelStyle, fontSize: '8px', color: 'var(--iron)', opacity: 0.8 }}>Até</label>
                <input
                    type="date"
                    value={dateTo}
                    max={new Date().toISOString().split('T')[0]}
                    onChange={e => setDateTo(e.target.value)}
                    style={fieldStyle}
                />
                </div>
            </div>
            {/* Atalhos de período */}
            <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                {[
                { label: '30d',  days: 30  },
                { label: '90d',  days: 90  },
                { label: '6m',   days: 180 },
                { label: '1 ano',days: 365 },
                { label: 'Tudo', days: 0   },
                ].map(({ label, days }) => (
                <button
                    key={label}
                    type="button"
                    onClick={() => {
                    if (days === 0) {
                        setDateFrom(''); setDateTo('')
                    } else {
                        const from = new Date(Date.now() - days * 86400000)
                        setDateFrom(from.toISOString().split('T')[0])
                        setDateTo(new Date().toISOString().split('T')[0])
                    }
                    }}
                    style={{
                    padding:       '4px 10px',
                    fontFamily:    'var(--font-mono)',
                    fontSize:      '9px',
                    fontWeight:    700,
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    background:    'var(--parchment)',
                    color:         'var(--bark)',
                    border:        '1px solid var(--line)',
                    borderRadius:  '2px',
                    cursor:        'pointer',
                    }}
                >
                    {label}
                </button>
                ))}
            </div>
            </div>

        {/* Utilizador responsável */}
            <div>
            <label style={labelStyle}>Filtrar por Utilizador</label>
            <select value={userId} onChange={e => setUserId(e.target.value)} style={fieldStyle}>
                <option value="">Todos os utilizadores</option>
                {users.map(u => (
                <option key={u.id} value={u.id}>
                    {u.name} · {ROLE_LABEL[u.role] ?? u.role}
                </option>
                ))}
            </select>
            {userId && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', marginTop: '4px', display: 'block' }}>
                Filtra incidentes reportados, riscos e NCs onde este utilizador é responsável
                </span>
            )}
            </div>
          </div>
        </div>

        {/* Secções */}
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '24px' }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--clay)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Eye size={11} /> Secções do Relatório
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {SECTIONS.map(section => {
              const Icon     = section.icon
              const selected = selectedSections.has(section.id)
              return (
                <div
                  key={section.id}
                  onClick={() => toggleSection(section.id)}
                  style={{
                    display:       'flex',
                    alignItems:    'center',
                    gap:           '12px',
                    padding:       '14px',
                    border:        `2px solid ${selected ? section.color : 'var(--line)'}`,
                    borderRadius:  '3px',
                    cursor:        section.always ? 'default' : 'pointer',
                    background:    selected ? `${section.color}10` : 'white',
                    transition:    'all 0.15s',
                    opacity:       section.always ? 0.7 : 1,
                  }}
                >
                  <div style={{ width: '32px', height: '32px', borderRadius: '3px', background: selected ? section.color : 'var(--fog)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.15s' }}>
                    <Icon size={14} color={selected ? 'white' : 'var(--iron)'} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '12px', fontWeight: 600, color: selected ? 'var(--charcoal)' : 'var(--iron)', marginBottom: '2px' }}>
                      {section.label}
                      {section.always && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', color: 'var(--clay)', marginLeft: '6px' }}>sempre</span>}
                    </p>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {section.description}
                    </p>
                  </div>
                  {/* Checkbox visual */}
                  <div style={{ width: '16px', height: '16px', borderRadius: '2px', border: `2px solid ${selected ? section.color : 'var(--fog)'}`, background: selected ? section.color : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}>
                    {selected && <span style={{ color: 'white', fontSize: '10px', lineHeight: 1 }}>✓</span>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Filtros por secção */}
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '24px' }}>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: 'var(--clay)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Filter size={11} /> Filtros
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* Filtros de incidentes */}
            {selectedSections.has('incidents') && (
              <div style={{ padding: '16px', background: 'var(--parchment)', borderRadius: '3px', borderLeft: '3px solid var(--rust)' }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--rust)', marginBottom: '12px' }}>
                  Incidentes · {counts.incidentCount} total
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={labelStyle}>Severidade</label>
                    <select value={incidentSeverity} onChange={e => setIncidentSeverity(e.target.value)} style={fieldStyle}>
                      {INCIDENT_SEVERITY_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Status</label>
                    <select value={incidentStatus} onChange={e => setIncidentStatus(e.target.value)} style={fieldStyle}>
                      {INCIDENT_STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Filtros de riscos */}
            {selectedSections.has('risks') && (
              <div style={{ padding: '16px', background: 'var(--parchment)', borderRadius: '3px', borderLeft: '3px solid var(--moss)' }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--moss)', marginBottom: '12px' }}>
                  Riscos · {counts.riskCount} total
                </p>
                <div>
                  <label style={labelStyle}>Nível de Risco</label>
                  <select value={riskLevel} onChange={e => setRiskLevel(e.target.value)} style={fieldStyle}>
                    {RISK_LEVEL_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* Filtros de NCs */}
            {selectedSections.has('ncrs') && (
              <div style={{ padding: '16px', background: 'var(--parchment)', borderRadius: '3px', borderLeft: '3px solid #A85040' }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: '#A85040', marginBottom: '12px' }}>
                  Não Conformidades · {counts.ncrCount} total
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={labelStyle}>Status</label>
                    <select value={ncrStatus} onChange={e => setNcrStatus(e.target.value)} style={fieldStyle}>
                      {NCR_STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '20px' }}>
                    <input
                      type="checkbox"
                      id="includeClosedNcrs"
                      checked={includeClosedNcrs}
                      onChange={e => setIncludeClosedNcrs(e.target.checked)}
                      style={{ cursor: 'pointer' }}
                    />
                    <label htmlFor="includeClosedNcrs" style={{ ...labelStyle, marginBottom: 0, cursor: 'pointer' }}>
                      Incluir fechadas
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Sem filtros activos */}
            {!selectedSections.has('incidents') && !selectedSections.has('risks') && !selectedSections.has('ncrs') && (
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--iron)', fontStyle: 'italic', textAlign: 'center', padding: '16px' }}>
                Seleccione secções para configurar filtros
              </p>
            )}

          </div>
        </div>

      </div>

      {/* ── Coluna direita — preview + gerar ── */}
      <div style={{ position: 'sticky', top: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Preview do relatório */}
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', overflow: 'hidden' }}>

          {/* Simulação de cabeçalho PDF */}
          <div style={{ background: 'var(--bark)', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', color: 'var(--clay)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '2px' }}>
                ISO 45001 · Cláusula 9.1
              </p>
              <p style={{ fontSize: '13px', color: 'var(--sand)', fontWeight: 600 }}>
                {reportTitle || 'Relatório SST'}
              </p>
            </div>
            <FileText size={20} color="var(--clay)" />
          </div>

          {/* Secções seleccionadas */}
          <div style={{ padding: '16px 20px' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)', marginBottom: '12px' }}>
              Secções incluídas ({activeSections.length})
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {activeSections.map((section, idx) => {
                const Icon = section.icon
                return (
                  <div key={section.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 10px', background: 'var(--parchment)', borderRadius: '2px', borderLeft: `2px solid ${section.color}` }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', color: 'var(--iron)', width: '14px' }}>{idx + 1}.</span>
                    <Icon size={11} color={section.color} />
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--charcoal)', fontWeight: 600 }}>{section.label}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Filtros activos */}
          {(dateFrom || dateTo) && (
        <span style={{ padding: '3px 8px', background: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--bark)', borderRadius: '2px' }}>
          {dateFrom && dateTo ? `${dateFrom} → ${dateTo}` : dateFrom ? `Desde ${dateFrom}` : `Até ${dateTo}`}
        </span>
      )}
      {userId && (
        <span style={{ padding: '3px 8px', background: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--bark)', borderRadius: '2px' }}>
          {users.find(u => u.id === userId)?.name ?? 'Utilizador'}
        </span>
      )}
        </div>

        {/* Botão gerar */}
        <button
          onClick={handleGenerate}
          disabled={generating || selectedSections.size === 0}
          style={{
            padding:        '14px',
            background:     generating ? 'var(--fog)' : 'var(--bark)',
            color:          generating ? 'var(--iron)' : 'var(--sand)',
            fontFamily:     'var(--font-mono)',
            fontSize:       '11px',
            fontWeight:     700,
            textTransform:  'uppercase',
            letterSpacing:  '1.5px',
            border:         'none',
            borderRadius:   '3px',
            cursor:         generating ? 'not-allowed' : 'pointer',
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            gap:            '8px',
            transition:     'all 0.15s',
          }}
        >
          <Download size={14} />
          {generating ? 'A gerar PDF...' : 'Gerar e Descarregar PDF'}
        </button>

        <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', textAlign: 'center' }}>
          O PDF abre numa nova aba
        </p>

      </div>
    </div>
  )
}