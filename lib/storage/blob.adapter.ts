// lib/storage/blob.adapter.ts
// Vercel Blob — activar quando tiver BLOB_READ_WRITE_TOKEN no .env
// Instalar: pnpm add @vercel/blob

import type { StorageAdapter, UploadResult } from './storage.interface'

export const blobAdapter: StorageAdapter = {
  async upload({ buffer, fileName, mimeType, folder }) {
    // Import dinâmico — só carrega se o package estiver instalado
    const { put } = await import('@vercel/blob')

    const blob = await put(`${folder}/${fileName}`, buffer, {
      access:      'public',
      contentType: mimeType,
    })

    return {
      storageKey: blob.url,
      storageUrl: blob.url,
      size:       buffer.length,
    }
  },

  async delete(storageKey) {
    const { del } = await import('@vercel/blob')
    await del(storageKey)
  },

  getUrl(storageKey) {
    return storageKey
  },
}