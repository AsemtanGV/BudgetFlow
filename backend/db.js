const mysql = require("mysql2");
require("dotenv").config();

// Connexion à la base de données MySQL
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

// Vérifier la connexion
db.connect((err) => {
    if (err) {
        console.log("Erreur de connexion MySQL :", err.message);
    } else {
        console.log("Connexion MySQL réussie !");
    }
});

module.exports = db;