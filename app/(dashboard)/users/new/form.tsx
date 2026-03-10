// app/(dashboard)/users/new/form.tsx
'use client'

import { useTransition, useState } from 'react'
import Link from 'next/link'
import { createUserAction } from '@/actions/users.actions'
import { ROLE_LABELS } from '@/lib/schemas/user.schema'

const inputStyle: React.CSSProperties = {
  width: '100%', border: '1px solid var(--line)', borderRadius: '3px',
  padding: '10px 12px', fontFamily: 'var(--font-mono)', fontSize: '13px',
  color: 'var(--charcoal)', background: 'white', outline: 'none',
}

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700,
  textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)',
  display: 'block', marginBottom: '6px',
}

export function NewUserForm() {
  const [isPending, startTransition] = useTransition()
  const [error, setError]            = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await createUserAction(formData)
      if (result?.error) setError(result.error)
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

        <div>
          <label style={labelStyle}>Nome completo <span style={{ color: 'var(--rust)' }}>*</span></label>
          <input name="name" required placeholder="Nome do utilizador" style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Email <span style={{ color: 'var(--rust)' }}>*</span></label>
          <input name="email" type="email" required placeholder="email@empresa.com" style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Perfil <span style={{ color: 'var(--rust)' }}>*</span></label>
          <select name="role" required style={inputStyle}>
            <option value="">Selecionar...</option>
            {Object.entries(ROLE_LABELS).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </div>

        <div style={{ paddingTop: '4px', borderTop: '1px solid var(--line)' }}>
          <label style={{ ...labelStyle, marginBottom: '4px' }}>Password inicial <span style={{ color: 'var(--rust)' }}>*</span></label>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', display: 'block', marginBottom: '8px' }}>
            Mínimo 8 caracteres · O utilizador deve alterar no primeiro acesso
          </span>
          <input name="password" type="password" required minLength={8} placeholder="••••••••" style={inputStyle} />
        </div>

        {error && (
          <div style={{ background: '#FDF0EC', border: '1px solid #D4896A', borderRadius: '3px', padding: '12px 16px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--rust)' }}>
            {error}
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', paddingTop: '8px', borderTop: '1px solid var(--line)' }}>
          <button
            type="submit"
            disabled={isPending}
            style={{ padding: '12px 32px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1 }}
          >
            {isPending ? 'A criar...' : 'Criar Utilizador'}
          </button>
          <Link
            href="/users"
            style={{ padding: '12px 24px', color: 'var(--iron)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}
          >
            Cancelar
          </Link>
        </div>

      </div>
    </form>
  )
}