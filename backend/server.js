const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Connexion à la base de données MySQL
const db = require("./db");

const authRoutes = require("./routes/auth");
const categoriesRoutes = require("./routes/categories");
const transactionsRoutes = require("./routes/transactions");
const budgetsRoutes = require("./routes/budgets");
const paiementsRoutes = require("./routes/paiements");
const objectifsRoutes = require("./routes/objectifs");

const verifierToken = require("./middleware/auth");

app.use(cors());
app.use(express.json());

// Route d'accueil
app.get("/", (req, res) => {
    res.json({
        message: "Bienvenue sur l'API BudgetFlow !"
    });
});

// Routes d'authentification
app.use("/api/auth", authRoutes);

// Routes des catégories
app.use("/api/categories", categoriesRoutes);

// Routes des transactions
app.use("/api/transactions", transactionsRoutes);

// Routes des budgets mensuels
app.use("/api/budgets", budgetsRoutes);

// Routes des paiements récurrents
app.use("/api/paiements", paiementsRoutes);

// Routes des objectifs d'epargnes
app.use("/api/objectifs", objectifsRoutes);

// Route protégée pour vérifier l'utilisateur connecté
app.get("/api/profil", verifierToken, (req, res) => {
    res.json({
        message: "Accès autorisé !",
        utilisateur_id: req.utilisateur.id
    });
});

const PORT = 3000;

// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`Serveur BudgetFlow démarré sur le port ${PORT}`);
});