import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppLayout, PageContainer } from './components/AppLayout'
import { RequireGuest, RequireSession } from './components/RouteGuards'
import { AddExpensePage } from './pages/AddExpensePage'
import { AddItemPage } from './pages/AddItemPage'
import { CreateTripPage } from './pages/CreateTripPage'
import { EditExpensePage } from './pages/EditExpensePage'
import { EditItemPage } from './pages/EditItemPage'
import { EditTripPage } from './pages/EditTripPage'
import { ExpensesPage } from './pages/ExpensesPage'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { MembersPage } from './pages/MembersPage'
import { ProposalsPage } from './pages/ProposalsPage'
import { SignupPage } from './pages/SignupPage'
import { TripPage } from './pages/TripPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<RequireGuest />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>
        <Route element={<RequireSession />}>
          <Route element={<AppLayout />}>
            <Route element={<PageContainer />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/trips/create" element={<CreateTripPage />} />
              <Route path="/trips/:tripId/edit" element={<EditTripPage />} />
              <Route path="/trips/:tripId/items/create" element={<AddItemPage />} />
              <Route path="/trips/:tripId/items/:itemId/edit" element={<EditItemPage />} />
              <Route path="/trips/:tripId/expenses" element={<ExpensesPage />} />
              <Route path="/trips/:tripId/expenses/create" element={<AddExpensePage />} />
              <Route path="/trips/:tripId/expenses/:expenseId/edit" element={<EditExpensePage />} />
              <Route path="/trips/:tripId/members" element={<MembersPage />} />
              <Route path="/trips/:tripId/proposals" element={<ProposalsPage />} />
            </Route>
            <Route path="/trips/:tripId" element={<TripPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
