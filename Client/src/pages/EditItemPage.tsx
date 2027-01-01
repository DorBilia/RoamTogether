import { useParams } from 'react-router'
import { ItemForm } from '../components/ItemForm'
import { Notice } from '../components/Notice'
import { TripScreen } from '../components/TripScreen'

export function EditItemPage() {
  const { itemId } = useParams()

  return (
    <TripScreen
      title="Edit itinerary item"
      subtitle="Conflicts are checked again when you save."
      width="narrow"
      editorsOnly
    >
      {(trip) => {
        const item = trip.items.find(({ id }) => id === Number(itemId))
        return item ? <ItemForm trip={trip} item={item} /> : <Notice title="Item not found" />
      }}
    </TripScreen>
  )
}
