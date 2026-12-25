import { createRouter, createWebHistory } from "vue-router";

// Importation des pages
import ConnexionView from "../views/ConnexionView.vue";
import InscriptionView from "../views/InscriptionView.vue";
import DashboardView from "../views/DashboardView.vue";
import TransactionsView from "../views/TransactionsView.vue";
import BudgetsView from "../views/BudgetsView.vue";
import PaiementsView from "../views/PaiementsView.vue";
import ObjectifsView from "../views/ObjectifsView.vue";
import NotFoundView from "../views/NotFoundView.vue";

// Définition des routes
const routes = [
    {
        path: "/",
        redirect: "/connexion"
    },
    {
        path: "/connexion",
        component: ConnexionView
    },
    {
        path: "/inscription",
        component: InscriptionView
    },
    {
        path: "/dashboard",
        component: DashboardView,
        meta: { requiresAuth: true }
    },
    {
        path: "/transactions",
        component: TransactionsView,
        meta: { requiresAuth: true }
    },
    {
        path: "/budgets",
        component: BudgetsView,
        meta: { requiresAuth: true }
    },
    {
        path: "/paiements",
        component: PaiementsView,
        meta: { requiresAuth: true }
    },
    {
        path: "/objectifs",
        component: ObjectifsView,
        meta: { requiresAuth: true }
    },
    {
        path: "/:pathMatch(.*)*",
        component: NotFoundView
    }
];

// Création du routeur
const router = createRouter({
    history: createWebHistory(),
    routes
});

// Vérification de la connexion
router.beforeEach((to) => {
    const token = localStorage.getItem("token");

    // Empêcher l'accès aux pages protégées sans connexion
    if (to.meta.requiresAuth && !token) {
        return "/connexion";
    }

    // Rediriger un utilisateur connecté vers le dashboard
    if (
        (to.path === "/connexion" || to.path === "/inscription") &&
        token
    ) {
        return "/dashboard";
    }
});

export default router;