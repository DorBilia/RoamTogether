import express from "express";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
    res.send("This is our server");
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: "Internal Server Error" });
});

app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});
