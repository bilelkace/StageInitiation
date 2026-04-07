// backend/routes/projetRoutes.js
const express = require('express');
const router = express.Router();
const Projet = require('../models/Projet'); // Importe le modèle Projet
const { protect, authorize } = require('../middleware/authMiddleware');
// --- 1. GET ALL PROJETS (Consulter tous les projets) ---
// GET /api/projets
router.get('/',protect,authorize('Admin', 'Manager','Requester'), async (req, res) => {
    try {
        const projets = await Projet.find({});
        res.status(200).json(projets);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 2. GET A SINGLE PROJET BY ID (Consulter un projet par ID) ---
// GET /api/projets/:id
router.get('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const projet = await Projet.findById(req.params.id);
        if (!projet) {
            return res.status(404).json({ message: 'Projet non trouvé' });
        }
        res.status(200).json(projet);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 3. CREATE A NEW PROJET (Ajouter un nouveau projet) ---
// POST /api/projets
router.post('/',protect,authorize('Admin', 'Manager'), async (req, res) => {
    const newProjet = new Projet(req.body);
    try {
        const savedProjet = await newProjet.save();
        res.status(201).json(savedProjet);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) { // Pour l'unicité du champ 'name'
            return res.status(400).json({ message: "Un projet avec ce nom existe déjà." });
        }
        res.status(500).json({ message: err.message });
    }
});

// --- 4. UPDATE A PROJET (Modifier un projet - mise à jour partielle) ---
// PATCH /api/projets/:id
router.patch('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const updatedProjet = await Projet.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!updatedProjet) {
            return res.status(404).json({ message: 'Projet non trouvé' });
        }
        res.status(200).json(updatedProjet);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) {
            return res.status(400).json({ message: "Un projet avec ce nom existe déjà." });
        }
        res.status(500).json({ message: err.message });
    }
});

// --- 5. DELETE A PROJET (Méthode supplémentaire pour CRUD complet) ---
// DELETE /api/projets/:id
router.delete('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const deletedProjet = await Projet.findByIdAndDelete(req.params.id);
        if (!deletedProjet) {
            return res.status(404).json({ message: 'Projet non trouvé' });
        }
        res.status(204).send(); // 204 No Content pour une suppression réussie
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;