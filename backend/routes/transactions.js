const express = require("express");
const db = require("../db");
const verifierToken = require("../middleware/auth");

const verifierProprietaire = require("../middleware/autorisation");
const router = express.Router();

router.use(verifierToken);

// Consulter les transactions
router.get("/", (req, res) => {
    db.query(
        `SELECT t.*, c.nom AS categorie
         FROM transactions t
         JOIN categories c ON t.categorie_id = c.id
         WHERE t.utilisateur_id = ?
         ORDER BY t.date_transaction DESC`,
        [req.utilisateur.id],
        (err, resultats) => {
            if (err) {
                return res.status(500).json({ message: "Erreur serveur" });
            }

            res.json(resultats);
        }
    );
});

// Vérifier les données d'une transaction
function donneesValides(montant, categorie_id, date_transaction) {
    return (
        typeof montant === "number" &&
        Number.isFinite(montant) &&
        montant > 0 &&
        Number.isInteger(categorie_id) &&
        categorie_id > 0 &&
        typeof date_transaction === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(date_transaction) &&
        !Number.isNaN(Date.parse(date_transaction))
    );
}

// Ajouter une transaction
router.post("/", (req, res) => {
    const { montant, categorie_id, description, date_transaction } = req.body;

    if (
        !donneesValides(montant, categorie_id, date_transaction) ||
        (description != null &&
            (typeof description !== "string" || description.length > 255))
    ) {
        return res.status(400).json({ message: "Données invalides" });
    }

    // Vérifier que la catégorie appartient à l'utilisateur
    db.query(
        "SELECT id FROM categories WHERE id = ? AND utilisateur_id = ?",
        [categorie_id, req.utilisateur.id],
        (err, categories) => {
            if (err) {
                return res.status(500).json({ message: "Erreur serveur" });
            }

            if (categories.length === 0) {
                return res.status(400).json({ message: "Catégorie invalide" });
            }

            db.query(
                `INSERT INTO transactions
                (utilisateur_id, categorie_id, montant, description, date_transaction)
                VALUES (?, ?, ?, ?, ?)`,
                [
                    req.utilisateur.id,
                    categorie_id,
                    montant,
                    description || "",
                    date_transaction
                ],
                (err, resultat) => {
                    if (err) {
                        return res.status(500).json({ message: "Erreur serveur" });
                    }

                    res.status(201).json({
                        message: "Transaction ajoutée",
                        id: resultat.insertId
                    });
                }
            );
        }
    );
});

// Modifier une transaction
router.put("/:id", verifierProprietaire("transactions"), (req, res) => {
    const { montant, categorie_id, description, date_transaction } = req.body;

    if (
        !donneesValides(montant, categorie_id, date_transaction) ||
        (description != null &&
            (typeof description !== "string" || description.length > 255))
    ) {
        return res.status(400).json({ message: "Données invalides" });
    }

    db.query(
        "SELECT id FROM categories WHERE id = ? AND utilisateur_id = ?",
        [categorie_id, req.utilisateur.id],
        (err, categories) => {
            if (err) {
                return res.status(500).json({ message: "Erreur serveur" });
            }

            if (categories.length === 0) {
                return res.status(400).json({ message: "Catégorie invalide" });
            }

            db.query(
                `UPDATE transactions
                 SET montant = ?, categorie_id = ?, description = ?, date_transaction = ?
                 WHERE id = ? AND utilisateur_id = ?`,
                [
                    montant,
                    categorie_id,
                    description || null,
                    date_transaction,
                    req.params.id,
                    req.utilisateur.id
                ],
                (err, resultat) => {
                    if (err) {
                        return res.status(500).json({ message: "Erreur serveur" });
                    }

                    if (resultat.affectedRows === 0) {
                        return res.status(404).json({ message: "Transaction introuvable" });
                    }

                    res.json({ message: "Transaction modifiée" });
                }
            );
        }
    );
});

// Supprimer une transaction
router.delete("/:id", verifierProprietaire("transactions"), (req, res) => {
    db.query(
        "DELETE FROM transactions WHERE id = ? AND utilisateur_id = ?",
        [req.params.id, req.utilisateur.id],
        (err, resultat) => {
            if (err) {
                return res.status(500).json({ message: "Erreur serveur" });
            }

            if (resultat.affectedRows === 0) {
                return res.status(404).json({ message: "Transaction introuvable" });
            }

            res.json({ message: "Transaction supprimée" });
        }
    );
});

module.exports = router;
