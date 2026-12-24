# BudgetFlow

## Auteur
Asemtan George Vincent

## Description du projet
BudgetFlow est une application web de gestion de budget personnel.

Elle permet aux utilisateurs de suivre leurs revenus et leurs dépenses, de gérer leurs budgets mensuels et de mieux organiser leurs finances personnelles.

## Fonctionnalités principales
- Inscription et connexion des utilisateurs.
- Ajout, modification et suppression des transactions.
- Gestion des catégories de revenus et de dépenses.
- Tableau de bord affichant les revenus, les dépenses et le solde.
- Création et gestion des budgets mensuels.
- Suivi des paiements récurrents.
- Gestion des objectifs d'épargne avec une barre de progression.
- Protection des données de chaque utilisateur.

## Technologies utilisées
- Vue.js
- Node.js
- Express.js
- MySQL
- API REST
- JWT pour l'authentification

## Installation et exécution

### 1. Prérequis
- Node.js
- XAMPP
- Visual Studio Code

### 2. Configuration de la base de données
1. Ouvrir XAMPP.
2. Démarrer Apache et MySQL.
3. Ouvrir phpMyAdmin : http://localhost/phpmyadmin
4. Créer une base de données nommée `budgetflow`.
5. Importer le fichier `database/schema.sql`.
6. Importer le fichier `database/donnees.sql`.

### 3. Configuration du backend

Ouvrir un terminal dans le dossier `backend`.

Installer les dépendances :

```bash
npm install
```

Créer un fichier `.env` dans le dossier `backend` avec les informations suivantes :

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=budgetflow
PORT=3000
JWT_SECRET=remplacer_par_une_cle_secrete
```

Démarrer le serveur :

```bash
node server.js
```

Le backend sera accessible à l'adresse :

http://localhost:3000

### 4. Configuration du frontend

Ouvrir un deuxième terminal dans le dossier `frontend`.

Installer les dépendances :

```bash
npm install
```

Démarrer l'application :

```bash
npm run dev
```

Ouvrir l'application dans un navigateur :

http://localhost:5173

## Compte de démonstration

Un compte de démonstration est disponible après l'importation de `donnees.sql`.

- **Courriel :** demo@budgetflow.com
- **Mot de passe :** BudgetDemo123!

## Fonctionnalités distinctives

### Objectifs d'épargne
Les utilisateurs peuvent créer des objectifs financiers, définir un montant cible et suivre leur progression grâce à une barre visuelle.

### Paiements récurrents
Les utilisateurs peuvent enregistrer leurs paiements réguliers, comme les abonnements et les factures, et suivre leurs prochaines dates de paiement.

## Utilisation de l'intelligence artificielle
L'utilisation de Microsoft Copilot pendant le développement du projet est décrite dans le fichier `DECLARATION.md`.
