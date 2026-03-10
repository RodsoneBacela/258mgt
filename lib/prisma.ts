import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const prismaClientSingleton = () => {
  // 1. Cria o pool de conexão do Postgres nativo
  const pool = new Pool({ connectionString: process.env.DATABASE_URL })
  
  // 2. Cria o adaptador para o Prisma
  const adapter = new PrismaPg(pool)

  // 3. Passa o adaptador para o construtor (Obrigatório no Prisma 7)
  return new PrismaClient({ adapter })
}

export const prisma = globalForPrisma.prisma ?? prismaClientSingleton()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma