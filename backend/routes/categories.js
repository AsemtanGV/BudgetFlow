const express = require("express");
const db = require("../db");
const verifierToken = require("../middleware/auth");

const verifierProprietaire = require("../middleware/autorisation");
const { erreur } = require("../utils/reponses");
const router = express.Router();

// Toutes les routes nécessitent une connexion
router.use(verifierToken);

// Consulter les catégories
router.get("/", (req, res) => {
    db.query(
        "SELECT * FROM categories WHERE utilisateur_id = ?",
        [req.utilisateur.id],
        (err, resultats) => {
            if (err) {
                return res.status(500).json({ message: "Erreur serveur" });
            }

            res.json(resultats);
        }
    );
});

// Ajouter une catégorie
router.post("/", (req, res) => {
    const { nom, type } = req.body;

    const erreurs = {};

    if (typeof nom !== "string" || !nom.trim() || nom.length > 100) {
        erreurs.nom = "Le nom doit contenir entre 1 et 100 caractères.";
    }

    if (!["revenu", "depense"].includes(type)) {
        erreurs.type = "Le type doit être revenu ou depense.";
    }

    if (Object.keys(erreurs).length > 0) {
        return erreur(res, 400, "Données invalides", erreurs);
    }

    db.query(
        "INSERT INTO categories (utilisateur_id, nom, type) VALUES (?, ?, ?)",
        [req.utilisateur.id, nom.trim(), type],
        (err, resultat) => {
            if (err) {
                return res.status(500).json({ message: "Erreur serveur" });
            }

            res.status(201).json({
                message: "Catégorie ajoutée",
                id: resultat.insertId
            });
        }
    );
});

// Modifier une catégorie
router.put("/:id", verifierProprietaire("categories"), (req, res) => {
    const { nom, type } = req.body;

    const erreurs = {};

    if (typeof nom !== "string" || !nom.trim() || nom.length > 100) {
        erreurs.nom = "Le nom doit contenir entre 1 et 100 caractères.";
    }

    if (!["revenu", "depense"].includes(type)) {
        erreurs.type = "Le type doit être revenu ou depense.";
    }

    if (Object.keys(erreurs).length > 0) {
        return erreur(res, 400, "Données invalides", erreurs);
    }

    db.query(
        "UPDATE categories SET nom = ?, type = ? WHERE id = ? AND utilisateur_id = ?",
        [nom.trim(), type, req.params.id, req.utilisateur.id],
        (err, resultat) => {
            if (err) {
                return res.status(500).json({ message: "Erreur serveur" });
            }

            if (resultat.affectedRows === 0) {
                return res.status(404).json({ message: "Catégorie introuvable" });
            }

            res.json({ message: "Catégorie modifiée" });
        }
    );
});

// Supprimer une catégorie
router.delete("/:id", verifierProprietaire("categories"), (req, res) => {
    db.query(
        "DELETE FROM categories WHERE id = ? AND utilisateur_id = ?",
        [req.params.id, req.utilisateur.id],
        (err, resultat) => {
            if (err) {
                if (err.code === "ER_ROW_IS_REFERENCED_2") {
                    return res.status(409).json({
                        message: "Cette catégorie est utilisée."
                    });
                }

                return res.status(500).json({ message: "Erreur serveur" });
            }

            if (resultat.affectedRows === 0) {
                return res.status(404).json({ message: "Catégorie introuvable" });
            }

            res.json({ message: "Catégorie supprimée" });
        }
    );
});

module.exports = router;


