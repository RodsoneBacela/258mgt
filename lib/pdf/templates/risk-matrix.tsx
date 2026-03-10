// lib/pdf/templates/risk-matrix.tsx
import { Document, View, Text } from '@react-pdf/renderer'
import { PageWrapper } from '../components/page-wrapper'
import { Section, Badge, Field, FieldRow } from '../components/field'
import { base, colors } from '../theme'
import { HAZARD_TYPE_LABELS, RISK_STATUS_LABELS } from '@/lib/schemas/risk.schema'

type RiskMatrixReportProps = {
  risks:       any[]
  orgName:     string
  orgLogoUrl?: string
}

const RISK_LEVEL_COLORS = {
  LOW:      { bg: colors.riskLow,  color: colors.riskLowText  },
  MEDIUM:   { bg: colors.riskMed,  color: colors.riskMedText  },
  HIGH:     { bg: colors.riskHigh, color: colors.riskHighText },
  CRITICAL: { bg: colors.riskCrit, color: colors.riskCritText },
}

const RISK_LEVEL_LABELS = {
  LOW: 'Baixo', MEDIUM: 'Médio', HIGH: 'Alto', CRITICAL: 'Crítico',
}

export function RiskMatrixReport({ risks, orgName, orgLogoUrl }: RiskMatrixReportProps) {
  const byLevel = {
    CRITICAL: risks.filter(r => r.riskLevel === 'CRITICAL'),
    HIGH:     risks.filter(r => r.riskLevel === 'HIGH'),
    MEDIUM:   risks.filter(r => r.riskLevel === 'MEDIUM'),
    LOW:      risks.filter(r => r.riskLevel === 'LOW'),
  }

  return (
    <Document>
      <PageWrapper
        orgName={orgName}
        orgLogoUrl={orgLogoUrl}
        reportTitle="Matriz de Riscos"
        isoClause="Cláusula 6.1"
      >
        {/* Título */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.clay, letterSpacing: 2, marginBottom: 4 }}>
            MATRIZ DE RISCOS SST
          </Text>
          <Text style={base.h1}>Identificação e Avaliação de Riscos</Text>
          <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.iron, marginTop: 4 }}>
            {risks.length} risco{risks.length !== 1 ? 's' : ''} identificado{risks.length !== 1 ? 's' : ''} · Gerado em {new Date().toLocaleDateString('pt-PT')}
          </Text>
        </View>

        <View style={base.divider} />

        {/* Resumo */}
        <Section title="Distribuição por Nível de Risco">
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 4 }}>
            {(Object.entries(byLevel) as [string, any[]][]).map(([level, items]) => {
              const lc = RISK_LEVEL_COLORS[level as keyof typeof RISK_LEVEL_COLORS]
              return (
                <View key={level} style={{ flex: 1, backgroundColor: lc.bg, padding: '10 8', borderRadius: 2, alignItems: 'center' }}>
                  <Text style={{ fontFamily: 'Times-Roman', fontSize: 18, color: lc.color, marginBottom: 2 }}>{items.length}</Text>
                  <Text style={{ fontFamily: 'Courier', fontSize: 6, color: lc.color, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    {RISK_LEVEL_LABELS[level as keyof typeof RISK_LEVEL_LABELS]}
                  </Text>
                </View>
              )
            })}
          </View>
        </Section>

        {/* Tabela de riscos por nível */}
        {(Object.entries(byLevel) as [string, any[]][]).map(([level, items]) => {
          if (items.length === 0) return null
          const lc = RISK_LEVEL_COLORS[level as keyof typeof RISK_LEVEL_COLORS]
          return (
            <Section key={level} title={`Riscos ${RISK_LEVEL_LABELS[level as keyof typeof RISK_LEVEL_LABELS]} (${items.length})`}>
              <View style={base.table}>
                <View style={{ ...base.tableHeader, backgroundColor: lc.bg }}>
                  <Text style={{ ...base.tableHeaderCell, flex: 1, color: lc.color }}>Código</Text>
                  <Text style={{ ...base.tableHeaderCell, flex: 3, color: lc.color }}>Descrição</Text>
                  <Text style={{ ...base.tableHeaderCell, flex: 1.5, color: lc.color }}>Área</Text>
                  <Text style={{ ...base.tableHeaderCell, flex: 1.5, color: lc.color }}>Tipo de Perigo</Text>
                  <Text style={{ ...base.tableHeaderCell, flex: 0.7, color: lc.color }}>P</Text>
                  <Text style={{ ...base.tableHeaderCell, flex: 0.7, color: lc.color }}>S</Text>
                  <Text style={{ ...base.tableHeaderCell, flex: 0.7, color: lc.color }}>Score</Text>
                  <Text style={{ ...base.tableHeaderCell, flex: 1.5, color: lc.color }}>Responsável</Text>
                </View>
                {items.map((risk, idx) => (
                  <View key={risk.id} style={{ ...base.tableRow, backgroundColor: idx % 2 === 0 ? colors.white : '#FAFAF8' }}>
                    <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: colors.clay }}>{risk.code}</Text>
                    <Text style={{ ...base.tableCell, flex: 3 }}>{risk.description}</Text>
                    <Text style={{ ...base.tableCell, flex: 1.5, color: colors.iron }}>{risk.area}</Text>
                    <Text style={{ ...base.tableCell, flex: 1.5, color: colors.iron }}>{HAZARD_TYPE_LABELS[risk.hazardType as keyof typeof HAZARD_TYPE_LABELS]}</Text>
                    <Text style={{ ...base.tableCell, flex: 0.7, textAlign: 'center' }}>{risk.probability}</Text>
                    <Text style={{ ...base.tableCell, flex: 0.7, textAlign: 'center' }}>{risk.severity}</Text>
                    <Text style={{ ...base.tableCell, flex: 0.7, textAlign: 'center', fontWeight: 700 }}>{risk.riskScore}</Text>
                    <Text style={{ ...base.tableCell, flex: 1.5, color: colors.iron }}>{risk.responsible?.name}</Text>
                  </View>
                ))}
              </View>
            </Section>
          )
        })}

      </PageWrapper>
    </Document>
  )
}