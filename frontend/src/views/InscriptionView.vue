<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

const nom = ref("");
const prenom = ref("");
const email = ref("");
const mot_de_passe = ref("");
const erreur = ref("");
const chargement = ref(false);

// Inscription à BudgetFlow
async function inscription() {
    erreur.value = "";
    chargement.value = true;

    try {
        const reponse = await fetch("http://localhost:3000/api/auth/inscription", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nom: nom.value,
                prenom: prenom.value,
                email: email.value,
                mot_de_passe: mot_de_passe.value
            })
        });

        const donnees = await reponse.json();

        if (!reponse.ok) {
            erreur.value = donnees.message || "Erreur d'inscription";
            return;
        }

        // Après inscription, aller à la connexion
        router.push("/connexion");

    } catch (err) {
        erreur.value = "Impossible de contacter le serveur.";
    } finally {
        chargement.value = false;
    }
}
</script>

<template>
    <div class="formulaire">
        <h2>Créer un compte</h2>

        <form @submit.prevent="inscription">
            <label>Nom</label>
            <input v-model="nom" type="text" maxlength="100" required />

            <label>Prénom</label>
            <input v-model="prenom" type="text" maxlength="100" required />

            <label>Adresse courriel</label>
            <input v-model="email" type="email" maxlength="150" required />

            <label>Mot de passe (minimum 8 caractères)</label>
            <input
                v-model="mot_de_passe"
                type="password"
                minlength="8"
                maxlength="72"
                required
            />

            <p v-if="erreur" class="erreur">{{ erreur }}</p>

            <button type="submit" :disabled="chargement">
                {{ chargement ? "Inscription..." : "Créer mon compte" }}
            </button>
        </form>

        <p>
            Déjà un compte ?
            <router-link to="/connexion">Se connecter</router-link>
        </p>
    </div>
</template>

<style scoped>
.formulaire {
    max-width: 400px;
    margin: 40px auto;
    padding: 25px;
    background: white;
    border-radius: 10px;
    box-shadow: 0 2px 8px #00000015;
}

label {
    display: block;
    margin-top: 15px;
}

input {
    width: 100%;
    padding: 10px;
    margin-top: 5px;
    box-sizing: border-box;
}

button {
    margin-top: 20px;
    padding: 12px;
    width: 100%;
    background: #2563eb;
    color: white;
    border: none;
    border-radius: 5px;
    cursor: pointer;
}

.erreur {
    color: red;
}
</style>