import { Pencil, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { request } from '../api'
import { DeleteButton } from '../components/DeleteButton'
import { ErrorNotice, Loading, Notice } from '../components/Notice'
import { TripScreen } from '../components/TripScreen'
import { getItemType } from '../itemTypes'
import { formatMoney } from '../money'
import type { Expense, ExpenseReport, Trip } from '../trips'
import { useRequest } from '../useRequest'
import './ExpensesPage.css'

function BudgetPanel({ report }: { report: ExpenseReport }) {
  const { budget, total, remaining, percent, status, categories } = report

  return (
    <section className="budget-panel" aria-label="Budget">
      <div className="budget-panel-top">
        <div>
          <p>Total spent</p>
          <p className="budget-panel-total">
            <strong>{formatMoney(total, 'ILS')}</strong>
            {budget !== null && ` / ${formatMoney(budget, 'ILS')}`}
          </p>
          <p className={`budget-panel-note budget-panel-${status}`}>
            {remaining === null && 'No budget set'}
            {remaining !== null && remaining >= 0 && `${formatMoney(remaining, 'ILS')} remaining in your budget`}
            {remaining !== null && remaining < 0 && `${formatMoney(-remaining, 'ILS')} over your budget`}
          </p>
        </div>
        {percent !== null && (
          <div className="budget-panel-progress">
            <p>
              <span>{percent}% used</span>
              <span>{Math.max(0, Math.round((100 - percent) * 10) / 10)}% available</span>
            </p>
            <div className="budget-panel-bar" aria-hidden>
              <div className={`budget-panel-${status}`} style={{ width: `${Math.min(percent, 100)}%` }} />
            </div>
          </div>
        )}
      </div>
      {categories.length > 0 && (
        <dl className="budget-panel-categories">
          {categories.map((category) => (
            <div key={category.item_type_id}>
              <dt>{getItemType(category.item_type_id).label}</dt>
              <dd>{formatMoney(category.total, 'ILS')}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

interface ExpenseRowProps {
  expense: Expense
  trip: Trip
  onDeleted: () => void
}

function ExpenseRow({ expense, trip, onDeleted }: ExpenseRowProps) {
  const { label, icon: Icon } = getItemType(expense.item_type_id)
  const name = expense.description || label
  const path = `/trips/${trip.id}/expenses/${expense.id}`

  return (
    <li className="expense-row">
      <span className={`expense-icon expense-icon-${expense.item_type_id}`}>
        <Icon size={18} aria-hidden />
      </span>
      <p className="expense-name">{name}</p>
      <p className="expense-amount">
        <strong>{formatMoney(expense.amount, expense.currency)}</strong>
        <span>Original</span>
      </p>
      <p className="expense-amount expense-converted">
        <strong>{formatMoney(expense.amount_ils, 'ILS')}</strong>
        <span>Converted</span>
      </p>
      {trip.role !== 'Viewer' && (
        <div className="expense-actions">
          <Link to={`${path}/edit`} className="icon-button" aria-label={`Edit ${name}`} title="Edit">
            <Pencil size={18} aria-hidden />
          </Link>
          <DeleteButton
            label={`Delete ${name}`}
            question={`Delete “${name}”?`}
            detail={
              expense.item_id === null
                ? undefined
                : "This is the price of an itinerary item. The item stays in the trip, without a price."
            }
            onConfirm={async () => {
              await request(path, 'DELETE')
              onDeleted()
            }}
          />
        </div>
      )}
    </li>
  )
}

function ExpenseList({ trip }: { trip: Trip }) {
  const { data: report, error, retry, reload } = useRequest<ExpenseReport>(`/trips/${trip.id}/expenses`)
  if (error) return <ErrorNotice message={error} onRetry={retry} />
  if (!report) return <Loading>Loading expenses…</Loading>

  const { expenses, categories } = report
  return (
    <>
      <BudgetPanel report={report} />
      <div className="expenses-heading">
        <h2>All expenses</h2>
        <p>{expenses.length === 1 ? '1 entry' : `${expenses.length} entries`}</p>
      </div>
      {expenses.length === 0 && (
        <Notice title="No expenses yet">
          <p>Costs you add here, and prices on itinerary items, count toward the budget.</p>
        </Notice>
      )}
      {categories.map(({ item_type_id }) => {
        const entries = expenses.filter((expense) => expense.item_type_id === item_type_id)
        return (
          <section key={item_type_id} className="expense-group">
            <div className="expense-group-heading">
              <h3>{getItemType(item_type_id).label}</h3>
              <p>{entries.length === 1 ? '1 expense' : `${entries.length} expenses`}</p>
            </div>
            <ul>
              {entries.map((expense) => (
                <ExpenseRow key={expense.id} expense={expense} trip={trip} onDeleted={reload} />
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}

export function ExpensesPage() {
  return (
    <TripScreen
      title="Expenses"
      subtitle="Keep the shared budget clear for everyone."
      action={(trip) =>
        trip.role !== 'Viewer' && (
          <Link to={`/trips/${trip.id}/expenses/create`} className="button-primary">
            <Plus size={18} aria-hidden />
            Add expense
          </Link>
        )
      }
    >
      {(trip) => <ExpenseList trip={trip} />}
    </TripScreen>
  )
}
