import { Link, useParams } from 'react-router'
import { Notice } from '../components/Notice'

export function ComingSoonPage({ title }: { title: string }) {
  const { tripId } = useParams()
  return (
    <Notice title={title}>
      <p>This screen isn't built yet.</p>
      <Link to={`/trips/${tripId}`}>Back to the trip</Link>
    </Notice>
  )
}
