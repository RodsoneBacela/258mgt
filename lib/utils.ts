// src/lib/utils.ts

import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Combina classes Tailwind sem conflito
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Gera código sequencial legível: INC-2024-0001
export function generateCode(prefix: string, sequence: number): string {
  const year = new Date().getFullYear()
  const padded = String(sequence).padStart(4, '0')
  return `${prefix}-${year}-${padded}`
}

// Formata data para exibição
export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
  }).format(new Date(date))
}

// Formata data + hora
export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(date))
}

export function safeLabel<T extends Record<string, string>>(
  map:      T,
  key:      unknown,
  fallback  = '—',
): string {
  if (typeof key === 'string' && key in map) return map[key as keyof T]
  return fallback
}