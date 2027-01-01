import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import { ErrorNotice, Loading, Notice } from '../components/Notice'
import { TripCard } from '../components/TripCard'
import type { TripSummary } from '../trips'
import { useRequest } from '../useRequest'
import './HomePage.css'

export function HomePage() {
  const { data: trips, error, retry } = useRequest<TripSummary[]>('/trips')

  return (
    <>
      <div className="home-heading">
        <div>
          <p className="eyebrow">Your adventures</p>
          <h1>Where to next?</h1>
        </div>
        <Link to="/trips/create" className="button-primary">
          <Plus size={18} aria-hidden />
          Create trip
        </Link>
      </div>

      {error && <ErrorNotice message={error} onRetry={retry} />}

      {!trips && !error && <Loading>Loading your trips…</Loading>}

      {trips?.length === 0 && (
        <Notice title="No trips yet">
          <p>Create one, or ask a friend to add you to theirs using your email.</p>
        </Notice>
      )}

      {trips && trips.length > 0 && (
        <ul className="trip-grid">
          {trips.map((trip) => (
            <li key={trip.id}>
              <TripCard trip={trip} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
