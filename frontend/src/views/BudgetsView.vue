<script setup>
import { ref, onMounted } from "vue";
import { requeteAPI } from "../api";
import MessageAlerte from "../components/MessageAlerte.vue";

const budgets = ref([]);
const categories = ref([]);
const erreur = ref("");
const message = ref("");

const formulaire = ref({
    id: null,
    categorie_id: "",
    montant_limite: "",
    mois: new Date().getMonth() + 1,
    annee: new Date().getFullYear()
});

// Charger les budgets et les catégories
async function chargerDonnees() {
    try {
        const [repBudgets, repCategories] = await Promise.all([
            requeteAPI("/budgets"),
            requeteAPI("/categories")
        ]);

        if (!repBudgets.ok || !repCategories.ok) {
            throw new Error("Impossible de charger les données.");
        }

        budgets.value = await repBudgets.json();

        const toutesCategories = await repCategories.json();
        categories.value = toutesCategories.filter(
            (categorie) => categorie.type === "depense"
        );
    } catch (err) {
        erreur.value = err.message;
    }
}

// Ajouter ou modifier un budget
async function enregistrerBudget() {
    erreur.value = "";
    message.value = "";

    const modification = formulaire.value.id !== null;

    const url = modification
        ? `/budgets/${formulaire.value.id}`
        : "/budgets";

    try {
        const reponse = await requeteAPI(url, {
            method: modification ? "PUT" : "POST",
            body: JSON.stringify({
                categorie_id: Number(formulaire.value.categorie_id),
                montant_limite: Number(formulaire.value.montant_limite),
                mois: Number(formulaire.value.mois),
                annee: Number(formulaire.value.annee)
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

// Préparer la modification
function modifierBudget(budget) {
    formulaire.value = {
        id: budget.id,
        categorie_id: budget.categorie_id,
        montant_limite: budget.montant_limite,
        mois: budget.mois,
        annee: budget.annee
    };
}

// Réinitialiser le formulaire
function annulerModification() {
    formulaire.value = {
        id: null,
        categorie_id: "",
        montant_limite: "",
        mois: new Date().getMonth() + 1,
        annee: new Date().getFullYear()
    };
}

// Supprimer un budget
async function supprimerBudget(id) {
    if (!confirm("Supprimer ce budget ?")) return;

    erreur.value = "";
    message.value = "";

    try {
        const reponse = await requeteAPI(`/budgets/${id}`, {
            method: "DELETE"
        });

        if (!reponse.ok) {
            throw new Error("Impossible de supprimer le budget.");
        }

        message.value = "Budget supprimé.";
        await chargerDonnees();
    } catch (err) {
        erreur.value = err.message;
    }
}

onMounted(chargerDonnees);
</script>

<template>
    <div>
        <h2>Mes budgets mensuels</h2>

        <MessageAlerte :texte="erreur" type="erreur" />
        <MessageAlerte :texte="message" type="succes" />

        <section>
            <h3>{{ formulaire.id ? "Modifier un budget" : "Ajouter un budget" }}</h3>

            <form @submit.prevent="enregistrerBudget">
                <label>Catégorie de dépense</label>
                <select v-model="formulaire.categorie_id" required>
                    <option value="">Choisir une catégorie</option>
                    <option
                        v-for="categorie in categories"
                        :key="categorie.id"
                        :value="categorie.id"
                    >
                        {{ categorie.nom }}
                    </option>
                </select>

                <label>Montant limite ($)</label>
                <input
                    v-model="formulaire.montant_limite"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                />

                <label>Mois</label>
                <select v-model="formulaire.mois">
                    <option v-for="mois in 12" :key="mois" :value="mois">
                        {{ mois }}
                    </option>
                </select>

                <label>Année</label>
                <input
                    v-model="formulaire.annee"
                    type="number"
                    min="2000"
                    max="2100"
                    required
                />

                <button type="submit">
                    {{ formulaire.id ? "Enregistrer" : "Ajouter le budget" }}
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

        <section>
            <h3>Liste des budgets</h3>

            <p v-if="budgets.length === 0">
                Aucun budget pour le moment.
            </p>

            <div v-else class="tableau">
                <table>
                    <thead>
                        <tr>
                            <th>Catégorie</th>
                            <th>Montant limite</th>
                            <th>Mois</th>
                            <th>Année</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="budget in budgets" :key="budget.id">
                            <td>{{ budget.categorie }}</td>
                            <td>{{ Number(budget.montant_limite).toFixed(2) }} $</td>
                            <td>{{ budget.mois }}</td>
                            <td>{{ budget.annee }}</td>
                            <td>
                                <button @click="modifierBudget(budget)">
                                    Modifier
                                </button>

                                <button
                                    class="supprimer"
                                    @click="supprimerBudget(budget.id)"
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