import { Check, ShieldCheck, Users } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { ApiError, request } from '../api'
import { Avatar } from '../components/Avatar'
import { DeleteButton } from '../components/DeleteButton'
import { SelectField, TextField } from '../components/Field'
import { ErrorNotice, Loading } from '../components/Notice'
import { RoleBadge } from '../components/RoleBadge'
import { TripScreen } from '../components/TripScreen'
import { focusFirstError, getInput, readForm } from '../forms'
import { useSession } from '../session'
import { ROLE_LABELS, type Member, type Role, type Trip } from '../trips'
import { useRequest } from '../useRequest'
import './MembersPage.css'

const ROLE_GUIDE = [
  { role: 'Admin', icon: ShieldCheck, text: 'Full trip control' },
  { role: 'Editor', icon: Check, text: 'Can add and edit' },
  { role: 'Viewer', icon: Users, text: 'Can view, propose and vote' },
] as const

const ADD_FIELDS = ['email', 'role'] as const
type AddErrors = Partial<Record<(typeof ADD_FIELDS)[number] | 'form', string>>

// Only managers can give or take the manager role
const assignableRoles = (ownRole: Role): Role[] =>
  ownRole === 'Admin' ? ['Admin', 'Editor', 'Viewer'] : ['Editor', 'Viewer']

function RoleOptions({ roles }: { roles: Role[] }) {
  return roles.map((role) => (
    <option key={role} value={role}>
      {ROLE_LABELS[role]}
    </option>
  ))
}

function AddMemberForm({ trip, onAdded }: { trip: Trip; onAdded: () => void }) {
  const [errors, setErrors] = useState<AddErrors>({})
  const [added, setAdded] = useState<string>()
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = readForm(form, ADD_FIELDS)
    setAdded(undefined)
    setErrors({})
    if (!values.email || !getInput(form, 'email').validity.valid) {
      setErrors({ email: 'Enter a valid email' })
      getInput(form, 'email').focus()
      return
    }

    setPending(true)
    try {
      await request(`/trips/${trip.id}/members`, 'POST', values)
      form.reset()
      setAdded(values.email)
      onAdded()
    } catch (err) {
      if (!(err instanceof ApiError)) throw err
      if (err.status === 404) setErrors({ email: 'Nobody signed up with this email. Ask them to sign up first.' })
      else if (err.status === 409) setErrors({ email: 'This person is already in the trip' })
      else setErrors(focusFirstError(form, ADD_FIELDS, err.fieldErrors) ? err.fieldErrors : { form: err.message })
    }
    setPending(false)
  }

  return (
    <form className="add-member" onSubmit={handleSubmit} noValidate>
      <h2>Add someone</h2>
      <div className="add-member-fields">
        <TextField label="Email" name="email" type="email" maxLength={50} autoComplete="off" error={errors.email} />
        <SelectField label="Role" name="role" defaultValue="Viewer" error={errors.role}>
          <RoleOptions roles={assignableRoles(trip.role)} />
        </SelectField>
        <button type="submit" className="button-primary" disabled={pending}>
          Add
        </button>
      </div>
      {errors.form && (
        <p className="form-error" role="alert">
          {errors.form}
        </p>
      )}
      {added && (
        <p className="form-success" role="status">
          {added} was added to the trip.
        </p>
      )}
    </form>
  )
}

interface MemberRowProps {
  member: Member
  trip: Trip
  isSelf: boolean
  onChanged: () => void
}

function MemberRow({ member, trip, isSelf, onChanged }: MemberRowProps) {
  const [role, setRole] = useState(member.role)
  const [error, setError] = useState<string>()
  const path = `/trips/${trip.id}/members/${member.userId}`
  const roles = assignableRoles(trip.role)
  const locked = isSelf || !roles.includes(member.role)

  async function changeRole(next: Role) {
    setRole(next)
    setError(undefined)
    try {
      await request(path, 'PUT', { role: next })
      onChanged()
    } catch (err) {
      if (!(err instanceof ApiError)) throw err
      setRole(member.role)
      setError(err.message)
    }
  }

  return (
    <li className="member-row">
      <Avatar userId={member.userId} email={member.email} />
      <p className="member-email">
        {member.email}
        {isSelf && <span> (you)</span>}
      </p>
      {trip.role === 'Viewer' ? (
        <RoleBadge role={member.role} />
      ) : (
        <>
          <select
            className="member-role"
            aria-label={`Role of ${member.email}`}
            value={role}
            disabled={locked}
            onChange={(event) => changeRole(event.target.value as Role)}
          >
            <RoleOptions roles={locked ? [member.role] : roles} />
          </select>
          <DeleteButton
            label={`Remove ${member.email}`}
            question={`Remove ${member.email} from the trip?`}
            detail="They won't be able to open the trip. What they added stays."
            confirmLabel="Remove"
            disabled={locked}
            onConfirm={async () => {
              await request(path, 'DELETE')
              onChanged()
            }}
          />
        </>
      )}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </li>
  )
}

function MemberList({ trip }: { trip: Trip }) {
  const userId = useSession()?.id
  const { data: members, error, retry, reload } = useRequest<Member[]>(`/trips/${trip.id}/members`)
  if (error) return <ErrorNotice message={error} onRetry={retry} />
  if (!members) return <Loading>Loading members…</Loading>

  return (
    <>
      <section className="member-list">
        <h2>
          Trip participants <span>{members.length}</span>
        </h2>
        <ul>
          {members.map((member) => (
            <MemberRow
              key={`${member.userId}-${member.role}`}
              member={member}
              trip={trip}
              isSelf={member.userId === userId}
              onChanged={reload}
            />
          ))}
        </ul>
      </section>
      {trip.role !== 'Viewer' && <AddMemberForm trip={trip} onAdded={reload} />}
      <p className="member-note">
        {trip.role === 'Admin' ? (
          <>
            <strong>Manager note:</strong> Every trip must have at least one manager. Your own role can only be changed
            by another manager.
          </>
        ) : (
          'Only managers can change or remove a manager.'
        )}
      </p>
    </>
  )
}

export function MembersPage() {
  return (
    <TripScreen
      title="Manage members"
      subtitle="Assign roles and control who can make changes to this trip."
      width="medium"
    >
      {(trip) => (
        <>
          <ul className="role-guide">
            {ROLE_GUIDE.map(({ role, icon: Icon, text }) => (
              <li key={role}>
                <span className={`role-icon role-${role.toLowerCase()}`}>
                  <Icon size={18} aria-hidden />
                </span>
                <p>
                  <strong>{ROLE_LABELS[role]}</strong>
                  {text}
                </p>
              </li>
            ))}
          </ul>
          <MemberList trip={trip} />
        </>
      )}
    </TripScreen>
  )
}
