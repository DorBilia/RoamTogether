import { useNavigate } from 'react-router'
import { request } from '../api'
import { DeleteButton } from '../components/DeleteButton'
import { TripForm } from '../components/TripForm'
import { TripScreen } from '../components/TripScreen'

export function EditTripPage() {
  const navigate = useNavigate()

  return (
    <TripScreen
      title="Edit trip"
      subtitle="Everyone in the trip sees the changes."
      width="narrow"
      editorsOnly
      action={(trip) =>
        trip.role === 'Admin' && (
          <DeleteButton
            label="Delete trip"
            showLabel
            question={`Delete “${trip.name}”?`}
            detail="This deletes its itinerary, files, expenses and proposals for everyone. It can't be undone."
            confirmLabel="Delete trip"
            onConfirm={async () => {
              await request(`/trips/${trip.id}`, 'DELETE')
              navigate('/')
            }}
          />
        )
      }
    >
      {(trip) => (
        <TripForm trip={trip} cancelTo={`/trips/${trip.id}`} onSaved={() => navigate(`/trips/${trip.id}`)} />
      )}
    </TripScreen>
  )
}
