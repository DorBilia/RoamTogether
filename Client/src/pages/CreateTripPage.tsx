import { ChevronLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { TripForm } from '../components/TripForm'
import '../components/TripScreen.css'

export function CreateTripPage() {
  const navigate = useNavigate()

  return (
    <div className="trip-screen trip-screen-narrow">
      <Link to="/" className="back-link">
        <ChevronLeft size={16} aria-hidden />
        All trips
      </Link>
      <div className="screen-heading">
        <div>
          <p className="eyebrow">New trip</p>
          <h1>Create a trip</h1>
          <p className="form-subtitle">Name it, pick the dates, and set a budget for the group.</p>
        </div>
      </div>
      <TripForm cancelTo="/" onSaved={(trip) => navigate(`/trips/${trip.id}`)} />
    </div>
  )
}
