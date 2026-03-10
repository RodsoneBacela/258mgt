// actions/auth.actions.ts
'use server'

import { signIn, signOut } from '@/auth'
import { LoginSchema } from '@/lib/schemas/auth.schema'
import { AuthError } from 'next-auth'

export async function loginAction(formData: FormData) {
  const raw = {
    email:    formData.get('email'),
    password: formData.get('password'),
  }

  const parsed = LoginSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: 'Dados inválidos. Verifique e-mail e senha.' }
  }

  try {
    // Sem redirect: false — NextAuth gere o cookie e o redirect internamente
    await signIn('credentials', {
      email:       parsed.data.email,
      password:    parsed.data.password,
      redirectTo:  '/',
    })
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return { error: 'E-mail ou senha incorretos.' }
        default:
          return { error: 'Erro ao autenticar. Tente novamente.' }
      }
    }
    // NextAuth lança um NEXT_REDIRECT que não é AuthError
    // tem de ser re-thrown para o Next.js processar
    throw error
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: '/login' })
}