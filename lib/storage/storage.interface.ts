// lib/storage/storage.interface.ts

export type UploadResult = {
  storageKey: string  // identificador único no storage
  storageUrl: string  // URL acessível publicamente (ou path local)
  size:       number
}

export type StorageAdapter = {
  upload(params: {
    buffer:   Buffer
    fileName: string
    mimeType: string
    folder:   string  // ex: 'incidents', 'risks', 'audits'
  }): Promise<UploadResult>

  delete(storageKey: string): Promise<void>

  getUrl(storageKey: string): string
}