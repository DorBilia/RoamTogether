import { ROLE_LABELS, type Role } from '../trips'
import './RoleBadge.css'

export function RoleBadge({ role }: { role: Role }) {
  return <span className={`role-badge role-${role.toLowerCase()}`}>{ROLE_LABELS[role]}</span>
}
