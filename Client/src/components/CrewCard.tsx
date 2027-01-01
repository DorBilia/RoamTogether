import { Link } from 'react-router'
import type { Member } from '../trips'
import { Avatar } from './Avatar'
import './SideCard.css'

const MAX_AVATARS = 5

export function CrewCard({ tripId, members, canManage }: { tripId: number; members: Member[]; canManage: boolean }) {
  const hidden = members.length - MAX_AVATARS

  return (
    <section className="side-card">
      <div className="side-heading">
        <h2>Travel crew</h2>
        {canManage && <Link to={`/trips/${tripId}/members`}>Manage</Link>}
      </div>
      <ul className="crew">
        {members.slice(0, MAX_AVATARS).map(({ userId, email }) => (
          <li key={userId}>
            <Avatar userId={userId} email={email} />
            <span className="visually-hidden">{email}</span>
          </li>
        ))}
        {hidden > 0 && <li className="avatar crew-more">+{hidden}</li>}
      </ul>
    </section>
  )
}
