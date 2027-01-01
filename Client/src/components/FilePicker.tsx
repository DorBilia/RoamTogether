import { FileText, Upload, X } from 'lucide-react'
import { useState, type DragEvent } from 'react'
import type { Item } from '../trips'
import './FilePicker.css'

const FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png']
const MAX_FILE_SIZE = 10 * 1024 * 1024

function checkFile({ name, type, size }: File) {
  if (!FILE_TYPES.includes(type)) return `“${name}” isn't a PDF, JPG or PNG`
  if (size > MAX_FILE_SIZE) return `“${name}” is over 10 MB`
}

type SavedFile = Item['files'][number]

interface FilePickerProps {
  files: File[]
  onChange: (files: File[]) => void
  savedFiles: SavedFile[]
  onSavedChange: (files: SavedFile[]) => void
}

function PickedFile({ name, onRemove }: { name: string; onRemove: () => void }) {
  return (
    <li>
      <FileText size={16} aria-hidden />
      <span>{name}</span>
      <button type="button" aria-label={`Remove ${name}`} onClick={onRemove}>
        <X size={16} aria-hidden />
      </button>
    </li>
  )
}

export function FilePicker({ files, onChange, savedFiles, onSavedChange }: FilePickerProps) {
  const [dragging, setDragging] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  function addFiles(added: File[]) {
    setErrors(added.map(checkFile).filter((error) => error !== undefined))
    onChange([...files, ...added.filter((file) => !checkFile(file))])
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault()
    setDragging(false)
    addFiles([...event.dataTransfer.files])
  }

  return (
    <div className="field">
      <label htmlFor="files">Attachments (optional)</label>
      <label
        className={dragging ? 'file-drop file-drop-active' : 'file-drop'}
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input
          id="files"
          type="file"
          className="visually-hidden"
          multiple
          accept={FILE_TYPES.join()}
          aria-describedby="files-hint"
          onChange={(event) => {
            addFiles([...(event.target.files ?? [])])
            event.target.value = ''
          }}
        />
        <Upload size={18} aria-hidden />
        <span>
          Drop files here or <strong>browse</strong>
        </span>
      </label>
      {savedFiles.length + files.length > 0 && (
        <ul className="picked-files">
          {savedFiles.map((file) => (
            <PickedFile
              key={file.id}
              name={file.name}
              onRemove={() => onSavedChange(savedFiles.filter((other) => other !== file))}
            />
          ))}
          {files.map((file, index) => (
            <PickedFile
              key={`new-${index}-${file.name}`}
              name={file.name}
              onRemove={() => onChange(files.filter((other) => other !== file))}
            />
          ))}
        </ul>
      )}
      {errors.map((error, index) => (
        <p key={index} className="field-error" role="alert">
          {error}
        </p>
      ))}
      <p id="files-hint" className="field-hint">
        PDF, JPG or PNG, up to 10 MB each
      </p>
    </div>
  )
}
