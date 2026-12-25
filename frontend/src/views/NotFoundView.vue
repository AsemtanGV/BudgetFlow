<template>
    <div class="page404">
        <h1>404</h1>
        <h2>Page introuvable</h2>
        <p>La page que vous recherchez n'existe pas.</p>

        <router-link to="/dashboard">
            Retour au tableau de bord
        </router-link>
    </div>
</template>

<style scoped>
.page404 {
    text-align: center;
    padding: 60px 20px;
}

h1 {
    font-size: 80px;
    color: #2563eb;
    margin: 0;
}

a {
    display: inline-block;
    margin-top: 20px;
    padding: 12px 20px;
    background: #2563eb;
    color: white;
    text-decoration: none;
    border-radius: 5px;
}
</style>