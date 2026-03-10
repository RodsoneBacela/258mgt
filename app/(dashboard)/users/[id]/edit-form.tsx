// app/(dashboard)/users/[id]/edit-form.tsx
'use client'

import { useTransition, useState } from 'react'
import {
  updateUserAction,
  toggleUserActiveAction,
  resetPasswordAction,
} from '@/actions/users.actions'
import { ROLE_LABELS } from '@/lib/schemas/user.schema'
import { useRouter } from 'next/navigation'

const fieldStyle: React.CSSProperties = {
  width: '100%', border: '1px solid var(--line)', borderRadius: '3px',
  padding: '9px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px',
  color: 'var(--charcoal)', background: 'white', outline: 'none',
}

const labelStyle: React.CSSProperties = {
  fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700,
  textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)',
  display: 'block', marginBottom: '5px',
}

// ─── Editar dados ───
export function UserEditForm({ userId, currentName, currentEmail, currentRole }: {
  userId:       string
  currentName:  string
  currentEmail: string
  currentRole:  string
}) {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess]        = useState(false)
  const [error, setError]            = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null); setSuccess(false)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await updateUserAction(userId, formData)
      if (result?.error) setError(result.error)
      else setSuccess(true)
    })
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        <div>
          <label style={labelStyle}>Nome</label>
          <input name="name" defaultValue={currentName} required style={fieldStyle} />
        </div>
        <div>
          <label style={labelStyle}>Email</label>
          <input name="email" type="email" defaultValue={currentEmail} required style={fieldStyle} />
        </div>
      </div>
      <div>
        <label style={labelStyle}>Perfil</label>
        <select name="role" defaultValue={currentRole} style={fieldStyle}>
          {Object.entries(ROLE_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>
      {error   && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--rust)', background: '#FDF0EC', padding: '8px', borderRadius: '3px' }}>{error}</span>}
      {success && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#2A3A1A', background: '#C8D8B0', padding: '8px', borderRadius: '3px' }}>✓ Dados actualizados</span>}
      <button
        type="submit"
        disabled={isPending}
        style={{ padding: '10px 24px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1, alignSelf: 'flex-start' }}
      >
        {isPending ? 'A guardar...' : 'Guardar Alterações'}
      </button>
    </form>
  )
}

// ─── Activar / Desactivar ───
export function ToggleActiveForm({ userId, isActive }: {
  userId:   string
  isActive: boolean
}) {
  const [isPending, startTransition] = useTransition()
  const [error, setError]            = useState<string | null>(null)
  const router                       = useRouter()

  function handleClick() {
    setError(null)
    startTransition(async () => {
      const result = await toggleUserActiveAction(userId)
      if (result?.error) setError(result.error)
        else router.refresh()
    })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {error && (
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--rust)', background: '#FDF0EC', padding: '8px', borderRadius: '3px' }}>{error}</span>
      )}
      <button
        type="button"
        onClick={handleClick}
        disabled={isPending}
        style={{ padding: '10px', background: isActive ? '#A85040' : 'var(--moss)', color: 'white', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1 }}
      >
        {isPending ? 'A processar...' : isActive ? 'Desactivar Conta' : 'Activar Conta'}
      </button>
    </div>
  )
}

// ─── Redefinir password ───
export function ResetPasswordForm({ userId }: { userId: string }) {
  const [isPending, startTransition] = useTransition()
  const [success, setSuccess]        = useState(false)
  const [error, setError]            = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null); setSuccess(false)
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      const result = await resetPasswordAction(userId, formData)
      if (result?.error) setError(result.error)
      else { setSuccess(true); (e.target as HTMLFormElement).reset() }
    })
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div>
        <label style={labelStyle}>Nova Password</label>
        <input name="password" type="password" required minLength={8} placeholder="••••••••" style={fieldStyle} />
      </div>
      <div>
        <label style={labelStyle}>Confirmar Password</label>
        <input name="confirmPassword" type="password" required minLength={8} placeholder="••••••••" style={fieldStyle} />
      </div>
      {error   && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--rust)', background: '#FDF0EC', padding: '8px', borderRadius: '3px' }}>{error}</span>}
      {success && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: '#2A3A1A', background: '#C8D8B0', padding: '8px', borderRadius: '3px' }}>✓ Password redefinida</span>}
      <button
        type="submit"
        disabled={isPending}
        style={{ padding: '10px', background: 'var(--slate)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: isPending ? 'not-allowed' : 'pointer', opacity: isPending ? 0.6 : 1 }}
      >
        {isPending ? 'A redefinir...' : 'Redefinir Password'}
      </button>
    </form>
  )
}