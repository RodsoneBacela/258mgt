// lib/pdf/templates/custom-report.tsx
import { Document, View, Text } from '@react-pdf/renderer'
import { PageWrapper } from '../components/page-wrapper'
import { Section, Badge, Field, FieldRow, TextBlock } from '../components/field'
import { base, colors } from '../theme'
import { safeLabel } from '@/lib/utils'
import {
  INCIDENT_SEVERITY_LABELS,
  INCIDENT_STATUS_LABELS,
  INCIDENT_TYPE_LABELS,
} from '@/lib/schemas/incident.schema'
import { HAZARD_TYPE_LABELS } from '@/lib/schemas/risk.schema'
import {
  NCR_STATUS_LABELS,
  NCR_SEVERITY_LABELS,
  NCR_STATUS_COLORS,
  NCR_SEVERITY_COLORS,
} from '@/lib/schemas/ncr.schema'
import {
  ACTION_TYPE_LABELS,
  ACTION_STATUS_LABELS,
  ACTION_STATUS_COLORS,
} from '@/lib/schemas/corrective-action.schema'

const RISK_LEVEL_COLORS = {
  LOW:      { bg: colors.riskLow,  color: colors.riskLowText  },
  MEDIUM:   { bg: colors.riskMed,  color: colors.riskMedText  },
  HIGH:     { bg: colors.riskHigh, color: colors.riskHighText },
  CRITICAL: { bg: colors.riskCrit, color: colors.riskCritText },
}

const RISK_LEVEL_LABELS: Record<string, string> = {
  LOW: 'Baixo', MEDIUM: 'Médio', HIGH: 'Alto', CRITICAL: 'Crítico',
}

const SEVERITY_COLORS: Record<string, { bg: string; color: string }> = {
  FATAL:    { bg: colors.riskCrit, color: colors.riskCritText },
  SERIOUS:  { bg: colors.riskHigh, color: colors.riskHighText },
  MODERATE: { bg: colors.riskMed,  color: colors.riskMedText  },
  MINOR:    { bg: colors.riskLow,  color: colors.riskLowText  },
}

type Props = {
  orgName:     string
  title:       string
  sections:    string[]
  kpis:        Record<string, number>
  incidents:   any[]
  risks:       any[]
  audits:      any[]
  ncrs:        any[]
  actions:     any[]
  generatedAt: Date
  filters:     Record<string, string | undefined>
}

export function CustomReport({ orgName, title, sections, kpis, incidents, risks, audits, ncrs, actions, generatedAt, filters }: Props) {

  const allItems      = audits.flatMap((a: any) => a.items ?? [])
  const conformItems  = allItems.filter((i: any) => i.result === 'CONFORM').length
  const answeredItems = allItems.filter((i: any) => i.result !== 'NOT_APPLICABLE').length
  const conformityPct = answeredItems > 0 ? Math.round((conformItems / answeredItems) * 100) : 0

  const activeFilters = Object.entries(filters).filter(([, v]) => v && v !== 'Todo o período')

  return (
    <Document>
      <PageWrapper
        orgName={orgName}
        orgLogoUrl={undefined}
        reportTitle={title}
        isoClause="Cláusula 9.1"
        generatedAt={generatedAt}
      >
        {/* Título */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.clay, letterSpacing: 2, marginBottom: 4, textTransform: 'uppercase' }}>
            Relatório SST · {orgName}
          </Text>
          <Text style={base.h1}>{title}</Text>
          <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.iron, marginTop: 4 }}>
            Gerado em {generatedAt.toLocaleDateString('pt-PT', { day: '2-digit', month: 'long', year: 'numeric' })}
            {filters.period && ` · Período: ${filters.period}`}
          </Text>
          {activeFilters.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
              {activeFilters.map(([key, val]) => (
                <View key={key} style={{ backgroundColor: colors.sand, paddingVertical: 2, paddingHorizontal: 6, borderRadius: 2 }}>
                  <Text style={{ fontFamily: 'Courier', fontSize: 7, color: colors.bark }}>{val}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={base.divider} />

        {/* ── KPIs ── sempre incluído */}
        <Section title="Indicadores de Desempenho SST">
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 4 }}>
            {[
              { label: 'Total Incidentes', value: kpis.totalIncidents, sub: `${kpis.openIncidents} abertos`,   bg: kpis.openIncidents > 0  ? colors.riskMed  : colors.riskLow,  color: kpis.openIncidents > 0  ? colors.riskMedText  : colors.riskLowText },
              { label: 'Riscos Críticos',  value: kpis.criticalRisks,  sub: `${kpis.highRisks} altos`,         bg: kpis.criticalRisks > 0  ? colors.riskCrit : colors.riskLow,  color: kpis.criticalRisks > 0  ? colors.riskCritText : colors.riskLowText },
              { label: 'NCs em Aberto',    value: kpis.openNcrs,       sub: 'open + em tratamento',            bg: kpis.openNcrs > 5       ? colors.riskHigh : colors.sand,     color: kpis.openNcrs > 5       ? colors.riskHighText : colors.slate },
              { label: 'ACs Atrasadas',    value: kpis.overdueActions, sub: 'prazo excedido',                  bg: kpis.overdueActions > 0 ? colors.riskMed  : colors.riskLow,  color: kpis.overdueActions > 0 ? colors.riskMedText  : colors.riskLowText },
              { label: '% Conformidade',   value: `${conformityPct}%`, sub: `${kpis.completedAudits} auditorias`, bg: colors.bark, color: colors.sand },
            ].map(({ label, value, sub, bg, color }) => (
              <View key={label} style={{ flex: 1, backgroundColor: bg, padding: '10 6', borderRadius: 2, alignItems: 'center' }}>
                <Text style={{ fontFamily: 'Times-Roman', fontSize: 18, color, marginBottom: 2 }}>{value}</Text>
                <Text style={{ fontFamily: 'Courier', fontSize: 6, color, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center', marginBottom: 2 }}>{label}</Text>
                <Text style={{ fontFamily: 'Courier', fontSize: 6, color, opacity: 0.7, textAlign: 'center' }}>{sub}</Text>
              </View>
            ))}
          </View>
        </Section>

        {/* ── Incidentes ── */}
        {sections.includes('incidents') && incidents.length > 0 && (
          <Section title={`Incidentes (${incidents.length})`}>
            <View style={base.table}>
              <View style={base.tableHeader}>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Código</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 3 }}>Título</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1.5 }}>Severidade</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1.5 }}>Status</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1.5 }}>Reportado por</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Data</Text>
              </View>
              {incidents.map((inc, idx) => {
                const sc = SEVERITY_COLORS[inc.severity] ?? { bg: colors.fog, color: colors.iron }
                return (
                  <View key={inc.id} style={{ ...base.tableRow, backgroundColor: idx % 2 === 0 ? colors.white : '#FAFAF8' }}>
                    <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: colors.clay }}>{inc.code}</Text>
                    <Text style={{ ...base.tableCell, flex: 3 }}>{inc.title}</Text>
                    <View style={{ flex: 1.5, justifyContent: 'center' }}>
                      <Badge label={safeLabel(INCIDENT_SEVERITY_LABELS, inc.severity)} bg={sc.bg} color={sc.color} />
                    </View>
                    <Text style={{ ...base.tableCell, flex: 1.5, color: colors.iron }}>{safeLabel(INCIDENT_STATUS_LABELS, inc.status)}</Text>
                    <Text style={{ ...base.tableCell, flex: 1.5, color: colors.iron }}>{inc.reportedBy?.name ?? '—'}</Text>
                    <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier' }}>{new Date(inc.occurredAt).toLocaleDateString('pt-PT')}</Text>
                  </View>
                )
              })}
            </View>
          </Section>
        )}

        {/* ── Riscos ── */}
        {sections.includes('risks') && risks.length > 0 && (
          <Section title={`Riscos (${risks.length})`}>
            <View style={base.table}>
              <View style={base.tableHeader}>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Código</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 3 }}>Descrição</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1.5 }}>Área</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1.5 }}>Perigo</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 0.6 }}>P</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 0.6 }}>S</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 0.6 }}>Score</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Nível</Text>
              </View>
              {risks.map((risk, idx) => {
                const lc = RISK_LEVEL_COLORS[risk.riskLevel as keyof typeof RISK_LEVEL_COLORS] ?? { bg: colors.fog, color: colors.iron }
                return (
                  <View key={risk.id} style={{ ...base.tableRow, backgroundColor: idx % 2 === 0 ? colors.white : '#FAFAF8' }}>
                    <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: colors.clay }}>{risk.code}</Text>
                    <Text style={{ ...base.tableCell, flex: 3 }}>{risk.description}</Text>
                    <Text style={{ ...base.tableCell, flex: 1.5, color: colors.iron }}>{risk.area}</Text>
                    <Text style={{ ...base.tableCell, flex: 1.5, color: colors.iron }}>{safeLabel(HAZARD_TYPE_LABELS, risk.hazardType)}</Text>
                    <Text style={{ ...base.tableCell, flex: 0.6, textAlign: 'center' }}>{risk.probability}</Text>
                    <Text style={{ ...base.tableCell, flex: 0.6, textAlign: 'center' }}>{risk.severity}</Text>
                    <Text style={{ ...base.tableCell, flex: 0.6, textAlign: 'center', fontWeight: 700 }}>{risk.riskScore}</Text>
                    <View style={{ flex: 1, justifyContent: 'center' }}>
                      <Badge label={RISK_LEVEL_LABELS[risk.riskLevel] ?? risk.riskLevel} bg={lc.bg} color={lc.color} />
                    </View>
                  </View>
                )
              })}
            </View>
          </Section>
        )}

        {/* ── Auditorias ── */}
        {sections.includes('audits') && audits.length > 0 && (
          <Section title={`Auditorias (${audits.length})`}>
            <View style={base.table}>
              <View style={base.tableHeader}>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Código</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 3 }}>Título</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1.5 }}>Auditor</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Status</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Data</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 0.8 }}>Conform.</Text>
              </View>
              {audits.map((audit, idx) => {
                const items     = audit.items ?? []
                const conform   = items.filter((i: any) => i.result === 'CONFORM').length
                const answered  = items.filter((i: any) => i.result !== 'NOT_APPLICABLE').length
                const pct       = answered > 0 ? Math.round((conform / answered) * 100) : 0
                return (
                  <View key={audit.id} style={{ ...base.tableRow, backgroundColor: idx % 2 === 0 ? colors.white : '#FAFAF8' }}>
                    <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: colors.clay }}>{audit.code}</Text>
                    <Text style={{ ...base.tableCell, flex: 3 }}>{audit.title}</Text>
                    <Text style={{ ...base.tableCell, flex: 1.5, color: colors.iron }}>{audit.auditor?.name ?? '—'}</Text>
                    <Text style={{ ...base.tableCell, flex: 1, color: colors.iron }}>{audit.status}</Text>
                    <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier' }}>{new Date(audit.scheduledAt).toLocaleDateString('pt-PT')}</Text>
                    <Text style={{ ...base.tableCell, flex: 0.8, textAlign: 'center', fontWeight: 700, color: pct >= 80 ? colors.moss : colors.rust }}>{pct}%</Text>
                  </View>
                )
              })}
            </View>
          </Section>
        )}

        {/* ── Não Conformidades ── */}
        {sections.includes('ncrs') && ncrs.length > 0 && (
          <Section title={`Não Conformidades (${ncrs.length})`}>
            {ncrs.map((ncr) => {
              const sevColors = NCR_SEVERITY_COLORS[ncr.severity as keyof typeof NCR_SEVERITY_COLORS] ?? { bg: colors.fog, color: colors.iron }
              const stColors  = NCR_STATUS_COLORS[ncr.status as keyof typeof NCR_STATUS_COLORS]       ?? { bg: colors.fog, color: colors.iron }
              const acs       = ncr.correctiveActions ?? []
              const isOverdue = new Date(ncr.dueDate) < new Date() && ncr.status !== 'CLOSED'
              return (
                <View key={ncr.id} style={{ marginBottom: 10, borderWidth: 1, borderColor: colors.line, borderRadius: 2 }}>
                  <View style={{ backgroundColor: colors.parchment, padding: '8 10', flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.clay, marginBottom: 2 }}>
                        {ncr.code} · Cláusula {ncr.isoClause}
                        {ncr.audit    && ` · Audit: ${ncr.audit.code}`}
                        {ncr.incident && ` · Inc: ${ncr.incident.code}`}
                      </Text>
                      <Text style={{ fontSize: 9, color: colors.charcoal, marginBottom: 4 }}>{ncr.description}</Text>
                      <View style={{ flexDirection: 'row', gap: 4 }}>
                        <Badge label={safeLabel(NCR_SEVERITY_LABELS, ncr.severity)} bg={sevColors.bg} color={sevColors.color} />
                        <Badge label={safeLabel(NCR_STATUS_LABELS, ncr.status)}     bg={stColors.bg}  color={stColors.color}  />
                        {isOverdue && <Badge label="Atrasado" bg={colors.rust} color="white" />}
                      </View>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={{ fontFamily: 'Courier', fontSize: 7, color: colors.iron }}>{ncr.responsible?.name}</Text>
                      <Text style={{ fontFamily: 'Courier', fontSize: 7, color: isOverdue ? colors.rust : colors.iron }}>
                        {new Date(ncr.dueDate).toLocaleDateString('pt-PT')}
                      </Text>
                    </View>
                  </View>
                  {sections.includes('corrective_actions') && acs.length > 0 && (
                    <View style={{ padding: '6 10' }}>
                      {acs.map((ac: any) => {
                        const acColors = ACTION_STATUS_COLORS[ac.status as keyof typeof ACTION_STATUS_COLORS] ?? { bg: colors.fog, color: colors.iron }
                        return (
                          <View key={ac.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                            <View style={{ flex: 1 }}>
                              <Text style={{ fontFamily: 'Courier', fontSize: 7, color: colors.clay, marginBottom: 1 }}>
                                {ac.code} · {safeLabel(ACTION_TYPE_LABELS, ac.type)}
                              </Text>
                              <Text style={{ fontSize: 8, color: colors.charcoal }}>{ac.description}</Text>
                            </View>
                            <View style={{ alignItems: 'flex-end', marginLeft: 8 }}>
                              <Badge label={safeLabel(ACTION_STATUS_LABELS, ac.status)} bg={acColors.bg} color={acColors.color} />
                              <Text style={{ fontFamily: 'Courier', fontSize: 6, color: colors.iron, marginTop: 2 }}>
                                {ac.responsible?.name} · {new Date(ac.dueDate).toLocaleDateString('pt-PT')}
                              </Text>
                            </View>
                          </View>
                        )
                      })}
                    </View>
                  )}
                </View>
              )
            })}
          </Section>
        )}

        {/* ── Ações Corretivas standalone ── */}
        {sections.includes('corrective_actions') && !sections.includes('ncrs') && actions.length > 0 && (
          <Section title={`Ações Corretivas (${actions.length})`}>
            <View style={base.table}>
              <View style={base.tableHeader}>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Código</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 3 }}>Descrição</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Tipo</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>NC Origem</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1.5 }}>Responsável</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Prazo</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Status</Text>
              </View>
              {actions.map((ac, idx) => {
                const acColors = ACTION_STATUS_COLORS[ac.status as keyof typeof ACTION_STATUS_COLORS] ?? { bg: colors.fog, color: colors.iron }
                const isOverdue = new Date(ac.dueDate) < new Date() && !['COMPLETED', 'VERIFIED'].includes(ac.status)
                return (
                  <View key={ac.id} style={{ ...base.tableRow, backgroundColor: idx % 2 === 0 ? colors.white : '#FAFAF8' }}>
                    <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: colors.clay }}>{ac.code}</Text>
                    <Text style={{ ...base.tableCell, flex: 3 }}>{ac.description}</Text>
                    <Text style={{ ...base.tableCell, flex: 1, color: colors.iron }}>{safeLabel(ACTION_TYPE_LABELS, ac.type)}</Text>
                    <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: colors.clay }}>{ac.nonConformity?.code}</Text>
                    <Text style={{ ...base.tableCell, flex: 1.5, color: colors.iron }}>{ac.responsible?.name}</Text>
                    <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: isOverdue ? colors.rust : colors.charcoal }}>
                      {new Date(ac.dueDate).toLocaleDateString('pt-PT')}
                    </Text>
                    <View style={{ flex: 1, justifyContent: 'center' }}>
                      <Badge label={safeLabel(ACTION_STATUS_LABELS, ac.status)} bg={acColors.bg} color={acColors.color} />
                    </View>
                  </View>
                )
              })}
            </View>
          </Section>
        )}

      </PageWrapper>
    </Document>
  )
}