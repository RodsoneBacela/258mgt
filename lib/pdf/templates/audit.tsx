// lib/pdf/templates/audit.tsx
import { Document, View, Text } from '@react-pdf/renderer'
import { PageWrapper } from '../components/page-wrapper'
import { Field, FieldRow, Section, Badge, TextBlock } from '../components/field'
import { base, colors } from '../theme'
import { AUDIT_ITEM_RESULT_LABELS, AUDIT_ITEM_RESULT_COLORS } from '@/lib/schemas/audit.schema'

type AuditReportProps = {
  audit:       any
  orgName:     string
  orgLogoUrl?: string
}

export function AuditReport({ audit, orgName, orgLogoUrl }: AuditReportProps) {
  const items    = audit.items ?? []
  const conform  = items.filter((i: any) => i.result === 'CONFORM').length
  const nonConf  = items.filter((i: any) => i.result === 'NON_CONFORM').length
  const obs      = items.filter((i: any) => i.result === 'OBSERVATION').length
  const na       = items.filter((i: any) => i.result === 'NOT_APPLICABLE').length
  const answered = items.filter((i: any) => i.result !== 'NOT_APPLICABLE').length
  const pct      = answered > 0 ? Math.round((conform / answered) * 100) : 0

  // Agrupar items por cláusula
  const grouped = items.reduce((acc: Record<string, any[]>, item: any) => {
    const clause = item.isoClause.split('.')[0]
    if (!acc[clause]) acc[clause] = []
    acc[clause].push(item)
    return acc
  }, {})

  const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
    PLANNED:     { bg: colors.sand,     color: colors.slate },
    IN_PROGRESS: { bg: colors.riskMed,  color: colors.riskMedText },
    COMPLETED:   { bg: colors.riskLow,  color: colors.riskLowText },
    CANCELLED:   { bg: colors.fog,      color: colors.iron },
  }
  const stColors = STATUS_COLORS[audit.status] ?? { bg: colors.fog, color: colors.slate }

  return (
    <Document>
      <PageWrapper
        orgName={orgName}
        orgLogoUrl={orgLogoUrl}
        reportTitle="Relatório de Auditoria"
        reportCode={audit.code}
        isoClause="Cláusula 9.2"
      >
        {/* Título */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.clay, letterSpacing: 2, marginBottom: 4 }}>
            RELATÓRIO DE AUDITORIA · {audit.code}
          </Text>
          <Text style={base.h1}>{audit.title}</Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
            <Badge label={audit.status} bg={stColors.bg} color={stColors.color} />
          </View>
        </View>

        <View style={base.divider} />

        {/* Identificação */}
        <Section title="Identificação">
          <FieldRow>
            <Field label="Auditor"         value={audit.auditor?.name} />
            <Field label="Data Planeada"   value={new Date(audit.scheduledAt).toLocaleDateString('pt-PT')} />
            <Field label="Data Realização" value={audit.conductedAt ? new Date(audit.conductedAt).toLocaleDateString('pt-PT') : '—'} />
          </FieldRow>
          <TextBlock label="Âmbito" value={audit.scope} />
        </Section>

        {/* Resumo de resultados */}
        <Section title="Resumo de Resultados">
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
            {[
              { label: 'Conformes',         count: conform, bg: colors.riskLow,  color: colors.riskLowText },
              { label: 'Não Conformes',     count: nonConf, bg: colors.riskCrit, color: colors.riskCritText },
              { label: 'Observações',       count: obs,     bg: colors.riskMed,  color: colors.riskMedText },
              { label: 'N/A',              count: na,      bg: colors.fog,      color: colors.iron },
              { label: '% Conformidade',   count: `${pct}%`, bg: colors.bark,   color: colors.sand },
            ].map(({ label, count, bg, color }) => (
              <View key={label} style={{ flex: 1, backgroundColor: bg, padding: '10 8', borderRadius: 2, alignItems: 'center' }}>
                <Text style={{ fontFamily: 'Times-Roman', fontSize: 16, color, marginBottom: 2 }}>{count}</Text>
                <Text style={{ fontFamily: 'Courier', fontSize: 6, color, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center' }}>{label}</Text>
              </View>
            ))}
          </View>
          <TextBlock label="Sumário Executivo" value={audit.summary} />
        </Section>

        {/* Checklist por cláusula */}
        <Section title="Checklist de Verificação">
          {Object.entries(grouped).map(([clause, clauseItems]: [string, any]) => (
            <View key={clause} style={{ marginBottom: 12 }}>
              <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.bark, fontWeight: 700, marginBottom: 4 }}>
                Cláusula {clause}
              </Text>
              <View style={base.table}>
                <View style={base.tableHeader}>
                  <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Cláusula</Text>
                  <Text style={{ ...base.tableHeaderCell, flex: 4 }}>Questão</Text>
                  <Text style={{ ...base.tableHeaderCell, flex: 1.5 }}>Resultado</Text>
                  <Text style={{ ...base.tableHeaderCell, flex: 2 }}>Evidência</Text>
                </View>
                {clauseItems.map((item: any, idx: number) => {
                  const rc = AUDIT_ITEM_RESULT_COLORS?.[item.result as keyof typeof AUDIT_ITEM_RESULT_COLORS] ?? { bg: colors.fog, color: colors.iron }
                  return (
                    <View key={item.id} style={{ ...base.tableRow, backgroundColor: idx % 2 === 0 ? colors.white : '#FAFAF8' }}>
                      <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: colors.clay }}>{item.isoClause}</Text>
                      <Text style={{ ...base.tableCell, flex: 4 }}>{item.question}</Text>
                      <View style={{ flex: 1.5, justifyContent: 'center' }}>
                        <Badge label={AUDIT_ITEM_RESULT_LABELS[item.result as keyof typeof AUDIT_ITEM_RESULT_LABELS] ?? item.result} bg={rc.bg} color={rc.color} />
                      </View>
                      <Text style={{ ...base.tableCell, flex: 2, color: colors.iron }}>{item.evidence ?? '—'}</Text>
                    </View>
                  )
                })}
              </View>
            </View>
          ))}
        </Section>

      </PageWrapper>
    </Document>
  )
}