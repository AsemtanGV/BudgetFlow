<script setup>
import { ref, onMounted } from "vue";
import { requeteAPI } from "../api";

const objectifs = ref([]);
const erreur = ref("");
const message = ref("");

const formulaire = ref({
    id: null,
    nom: "",
    montant_cible: "",
    montant_actuel: 0,
    date_limite: ""
});

// Charger les objectifs
async function chargerObjectifs() {
    try {
        const reponse = await requeteAPI("/objectifs");

        if (!reponse.ok) {
            throw new Error("Impossible de charger les objectifs.");
        }

        objectifs.value = await reponse.json();
    } catch (err) {
        erreur.value = err.message;
    }
}

// Ajouter ou modifier un objectif
async function enregistrerObjectif() {
    erreur.value = "";
    message.value = "";

    const modification = formulaire.value.id !== null;

    const url = modification
        ? `/objectifs/${formulaire.value.id}`
        : "/objectifs";

    try {
        const reponse = await requeteAPI(url, {
            method: modification ? "PUT" : "POST",
            body: JSON.stringify({
                nom: formulaire.value.nom,
                montant_cible: Number(formulaire.value.montant_cible),
                montant_actuel: Number(formulaire.value.montant_actuel),
                date_limite: formulaire.value.date_limite || null
            })
        });

        const donnees = await reponse.json();

        if (!reponse.ok) {
            throw new Error(donnees.message || "Erreur.");
        }

        message.value = donnees.message;
        annulerModification();
        await chargerObjectifs();
    } catch (err) {
        erreur.value = err.message;
    }
}

// Préparer la modification
function modifierObjectif(objectif) {
    formulaire.value = {
        id: objectif.id,
        nom: objectif.nom,
        montant_cible: objectif.montant_cible,
        montant_actuel: objectif.montant_actuel,
        date_limite: objectif.date_limite
            ? objectif.date_limite.slice(0, 10)
            : ""
    };
}

// Réinitialiser le formulaire
function annulerModification() {
    formulaire.value = {
        id: null,
        nom: "",
        montant_cible: "",
        montant_actuel: 0,
        date_limite: ""
    };
}

// Supprimer un objectif
async function supprimerObjectif(id) {
    if (!confirm("Supprimer cet objectif ?")) return;

    erreur.value = "";
    message.value = "";

    try {
        const reponse = await requeteAPI(`/objectifs/${id}`, {
            method: "DELETE"
        });

        if (!reponse.ok) {
            throw new Error("Impossible de supprimer l'objectif.");
        }

        message.value = "Objectif supprimé.";
        await chargerObjectifs();
    } catch (err) {
        erreur.value = err.message;
    }
}

// Calculer le pourcentage de progression
function progression(objectif) {
    const pourcentage =
        (Number(objectif.montant_actuel) / Number(objectif.montant_cible)) * 100;

    return Math.min(100, Math.max(0, pourcentage));
}

onMounted(chargerObjectifs);
</script>

<template>
    <div>
        <h2>Mes objectifs d'épargne</h2>

        <p v-if="erreur" class="erreur">{{ erreur }}</p>
        <p v-if="message" class="succes">{{ message }}</p>

        <section>
            <h3>
                {{ formulaire.id ? "Modifier un objectif" : "Ajouter un objectif" }}
            </h3>

            <form @submit.prevent="enregistrerObjectif">
                <label>Nom de l'objectif</label>
                <input
                    v-model="formulaire.nom"
                    type="text"
                    maxlength="100"
                    required
                />

                <label>Montant cible ($)</label>
                <input
                    v-model="formulaire.montant_cible"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                />

                <label>Montant économisé ($)</label>
                <input
                    v-model="formulaire.montant_actuel"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                />

                <label>Date limite (facultative)</label>
                <input
                    v-model="formulaire.date_limite"
                    type="date"
                />

                <button type="submit">
                    {{ formulaire.id ? "Enregistrer" : "Ajouter l'objectif" }}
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
            <h3>Mes objectifs</h3>

            <p v-if="objectifs.length === 0">
                Aucun objectif pour le moment.
            </p>

            <div
                v-for="objectif in objectifs"
                :key="objectif.id"
                class="objectif"
            >
                <h4>{{ objectif.nom }}</h4>

                <p>
                    {{ Number(objectif.montant_actuel).toFixed(2) }} $
                    /
                    {{ Number(objectif.montant_cible).toFixed(2) }} $
                </p>

                <div class="barre">
                    <div
                        class="progression"
                        :style="{ width: progression(objectif) + '%' }"
                    ></div>
                </div>

                <p>{{ progression(objectif).toFixed(0) }} % atteint</p>

                <p v-if="objectif.date_limite">
                    Date limite : {{ objectif.date_limite.slice(0, 10) }}
                </p>

                <button @click="modifierObjectif(objectif)">
                    Modifier
                </button>

                <button
                    class="supprimer"
                    @click="supprimerObjectif(objectif.id)"
                >
                    Supprimer
                </button>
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

input {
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

.objectif {
    border-bottom: 1px solid #ddd;
    padding: 15px 0;
}

.barre {
    width: 100%;
    height: 20px;
    background: #e5e7eb;
    border-radius: 10px;
    overflow: hidden;
}

.progression {
    height: 100%;
    background: #16a34a;
}

.erreur {
    color: #dc2626;
}

.succes {
    color: #16a34a;
}
</style>