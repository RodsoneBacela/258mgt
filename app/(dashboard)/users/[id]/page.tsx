// app/(dashboard)/users/[id]/page.tsx
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { findUserById } from '@/lib/repositories/user.repository'
import { formatDate } from '@/lib/utils'
import { ArrowLeft, Mail, Shield, Clock, Activity } from 'lucide-react'
import { ROLE_LABELS, ROLE_COLORS } from '@/lib/schemas/user.schema'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { UserEditForm, ToggleActiveForm, ResetPasswordForm } from './edit-form'

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id }    = await params
  const currentUser = await getCurrentUser()
  if (currentUser.role !== 'ADMIN') return null

  const user = await findUserById(id, currentUser.organizationId)
  if (!user) notFound()

  const roleColors = ROLE_COLORS[user.role]
  const isSelf     = id === currentUser.id

  const stats = [
    { label: 'Incidentes reportados', value: user._count.reportedIncidents  },
    { label: 'Riscos responsável',    value: user._count.responsibleRisks   },
    { label: 'NCs responsável',       value: user._count.responsibleNcrs    },
    { label: 'ACs responsável',       value: user._count.responsibleActions },
    { label: 'Auditorias conduzidas', value: user._count.conductedAudits    },
  ]

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1000px' }}>

      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <Link href="/users" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', textDecoration: 'none', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
          <ArrowLeft size={11} /> Utilizadores
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
          {/* Avatar */}
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: roleColors.bg, color: roleColors.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-serif)', fontSize: '22px', fontWeight: 700, flexShrink: 0 }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', color: 'var(--bark)', lineHeight: 1.2 }}>
                {user.name}
              </h1>
              {isSelf && (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '8px', padding: '2px 8px', background: 'var(--sand)', color: 'var(--bark)', borderRadius: '2px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Você
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--iron)' }}>
                <Mail size={11} /> {user.email}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--iron)' }}>
                <Shield size={11} />
                <span style={{ padding: '2px 8px', background: roleColors.bg, color: roleColors.color, borderRadius: '2px', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
                  {ROLE_LABELS[user.role]}
                </span>
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: user.isActive ? '#4A7A4A' : '#A85040' }} />
                <span style={{ color: user.isActive ? '#4A7A4A' : '#A85040' }}>
                  {user.isActive ? 'Activo' : 'Inactivo'}
                </span>
              </span>
              {user.lastLoginAt && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--iron)' }}>
                  <Clock size={11} /> Último acesso: {formatDate(user.lastLoginAt)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px' }}>

        {/* Coluna principal */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Actividade */}
          <Card>
            <CardHeader>
              <CardTitle>Actividade no Sistema</CardTitle>
            </CardHeader>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
              {stats.map(({ label, value }) => (
                <div key={label} style={{ padding: '14px', background: 'var(--parchment)', borderRadius: '3px', textAlign: 'center' }}>
                  <p style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', color: 'var(--bark)', lineHeight: 1, marginBottom: '4px' }}>{value}</p>
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '1px' }}>{label}</p>
                </div>
              ))}
              <div style={{ padding: '14px', background: 'var(--parchment)', borderRadius: '3px', textAlign: 'center' }}>
                <p style={{ fontFamily: 'var(--font-serif)', fontSize: '24px', color: 'var(--bark)', lineHeight: 1, marginBottom: '4px' }}>
                  {formatDate(user.createdAt)}
                </p>
                <p style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', textTransform: 'uppercase', letterSpacing: '1px' }}>Registado em</p>
              </div>
            </div>
          </Card>

          {/* Editar dados */}
          <Card>
            <CardHeader><CardTitle>Editar Dados</CardTitle></CardHeader>
            <UserEditForm
              userId={id}
              currentName={user.name}
              currentEmail={user.email}
              currentRole={user.role}
            />
          </Card>

        </div>

        {/* Painel lateral */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

          {/* Activar / Desactivar */}
          {!isSelf && (
            <Card padding="sm">
              <CardHeader><CardTitle>{user.isActive ? 'Desactivar Conta' : 'Activar Conta'}</CardTitle></CardHeader>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--iron)', lineHeight: 1.6, marginBottom: '12px' }}>
                {user.isActive
                  ? 'O utilizador perderá acesso imediato ao sistema.'
                  : 'O utilizador voltará a ter acesso ao sistema.'
                }
              </p>
              <ToggleActiveForm userId={id} isActive={user.isActive} />
            </Card>
          )}

          {/* Redefinir password */}
          <Card padding="sm">
            <CardHeader><CardTitle>Redefinir Password</CardTitle></CardHeader>
            <ResetPasswordForm userId={id} />
          </Card>

        </div>
      </div>
    </div>
  )
}