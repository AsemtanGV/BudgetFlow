const express = require("express");
const db = require("../db");
const verifierToken = require("../middleware/auth");

const verifierProprietaire = require("../middleware/autorisation");
const router = express.Router();

router.use(verifierToken);

// Consulter les paiements
router.get("/", (req, res) => {
    db.query(
        "SELECT * FROM paiements WHERE utilisateur_id = ? ORDER BY prochaine_date",
        [req.utilisateur.id],
        (err, resultats) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });

            res.json(resultats);
        }
    );
});

// Vérifier les données
function donneesValides(nom, montant, frequence, prochaine_date, actif) {
    return (
        typeof nom === "string" &&
        nom.trim().length > 0 &&
        nom.length <= 100 &&
        typeof montant === "number" &&
        Number.isFinite(montant) &&
        montant > 0 &&
        ["mensuel", "hebdomadaire", "annuel"].includes(frequence) &&
        typeof prochaine_date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(prochaine_date) &&
        !Number.isNaN(Date.parse(prochaine_date)) &&
        (actif === 0 || actif === 1)
    );
}

// Ajouter un paiement
router.post("/", (req, res) => {
    const { nom, montant, frequence, prochaine_date, actif } = req.body;

    if (!donneesValides(nom, montant, frequence, prochaine_date, actif)) {
        return res.status(400).json({ message: "Données invalides" });
    }

    db.query(
        `INSERT INTO paiements
         (utilisateur_id, nom, montant, frequence, prochaine_date, actif)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [req.utilisateur.id, nom.trim(), montant, frequence, prochaine_date, actif],
        (err, resultat) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });

            res.status(201).json({
                message: "Paiement ajouté",
                id: resultat.insertId
            });
        }
    );
});

// Modifier un paiement
router.put("/:id", verifierProprietaire("paiements"), (req, res) => {
    const { nom, montant, frequence, prochaine_date, actif } = req.body;

    if (!donneesValides(nom, montant, frequence, prochaine_date, actif)) {
        return res.status(400).json({ message: "Données invalides" });
    }

    db.query(
        `UPDATE paiements
         SET nom = ?, montant = ?, frequence = ?, prochaine_date = ?, actif = ?
         WHERE id = ? AND utilisateur_id = ?`,
        [
            nom.trim(),
            montant,
            frequence,
            prochaine_date,
            actif,
            req.params.id,
            req.utilisateur.id
        ],
        (err, resultat) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });

            if (resultat.affectedRows === 0) {
                return res.status(404).json({ message: "Paiement introuvable" });
            }

            res.json({ message: "Paiement modifié" });
        }
    );
});

// Supprimer un paiement
router.delete("/:id", verifierProprietaire("paiements"), (req, res) => {
    db.query(
        "DELETE FROM paiements WHERE id = ? AND utilisateur_id = ?",
        [req.params.id, req.utilisateur.id],
        (err, resultat) => {
            if (err) return res.status(500).json({ message: "Erreur serveur" });

            if (resultat.affectedRows === 0) {
                return res.status(404).json({ message: "Paiement introuvable" });
            }

            res.json({ message: "Paiement supprimé" });
        }
    );
});

module.exports = router;
