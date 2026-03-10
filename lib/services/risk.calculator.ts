// lib/services/risk.calculator.ts
// Lógica de negócio pura — sem dependências externas
// Testável de forma isolada

import type { RiskLevel } from '@prisma/client'

export function calculateRiskScore(probability: number, severity: number): number {
  if (probability < 1 || probability > 5 || severity < 1 || severity > 5) {
    throw new Error('Probability and severity must be between 1 and 5')
  }
  return probability * severity
}

export function classifyRiskLevel(score: number): RiskLevel {
  if (score <=  4) return 'LOW'
  if (score <=  9) return 'MEDIUM'
  if (score <= 16) return 'HIGH'
  return 'CRITICAL'
}

export function evaluateRisk(probability: number, severity: number) {
  const score = calculateRiskScore(probability, severity)
  const level = classifyRiskLevel(score)
  return { score, level }
}

// Labels para UI
export const RISK_LEVEL_LABELS: Record<RiskLevel, string> = {
  LOW:      'Baixo',
  MEDIUM:   'Médio',
  HIGH:     'Alto',
  CRITICAL: 'Crítico',
}

export const PROBABILITY_LABELS: Record<number, string> = {
  1: '1 — Improvável',
  2: '2 — Raro',
  3: '3 — Possível',
  4: '4 — Provável',
  5: '5 — Frequente',
}

export const SEVERITY_LABELS: Record<number, string> = {
  1: '1 — Insignificante',
  2: '2 — Leve',
  3: '3 — Moderado',
  4: '4 — Grave',
  5: '5 — Fatal',
}