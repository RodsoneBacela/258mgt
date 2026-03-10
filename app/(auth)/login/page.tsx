// app/(auth)/login/page.tsx
'use client'

import { useTransition, useState } from 'react'
import { loginAction } from '@/actions/auth.actions'

export default function LoginPage() {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await loginAction(formData)
      // Se chegou aqui é porque houve erro (success faz redirect no servidor)
      if (result?.error) {
        setError(result.error)
      }
    })
  }

  return (
    <div className="w-full max-w-sm">
      <div className="mb-10 text-center">
        <h1 className="font-serif text-4xl text-[#5C4A32] tracking-tight">
          258<span className="italic text-[#C4A882]">Mgt</span>
        </h1>
        <p className="mt-2 text-xs font-mono tracking-[3px] text-[#6B6560] uppercase">
          SST · ISO 45001
        </p>
      </div>

      <div className="bg-white border border-[#D4CFC8] rounded-sm shadow-sm p-8">
        <h2 className="text-sm font-bold text-[#2A2622] tracking-wide mb-6 uppercase font-mono">
          Acesso ao Sistema
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-mono text-[#6B6560] uppercase tracking-widest">
              E-mail
            </label>
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="border border-[#D4CFC8] bg-[#F5EFE4] rounded-sm px-3 py-2.5 text-sm text-[#2A2622] outline-none focus:border-[#5C4A32] transition-colors font-mono"
              placeholder="usuario@empresa.com"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-mono text-[#6B6560] uppercase tracking-widest">
              Senha
            </label>
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="border border-[#D4CFC8] bg-[#F5EFE4] rounded-sm px-3 py-2.5 text-sm text-[#2A2622] outline-none focus:border-[#5C4A32] transition-colors font-mono"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="bg-[#FDF0EC] border border-[#D4896A] rounded-sm px-3 py-2.5 text-xs text-[#8B4513] font-mono">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="mt-1 bg-[#5C4A32] hover:bg-[#3D3830] text-[#E8DCC8] text-xs font-mono font-bold uppercase tracking-widest py-3 rounded-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? 'Autenticando...' : 'Entrar'}
          </button>
        </form>
      </div>

      <p className="mt-6 text-center text-xs font-mono text-[#6B6560]">
        Saúde e Segurança do Trabalho · ISO 45001:2018
      </p>
    </div>
  )
}