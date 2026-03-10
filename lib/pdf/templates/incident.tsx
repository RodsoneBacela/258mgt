// lib/pdf/templates/incident.tsx
import { Document, View, Text } from '@react-pdf/renderer'
import { PageWrapper } from '../components/page-wrapper'
import { Field, FieldRow, Section, Badge, TextBlock } from '../components/field'
import { base, colors } from '../theme'
import {
  INCIDENT_TYPE_LABELS,
  INCIDENT_SEVERITY_LABELS,
  INCIDENT_STATUS_LABELS,
} from '@/lib/schemas/incident.schema'

// Reutilizar as cores de severidade
const SEVERITY_COLORS: Record<string, { bg: string; color: string }> = {
  FATAL:    { bg: colors.riskCrit, color: colors.riskCritText },
  SERIOUS:  { bg: colors.riskHigh, color: colors.riskHighText },
  MODERATE: { bg: colors.riskMed,  color: colors.riskMedText  },
  MINOR:    { bg: colors.riskLow,  color: colors.riskLowText  },
}

const STATUS_COLORS: Record<string, { bg: string; color: string }> = {
  OPEN:          { bg: colors.riskCrit, color: colors.riskCritText },
  INVESTIGATING: { bg: colors.riskMed,  color: colors.riskMedText  },
  CLOSED:        { bg: colors.riskLow,  color: colors.riskLowText  },
}

type IncidentReportProps = {
  incident:    any
  orgName:     string
  orgLogoUrl?: string
}

export function IncidentReport({ incident, orgName, orgLogoUrl }: IncidentReportProps) {
  const sevColors = SEVERITY_COLORS[incident.severity] ?? { bg: colors.fog, color: colors.slate }
  const stColors  = STATUS_COLORS[incident.status]    ?? { bg: colors.fog, color: colors.slate }

  const ncrs = incident.nonConformities ?? []

  return (
    <Document>
      <PageWrapper
        orgName={orgName}
        orgLogoUrl={orgLogoUrl}
        reportTitle="Ficha de Incidente"
        reportCode={incident.code}
        isoClause="Cláusula 9.1"
      >
        {/* Título */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ fontFamily: 'Courier', fontSize: 8, color: colors.clay, letterSpacing: 2, marginBottom: 4 }}>
            FICHA DE INCIDENTE · {incident.code}
          </Text>
          <Text style={base.h1}>{incident.title}</Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 8 }}>
            <Badge label={INCIDENT_SEVERITY_LABELS[incident.severity as keyof typeof INCIDENT_SEVERITY_LABELS]} bg={sevColors.bg} color={sevColors.color} />
            <Badge label={INCIDENT_STATUS_LABELS[incident.status as keyof typeof INCIDENT_STATUS_LABELS]}       bg={stColors.bg}  color={stColors.color}  />
            <Badge label={INCIDENT_TYPE_LABELS[incident.type as keyof typeof INCIDENT_TYPE_LABELS]}             bg={colors.sand}  color={colors.slate}    />  
          </View>
        </View>

        <View style={base.divider} />

        {/* Identificação */}
        <Section title="Identificação">
          <FieldRow>
            <Field label="Data de Ocorrência" value={new Date(incident.occurredAt).toLocaleDateString('pt-PT')} />
            <Field label="Local"              value={incident.location} />
            <Field label="Tipo" value={INCIDENT_TYPE_LABELS[incident.type as keyof typeof INCIDENT_TYPE_LABELS]} />
          </FieldRow>
          <FieldRow>
            <Field label="Reportado por"  value={incident.reportedBy?.name} />
            <Field label="Investigador"   value={incident.investigator?.name ?? '—'} />
            <Field label="Registado em"   value={new Date(incident.createdAt).toLocaleDateString('pt-PT')} />
          </FieldRow>
        </Section>

        {/* Descrição */}
        <Section title="Descrição">
          <TextBlock label="Descrição do Incidente" value={incident.description} />
          <TextBlock label="Acções Imediatas"       value={incident.immediateActions} />
          <TextBlock label="Causa Raiz"             value={incident.rootCause} />
        </Section>

        {/* Não Conformidades geradas */}
        {ncrs.length > 0 && (
          <Section title={`Não Conformidades Geradas (${ncrs.length})`}>
            <View style={base.table}>
              <View style={base.tableHeader}>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Código</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 3 }}>Descrição</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Cláusula</Text>
                <Text style={{ ...base.tableHeaderCell, flex: 1 }}>Status</Text>
              </View>
              {ncrs.map((ncr: any) => (
                <View key={ncr.id} style={base.tableRow}>
                  <Text style={{ ...base.tableCell, flex: 1, color: colors.clay, fontFamily: 'Courier' }}>{ncr.code}</Text>
                  <Text style={{ ...base.tableCell, flex: 3 }}>{ncr.description}</Text>
                  <Text style={{ ...base.tableCell, flex: 1, fontFamily: 'Courier', color: colors.clay }}>{ncr.isoClause}</Text>
                  <Text style={{ ...base.tableCell, flex: 1 }}>{ncr.status}</Text>
                </View>
              ))}
            </View>
          </Section>
        )}

      </PageWrapper>
    </Document>
  )
}