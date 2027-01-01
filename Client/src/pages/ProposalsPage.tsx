import { Plus } from 'lucide-react'
import { useState } from 'react'
import { ErrorNotice, Loading, Notice } from '../components/Notice'
import { ProposalCard } from '../components/ProposalCard'
import { ProposalForm } from '../components/ProposalForm'
import { TripScreen } from '../components/TripScreen'
import type { Member, Proposal, Trip } from '../trips'
import { useRequest } from '../useRequest'
import './ProposalsPage.css'

interface ProposalListProps {
  trip: Trip
  adding: boolean
  onClose: () => void
}

function ProposalList({ trip, adding, onClose }: ProposalListProps) {
  const { data: proposals, error, retry, reload } = useRequest<Proposal[]>(`/trips/${trip.id}/proposals`)
  const { data: members } = useRequest<Member[]>(`/trips/${trip.id}/members`)

  function getAuthor(userId: number) {
    if (!members) return '…'
    return members.find((member) => member.userId === userId)?.email ?? 'a former member'
  }

  return (
    <>
      {adding && (
        <ProposalForm
          trip={trip}
          onCancel={onClose}
          onSaved={() => {
            onClose()
            reload()
          }}
        />
      )}
      {error && <ErrorNotice message={error} onRetry={retry} />}
      {!proposals && !error && <Loading>Loading proposals…</Loading>}
      {proposals?.length === 0 && !adding && (
        <Notice title="No proposals yet">
          <p>Propose an activity and let the group vote. Everyone in the trip can take part, viewers too.</p>
        </Notice>
      )}
      <ul className="proposal-list">
        {proposals?.map((proposal) => (
          <li key={proposal.id}>
            <ProposalCard
              proposal={proposal}
              trip={trip}
              author={getAuthor(proposal.created_by)}
              onChanged={reload}
            />
          </li>
        ))}
      </ul>
    </>
  )
}

export function ProposalsPage() {
  const [adding, setAdding] = useState(false)

  return (
    <TripScreen
      title="Proposals"
      subtitle="Suggest activities and decide together by voting."
      width="medium"
      action={() =>
        !adding && (
          <button type="button" className="button-primary" onClick={() => setAdding(true)}>
            <Plus size={18} aria-hidden />
            Propose an activity
          </button>
        )
      }
    >
      {(trip) => <ProposalList trip={trip} adding={adding} onClose={() => setAdding(false)} />}
    </TripScreen>
  )
}
