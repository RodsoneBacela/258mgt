// components/ui/evidence-upload.tsx
'use client'

import { useState, useRef } from 'react'
import { formatFileSize, ACCEPTED_MIME_TYPES } from '@/lib/storage/constants' 
import { Upload, X, FileText, Image, ExternalLink, Loader } from 'lucide-react'

type Evidence = {
  id:         string
  fileName:   string
  fileType:   string
  mimeType:   string
  size:       number
  storageUrl: string
  createdAt:  string | Date
}

type EvidenceUploadProps = {
  entityId:  string
  entity:    'incident' | 'risk' | 'auditItem' | 'nonConformity' | 'correctiveAction'
  folder:    string
  evidences: Evidence[]
  readOnly?: boolean
  onUpload?: (evidence: Evidence) => void
  onDelete?: (evidenceId: string) => void
}

export function EvidenceUpload({
  entityId,
  entity,
  folder,
  evidences: initialEvidences,
  readOnly = false,
  onUpload,
  onDelete,
}: EvidenceUploadProps) {
  const [evidences, setEvidences] = useState<Evidence[]>(initialEvidences)
  const [uploading, setUploading] = useState(false)
  const [error, setError]         = useState<string | null>(null)
  const [dragOver, setDragOver]   = useState(false)
  const inputRef                  = useRef<HTMLInputElement>(null)

  async function uploadFile(file: File) {
    setError(null)
    setUploading(true)

    const formData = new FormData()
    formData.set('file',     file)
    formData.set('folder',   folder)
    formData.set('entityId', entityId)
    formData.set('entity',   entity)

    try {
      const res  = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error ?? 'Erro ao fazer upload')
        return
      }

      const newEvidence = data.evidence as Evidence
      setEvidences(prev => [...prev, newEvidence])
      onUpload?.(newEvidence)
    } catch {
      setError('Erro de ligação. Tente novamente.')
    } finally {
      setUploading(false)
    }
  }

  async function deleteEvidence(evidenceId: string) {
    try {
      const res = await fetch('/api/upload', {
        method:  'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ evidenceId }),
      })

      if (res.ok) {
        setEvidences(prev => prev.filter(e => e.id !== evidenceId))
        onDelete?.(evidenceId)
      }
    } catch {
      setError('Erro ao apagar evidência.')
    }
  }

  function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    Array.from(files).forEach(uploadFile)
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragOver(false)
    handleFiles(e.dataTransfer.files)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>

      {/* Label */}
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: 'var(--iron)' }}>
        Evidências
        <span style={{ fontWeight: 400, marginLeft: '6px', color: 'var(--iron)', opacity: 0.7 }}>
          (opcional · imagens e documentos · máx. 10MB)
        </span>
      </div>

      {/* Drop zone */}
      {!readOnly && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          style={{
            border: `2px dashed ${dragOver ? 'var(--bark)' : 'var(--fog)'}`,
            borderRadius: '3px',
            padding: '24px',
            textAlign: 'center',
            cursor: 'pointer',
            background: dragOver ? '#F5EFE4' : 'white',
            transition: 'all 0.15s',
          }}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPTED_MIME_TYPES.join(',')}
            style={{ display: 'none' }}
            onChange={(e) => handleFiles(e.target.files)}
          />
          {uploading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              <Loader size={16} style={{ color: 'var(--clay)', animation: 'spin 1s linear infinite' }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--iron)' }}>
                A carregar...
              </span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
              <Upload size={20} style={{ color: 'var(--clay)' }} />
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--iron)' }}>
                Clique ou arraste ficheiros aqui
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)', opacity: 0.7 }}>
                PDF, Word, Excel, JPG, PNG, WebP
              </span>
            </div>
          )}
        </div>
      )}

      {/* Erro */}
      {error && (
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--rust)', background: '#FDF0EC', padding: '8px 10px', borderRadius: '3px', border: '1px solid #D4896A' }}>
          {error}
        </span>
      )}

      {/* Lista de evidências */}
      {evidences.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {evidences.map((ev) => (
            <div
              key={ev.id}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 12px', background: 'var(--parchment)', border: '1px solid var(--line)', borderRadius: '3px' }}
            >
              {/* Ícone */}
              <div style={{ flexShrink: 0, color: 'var(--clay)' }}>
                {ev.fileType === 'image'
                  ? <Image size={16} />
                  : <FileText size={16} />
                }
              </div>

              {/* Preview imagem */}
              {ev.fileType === 'image' && (
                <img
                  src={ev.storageUrl}
                  alt={ev.fileName}
                  style={{ width: '36px', height: '36px', objectFit: 'cover', borderRadius: '2px', border: '1px solid var(--line)', flexShrink: 0 }}
                />
              )}

              {/* Info */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--charcoal)', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' }}>
                  {ev.fileName}
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '9px', color: 'var(--iron)' }}>
                  {formatFileSize(ev.size)}
                </span>
              </div>

              {/* Acções */}
              <div className="flex gap-1.5 flex-shrink-0">
                <a
                  href={ev.storageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ padding: '5px', color: 'var(--iron)', display: 'flex', alignItems: 'center', borderRadius: '2px', textDecoration: 'none' }}
                  title="Abrir"
                >

                  <ExternalLink size={13} />
                </a>
                {!readOnly && (
                  <button
                    type="button"
                    onClick={() => deleteEvidence(ev.id)}
                    style={{ padding: '5px', color: 'var(--rust)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', borderRadius: '2px' }}
                    title="Apagar"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {evidences.length === 0 && readOnly && (
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--iron)', fontStyle: 'italic' }}>
          Sem evidências anexadas
        </span>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
      `}</style>

    </div>
  )
}