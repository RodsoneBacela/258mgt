// lib/pdf/components/page-wrapper.tsx
import { Page, View, Text, Image } from '@react-pdf/renderer'
import { base, colors, fonts } from '../theme'

type Props = {
  children:     React.ReactNode
  orgName:      string
  orgLogoUrl?:  string
  reportTitle:  string
  reportCode?:  string
  isoClause?:   string
  generatedAt?: Date
}

export function PageWrapper({
  children,
  orgName,
  orgLogoUrl,
  reportTitle,
  reportCode,
  isoClause,
  generatedAt = new Date(),
}: Props) {
  const dateStr = generatedAt.toLocaleDateString('pt-PT', {
    day: '2-digit', month: 'long', year: 'numeric',
  })

  return (
    <Page size="A4" style={base.page}>

      {/* Cabeçalho */}
      <View
        fixed
        style={{
          position:        'absolute',
          top:             0,
          left:            0,
          right:           0,
          height:          44,
          backgroundColor: colors.bark,
          flexDirection:   'row',
          alignItems:      'center',
          paddingHorizontal: 48,
          justifyContent:  'space-between',
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          {orgLogoUrl && (
            <Image
              src={orgLogoUrl}
              style={{ width: 24, height: 24, objectFit: 'contain' }}
            />
          )}
          <Text style={{ fontFamily: fonts.sans, fontSize: 10, color: colors.sand, fontWeight: 700 }}>
            {orgName}
          </Text>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          {isoClause && (
            <Text style={{ fontFamily: fonts.mono, fontSize: 7, color: colors.clay, letterSpacing: 1 }}>
              ISO 45001 · {isoClause}
            </Text>
          )}
          <Text style={{ fontFamily: fonts.mono, fontSize: 7, color: colors.sand, opacity: 0.7 }}>
            {reportCode ?? reportTitle}
          </Text>
        </View>
      </View>

      {/* Conteúdo */}
      <View style={{ flex: 1 }}>
        {children}
      </View>

      {/* Rodapé */}
      <View
        fixed
        style={{
          position:          'absolute',
          bottom:            0,
          left:              0,
          right:             0,
          height:            32,
          borderTopWidth:    1,
          borderTopColor:    colors.line,
          flexDirection:     'row',
          alignItems:        'center',
          paddingHorizontal: 48,
          justifyContent:    'space-between',
        }}
      >
        <Text style={{ fontFamily: fonts.mono, fontSize: 7, color: colors.iron }}>
          Gerado em {dateStr} · Sistema SST 258Mgt
        </Text>
        <Text
          style={{ fontFamily: fonts.mono, fontSize: 7, color: colors.iron }}
          render={({ pageNumber, totalPages }) => `Página ${pageNumber} / ${totalPages}`}
        />
      </View>

    </Page>
  )
}