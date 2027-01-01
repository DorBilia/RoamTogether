import { ItemForm } from '../components/ItemForm'
import { TripScreen } from '../components/TripScreen'

export function AddItemPage() {
  return (
    <TripScreen
      title="Add itinerary item"
      subtitle="Add an activity, booking, meal, or any detail your crew should know."
      width="narrow"
      editorsOnly
    >
      {(trip) => <ItemForm trip={trip} />}
    </TripScreen>
  )
}
