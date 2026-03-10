// lib/nav.ts
// Fonte única da estrutura de navegação
// Usado pela Sidebar e pelo breadcrumb

import type { UserRole } from '@prisma/client'
import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard,
  AlertTriangle,
  ShieldAlert,
  ClipboardCheck,
  XCircle,
  Wrench,
  FileText,
  Users,
  ScrollText,
} from 'lucide-react'

export type NavItem = {
  label:    string
  href:     string
  icon:     LucideIcon
  roles:    UserRole[]
  section?: string
}

export const NAV_ITEMS: NavItem[] = [
  {
    label:   'Dashboard',
    href:    '/',
    icon:    LayoutDashboard,
    roles:   ['ADMIN', 'SST_TECHNICIAN', 'SUPERVISOR'],
    section: 'Principal',
  },
  {
    label:   'Incidentes',
    href:    '/incidents',
    icon:    AlertTriangle,
    roles:   ['ADMIN', 'SST_TECHNICIAN', 'SUPERVISOR'],
    section: 'Operacional',
  },
  {
    label:   'Riscos',
    href:    '/risks',
    icon:    ShieldAlert,
    roles:   ['ADMIN', 'SST_TECHNICIAN', 'SUPERVISOR'],
    section: 'Operacional',
  },
  {
    label:   'Auditorias',
    href:    '/audits',
    icon:    ClipboardCheck,
    roles:   ['ADMIN', 'SST_TECHNICIAN'],
    section: 'Operacional',
  },
  {
    label:   'Não Conformidades',
    href:    '/non-conformities',
    icon:    XCircle,
    roles:   ['ADMIN', 'SST_TECHNICIAN', 'SUPERVISOR'],
    section: 'Operacional',
  },
  {
    label:   'Ações Corretivas',
    href:    '/corrective-actions',
    icon:    Wrench,
    roles:   ['ADMIN', 'SST_TECHNICIAN', 'SUPERVISOR'],
    section: 'Operacional',
  },
  {
    label:   'Relatórios',
    href:    '/reports',
    icon:    FileText,
    roles:   ['ADMIN', 'SST_TECHNICIAN', 'SUPERVISOR'],
    section: 'Gestão',
  },
  {
    label:   'Utilizadores',
    href:    '/users',
    icon:    Users,
    roles:   ['ADMIN'],
    section: 'Gestão',
  },
  {
    label:   'Registo de Auditoria',
    href:    '/audit-log',
    icon:    ScrollText,
    roles:   ['ADMIN'],
    section: 'Gestão',
  },
]

// Filtra itens por role
export function getNavItemsForRole(role: UserRole): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role))
}

// Agrupa por section
export function getNavSections(role: UserRole) {
  const items = getNavItemsForRole(role)
  const sections = new Map<string, NavItem[]>()

  for (const item of items) {
    const key = item.section ?? 'Outros'
    if (!sections.has(key)) sections.set(key, [])
    sections.get(key)!.push(item)
  }

  return sections
}