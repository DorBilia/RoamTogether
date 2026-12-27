import { Router } from "express";
import { createExpenseDTO, updateExpenseDTO } from "./DTO/expenses.js";

export const expensesRouter = Router();

expensesRouter.get("/api/trips/:tripId/expenses", (req, res) => {
    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

expensesRouter.post("/api/trips/:tripId/expenses", (req, res) => {
    const parsed = createExpenseDTO.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    }

    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

expensesRouter.put("/api/trips/:tripId/expenses/:expenseId", (req, res) => {
    const parsed = updateExpenseDTO.safeParse(req.body);
    if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    }

    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

expensesRouter.delete("/api/trips/:tripId/expenses/:expenseId", (req, res) => {
    // TODO: connect controller
    return res.status(501).json({ message: "Not implemented" });
});

export default expensesRouter;
