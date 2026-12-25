function succes(res, message, donnees = {}, statut = 200) {
    return res.status(statut).json({
        message,
        ...donnees
    });
}

function erreur(res, statut, message, erreurs = {}) {
    return res.status(statut).json({
        message,
        erreurs
    });
}

module.exports = { succes, erreur };
