const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();

// Permettre au frontend Vue.js de communiquer avec le backend
app.use(cors());

// Permettre de recevoir des données JSON
app.use(express.json());

// Route pour vérifier que le serveur fonctionne
app.get("/", (req, res) => {
    res.json({ message: "Bienvenue sur l'API BudgetFlow !" });
});

const PORT = 3000;

// Démarrer le serveur
app.listen(PORT, () => {
    console.log(`Serveur BudgetFlow démarré sur le port ${PORT}`);
});