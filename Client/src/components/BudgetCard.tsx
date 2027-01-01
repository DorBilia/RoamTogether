import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import { formatMoney } from '../money'
import type { BudgetSummary } from '../trips'
import { useRequest } from '../useRequest'
import './SideCard.css'

function BudgetDetails({ summary }: { summary: BudgetSummary }) {
  const { budget, total, remaining, percent, status } = summary

  return (
    <>
      <p className="budget-amounts">
        <strong>{formatMoney(total, 'ILS')}</strong>
        <span>{budget === null ? 'spent, no budget set' : `of ${formatMoney(budget, 'ILS')}`}</span>
      </p>
      {percent !== null && (
        <div className="budget-bar" aria-hidden>
          <div className={`budget-fill budget-${status}`} style={{ width: `${Math.min(percent, 100)}%` }} />
        </div>
      )}
      {remaining !== null && (
        <p className={`budget-note budget-note-${status}`}>
          {remaining < 0
            ? `${formatMoney(-remaining, 'ILS')} over budget`
            : `${formatMoney(remaining, 'ILS')} left`}
          {percent !== null && ` (${percent}% used)`}
        </p>
      )}
    </>
  )
}

export function BudgetCard({ tripId }: { tripId: number }) {
  const { data: summary, error, retry } = useRequest<BudgetSummary>(`/trips/${tripId}/expenses`)

  return (
    <section className="side-card side-card-tinted">
      <h2>Trip budget</h2>
      {summary && <BudgetDetails summary={summary} />}
      {error && (
        <div role="alert">
          <p className="budget-note">{error}</p>
          <button type="button" className="text-button" onClick={retry}>
            Try again
          </button>
        </div>
      )}
      {!summary && !error && <p className="budget-note">Loading…</p>}
      <Link to={`/trips/${tripId}/expenses`} className="side-link">
        View expenses
        <ChevronRight size={16} aria-hidden />
      </Link>
    </section>
  )
}
