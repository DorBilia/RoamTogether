import { useState } from 'react'
import { useNavigate } from 'react-router'
import { ExpenseForm } from '../components/ExpenseForm'
import { TripScreen } from '../components/TripScreen'

export function AddExpensePage() {
  const navigate = useNavigate()
  const [saved, setSaved] = useState({ count: 0, currency: 'ILS' })

  return (
    <TripScreen
      title="Add an expense"
      subtitle="Log a cost in its original currency. We'll handle the conversion."
      backTo="/expenses"
      width="narrow"
      editorsOnly
    >
      {(trip) => (
        <ExpenseForm
          key={saved.count}
          tripId={trip.id}
          defaultCurrency={saved.currency}
          message={saved.count > 0 ? 'Expense saved. You can add the next one.' : undefined}
          onSaved={() => navigate(`/trips/${trip.id}/expenses`)}
          onSavedAddAnother={(currency) => setSaved(({ count }) => ({ count: count + 1, currency }))}
        />
      )}
    </TripScreen>
  )
}
