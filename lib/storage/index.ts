// lib/storage/index.ts
import 'server-only' // Vital: prevents this file from ever being imported by a client component
import type { StorageAdapter } from './storage.interface'

function getStorageAdapter(): StorageAdapter {
  const provider = process.env.STORAGE_PROVIDER ?? 'local'
  
  if (provider === 'vercel-blob') {
    return require('./blob.adapter').blobAdapter
  }
  return require('./local.adapter').localAdapter
}

export const storage = getStorageAdapter()
export * from './constants' // Re-export for server-side use
