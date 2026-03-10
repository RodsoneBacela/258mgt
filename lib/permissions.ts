// src/lib/permissions.ts
// Fonte única de verdade para controle de acesso
// Pragmatic: explicit over clever — sem magic, sem decorators

import type { UserRole } from '../prisma/generated/prisma/client'

export type Action   = 'create' | 'read' | 'update' | 'delete'
export type Resource =
  | 'incidents'
  | 'risks'
  | 'audits'
  | 'non-conformities'
  | 'corrective-actions'
  | 'reports'
  | 'users'
  | 'audit-log'

type PermissionMap = Record<Resource, Action[]>

const PERMISSIONS: Record<UserRole, PermissionMap> = {
  ADMIN: {
    'incidents':          ['create', 'read', 'update', 'delete'],
    'risks':              ['create', 'read', 'update', 'delete'],
    'audits':             ['create', 'read', 'update', 'delete'],
    'non-conformities':   ['create', 'read', 'update', 'delete'],
    'corrective-actions': ['create', 'read', 'update', 'delete'],
    'reports':            ['read'],
    'users':              ['create', 'read', 'update', 'delete'],
    'audit-log':          ['read'],
  },
  SST_TECHNICIAN: {
    'incidents':          ['create', 'read', 'update'],
    'risks':              ['create', 'read', 'update'],
    'audits':             ['create', 'read', 'update'],
    'non-conformities':   ['create', 'read', 'update'],
    'corrective-actions': ['create', 'read', 'update'],
    'reports':            ['read'],
    'users':              ['read'],
    'audit-log':          [],
  },
  SUPERVISOR: {
    'incidents':          ['create', 'read', 'update'],
    'risks':              ['read'],
    'audits':             ['read'],
    'non-conformities':   ['read'],
    'corrective-actions': ['create', 'read', 'update'],
    'reports':            ['read'],
    'users':              [],
    'audit-log':          [],
  },
}

export function can(role: UserRole, action: Action, resource: Resource): boolean {
  return PERMISSIONS[role]?.[resource]?.includes(action) ?? false
}

// Uso em Server Actions: throw se não autorizado
export function assertCan(role: UserRole, action: Action, resource: Resource): void {
  if (!can(role, action, resource)) {
    throw new Error(`Unauthorized: ${role} cannot ${action} ${resource}`)
  }
}