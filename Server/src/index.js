import express from "express";
import { sequelize } from "./models/database.js";
import { seedItemTypes } from "./models/items.js";
import { authRouter } from "./routes/auth.js";
import { tripsRouter } from "./routes/trips.js";
import { usersRouter } from "./routes/users.js";
import { itemsRouter } from "./routes/items.js";
import { expensesRouter } from "./routes/expenses.js";
import { proposalsRouter } from "./routes/proposals.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
    res.send("This is our server");
});

app.use(authRouter);
app.use(tripsRouter);
app.use(usersRouter);
app.use(itemsRouter);
app.use(expensesRouter);
app.use(proposalsRouter);

app.use((req, res) => {
    res.status(404).json({ error: "Route not found" });
});

app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    const status = err.status || 500;
    if (status >= 500) {
        console.error(err);
    }
    res.status(status).json({ error: status === 500 ? "Internal Server Error" : err.message });
});

try {
    await sequelize.authenticate();
    await sequelize.sync();
    await seedItemTypes();
    app.listen(PORT, () => {
        console.log(`Server listening on http://localhost:${PORT}`);
    });
} catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
}
