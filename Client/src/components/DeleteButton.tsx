import { Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { ApiError } from '../api'
import './DeleteButton.css'

interface DeleteButtonProps {
  label: string
  question: string
  detail?: string
  confirmLabel?: string
  disabled?: boolean
  showLabel?: boolean
  onConfirm: () => Promise<void>
}

export function DeleteButton({
  label,
  question,
  detail = "This can't be undone.",
  confirmLabel = 'Delete',
  disabled,
  showLabel = false,
  onConfirm,
}: DeleteButtonProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)

  async function handleConfirm() {
    setPending(true)
    setError(undefined)
    try {
      await onConfirm()
      dialog.current?.close()
    } catch (err) {
      if (!(err instanceof ApiError)) throw err
      setError(err.message)
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className={showLabel ? 'button-secondary button-danger' : 'icon-button'}
        aria-label={showLabel ? undefined : label}
        title={showLabel ? undefined : label}
        disabled={disabled}
        onClick={() => {
          setError(undefined)
          dialog.current?.showModal()
        }}
      >
        <Trash2 size={18} aria-hidden />
        {showLabel && label}
      </button>
      <dialog ref={dialog} className="confirm-dialog">
        <h2>{question}</h2>
        <p>{detail}</p>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="confirm-actions">
          <button type="button" className="button-secondary" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button type="button" className="button-primary button-delete" disabled={pending} onClick={handleConfirm}>
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  )
}
