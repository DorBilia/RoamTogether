import { Calendar, ChevronLeft, Lightbulb, MapPin, Pencil, Plus, ReceiptText, TriangleAlert, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router'
import { BudgetCard } from '../components/BudgetCard'
import { CrewCard } from '../components/CrewCard'
import { ErrorNotice, Loading, Notice } from '../components/Notice'
import { RoleBadge } from '../components/RoleBadge'
import { Timeline } from '../components/Timeline'
import { countDays, formatDateRange, formatTravelers, type Member, type TripDetails } from '../trips'
import { useRequest } from '../useRequest'
import './TripPage.css'

export function TripPage() {
  const { tripId } = useParams()
  const { data: trip, error, retry, reload } = useRequest<TripDetails>(`/trips/${tripId}`)
  const { data: members } = useRequest<Member[]>(`/trips/${tripId}/members`)

  const { hash } = useLocation()
  const [deletedItems, setDeletedItems] = useState(0)
  const loaded = Boolean(trip)

  useEffect(() => {
    if (loaded && hash) document.getElementById(hash.slice(1))?.scrollIntoView({ block: 'center' })
  }, [loaded, hash])

  if (!trip) {
    return (
      <div className="page-container">
        <Link to="/" className="back-link">
          <ChevronLeft size={16} aria-hidden />
          All trips
        </Link>
        {error ? <ErrorNotice message={error} onRetry={retry} /> : <Loading>Loading the trip…</Loading>}
      </div>
    )
  }

  const canEdit = trip.role !== 'Viewer'
  const days = countDays(trip.start_date, trip.end_date)
  const conflictCount = trip.conflicts.length

  return (
    <>
      <div className="trip-hero">
        <div className="trip-hero-content">
          <div className="trip-hero-text">
            <Link to="/" className="back-link">
              <ChevronLeft size={16} aria-hidden />
              All trips
            </Link>
            <p className="trip-hero-meta">
              <RoleBadge role={trip.role} />
              {members && formatTravelers(members.length)}
            </p>
            <h1>{trip.name}</h1>
            <p className="trip-hero-meta">
              <span>
                <MapPin size={16} aria-hidden />
                {trip.destination}
              </span>
              <span>
                <Calendar size={16} aria-hidden />
                {formatDateRange(trip.start_date, trip.end_date)}
              </span>
              {canEdit && (
                <Link to={`/trips/${trip.id}/edit`} className="trip-edit">
                  <Pencil size={16} aria-hidden />
                  Edit trip
                </Link>
              )}
            </p>
          </div>
          <nav className="trip-actions" aria-label="Trip">
            <Link to={`/trips/${trip.id}/expenses`} className="button-secondary">
              <ReceiptText size={18} aria-hidden />
              Expenses
            </Link>
            <Link to={`/trips/${trip.id}/proposals`} className="button-secondary">
              <Lightbulb size={18} aria-hidden />
              Proposals
            </Link>
            {canEdit && (
              <>
                <Link to={`/trips/${trip.id}/members`} className="button-secondary">
                  <Users size={18} aria-hidden />
                  Members
                </Link>
                <Link to={`/trips/${trip.id}/items/create`} className="button-secondary">
                  <Plus size={18} aria-hidden />
                  Add item
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>

      <div className="page-container trip-columns">
        <section>
          <div className="itinerary-heading">
            <div>
              <p className="eyebrow">Itinerary</p>
              <h2>Your trip, day by day</h2>
            </div>
            <div className="itinerary-pills">
              {conflictCount > 0 && (
                <span className="pill pill-warning">
                  <TriangleAlert size={14} aria-hidden />
                  {conflictCount === 1 ? '1 conflict' : `${conflictCount} conflicts`}
                </span>
              )}
              <span className="pill">{days === 1 ? '1 day' : `${days} days`}</span>
            </div>
          </div>

          {trip.items.length > 0 ? (
            <Timeline
              tripId={trip.id}
              canEdit={canEdit}
              onDeleted={() => {
                reload()
                setDeletedItems((count) => count + 1)
              }}
              items={trip.items}
              conflicts={trip.conflicts}
              tripZone={trip.timezone}
            />
          ) : (
            <Notice title="Nothing planned yet">
              <p>
                {canEdit
                  ? 'Add the first flight, stay or activity to start the itinerary.'
                  : 'Flights, stays and activities will show up here once someone adds them.'}
              </p>
            </Notice>
          )}
        </section>

        <aside className="trip-side">
          <BudgetCard key={deletedItems} tripId={trip.id} />
          {members && <CrewCard tripId={trip.id} members={members} canManage={canEdit} />}
        </aside>
      </div>
    </>
  )
}
