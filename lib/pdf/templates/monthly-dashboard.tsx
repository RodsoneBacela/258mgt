// lib/pdf/templates/monthly-dashboard.tsx
import { Document, View, Text } from '@react-pdf/renderer'
import { PageWrapper } from '../components/page-wrapper'
import { Section, Field, FieldRow } from '../components/field'
import { base, colors } from '../theme'

type MonthlyDashboardProps = {
  orgName:     string
  orgLogoUrl?: string
  month:       string  // ex: 'Março 2026'
  kpis: {
    incidents:        { total: number; fatal: number; serious: number; open: number }
    risks:            { total: number; critical: number; high: number }
    audits:           { total: number; completed: number; conformityPct: number }
    ncrs:             { total: number; open: number; overdue: number }
    correctiveActions:{ total: number; overdue: number; completedThisMonth: number }
  }
  recentIncidents: any[]
  openNcrs:        any[]
}

export function MonthlyDashboard({ orgName, orgLogoUrl, month, kpis, recentIncidents, openNcrs }: MonthlyDashboardProps) {
  return (
    <Document>
      <PageWrapper
        orgName={orgName}
        orgLogoUrl={orgLogoUrl}
        reportTitle="Dashboard Mensal SST"
        isoClause="Cláusula 9.1"
      >
        {/* Título */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.clay, letterSpacing: 2, marginBottom: 4 }}>
            DASHBOARD MENSAL SST
          </Text>
          <Text style={base.h1}>Relatório de Desempenho SST</Text>
          <Text style={{ fontFamily: 'Times-Roman', fontSize: 13, color: colors.iron, marginTop: 2 }}>
            {month}
          </Text>
        </View>

        <View style={base.divider} />

        {/* KPIs principais */}
        <Section title="Indicadores de Desempenho">
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
            {[
              { label: 'Incidentes',    value: kpis.incidents.total,          sub: `${kpis.incidents.open} abertos`,      bg: kpis.incidents.fatal > 0 ? colors.riskCrit : colors.sand,     color: kpis.incidents.fatal > 0 ? colors.riskCritText : colors.slate },
              { label: 'Riscos Críticos', value: kpis.risks.critical,         sub: `${kpis.risks.high} altos`,            bg: kpis.risks.critical > 0 ? colors.riskHigh : colors.riskLow,   color: kpis.risks.critical > 0 ? colors.riskHighText : colors.riskLowText },
              { label: 'NCs Abertas',   value: kpis.ncrs.open,                sub: `${kpis.ncrs.overdue} atrasadas`,      bg: kpis.ncrs.overdue > 0 ? colors.riskCrit : colors.sand,        color: kpis.ncrs.overdue > 0 ? colors.riskCritText : colors.slate },
              { label: '% Conformidade',value: `${kpis.audits.conformityPct}%`, sub: `${kpis.audits.completed} auditorias`,bg: colors.bark,                                                   color: colors.sand },
              { label: 'ACs Atrasadas', value: kpis.correctiveActions.overdue, sub: `${kpis.correctiveActions.total} total`, bg: kpis.correctiveActions.overdue > 0 ? colors.riskMed : colors.riskLow, color: kpis.correctiveActions.overdue > 0 ? colors.riskMedText : colors.riskLowText },
            ].map(({ label, value, sub, bg, color }) => (
              <View key={label} style={{ flex: 1, backgroundColor: bg, padding: '12 8', borderRadius: 2, alignItems: 'center' }}>
                <Text style={{ fontFamily: 'Times-Roman', fontSize: 20, color, marginBottom: 2 }}>{value}</Text>
                <Text style={{ fontFamily: 'Courier', fontSize: 6, color, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center', marginBottom: 3 }}>{label}</Text>
                <Text style={{ fontFamily: 'Courier', fontSize: 6, color, opacity: 0.7, textAlign: 'center' }}>{sub}</Text>
              </View>
            ))}
          </View>
        </Section>

        {/* Incidentes recentes */}
        {recentIncidents.length > 0 && (
          <Section title="Incidentes Recentes">
            <View style={base.table}>
              <View style={base.tableHeader}>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Código</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 3 }}>Título</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Severidade</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Status</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Data</Text>
              </View>
              {recentIncidents.slice(0, 10).map((inc, idx) => (
                <View key={inc.id} style={{ ...base.tableRow, backgroundColor: idx % 2 === 0 ? colors.white : '#FAFAF8' }}>
                  <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: colors.clay }}>{inc.code}</Text>
                  <Text style={{ ...base.tableCell, flex: 3 }}>{inc.title}</Text>
                  <Text style={{ ...base.tableCell, flex: 1 }}>{inc.severity}</Text>
                  <Text style={{ ...base.tableCell, flex: 1 }}>{inc.status}</Text>
                  <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier' }}>{new Date(inc.occurredAt).toLocaleDateString('pt-PT')}</Text>
                </View>
              ))}
            </View>
          </Section>
        )}

        {/* NCs abertas */}
        {openNcrs.length > 0 && (
          <Section title={`Não Conformidades em Aberto (${openNcrs.length})`}>
            <View style={base.table}>
              <View style={base.tableHeader}>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Código</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 3 }}>Descrição</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Cláusula</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1.5 }}>Responsável</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Prazo</Text>
              </View>
              {openNcrs.slice(0, 15).map((ncr, idx) => {
                const overdue = new Date(ncr.dueDate) < new Date()
                return (
                  <View key={ncr.id} style={{ ...base.tableRow, backgroundColor: overdue ? '#FDF5F0' : idx % 2 === 0 ? colors.white : '#FAFAF8' }}>
                    <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: colors.clay }}>{ncr.code}</Text>
                    <Text style={{ ...base.tableCell, flex: 3 }}>{ncr.description}</Text>
                    <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: colors.clay }}>{ncr.isoClause}</Text>
                    <Text style={{ ...base.tableCell, flex: 1.5, color: colors.iron }}>{ncr.responsible?.name}</Text>
                    <Text style={{ ...base.tableCell, flex: 1, color: overdue ? colors.rust : colors.charcoal, fontFamily: 'Courier' }}>
                      {new Date(ncr.dueDate).toLocaleDateString('pt-PT')}
                    </Text>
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