<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

const email = ref("");
const mot_de_passe = ref("");
const erreur = ref("");
const chargement = ref(false);

// Connexion à BudgetFlow
async function connexion() {
    erreur.value = "";
    chargement.value = true;

    try {
        const reponse = await fetch("http://localhost:3000/api/auth/connexion", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email.value,
                mot_de_passe: mot_de_passe.value
            })
        });

        const donnees = await reponse.json();

        if (!reponse.ok) {
            erreur.value = donnees.message || "Erreur de connexion";
            return;
        }

        // Enregistrer le token JWT
        localStorage.setItem("token", donnees.token);

        // Aller au tableau de bord
        router.push("/dashboard");

    } catch (err) {
        erreur.value = "Impossible de contacter le serveur.";
    } finally {
        chargement.value = false;
    }
}
</script>

<template>
    <div class="formulaire">
        <h2>Connexion</h2>

        <form @submit.prevent="connexion">
            <label>Adresse courriel</label>
            <input
                v-model="email"
                type="email"
                required
            />

            <label>Mot de passe</label>
            <input
                v-model="mot_de_passe"
                type="password"
                required
            />

            <p v-if="erreur" class="erreur">{{ erreur }}</p>

            <button type="submit" :disabled="chargement">
                {{ chargement ? "Connexion..." : "Se connecter" }}
            </button>
        </form>

        <p>
            Pas encore de compte ?
            <router-link to="/inscription">S'inscrire</router-link>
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