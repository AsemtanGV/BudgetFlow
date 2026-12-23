const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();

// Inscription
router.post("/inscription", async (req, res) => {
    const { nom, prenom, email, mot_de_passe } = req.body;

    // Vérification des données
    if (
        typeof nom !== "string" ||
        typeof prenom !== "string" ||
        typeof email !== "string" ||
        typeof mot_de_passe !== "string" ||
        !nom.trim() ||
        !prenom.trim() ||
        !email.trim() ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        mot_de_passe.length < 8 ||
        nom.length > 100 ||
        prenom.length > 100 ||
        email.length > 150 ||
        mot_de_passe.length > 72
    ) {
        return res.status(400).json({
            message: "Informations invalides. Le mot de passe doit contenir entre 8 et 72 caractères."
        });
    }

    try {
        const hash = await bcrypt.hash(mot_de_passe, 10);

        db.query(
            "INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe) VALUES (?, ?, ?, ?)",
            [nom.trim(), prenom.trim(), email.trim().toLowerCase(), hash],
            (err) => {
                if (err) {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).json({
                            message: "Cette adresse courriel est déjà utilisée."
                        });
                    }

                    console.error(err);
                    return res.status(500).json({
                        message: "Erreur du serveur."
                    });
                }

                res.status(201).json({
                    message: "Compte créé avec succès !"
                });
            }
        );
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Erreur du serveur." });
    }
});

// Connexion
router.post("/connexion", (req, res) => {
    const { email, mot_de_passe } = req.body;

    if (
        typeof email !== "string" ||
        typeof mot_de_passe !== "string" ||
        !email.trim() ||
        !mot_de_passe
    ) {
        return res.status(400).json({
            message: "Courriel et mot de passe obligatoires."
        });
    }

    db.query(
        "SELECT * FROM utilisateurs WHERE email = ?",
        [email.trim().toLowerCase()],
        async (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: "Erreur du serveur."
                });
            }

            if (results.length === 0) {
                return res.status(401).json({
                    message: "Identifiants incorrects."
                });
            }

            const utilisateur = results[0];

            try {
                const valide = await bcrypt.compare(
                    mot_de_passe,
                    utilisateur.mot_de_passe
                );

                if (!valide) {
                    return res.status(401).json({
                        message: "Identifiants incorrects."
                    });
                }

                const token = jwt.sign(
                    { id: utilisateur.id },
                    process.env.JWT_SECRET,
                    { expiresIn: "2h" }
                );

                res.json({
                    message: "Connexion réussie !",
                    token
                });
            } catch (err) {
                console.error(err);
                res.status(500).json({
                    message: "Erreur du serveur."
                });
            }
        }
    );
});

module.exports = router;