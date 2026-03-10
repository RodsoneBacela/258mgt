// src/lib/session.ts
// Helper tipado para uso em Server Components e Server Actions
// Lança erro se não autenticado — fail fast

import { auth } from '@/auth'
import { redirect } from 'next/navigation'

export async function getSession() {
  const session = await auth()
  if (!session?.user) redirect('/login')
  return session
}

// Retorna apenas o usuário tipado — uso mais comum
export async function getCurrentUser() {
  const session = await getSession()
  return session.user
}