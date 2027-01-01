import { Download, FileText, Pencil, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { ApiError, downloadFile, request } from '../api'
import { FLIGHT_TYPE_ID, getItemType } from '../itemTypes'
import { dateOf, formatDay, formatTime } from '../localTime'
import { formatMoney } from '../money'
import { zoneCity } from '../timeZones'
import type { Conflict, Item } from '../trips'
import { DeleteButton } from './DeleteButton'
import './Timeline.css'

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [hours > 0 && `${hours} h`, rest > 0 && `${rest} min`].filter(Boolean).join(' ')
}

function describeConflict(first: Item, minutes: number) {
  const overlap = minutes > 0 ? ` (${formatDuration(minutes)} overlap)` : ''
  return first.item_type_id === FLIGHT_TYPE_ID
    ? `Starts before “${first.title}” lands${overlap}`
    : `Overlaps with “${first.title}”${overlap}`
}

function ItemTime({ item, tripZone }: { item: Item; tripZone: string }) {
  const hasEnd = item.end_utc !== item.start_utc
  const changesZone = item.start_tz !== item.end_tz
  const endsOtherDay = dateOf(item.end_local) !== dateOf(item.start_local)

  return (
    <div className="item-time">
      <p className="item-day">{formatDay(item.start_local)}</p>
      <p>
        {formatTime(item.start_local)}
        {hasEnd && ` – ${formatTime(item.end_local)}`}
      </p>
      {hasEnd && endsOtherDay && <p>ends {formatDay(item.end_local)}</p>}
      {changesZone && (
        <p>
          {zoneCity(item.start_tz)} to {zoneCity(item.end_tz)}
        </p>
      )}
      {!changesZone && item.start_tz !== tripZone && <p>{zoneCity(item.start_tz)} time</p>}
    </div>
  )
}

function FileButton({ file }: { file: Item['files'][number] }) {
  const [error, setError] = useState<string>()

  async function handleClick() {
    setError(undefined)
    try {
      await downloadFile(file.id, file.name)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'The download failed. Try again.')
    }
  }

  return (
    <li>
      <button type="button" className="file-button" onClick={handleClick}>
        <FileText size={16} aria-hidden />
        <span className="file-name">{file.name}</span>
        <Download size={16} aria-label="Download" />
      </button>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </li>
  )
}

function ItemActions({ tripId, item, onDeleted }: { tripId: number; item: Item; onDeleted: () => void }) {
  const path = `/trips/${tripId}/items/${item.id}`
  return (
    <div className="item-actions">
      <Link to={`${path}/edit`} className="icon-button" aria-label={`Edit ${item.title}`} title="Edit">
        <Pencil size={18} aria-hidden />
      </Link>
      <DeleteButton
        label={`Delete ${item.title}`}
        question={`Delete “${item.title}”?`}
        detail="This also deletes its files and its expense. It can't be undone."
        onConfirm={async () => {
          await request(path, 'DELETE')
          onDeleted()
        }}
      />
    </div>
  )
}

interface TimelineProps {
  tripId: number
  canEdit: boolean
  onDeleted: () => void
  items: Item[]
  conflicts: Conflict[]
  tripZone: string
}

export function Timeline({ tripId, canEdit, onDeleted, items, conflicts, tripZone }: TimelineProps) {
  const itemsById = new Map(items.map((item) => [item.id, item]))

  return (
    <ol className="timeline">
      {items.map((item) => {
        const { label, icon: Icon } = getItemType(item.item_type_id)
        const warnings = conflicts.filter(({ item_ids }) => item_ids[1] === item.id)

        return (
          <li key={item.id} id={`item-${item.id}`} className="timeline-row">
            <ItemTime item={item} tripZone={tripZone} />
            <span className="timeline-icon">
              <Icon size={16} aria-hidden />
            </span>
            <article className={warnings.length > 0 ? 'item-card item-card-conflict' : 'item-card'}>
              <div className="item-heading">
                <p className="item-type">{label}</p>
                {item.price !== null && item.currency && (
                  <p className="item-price">{formatMoney(item.price, item.currency)}</p>
                )}
              </div>
              <div className="item-title">
                <h3>{item.title}</h3>
                {canEdit && <ItemActions tripId={tripId} item={item} onDeleted={onDeleted} />}
              </div>
              {item.description && <p className="item-description">{item.description}</p>}
              {warnings.map(({ item_ids: [firstId], overlap_minutes }) => {
                const first = itemsById.get(firstId)
                return (
                  first && (
                    <p key={firstId} className="conflict">
                      <TriangleAlert size={16} aria-hidden />
                      <span>{describeConflict(first, overlap_minutes)}</span>
                    </p>
                  )
                )
              })}
              {item.files.length > 0 && (
                <ul className="item-files">
                  {item.files.map((file) => (
                    <FileButton key={file.id} file={file} />
                  ))}
                </ul>
              )}
            </article>
          </li>
        )
      })}
    </ol>
  )
}
