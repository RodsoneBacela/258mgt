// lib/pdf/theme.ts
import { StyleSheet } from '@react-pdf/renderer'

export const colors = {
  bark:      '#5C4A32',
  clay:      '#C4A882',
  sand:      '#E8DCC8',
  parchment: '#F5EFE4',
  charcoal:  '#2A2622',
  slate:     '#3D3830',
  iron:      '#6B6560',
  fog:       '#D4CFC8',
  white:     '#FFFFFF',
  rust:      '#8B4513',
  moss:      '#4A5240',
  line:      '#E8DCC8',

  // Severidade / risco
  riskLow:      '#C8D8B0',
  riskLowText:  '#2A3A1A',
  riskMed:      '#E8D48C',
  riskMedText:  '#3A2A00',
  riskHigh:     '#D4896A',
  riskHighText: '#3A1000',
  riskCrit:     '#A85040',
  riskCritText: '#F5EFE4',
}

export const fonts = {
  serif: 'Times-Roman',
  sans:  'Helvetica',
  mono:  'Courier',
}

export const base = StyleSheet.create({
  page: {
    fontFamily:      'Helvetica',
    fontSize:        9,
    color:           colors.charcoal,
    backgroundColor: colors.white,
    paddingTop:      56,
    paddingBottom:   48,
    paddingLeft:     48,
    paddingRight:    48,
  },
  label: {
    fontFamily:    'Courier',
    fontSize:      7,
    fontWeight:    700,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color:         colors.iron,
    marginBottom:  3,
  },
  value: {
    fontSize:   9,
    color:      colors.charcoal,
    lineHeight: 1.5,
  },
  h1: {
    fontFamily: 'Times-Roman',
    fontSize:   20,
    color:      colors.bark,
    marginBottom: 4,
  },
  h2: {
    fontFamily:   'Times-Roman',
    fontSize:     13,
    color:        colors.bark,
    marginBottom: 2,
  },
  h3: {
    fontFamily:    'Courier',
    fontSize:      8,
    fontWeight:    700,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    color:         colors.clay,
    marginBottom:  6,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    marginVertical:    12,
  },
  row: {
    flexDirection: 'row',
    gap:           12,
  },
  col: {
    flex: 1,
  },
  table: {
    width: '100%',
  },
  tableHeader: {
    flexDirection:   'row',
    backgroundColor: colors.slate,
    padding:         '6 10',
    gap:             8,
  },
  tableHeaderCell: {
    fontFamily:    'Courier',
    fontSize:      7,
    fontWeight:    700,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color:         colors.sand,
  },
  tableRow: {
    flexDirection:     'row',
    padding:           '8 10',
    gap:               8,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  tableCell: {
    fontSize:   8,
    color:      colors.charcoal,
    lineHeight: 1.4,
  },
})