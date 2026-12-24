const express = require("express");
const db = require("../db");
const verifierToken = require("../middleware/auth");

const verifierProprietaire = require("../middleware/autorisation");
const router = express.Router();

router.use(verifierToken);

// Consulter les budgets
router.get("/", (req, res) => {
    db.query(
        `SELECT b.*, c.nom AS categorie
         FROM budgets b
         JOIN categories c ON b.categorie_id = c.id
         WHERE b.utilisateur_id = ?`,
        [req.utilisateur.id],
        (err, resultats) => {
            if (err) {
                return res.status(500).json({ message: "Erreur serveur" });
            }

            res.json(resultats);
        }
    );
});

// Vérifier les données
function donneesValides(montant_limite, mois, annee, categorie_id) {
    return (
        typeof montant_limite === "number" &&
        Number.isFinite(montant_limite) &&
        montant_limite > 0 &&
        Number.isInteger(mois) &&
        mois >= 1 &&
        mois <= 12 &&
        Number.isInteger(annee) &&
        annee >= 2000 &&
        annee <= 2100 &&
        Number.isInteger(categorie_id) &&
        categorie_id > 0
    );
}

// Ajouter un budget
router.post("/", (req, res) => {
    const { montant_limite, mois, annee, categorie_id } = req.body;

    if (!donneesValides(montant_limite, mois, annee, categorie_id)) {
        return res.status(400).json({ message: "Données invalides" });
    }

    db.query(
        "SELECT id FROM categories WHERE id = ? AND utilisateur_id = ? AND type = 'depense'",
        [categorie_id, req.utilisateur.id],
        (err, categories) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });

            if (categories.length === 0) {
                return res.status(400).json({ message: "Catégorie de dépense invalide" });
            }

            db.query(
                `INSERT INTO budgets
                 (utilisateur_id, categorie_id, montant_limite, mois, annee)
                 VALUES (?, ?, ?, ?, ?)`,
                [req.utilisateur.id, categorie_id, montant_limite, mois, annee],
                (err, resultat) => {
                    if (err) return res.status(500).json({ message: "Erreur serveur" });

                    res.status(201).json({
                        message: "Budget ajouté",
                        id: resultat.insertId
                    });
                }
            );
        }
    );
});

// Modifier un budget
router.put("/:id", verifierProprietaire("budgets"), (req, res) => {
    const { montant_limite, mois, annee, categorie_id } = req.body;

    if (!donneesValides(montant_limite, mois, annee, categorie_id)) {
        return res.status(400).json({ message: "Données invalides" });
    }

    db.query(
        "SELECT id FROM categories WHERE id = ? AND utilisateur_id = ? AND type = 'depense'",
        [categorie_id, req.utilisateur.id],
        (err, categories) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });

            if (categories.length === 0) {
                return res.status(400).json({ message: "Catégorie de dépense invalide" });
            }

            db.query(
                `UPDATE budgets
                 SET montant_limite = ?, mois = ?, annee = ?, categorie_id = ?
                 WHERE id = ? AND utilisateur_id = ?`,
                [
                    montant_limite,
                    mois,
                    annee,
                    categorie_id,
                    req.params.id,
                    req.utilisateur.id
                ],
                (err, resultat) => {
                    if (err) return res.status(500).json({ message: "Erreur serveur" });

                    if (resultat.affectedRows === 0) {
                        return res.status(404).json({ message: "Budget introuvable" });
                    }

                    res.json({ message: "Budget modifié" });
                }
            );
        }
    );
});

// Supprimer un budget
router.delete("/:id", verifierProprietaire("budgets"), (req, res) => {
    db.query(
        "DELETE FROM budgets WHERE id = ? AND utilisateur_id = ?",
        [req.params.id, req.utilisateur.id],
        (err, resultat) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });

            if (resultat.affectedRows === 0) {
                return res.status(404).json({ message: "Budget introuvable" });
            }

            res.json({ message: "Budget supprimé" });
        }
    );
});

module.exports = router;
