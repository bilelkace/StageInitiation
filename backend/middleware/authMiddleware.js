// backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Nous aurons besoin du modèle User pour vérifier l'utilisateur

// Middleware pour protéger les routes
const protect = async (req, res, next) => {
    let token;

    // 1. Vérifier si le token est présent dans les en-têtes (Bearer Token)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Extraire le token (enlever "Bearer ")
            token = req.headers.authorization.split(' ')[1];

            // 2. Vérifier le token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // 3. Récupérer l'utilisateur associé au token (sans le mot de passe)
            // Nous attachons l'utilisateur à l'objet de requête (req.user)
            req.user = await User.findById(decoded.id).select('-password');

            // 4. Passer au prochain middleware/route
            next();
        } catch (error) {
            console.error('Erreur de vérification du token :', error.message);
            res.status(401).json({ message: 'Non autorisé, token invalide ou expiré.' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Non autorisé, pas de token fourni.' });
    }
};

// Middleware pour gérer l'autorisation basée sur les rôles
const authorize = (...roles) => { // Prend en arguments les rôles autorisés (ex: 'Admin', 'Manager')
    return (req, res, next) => {
        // Vérifie si l'utilisateur (req.user.role) a un des rôles autorisés
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: `Accès refusé. Le rôle "${req.user.role}" n'est pas autorisé à accéder à cette ressource.` });
        }
        next(); // L'utilisateur est autorisé, passer à la suite
    };
};

module.exports = { protect, authorize };