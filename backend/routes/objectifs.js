const express = require("express");
const db = require("../db");
const verifierToken = require("../middleware/auth");

const verifierProprietaire = require("../middleware/autorisation");
const router = express.Router();

// Protéger toutes les routes
router.use(verifierToken);

// Consulter les objectifs
router.get("/", (req, res) => {
    db.query(
        "SELECT * FROM objectifs_epargne WHERE utilisateur_id = ?",
        [req.utilisateur.id],
        (err, resultats) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });

            res.json(resultats);
        }
    );
});

// Vérifier les données
function donneesValides(nom, montant_cible, montant_actuel) {
    return (
        typeof nom === "string" &&
        nom.trim().length > 0 &&
        nom.length <= 100 &&
        typeof montant_cible === "number" &&
        Number.isFinite(montant_cible) &&
        montant_cible > 0 &&
        typeof montant_actuel === "number" &&
        Number.isFinite(montant_actuel) &&
        montant_actuel >= 0
    );
}

// Ajouter un objectif
router.post("/", (req, res) => {
    const { nom, montant_cible, montant_actuel, date_limite } = req.body;

    if (!donneesValides(nom, montant_cible, montant_actuel)) {
        return res.status(400).json({ message: "Données invalides" });
    }

    db.query(
        `INSERT INTO objectifs_epargne
         (utilisateur_id, nom, montant_cible, montant_actuel, date_limite)
         VALUES (?, ?, ?, ?, ?)`,
        [req.utilisateur.id, nom.trim(), montant_cible, montant_actuel, date_limite || null],
        (err, resultat) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });

            res.status(201).json({
                message: "Objectif ajouté",
                id: resultat.insertId
            });
        }
    );
});

// Modifier un objectif
router.put("/:id", verifierProprietaire("objectifs_epargne"), (req, res) => {
    const { nom, montant_cible, montant_actuel, date_limite } = req.body;

    if (!donneesValides(nom, montant_cible, montant_actuel)) {
        return res.status(400).json({ message: "Données invalides" });
    }

    db.query(
        `UPDATE objectifs_epargne
         SET nom = ?, montant_cible = ?, montant_actuel = ?, date_limite = ?
         WHERE id = ? AND utilisateur_id = ?`,
        [
            nom.trim(),
            montant_cible,
            montant_actuel,
            date_limite || null,
            req.params.id,
            req.utilisateur.id
        ],
        (err, resultat) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });

            if (resultat.affectedRows === 0) {
                return res.status(404).json({ message: "Objectif introuvable" });
            }

            res.json({ message: "Objectif modifié" });
        }
    );
});

// Supprimer un objectif
router.delete("/:id", verifierProprietaire("objectifs_epargne"), (req, res) => {
    db.query(
        "DELETE FROM objectifs_epargne WHERE id = ? AND utilisateur_id = ?",
        [req.params.id, req.utilisateur.id],
        (err, resultat) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });

            if (resultat.affectedRows === 0) {
                return res.status(404).json({ message: "Objectif introuvable" });
            }

            res.json({ message: "Objectif supprimé" });
        }
    );
});

module.exports = router;
