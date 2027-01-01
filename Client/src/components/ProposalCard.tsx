import { CalendarPlus, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError, request } from '../api'
import { dateOf, formatDay, formatTime } from '../localTime'
import { formatMoney } from '../money'
import { zoneCity } from '../timeZones'
import type { Item, Proposal, Trip } from '../trips'
import './ProposalCard.css'

const STATUS_LABELS = { open: 'Voting', passed: 'Passed', approved: 'Added to trip' }

function formatWhen({ start_local, end_local, start_tz }: Proposal, tripZone: string) {
  const start = `${formatDay(start_local)}, ${formatTime(start_local)}`
  const sameDay = dateOf(start_local) === dateOf(end_local)
  const end = `${sameDay ? '' : `${formatDay(end_local)}, `}${formatTime(end_local)}`
  const zone = start_tz === tripZone ? '' : ` (${zoneCity(start_tz)} time)`
  return `${start}${end_local === start_local ? '' : ` – ${end}`}${zone}`
}

interface ProposalCardProps {
  proposal: Proposal
  trip: Trip
  author: string
  onChanged: () => void
}

export function ProposalCard({ proposal, trip, author, onChanged }: ProposalCardProps) {
  const navigate = useNavigate()
  const [error, setError] = useState<string>()
  const [pending, setPending] = useState(false)
  const { id, title, status, votes_for, votes_against, votes_needed, my_vote, est_price, currency } = proposal

  async function run(action: () => Promise<void>) {
    setPending(true)
    setError(undefined)
    try {
      await action()
    } catch (err) {
      if (!(err instanceof ApiError)) throw err
      setError(err.message)
    }
    setPending(false)
  }

  const vote = (value: 1 | -1) =>
    run(async () => {
      await request(`/proposals/${id}/vote`, 'PUT', { value })
      onChanged()
    })

  const approve = () =>
    run(async () => {
      const { item } = await request<{ item: Item }>(`/proposals/${id}/approve`, 'POST')
      navigate(`/trips/${trip.id}#item-${item.id}`)
    })

  return (
    <article className="proposal">
      <div className="proposal-heading">
        <h2>{title}</h2>
        <span className={`proposal-status proposal-${status}`}>{STATUS_LABELS[status]}</span>
      </div>
      <p className="proposal-details">
        {formatWhen(proposal, trip.timezone)}
        {est_price !== null && currency && <strong>{formatMoney(est_price, currency)}</strong>}
      </p>
      <p className="proposal-author">Proposed by {author}</p>

      <div className="proposal-progress">
        <p>
          {votes_for} of {votes_needed} votes needed
        </p>
        <div className="proposal-bar" aria-hidden>
          <div style={{ width: `${Math.min(votes_for / votes_needed, 1) * 100}%` }} />
        </div>
      </div>

      <div className="proposal-actions">
        {status !== 'approved' && (
          <>
            <button
              type="button"
              className="vote-button"
              aria-pressed={my_vote === 1}
              disabled={pending}
              onClick={() => vote(1)}
            >
              <ThumbsUp size={18} aria-hidden />
              For <span>{votes_for}</span>
            </button>
            <button
              type="button"
              className="vote-button vote-against"
              aria-pressed={my_vote === -1}
              disabled={pending}
              onClick={() => vote(-1)}
            >
              <ThumbsDown size={18} aria-hidden />
              Against <span>{votes_against}</span>
            </button>
          </>
        )}
        {status === 'passed' && trip.role !== 'Viewer' && (
          <button type="button" className="button-primary" disabled={pending} onClick={approve}>
            <CalendarPlus size={18} aria-hidden />
            Add to trip
          </button>
        )}
        {status === 'passed' && trip.role === 'Viewer' && (
          <p className="proposal-author">A manager or an editor can now add it to the trip.</p>
        )}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </article>
  )
}
