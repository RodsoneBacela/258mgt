// lib/pdf/components/field.tsx
import { View, Text } from '@react-pdf/renderer'
import { base, colors } from '../theme'

export function Field({ label, value, flex }: {
  label: string
  value: string | null | undefined
  flex?: number
}) {
  return (
    <View style={{ flex: flex ?? 1, marginBottom: 10 }}>
      <Text style={base.label}>{label}</Text>
      <Text style={base.value}>{value ?? '—'}</Text>
    </View>
  )
}

export function FieldRow({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', gap: 16, marginBottom: 2 }}>
      {children}
    </View>
  )
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <View style={{
        borderLeftWidth: 3,
        borderLeftColor: colors.clay,
        paddingLeft:     8,
        marginBottom:    10,
      }}>
        <Text style={base.h3}>{title}</Text>
      </View>
      {children}
    </View>
  )
}

export function Badge({ label, bg, color }: { label: string; bg: string; color: string }) {
  return (
    <View style={{
      backgroundColor: bg,
      paddingVertical:   2,
      paddingHorizontal: 6,
      borderRadius:      2,
      alignSelf:         'flex-start',
    }}>
      <Text style={{
        fontFamily:    'Courier',
        fontSize:      7,
        fontWeight:    700,
        textTransform: 'uppercase',
        letterSpacing: 1,
        color,
      }}>
        {label}
      </Text>
    </View>
  )
}

export function TextBlock({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={base.label}>{label}</Text>
      <View style={{
        backgroundColor: colors.parchment,
        padding:         8,
        borderRadius:    2,
        marginTop:       2,
      }}>
        <Text style={{ fontSize: 9, color: colors.slate, lineHeight: 1.6 }}>{value}</Text>
      </View>
    </View>
  )
}