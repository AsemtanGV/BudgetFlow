const jwt = require("jsonwebtoken");

// Vérifier le token de l'utilisateur
function verifierToken(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Accès refusé. Token manquant."
        });
    }

    const token = authorization.split(" ")[1];

    try {
        const utilisateur = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.utilisateur = utilisateur;
        next();
    } catch (err) {
        res.status(401).json({
            message: "Token invalide ou expiré."
        });
    }
}

module.exports = verifierToken;