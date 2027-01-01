import { Calendar, ChevronRight, MapPin, Send, Users } from 'lucide-react'
import { Link } from 'react-router'
import { formatMoney } from '../money'
import { formatDateRange, formatTravelers, type TripSummary } from '../trips'
import { RoleBadge } from './RoleBadge'
import './TripCard.css'

const COVER_COUNT = 3

export function TripCard({ trip }: { trip: TripSummary }) {
  return (
    <article className="trip-card">
      <div className={`trip-cover trip-cover-${trip.id % COVER_COUNT}`}>
        <RoleBadge role={trip.role} />
        <Send className="trip-cover-icon" size={40} strokeWidth={1.5} aria-hidden />
      </div>
      <div className="trip-body">
        <h2>
          <Link to={`/trips/${trip.id}`} className="trip-link">
            {trip.name}
          </Link>
        </h2>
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
            {formatTravelers(trip.member_count)}
          </span>
          <span className="trip-budget">
            {trip.budget === null ? (
              'No budget'
            ) : (
              <span>
                Budget <strong>{formatMoney(trip.budget, 'ILS')}</strong>
              </span>
            )}
            <ChevronRight size={16} aria-hidden />
          </span>
        </div>
      </div>
    </article>
  )
}
