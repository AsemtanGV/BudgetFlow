const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const authRoutes = require("./routes/auth");
const verifierToken = require("./middleware/auth");

const categoriesRoutes = require("./routes/categories");
const transactionsRoutes = require("./routes/transactions");

const app = express();

app.use(cors());
app.use(express.json());

// Route d'accueil
app.get("/", (req, res) => {
    res.json({ message: "Bienvenue sur l'API BudgetFlow !" });
});

// Routes d'authentification
app.use("/api/auth", authRoutes);

// Routes des catégories et transactions
app.use("/api/categories", categoriesRoutes);
app.use("/api/transactions", transactionsRoutes);

// Route protégée
app.get("/api/profil", verifierToken, (req, res) => {
    res.json({
        message: "Accès autorisé !",
        utilisateur_id: req.utilisateur.id
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Serveur BudgetFlow démarré sur le port ${PORT}`);
});