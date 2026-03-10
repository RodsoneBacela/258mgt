// app/layout.tsx
import type { Metadata } from 'next'
import { DM_Serif_Display, IBM_Plex_Mono, Syne } from 'next/font/google'
import './globals.css'

const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
})

const ibmMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-mono',
})

const syne = Syne({
  subsets: ['latin'],
  weight: ['400', '600', '700', '800'],
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: '258Mgt · SST ISO 45001',
  description: 'Sistema de Gestão de Saúde e Segurança do Trabalho',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className={`${syne.variable} ${ibmMono.variable} ${dmSerif.variable}`}>
        {children}
      </body>
    </html>
  )
}
