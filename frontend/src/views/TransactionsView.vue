<script setup>
import { ref, onMounted } from "vue";

const transactions = ref([]);
const categories = ref([]);
const erreur = ref("");
const message = ref("");

const formulaire = ref({
    id: null,
    montant: "",
    categorie_id: "",
    description: "",
    date_transaction: new Date().toLocaleDateString("en-CA")
});

const nouvelleCategorie = ref({
    nom: "",
    type: "depense"
});

const API = "http://localhost:3000/api";

function headers() {
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
    };
}

// Charger les transactions et les catégories
async function chargerDonnees() {
    try {
        const [repTransactions, repCategories] = await Promise.all([
            fetch(`${API}/transactions`, { headers: headers() }),
            fetch(`${API}/categories`, { headers: headers() })
        ]);

        if (!repTransactions.ok || !repCategories.ok) {
            throw new Error("Erreur lors du chargement.");
        }

        transactions.value = await repTransactions.json();
        categories.value = await repCategories.json();
    } catch (err) {
        erreur.value = err.message;
    }
}

// Ajouter ou modifier une transaction
async function enregistrerTransaction() {
    erreur.value = "";
    message.value = "";

    const modification = formulaire.value.id !== null;

    const url = modification
        ? `${API}/transactions/${formulaire.value.id}`
        : `${API}/transactions`;

    const methode = modification ? "PUT" : "POST";

    try {
        const reponse = await fetch(url, {
            method: methode,
            headers: headers(),
            body: JSON.stringify({
                montant: Number(formulaire.value.montant),
                categorie_id: Number(formulaire.value.categorie_id),
                description: formulaire.value.description,
                date_transaction: formulaire.value.date_transaction
            })
        });

        const donnees = await reponse.json();

        if (!reponse.ok) {
            throw new Error(donnees.message || "Erreur.");
        }

        message.value = donnees.message;
        annulerModification();
        await chargerDonnees();
    } catch (err) {
        erreur.value = err.message;
    }
}

// Remplir le formulaire pour modifier une transaction
function modifierTransaction(transaction) {
    formulaire.value = {
        id: transaction.id,
        montant: transaction.montant,
        categorie_id: transaction.categorie_id,
        description: transaction.description || "",
        date_transaction: transaction.date_transaction.slice(0, 10)
    };
}

// Réinitialiser le formulaire
function annulerModification() {
    formulaire.value = {
        id: null,
        montant: "",
        categorie_id: "",
        description: "",
        date_transaction: new Date().toLocaleDateString("en-CA")
    };
}

// Supprimer une transaction
async function supprimerTransaction(id) {
    if (!confirm("Supprimer cette transaction ?")) return;

    try {
        const reponse = await fetch(`${API}/transactions/${id}`, {
            method: "DELETE",
            headers: headers()
        });

        if (!reponse.ok) {
            throw new Error("Impossible de supprimer la transaction.");
        }

        message.value = "Transaction supprimée.";
        await chargerDonnees();
    } catch (err) {
        erreur.value = err.message;
    }
}

// Ajouter une catégorie
async function ajouterCategorie() {
    erreur.value = "";
    message.value = "";

    try {
        const reponse = await fetch(`${API}/categories`, {
            method: "POST",
            headers: headers(),
            body: JSON.stringify(nouvelleCategorie.value)
        });

        const donnees = await reponse.json();

        if (!reponse.ok) {
            throw new Error(donnees.message || "Erreur.");
        }

        message.value = "Catégorie ajoutée.";

        nouvelleCategorie.value = {
            nom: "",
            type: "depense"
        };

        await chargerDonnees();
    } catch (err) {
        erreur.value = err.message;
    }
}

onMounted(chargerDonnees);
</script>

<template>
    <div>
        <h2>Gestion des transactions</h2>

        <p v-if="erreur" class="erreur">{{ erreur }}</p>
        <p v-if="message" class="succes">{{ message }}</p>

        <!-- Formulaire des transactions -->
        <section>
            <h3>
                {{ formulaire.id ? "Modifier une transaction" : "Ajouter une transaction" }}
            </h3>

            <form @submit.prevent="enregistrerTransaction">
                <label>Montant ($)</label>
                <input
                    v-model="formulaire.montant"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                />

                <label>Catégorie</label>
                <select v-model="formulaire.categorie_id" required>
                    <option value="">Choisir une catégorie</option>
                    <option
                        v-for="categorie in categories"
                        :key="categorie.id"
                        :value="categorie.id"
                    >
                        {{ categorie.nom }} ({{ categorie.type }})
                    </option>
                </select>

                <label>Description</label>
                <input
                    v-model="formulaire.description"
                    type="text"
                    maxlength="255"
                />

                <label>Date</label>
                <input
                    v-model="formulaire.date_transaction"
                    type="date"
                    required
                />

                <button type="submit">
                    {{ formulaire.id ? "Enregistrer les modifications" : "Ajouter" }}
                </button>

                <button
                    v-if="formulaire.id"
                    type="button"
                    @click="annulerModification"
                >
                    Annuler
                </button>
            </form>
        </section>

        <!-- Formulaire des catégories -->
        <section>
            <h3>Ajouter une catégorie</h3>

            <form @submit.prevent="ajouterCategorie">
                <label>Nom</label>
                <input
                    v-model="nouvelleCategorie.nom"
                    type="text"
                    maxlength="100"
                    required
                />

                <label>Type</label>
                <select v-model="nouvelleCategorie.type">
                    <option value="depense">Dépense</option>
                    <option value="revenu">Revenu</option>
                </select>

                <button type="submit">Ajouter la catégorie</button>
            </form>
        </section>

        <!-- Liste des transactions -->
        <section>
            <h3>Mes transactions</h3>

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
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr
                            v-for="transaction in transactions"
                            :key="transaction.id"
                        >
                            <td>{{ transaction.date_transaction.slice(0, 10) }}</td>
                            <td>{{ transaction.description }}</td>
                            <td>{{ transaction.categorie }}</td>
                            <td>{{ Number(transaction.montant).toFixed(2) }} $</td>
                            <td>
                                <button @click="modifierTransaction(transaction)">
                                    Modifier
                                </button>

                                <button
                                    class="supprimer"
                                    @click="supprimerTransaction(transaction.id)"
                                >
                                    Supprimer
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </div>
</template>

<style scoped>
section {
    background: white;
    padding: 20px;
    margin: 20px 0;
    border-radius: 10px;
}

form {
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-width: 450px;
}

input, select {
    padding: 10px;
    border: 1px solid #ccc;
    border-radius: 5px;
}

button {
    padding: 10px 15px;
    background: #2563eb;
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    margin-right: 5px;
}

.supprimer {
    background: #dc2626;
}

.tableau {
    overflow-x: auto;
}

table {
    width: 100%;
    border-collapse: collapse;
}

th, td {
    padding: 12px;
    border-bottom: 1px solid #ddd;
    text-align: left;
}

.erreur {
    color: #dc2626;
}

.succes {
    color: #16a34a;
}
</style>