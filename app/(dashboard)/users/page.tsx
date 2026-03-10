// app/(dashboard)/users/page.tsx
import Link from 'next/link'
import { getCurrentUser } from '@/lib/session'
import { findAllUsers } from '@/lib/repositories/user.repository'
import { formatDate } from '@/lib/utils'
import { Plus, Users } from 'lucide-react'
import { ROLE_LABELS, ROLE_COLORS } from '@/lib/schemas/user.schema'

type SearchParams = { role?: string; search?: string; active?: string }

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const user    = await getCurrentUser()
  if (user.role !== 'ADMIN') return (
    <div style={{ padding: '40px 48px' }}>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--rust)' }}>
        Acesso restrito a administradores.
      </p>
    </div>
  )

  const filters = await searchParams
  const isActive = filters.active === 'false' ? false : filters.active === 'true' ? true : undefined
  const users = await findAllUsers({
    organizationId: user.organizationId,
    role:           filters.role,
    isActive,
    search:         filters.search,
  })

  const total   = users.length
  const active  = users.filter(u => u.isActive).length
  const inactive = users.filter(u => !u.isActive).length

  return (
    <div style={{ padding: '40px 48px', maxWidth: '1200px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '32px', paddingBottom: '24px', borderBottom: '1px solid var(--line)' }}>
        <div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', letterSpacing: '3px', textTransform: 'uppercase', color: 'var(--clay)', display: 'block', marginBottom: '8px' }}>
            Administração
          </span>
          <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '32px', color: 'var(--bark)', lineHeight: 1.2, marginBottom: '6px' }}>
            Utilizadores
          </h1>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
            {total} utilizador{total !== 1 ? 'es' : ''} · {active} activo{active !== 1 ? 's' : ''} · {inactive} inactivo{inactive !== 1 ? 's' : ''}
          </p>
        </div>
        <Link
          href="/users/new"
          style={{ padding: '10px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', textDecoration: 'none', borderRadius: '3px', display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}
        >
          <Plus size={13} /> Novo Utilizador
        </Link>
      </div>

      {/* Filtros */}
      <form style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <input
          name="search"
          defaultValue={filters.search}
          placeholder="Pesquisar por nome ou email..."
          style={{ flex: 1, minWidth: '220px', border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}
        />
        <select name="role" defaultValue={filters.role ?? ''} style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}>
          <option value="">Todos os perfis</option>
          {Object.entries(ROLE_LABELS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select name="active" defaultValue={filters.active ?? ''} style={{ border: '1px solid var(--line)', borderRadius: '3px', padding: '8px 12px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--charcoal)', background: 'white', outline: 'none' }}>
          <option value="">Todos</option>
          <option value="true">Activos</option>
          <option value="false">Inactivos</option>
        </select>
        <button type="submit" style={{ padding: '8px 20px', background: 'var(--bark)', color: 'var(--sand)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
          Filtrar
        </button>
        {(filters.search || filters.role || filters.active) && (
          <Link href="/users" style={{ padding: '8px 16px', color: 'var(--iron)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', border: '1px solid var(--line)', borderRadius: '3px', textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
            Limpar
          </Link>
        )}
      </form>

      {/* Lista */}
      {users.length === 0 ? (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', padding: '64px', textAlign: 'center' }}>
          <Users size={32} style={{ color: 'var(--clay)', margin: '0 auto 16px' }} />
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--iron)' }}>
            Nenhum utilizador encontrado
          </p>
        </div>
      ) : (
        <div style={{ background: 'white', border: '1px solid var(--line)', borderRadius: '3px', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 120px 80px 140px 80px', background: 'var(--slate)', padding: '10px 20px', gap: '16px' }}>
            {['Nome', 'Email', 'Perfil', 'Status', 'Último acesso', ''].map(h => (
              <span key={h} style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--sand)' }}>{h}</span>
            ))}
          </div>

          {users.map((u, i) => {
            const roleColors = ROLE_COLORS[u.role]
            return (
              <div
                key={u.id}
                style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr 120px 80px 140px 80px', padding: '14px 20px', gap: '16px', alignItems: 'center', borderBottom: i < users.length - 1 ? '1px solid var(--line)' : 'none', opacity: u.isActive ? 1 : 0.55 }}
              >
                {/* Nome + avatar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: roleColors.bg, color: roleColors.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700, flexShrink: 0 }}>
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontSize: '13px', color: 'var(--charcoal)', fontWeight: 600 }}>{u.name}</span>
                </div>

                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--iron)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {u.email}
                </span>

                <div style={{ padding: '3px 8px', background: roleColors.bg, color: roleColors.color, fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', borderRadius: '2px', width: 'fit-content' }}>
                  {ROLE_LABELS[u.role]}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: u.isActive ? '#4A7A4A' : '#A85040' }} />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: u.isActive ? '#4A7A4A' : '#A85040' }}>
                    {u.isActive ? 'Activo' : 'Inactivo'}
                  </span>
                </div>

                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--iron)' }}>
                  {u.lastLoginAt ? formatDate(u.lastLoginAt) : 'Nunca'}
                </span>

                <Link
                  href={`/users/${u.id}`}
                  style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--bark)', textDecoration: 'none' }}
                >
                  Gerir →
                </Link>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}