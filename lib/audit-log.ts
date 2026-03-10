// lib/audit-log.ts
import { prisma } from '@/lib/prisma'
import { headers } from 'next/headers'

export type AuditAction =
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'STATUS_CHANGE'
  | 'LOGIN'
  | 'LOGOUT'
  | 'PASSWORD_RESET'
  | 'ACTIVATE'
  | 'DEACTIVATE'
  | 'UPLOAD'
  | 'COMPLETE'
  | 'START'

export type AuditEntity =
  | 'Incident'
  | 'Risk'
  | 'Audit'
  | 'AuditItem'
  | 'NonConformity'
  | 'CorrectiveAction'
  | 'User'
  | 'Evidence'

type LogParams = {
  organizationId: string
  userId:         string
  action:         AuditAction
  entityType:     AuditEntity
  entityId:       string
  changes?:       Record<string, unknown>
}

export async function logAction(params: LogParams): Promise<void> {
  try {
    const headersList = await headers()
    const ip =
      headersList.get('x-forwarded-for')?.split(',')[0].trim() ??
      headersList.get('x-real-ip') ??
      null

    await prisma.auditLog.create({
      data: {
        organizationId: params.organizationId,
        userId:         params.userId,
        action:         params.action,
        entityType:     params.entityType,
        entityId:       params.entityId,
        changes:        params.changes ?? null,
        ipAddress:      ip,
      },
    })
  } catch {
    // AuditLog nunca deve bloquear a acção principal
    console.error('[AuditLog] Falha ao registar:', params)
  }
}

// Helper para capturar apenas campos alterados
export function diffChanges(
  before: Record<string, unknown>,
  after:  Record<string, unknown>,
): Record<string, { from: unknown; to: unknown }> {
  const diff: Record<string, { from: unknown; to: unknown }> = {}
  const keys = new Set([...Object.keys(before), ...Object.keys(after)])
  for (const key of keys) {
    if (before[key] !== after[key]) {
      diff[key] = { from: before[key], to: after[key] }
    }
  }
  return diff
}