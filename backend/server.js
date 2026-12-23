const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");
const authRoutes = require("./routes/auth");
const verifierToken = require("./middleware/auth");

const app = express();

app.use(cors());
app.use(express.json());

// Route d'accueil
app.get("/", (req, res) => {
    res.json({ message: "Bienvenue sur l'API BudgetFlow !" });
});

// Routes d'inscription et de connexion
app.use("/api/auth", authRoutes);

// Exemple de route protégée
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