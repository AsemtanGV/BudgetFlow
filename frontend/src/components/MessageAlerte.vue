<script setup>
defineProps({
    texte: {
        type: String,
        required: true
    },
    type: {
        type: String,
        default: "succes"
    }
});
</script>

<template>
    <p
        v-if="texte"
        :class="type === 'erreur' ? 'erreur' : 'succes'"
    >
        {{ texte }}
    </p>
</template>

<style scoped>
.erreur {
    color: #dc2626;
    font-weight: bold;
}

.succes {
    color: #16a34a;
    font-weight: bold;
}
</style>
