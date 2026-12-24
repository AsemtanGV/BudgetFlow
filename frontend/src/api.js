const API = "http://localhost:3000/api";

// Fonction pour communiquer avec le backend
export async function requeteAPI(chemin, options = {}) {
    const token = localStorage.getItem("token");

    const reponse = await fetch(API + chemin, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
            Authorization: `Bearer ${token}`
        }
    });

    // Si le token est expiré ou invalide
    if (reponse.status === 401) {
        localStorage.removeItem("token");

        // Retourner à la page de connexion
        window.location.href = "/connexion";
        throw new Error("Votre session a expiré.");
    }

    return reponse;
}