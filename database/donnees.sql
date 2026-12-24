-- BudgetFlow
-- Données de démonstration

USE budgetflow;

-- Catégories pour les utilisateurs existants
INSERT INTO categories (utilisateur_id, nom, type)
SELECT id, 'Salaire', 'revenu'
FROM utilisateurs;

INSERT INTO categories (utilisateur_id, nom, type)
SELECT id, 'Alimentation', 'depense'
FROM utilisateurs;

INSERT INTO categories (utilisateur_id, nom, type)
SELECT id, 'Transport', 'depense'
FROM utilisateurs;

INSERT INTO categories (utilisateur_id, nom, type)
SELECT id, 'Logement', 'depense'
FROM utilisateurs;

INSERT INTO categories (utilisateur_id, nom, type)
SELECT id, 'Loisirs', 'depense'
FROM utilisateurs;

-- Exemple de paiement récurrent
INSERT INTO paiements
(utilisateur_id, nom, montant, frequence, prochaine_date, actif)
SELECT id, 'Internet', 60.00, 'mensuel', '2027-01-01', 1
FROM utilisateurs;

-- Exemple d'objectif d'épargne
INSERT INTO objectifs_epargne
(utilisateur_id, nom, montant_cible, montant_actuel, date_limite)
SELECT id, 'Voiture', 5000.00, 2000.00, '2027-12-31'
FROM utilisateurs;

-- Exemple de budget mensuel
INSERT INTO budgets
(utilisateur_id, categorie_id, montant_limite, mois, annee)
SELECT utilisateur_id, id, 300.00, 12, 2026
FROM categories
WHERE nom = 'Alimentation';

-- Exemple de revenu
INSERT INTO transactions
(utilisateur_id, categorie_id, montant, description, date_transaction)
SELECT utilisateur_id, id, 2000.00, 'Salaire de décembre', '2026-12-20'
FROM categories
WHERE nom = 'Salaire';

-- Exemple de dépense
INSERT INTO transactions
(utilisateur_id, categorie_id, montant, description, date_transaction)
SELECT utilisateur_id, id, 75.50, 'Épicerie', '2026-12-21'
FROM categories
WHERE nom = 'Alimentation';

-- Compte de démonstration
INSERT INTO utilisateurs
(nom, prenom, email, mot_de_passe)
VALUES
(
    'Demo',
    'BudgetFlow',
    'demo@budgetflow.com',
    '$2b$10$k8etgTi1cgzDPBv5xff/HORlGwi3XJI9aG647hozl0tNFjwBBPUzC'
);