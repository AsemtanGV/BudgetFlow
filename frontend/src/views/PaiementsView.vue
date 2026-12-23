<script setup>
import { ref, onMounted } from "vue";

const API = "http://localhost:3000/api";

const paiements = ref([]);
const erreur = ref("");
const message = ref("");

const formulaire = ref({
    id: null,
    nom: "",
    montant: "",
    frequence: "mensuel",
    prochaine_date: new Date().toLocaleDateString("en-CA"),
    actif: 1
});

function headers() {
    return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${localStorage.getItem("token")}`
    };
}

// Charger les paiements
async function chargerPaiements() {
    try {
        const reponse = await fetch(`${API}/paiements`, {
            headers: headers()
        });

        if (!reponse.ok) {
            throw new Error("Impossible de charger les paiements.");
        }

        paiements.value = await reponse.json();
    } catch (err) {
        erreur.value = err.message;
    }
}

// Ajouter ou modifier un paiement
async function enregistrerPaiement() {
    erreur.value = "";
    message.value = "";

    const modification = formulaire.value.id !== null;

    const url = modification
        ? `${API}/paiements/${formulaire.value.id}`
        : `${API}/paiements`;

    try {
        const reponse = await fetch(url, {
            method: modification ? "PUT" : "POST",
            headers: headers(),
            body: JSON.stringify({
                nom: formulaire.value.nom,
                montant: Number(formulaire.value.montant),
                frequence: formulaire.value.frequence,
                prochaine_date: formulaire.value.prochaine_date,
                actif: Number(formulaire.value.actif)
            })
        });

        const donnees = await reponse.json();

        if (!reponse.ok) {
            throw new Error(donnees.message || "Erreur.");
        }

        message.value = donnees.message;
        annulerModification();
        await chargerPaiements();
    } catch (err) {
        erreur.value = err.message;
    }
}

// Préparer la modification
function modifierPaiement(paiement) {
    formulaire.value = {
        id: paiement.id,
        nom: paiement.nom,
        montant: paiement.montant,
        frequence: paiement.frequence,
        prochaine_date: paiement.prochaine_date.slice(0, 10),
        actif: paiement.actif
    };
}

// Réinitialiser le formulaire
function annulerModification() {
    formulaire.value = {
        id: null,
        nom: "",
        montant: "",
        frequence: "mensuel",
        prochaine_date: new Date().toLocaleDateString("en-CA"),
        actif: 1
    };
}

// Supprimer un paiement
async function supprimerPaiement(id) {
    if (!confirm("Supprimer ce paiement ?")) return;

    try {
        const reponse = await fetch(`${API}/paiements/${id}`, {
            method: "DELETE",
            headers: headers()
        });

        if (!reponse.ok) {
            throw new Error("Impossible de supprimer le paiement.");
        }

        message.value = "Paiement supprimé.";
        await chargerPaiements();
    } catch (err) {
        erreur.value = err.message;
    }
}

onMounted(chargerPaiements);
</script>

<template>
    <div>
        <h2>Mes paiements récurrents</h2>

        <p v-if="erreur" class="erreur">{{ erreur }}</p>
        <p v-if="message" class="succes">{{ message }}</p>

        <section>
            <h3>
                {{ formulaire.id ? "Modifier un paiement" : "Ajouter un paiement" }}
            </h3>

            <form @submit.prevent="enregistrerPaiement">
                <label>Nom du paiement</label>
                <input
                    v-model="formulaire.nom"
                    type="text"
                    maxlength="100"
                    required
                />

                <label>Montant ($)</label>
                <input
                    v-model="formulaire.montant"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                />

                <label>Fréquence</label>
                <select v-model="formulaire.frequence">
                    <option value="mensuel">Mensuel</option>
                    <option value="hebdomadaire">Hebdomadaire</option>
                    <option value="annuel">Annuel</option>
                </select>

                <label>Prochaine date</label>
                <input
                    v-model="formulaire.prochaine_date"
                    type="date"
                    required
                />

                <label>Statut</label>
                <select v-model="formulaire.actif">
                    <option :value="1">Actif</option>
                    <option :value="0">Inactif</option>
                </select>

                <button type="submit">
                    {{ formulaire.id ? "Enregistrer" : "Ajouter le paiement" }}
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
            <h3>Liste des paiements</h3>

            <p v-if="paiements.length === 0">
                Aucun paiement pour le moment.
            </p>

            <div v-else class="tableau">
                <table>
                    <thead>
                        <tr>
                            <th>Nom</th>
                            <th>Montant</th>
                            <th>Fréquence</th>
                            <th>Prochaine date</th>
                            <th>Statut</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr v-for="paiement in paiements" :key="paiement.id">
                            <td>{{ paiement.nom }}</td>
                            <td>{{ Number(paiement.montant).toFixed(2) }} $</td>
                            <td>{{ paiement.frequence }}</td>
                            <td>{{ paiement.prochaine_date.slice(0, 10) }}</td>
                            <td>{{ paiement.actif ? "Actif" : "Inactif" }}</td>
                            <td>
                                <button @click="modifierPaiement(paiement)">
                                    Modifier
                                </button>

                                <button
                                    class="supprimer"
                                    @click="supprimerPaiement(paiement.id)"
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