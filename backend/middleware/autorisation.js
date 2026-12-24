const db = require("../db");

// Vérifier si une donnée appartient à l'utilisateur connecté
function verifierProprietaire(table) {
    const tablesAutorisees = [
        "categories",
        "transactions",
        "budgets",
        "paiements",
        "objectifs_epargne"
    ];

    return (req, res, next) => {
        if (!tablesAutorisees.includes(table)) {
            return res.status(500).json({
                message: "Configuration invalide."
            });
        }

        const id = req.params.id;
        const utilisateurId = req.utilisateur.id;

        db.query(
            `SELECT utilisateur_id FROM ${table} WHERE id = ?`,
            [id],
            (err, resultats) => {
                if (err) {
                    return res.status(500).json({
                        message: "Erreur serveur."
                    });
                }

                if (resultats.length === 0) {
                    return res.status(404).json({
                        message: "Donnée introuvable."
                    });
                }

                if (resultats[0].utilisateur_id !== utilisateurId) {
                    return res.status(403).json({
                        message: "Accès interdit. Cette donnée ne vous appartient pas."
                    });
                }

                next();
            }
        );
    };
}

module.exports = verifierProprietaire;