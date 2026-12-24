<script setup>
import { ref, onMounted } from "vue";
import { requeteAPI } from "../api";

const transactions = ref([]);
const categories = ref([]);

const totalRevenus = ref(0);
const totalDepenses = ref(0);
const solde = ref(0);

const erreur = ref("");
const chargement = ref(true);

// Charger les données depuis l'API
async function chargerDashboard() {
    try {
        // Récupérer les transactions et les catégories
        const [repTransactions, repCategories] = await Promise.all([
            requeteAPI("/transactions"),
            requeteAPI("/categories")
        ]);

        if (!repTransactions.ok || !repCategories.ok) {
            throw new Error("Impossible de charger les données.");
        }

        transactions.value = await repTransactions.json();
        categories.value = await repCategories.json();

        // Calculer les revenus et les dépenses
        let revenus = 0;
        let depenses = 0;

        transactions.value.forEach((transaction) => {
            const categorie = categories.value.find(
                (c) => c.id === transaction.categorie_id
            );

            const montant = Number(transaction.montant);

            if (categorie?.type === "revenu") {
                revenus += montant;
            } else if (categorie?.type === "depense") {
                depenses += montant;
            }
        });

        totalRevenus.value = revenus;
        totalDepenses.value = depenses;
        solde.value = revenus - depenses;

    } catch (err) {
        erreur.value = err.message;
    } finally {
        chargement.value = false;
    }
}

onMounted(chargerDashboard);

// Afficher les montants en dollars
function formatMontant(montant) {
    return Number(montant).toFixed(2) + " $";
}
</script>

<template>
    <div>
        <h2>Tableau de bord</h2>

        <p v-if="chargement">Chargement des données...</p>

        <p v-else-if="erreur" class="erreur">
            {{ erreur }}
        </p>

        <div v-else>
            <div class="cartes">
                <div class="carte revenus">
                    <h3>Total des revenus</h3>
                    <p>{{ formatMontant(totalRevenus) }}</p>
                </div>

                <div class="carte depenses">
                    <h3>Total des dépenses</h3>
                    <p>{{ formatMontant(totalDepenses) }}</p>
                </div>

                <div class="carte solde">
                    <h3>Solde disponible</h3>
                    <p>{{ formatMontant(solde) }}</p>
                </div>
            </div>

            <h3>Transactions récentes</h3>

            <p v-if="transactions.length === 0">
                Aucune transaction pour le moment.
            </p>

            <div v-else class="tableau">
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Description</th>
                            <th>Catégorie</th>
                            <th>Montant</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr
                            v-for="transaction in transactions.slice(0, 5)"
                            :key="transaction.id"
                        >
                            <td>
                                {{ transaction.date_transaction?.slice(0, 10) }}
                            </td>
                            <td>{{ transaction.description }}</td>
                            <td>{{ transaction.categorie }}</td>
                            <td>{{ formatMontant(transaction.montant) }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>

<style scoped>
.cartes {
    display: flex;
    gap: 20px;
    flex-wrap: wrap;
    margin: 25px 0;
}

.carte {
    flex: 1;
    min-width: 180px;
    padding: 20px;
    border-radius: 10px;
    color: white;
}

.carte h3 {
    margin-top: 0;
}

.carte p {
    font-size: 26px;
    font-weight: bold;
}

.revenus {
    background: #16a34a;
}

.depenses {
    background: #dc2626;
}

.solde {
    background: #2563eb;
}

.tableau {
    overflow-x: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
    background: white;
}

th, td {
    padding: 12px;
    border-bottom: 1px solid #ddd;
    text-align: left;
}

th {
    background: #e5e7eb;
}

.erreur {
    color: red;
}
</style>