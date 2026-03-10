import 'server-only';
import fs   from 'fs/promises'
import path from 'path'
import { randomUUID } from 'crypto'
import type { StorageAdapter, UploadResult } from './storage.interface'

export const localAdapter: StorageAdapter = {
  async upload({ buffer, fileName, mimeType, folder }) {
    const ext        = path.extname(fileName)
    const uniqueName = `${randomUUID()}${ext}`
    const dir        = path.join(process.cwd(), 'public', 'uploads', folder)
    const filePath   = path.join(dir, uniqueName)
    const storageKey = `uploads/${folder}/${uniqueName}`
    const storageUrl = `/${storageKey}`

    // Cria directório se não existir
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(filePath, buffer)

    return {
      storageKey,
      storageUrl,
      size: buffer.length,
    }
  },

  async delete(storageKey) {
    const filePath = path.join(process.cwd(), 'public', storageKey)
    try {
      await fs.unlink(filePath)
    } catch {
      // Ficheiro já não existe — ignorar
    }
  },

  getUrl(storageKey) {
    return `/${storageKey}`
  },
}