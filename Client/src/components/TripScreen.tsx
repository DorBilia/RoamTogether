import { ChevronLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import type { TripDetails } from '../trips'
import { useRequest } from '../useRequest'
import { ErrorNotice, Loading, Notice } from './Notice'
import './TripScreen.css'

interface TripScreenProps {
  title: string
  subtitle: string
  backTo?: string
  width?: 'narrow' | 'medium' | 'full'
  editorsOnly?: boolean
  action?: (trip: TripDetails) => ReactNode
  children: (trip: TripDetails) => ReactNode
}

export function TripScreen({
  title,
  subtitle,
  backTo = '',
  width = 'full',
  editorsOnly = false,
  action,
  children,
}: TripScreenProps) {
  const { tripId } = useParams()
  const { data: trip, error, retry } = useRequest<TripDetails>(`/trips/${tripId}`)
  const allowed = trip && !(editorsOnly && trip.role === 'Viewer')

  return (
    <div className={`trip-screen trip-screen-${width}`}>
      <Link to={`/trips/${tripId}${backTo}`} className="back-link">
        <ChevronLeft size={16} aria-hidden />
        Back
      </Link>
      {error && <ErrorNotice message={error} onRetry={retry} />}
      {!trip && !error && <Loading>Loading the trip…</Loading>}
      {trip && !allowed && (
        <Notice title="You can only view this trip">
          <p>Ask a manager or an editor to make changes, or to change your role.</p>
        </Notice>
      )}
      {allowed && (
        <>
          <div className="screen-heading">
            <div>
              <p className="eyebrow">{trip.name}</p>
              <h1>{title}</h1>
              <p className="form-subtitle">{subtitle}</p>
            </div>
            {action?.(trip)}
          </div>
          {children(trip)}
        </>
      )}
    </div>
  )
}
