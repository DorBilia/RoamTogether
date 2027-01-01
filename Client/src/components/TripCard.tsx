import { Calendar, MapPin, Send, Users } from 'lucide-react'
import { ROLE_LABELS, formatDateRange, formatShekels, type TripSummary } from '../trips'
import './TripCard.css'

const COVER_COUNT = 3

export function TripCard({ trip }: { trip: TripSummary }) {
  const travelers = trip.member_count === 1 ? '1 traveler' : `${trip.member_count} travelers`

  return (
    <article className="trip-card">
      <div className={`trip-cover trip-cover-${trip.id % COVER_COUNT}`}>
        <span className={`role-badge role-${trip.role.toLowerCase()}`}>{ROLE_LABELS[trip.role]}</span>
        <Send className="trip-cover-icon" size={40} strokeWidth={1.5} aria-hidden />
      </div>
      <div className="trip-body">
        <h2>{trip.name}</h2>
        <p className="trip-detail">
          <MapPin size={16} aria-hidden />
          <span>{trip.destination}</span>
        </p>
        <p className="trip-detail">
          <Calendar size={16} aria-hidden />
          <span>{formatDateRange(trip.start_date, trip.end_date)}</span>
        </p>
        <div className="trip-footer">
          <span className="trip-travelers">
            <Users size={16} aria-hidden />
            {travelers}
          </span>
          {trip.budget === null ? (
            <span>No budget</span>
          ) : (
            <span>
              Budget <strong>{formatShekels(trip.budget)}</strong>
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
