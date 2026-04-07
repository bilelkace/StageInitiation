// backend/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Importe le modèle User

// --- Fonction pour générer un JWT (inchangée) ---
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: '1h'
    });
};

// --- ROUTE D'ENREGISTREMENT STANDARD (REGISTER) - pour les utilisateurs non-admin ---
// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { username, email, password, firstName, lastName, phone, address, role } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Veuillez entrer tous les champs requis (username, email, password).' });
    }

    try {
        const userExists = await User.findOne({ $or: [{ email }, { username }] });
        if (userExists) {
            return res.status(400).json({ message: 'Un utilisateur avec cet email ou username existe déjà.' });
        }

        // Pour l'enregistrement standard, le rôle sera par défaut 'Requester' et isActive par défaut à false (défini dans le modèle)
        const user = await User.create({
            username,
            email,
            password,
            firstName,
            lastName,
            phone,
            address,
            role: role || 'Requester' // Permet de définir un rôle mais le default du model sera appliqué si role n'est pas dans l'enum
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                isActive: user.isActive, // Inclure le statut isActive
                token: generateToken(user._id, user.role)
            });
        } else {
            res.status(400).json({ message: 'Données utilisateur invalides.' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// --- NOUVELLE ROUTE : ENREGISTREMENT DU PREMIER ADMIN ---
// POST /api/auth/first-admin-register
router.post('/first-admin-register', async (req, res) => {
    const { username, email, password, firstName, lastName, phone, address } = req.body; // Pas de champ 'role' pour cette route

    // Vérification des champs requis
    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Veuillez entrer un username, un email et un mot de passe pour l\'administrateur.' });
    }

    try {
        // 1. Vérifier si un utilisateur avec le rôle 'Admin' existe déjà
        const adminExists = await User.findOne({ role: 'Admin' });
        if (adminExists) {
            return res.status(409).json({ message: 'Un utilisateur administrateur existe déjà. Impossible d\'enregistrer un autre super administrateur.' });
        }

        // 2. Vérifier si l'username ou l'email est déjà pris par un autre utilisateur (quel que soit le rôle)
        const userExists = await User.findOne({ $or: [{ email }, { username }] });
        if (userExists) {
            return res.status(400).json({ message: 'Un utilisateur avec cet email ou username existe déjà (même si ce n\'est pas un Admin).' });
        }

        // 3. Créer le premier administrateur
        // Le rôle est forcé à 'Admin' et isActive est forcé à true pour le premier admin
        const adminUser = await User.create({
            username,
            email,
            password,
            firstName,
            lastName,
            phone,
            address,
            role: 'Admin',    // Forcé à Admin
            isActive: true    // Forcé à être actif
        });

        if (adminUser) {
            res.status(201).json({
                _id: adminUser._id,
                username: adminUser.username,
                email: adminUser.email,
                role: adminUser.role,
                isActive: adminUser.isActive,
                token: generateToken(adminUser._id, adminUser.role)
            });
        } else {
            res.status(400).json({ message: 'Données administrateur invalides.' });
        }
    } catch (error) {
        // Gérer les erreurs de validation ou de base de données
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: error.message });
    }
});

// --- ROUTE DE CONNEXION (LOGIN) - Version corrigée ---
// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Veuillez entrer l\'email et le mot de passe.' });
    }

    try {
        const user = await User.findOne({ email });

        // 1. Vérifiez si l'utilisateur existe
        if (!user) {
            return res.status(401).json({ message: 'Email ou mot de passe invalide.' });
        }

        // 2. Vérifiez si le mot de passe correspond
        if (!(await user.matchPassword(password))) {
            return res.status(401).json({ message: 'Email ou mot de passe invalide.' });
        }
        
        // 3. Vérifiez si le compte est actif
        if (!user.isActive) {
            return res.status(403).json({ message: 'Votre compte n\'est pas activé. Veuillez contacter un administrateur.' });
        }
        
        // 4. Si tout est correct, envoyez une seule réponse
        // N'incluez JAMAIS le mot de passe dans la réponse !
        res.status(200).json({
            _id: user._id,
            username: user.username,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            token: generateToken(user._id, user.role)
        });
        
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;