<script setup>
import { useRouter, useRoute } from "vue-router";

const router = useRouter();
const route = useRoute();

// Déconnexion
function deconnexion() {
    localStorage.removeItem("token");
    router.push("/connexion");
}
</script>

<template>
    <div>
        <!-- En-tête -->
        <header>
            <h1>💰 BudgetFlow</h1>

            <!-- Menu visible uniquement après connexion -->
            <nav v-if="!['/connexion', '/inscription'].includes(route.path)">
                <router-link to="/dashboard">
                    Tableau de bord
                </router-link>

                <router-link to="/transactions">
                    Transactions
                </router-link>

                <router-link to="/budgets">
                    Budgets
                </router-link>

                <router-link to="/paiements">
                    Paiements
                </router-link>

                <router-link to="/objectifs">
                    Objectifs d'épargne
                </router-link>

                <button @click="deconnexion">
                    Déconnexion
                </button>
            </nav>
        </header>

        <!-- Affichage des pages -->
        <main>
            <router-view />
        </main>
    </div>
</template>

<style>
/* Style général */
body {
    margin: 0;
    font-family: Arial, sans-serif;
    background-color: #f4f6f9;
    color: #333;
}

/* En-tête */
header {
    background-color: #2563eb;
    color: white;
    padding: 20px;
}

header h1 {
    margin: 0 0 15px;
}

/* Navigation */
nav {
    display: flex;
    gap: 20px;
    align-items: center;
    flex-wrap: wrap;
}

nav a {
    color: white;
    text-decoration: none;
    font-weight: bold;
}

nav a:hover {
    text-decoration: underline;
}

/* Bouton */
nav button {
    background-color: white;
    color: #2563eb;
    border: none;
    padding: 10px 15px;
    border-radius: 5px;
    cursor: pointer;
}

/* Contenu */
main {
    padding: 25px;
}
</style>