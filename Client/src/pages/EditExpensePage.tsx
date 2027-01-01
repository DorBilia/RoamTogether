import { Link, useNavigate, useParams } from 'react-router'
import { ExpenseForm } from '../components/ExpenseForm'
import { ErrorNotice, Loading, Notice } from '../components/Notice'
import { TripScreen } from '../components/TripScreen'
import type { ExpenseReport } from '../trips'
import { useRequest } from '../useRequest'

function EditExpense({ tripId }: { tripId: number }) {
  const navigate = useNavigate()
  const { expenseId } = useParams()
  const expensesPath = `/trips/${tripId}/expenses`
  const { data: report, error, retry } = useRequest<ExpenseReport>(expensesPath)
  if (error) return <ErrorNotice message={error} onRetry={retry} />
  if (!report) return <Loading>Loading the expense…</Loading>

  const expense = report.expenses.find(({ id }) => id === Number(expenseId))
  if (!expense) return <Notice title="Expense not found" />

  return (
    <ExpenseForm tripId={tripId} expense={expense} onSaved={() => navigate(expensesPath)}>
      <Link to={expensesPath} className="button-secondary">
        Cancel
      </Link>
    </ExpenseForm>
  )
}

export function EditExpensePage() {
  return (
    <TripScreen
      title="Edit expense"
      subtitle="Changes update the shared budget right away."
      backTo="/expenses"
      width="narrow"
      editorsOnly
    >
      {(trip) => <EditExpense tripId={trip.id} />}
    </TripScreen>
  )
}
