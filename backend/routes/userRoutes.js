// backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const User = require('../models/User'); // Importe le modèle User
const { protect, authorize } = require('../middleware/authMiddleware');
// --- MÉTHODE : CONSULTER ---

// GET ALL USERS (Consulter tous les utilisateurs)
// GET /api/users
router.get('/',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const users = await User.find().select('-password'); // Récupère tous les utilisateurs, exclut le mot de passe
        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
router.get('/profile',protect,authorize('Admin', 'Manager','Requester'), async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password'); // Exclure le mot de passe
    if (user) {
        res.json({
            _id: user._id,
            username: user.username,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
        });
    } else {
        res.status(404).json({ message: 'User not found' });
    }}
    catch (err) {
        res.status(500).json({ message: err.message });
    }});


// GET A SINGLE USER BY ID (Consulter un utilisateur par son ID)
// GET /api/users/:id
router.get('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password'); // Trouve un utilisateur par son ID, exclut le mot de passe
        if (!user) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }
        res.status(200).json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});
// Make sure this POST route is exactly as defined:
router.post('/', async (req, res) => {
    const newUser = new User(req.body);
    try {
        const savedUser = await newUser.save();
        const userResponse = savedUser.toObject();
        
        res.status(201).json(userResponse);
    } catch (err) {
        // ... error handling ...
        res.status(500).json({ message: err.message });
    }
});

// --- MÉTHODE : MODIFIER ---

// UPDATE A USER (Modifier un utilisateur - mise à jour partielle)
// PATCH /api/users/:id
router.patch('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        // Empêche la modification directe du mot de passe via cette route PATCH simple
        if (req.body.password) {
            return res.status(400).json({ message: "Le mot de passe ne peut pas être mis à jour via cette route. Utilisez une route spécifique de changement de mot de passe." });
        }
        // Trouve et met à jour l'utilisateur par ID avec les données de req.body
        const updatedUser = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).select('-password');
        if (!updatedUser) {
            return res.status(404).json({ message: 'Utilisateur non trouvé' });
        }
        res.status(200).json(updatedUser);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) {
            let field = Object.keys(err.keyValue)[0];
            return res.status(400).json({ message: `L'utilisateur avec ce ${field} existe déjà.` });
        }
        res.status(500).json({ message: err.message });
    }
});

// ... (les routes POST et DELETE sont aussi dans ce fichier pour CRUD complet)

module.exports = router;