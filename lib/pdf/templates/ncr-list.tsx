// lib/pdf/templates/ncr-list.tsx
import { Document, View, Text } from '@react-pdf/renderer'
import { PageWrapper } from '../components/page-wrapper'
import { Section, Badge, Field, FieldRow, TextBlock } from '../components/field'
import { base, colors } from '../theme'
import { NCR_STATUS_LABELS, NCR_SEVERITY_LABELS, NCR_STATUS_COLORS, NCR_SEVERITY_COLORS } from '@/lib/schemas/ncr.schema'
import { ACTION_TYPE_LABELS, ACTION_STATUS_LABELS, ACTION_STATUS_COLORS } from '@/lib/schemas/corrective-action.schema'

type NcrListReportProps = {
  ncrs:        any[]
  orgName:     string
  orgLogoUrl?: string
  filters?:    { status?: string; severity?: string }
}

export function NcrListReport({ ncrs, orgName, orgLogoUrl, filters }: NcrListReportProps) {
  const open        = ncrs.filter(n => n.status === 'OPEN').length
  const inTreatment = ncrs.filter(n => n.status === 'IN_TREATMENT').length
  const verified    = ncrs.filter(n => n.status === 'VERIFIED').length
  const closed      = ncrs.filter(n => n.status === 'CLOSED').length

  return (
    <Document>
      <PageWrapper
        orgName={orgName}
        orgLogoUrl={orgLogoUrl}
        reportTitle="Não Conformidades"
        isoClause="Cláusula 10.2"
      >
        {/* Título */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.clay, letterSpacing: 2, marginBottom: 4 }}>
            RELATÓRIO DE NÃO CONFORMIDADES
          </Text>
          <Text style={base.h1}>Não Conformidades e Ações Corretivas</Text>
          <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.iron, marginTop: 4 }}>
            {ncrs.length} não conformidade{ncrs.length !== 1 ? 's' : ''} · Gerado em {new Date().toLocaleDateString('pt-PT')}
          </Text>
        </View>

        <View style={base.divider} />

        {/* Resumo */}
        <Section title="Resumo por Status">
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 4 }}>
            {[
              { label: 'Abertas',         count: open,        ...NCR_STATUS_COLORS['OPEN'] },
              { label: 'Em Tratamento',   count: inTreatment, ...NCR_STATUS_COLORS['IN_TREATMENT'] },
              { label: 'Verificadas',     count: verified,    ...NCR_STATUS_COLORS['VERIFIED'] },
              { label: 'Fechadas',        count: closed,      ...NCR_STATUS_COLORS['CLOSED'] },
            ].map(({ label, count, bg, color }) => (
              <View key={label} style={{ flex: 1, backgroundColor: bg, padding: '10 8', borderRadius: 2, alignItems: 'center' }}>
                <Text style={{ fontFamily: 'Times-Roman', fontSize: 18, color, marginBottom: 2 }}>{count}</Text>
                <Text style={{ fontFamily: 'Courier', fontSize: 6, color, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center' }}>{label}</Text>
              </View>
            ))}
          </View>
        </Section>

        {/* Lista de NCs */}
        {ncrs.map((ncr) => {
          const sevColors = NCR_SEVERITY_COLORS[ncr.severity as keyof typeof NCR_SEVERITY_COLORS] ?? { bg: colors.fog, color: colors.iron }
          const stColors  = NCR_STATUS_COLORS[ncr.status as keyof typeof NCR_STATUS_COLORS]       ?? { bg: colors.fog, color: colors.iron }
          const acs       = ncr.correctiveActions ?? []

          return (
            <View key={ncr.id} style={{ marginBottom: 16, borderWidth: 1, borderColor: colors.line, borderRadius: 2, overflow: 'hidden' }}>
              {/* Header da NC */}
              <View style={{ backgroundColor: colors.parchment, padding: '10 12', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.clay, fontWeight: 700, marginBottom: 3 }}>
                    {ncr.code} · Cláusula {ncr.isoClause}
                  </Text>
                  <Text style={{ fontSize: 10, color: colors.charcoal, fontWeight: 700, marginBottom: 6 }}>
                    {ncr.description}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <Badge label={NCR_SEVERITY_LABELS[ncr.severity as keyof typeof NCR_SEVERITY_LABELS]} bg={sevColors.bg} color={sevColors.color} />
                    <Badge label={NCR_STATUS_LABELS[ncr.status as keyof typeof NCR_STATUS_LABELS]}       bg={stColors.bg}  color={stColors.color}  />

// No map de ACs:
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Text style={{ fontFamily: 'Courier', fontSize: 7, color: colors.iron }}>
                    Responsável: {ncr.responsible?.name ?? '—'}
                  </Text>
                  <Text style={{ fontFamily: 'Courier', fontSize: 7, color: colors.iron }}>
                    Prazo: {new Date(ncr.dueDate).toLocaleDateString('pt-PT')}
                  </Text>
                  {ncr.audit    && <Text style={{ fontFamily: 'Courier', fontSize: 7, color: colors.iron }}>Auditoria: {ncr.audit.code}</Text>}
                  {ncr.incident && <Text style={{ fontFamily: 'Courier', fontSize: 7, color: colors.iron }}>Incidente: {ncr.incident.code}</Text>}
                </View>
              </View>

              {/* Ações Corretivas */}
              {acs.length > 0 && (
                <View style={{ padding: '8 12' }}>
                  <Text style={{ fontFamily: 'Courier', fontSize: 7, color: colors.iron, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
                    Ações Corretivas ({acs.length})
                  </Text>
                  {acs.map((ac: any) => {
                    const acColors = ACTION_STATUS_COLORS[ac.status] ?? { bg: colors.fog, color: colors.iron }
                    return (
                      <View key={ac.id} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 5, borderBottomWidth: 1, borderBottomColor: colors.line }}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontFamily: 'Courier', fontSize: 7, color: colors.clay, marginBottom: 2 }}>
                            {ac.code} · {ACTION_TYPE_LABELS[ac.type as keyof typeof ACTION_TYPE_LABELS]}
                          </Text>
                          <Text style={{ fontSize: 8, color: colors.charcoal }}>{ac.description}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end', gap: 3, marginLeft: 10 }}>
                          <Badge label={ACTION_STATUS_LABELS[ac.status as keyof typeof ACTION_STATUS_LABELS]} bg={acColors.bg} color={acColors.color} />
                          <Text style={{ fontFamily: 'Courier', fontSize: 6, color: colors.iron }}>
                            {ac.responsible?.name} · {new Date(ac.dueDate).toLocaleDateString('pt-PT')}
                          </Text>
                        </View>
                      </View>
                    )
                  })}
                </View>
              )}

              {acs.length === 0 && (
                <View style={{ padding: '8 12' }}>
                  <Text style={{ fontFamily: 'Courier', fontSize: 7, color: colors.iron, fontStyle: 'italic' }}>
                    Sem ações corretivas registadas
                  </Text>
                </View>
              )}
            </View>
          )
        })}

      </PageWrapper>
    </Document>
  )
}