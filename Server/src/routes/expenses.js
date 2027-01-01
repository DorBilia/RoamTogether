import { Router } from "express";
import {
    createExpense,
    deleteExpense,
    getCurrencyRate,
    listExpenses,
    updateExpense,
} from "../controllers/expenses.js";
import { authenticate, requireTripRole } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { createExpenseDTO, updateExpenseDTO } from "./DTO/expenses.js";

export const expensesRouter = Router();

expensesRouter.get("/api/rates/:currency", authenticate, getCurrencyRate);

expensesRouter.get("/api/trips/:tripId/expenses", requireTripRole("Viewer"), listExpenses);
expensesRouter.post("/api/trips/:tripId/expenses", requireTripRole("Editor"), validateBody(createExpenseDTO), createExpense);
expensesRouter.put("/api/trips/:tripId/expenses/:expenseId", requireTripRole("Editor"), validateBody(updateExpenseDTO), updateExpense);
expensesRouter.delete("/api/trips/:tripId/expenses/:expenseId", requireTripRole("Editor"), deleteExpense);

export default expensesRouter;
