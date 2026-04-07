// backend/routes/equipementRoutes.js
const express = require('express');
const router = express.Router();
const Equipement = require('../models/Equipement'); // Importe le modèle Equipement
const { protect, authorize } = require('../middleware/authMiddleware');
// --- 1. GET ALL EQUIPEMENTS (Consulter tous les équipements) ---
// GET /api/equipements
router.get('/',protect,authorize('Admin', 'Manager','Requester'), async (req, res) => {
    try {
        const equipements = await Equipement.find({});
        res.status(200).json(equipements);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 2. GET A SINGLE EQUIPEMENT BY ID (Consulter un équipement par ID) ---
// GET /api/equipements/:id
router.get('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const equipement = await Equipement.findById(req.params.id);
        if (!equipement) {
            return res.status(404).json({ message: 'Équipement non trouvé' });
        }
        res.status(200).json(equipement);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 3. CREATE A NEW EQUIPEMENT (Ajouter un nouvel équipement) ---
// POST /api/equipements
router.post('/',protect,authorize('Admin', 'Manager'), async (req, res) => {
    const newEquipement = new Equipement(req.body);
    try {
        const savedEquipement = await newEquipement.save();
        res.status(201).json(savedEquipement); // 201 Created pour un succès de création
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) { // Pour l'unicité du serialNumber
            return res.status(400).json({ message: "Un équipement avec ce numéro de série existe déjà." });
        }
        res.status(500).json({ message: err.message });
    }
});

// --- 4. UPDATE AN EQUIPEMENT (Modifier un équipement - mise à jour partielle) ---
// PATCH /api/equipements/:id
router.patch('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const updatedEquipement = await Equipement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!updatedEquipement) {
            return res.status(404).json({ message: 'Équipement non trouvé' });
        }
        res.status(200).json(updatedEquipement);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) {
            return res.status(400).json({ message: "Un équipement avec ce numéro de série existe déjà." });
        }
        res.status(500).json({ message: err.message });
    }
});

// --- 5. DELETE AN EQUIPEMENT (Méthode supplémentaire pour CRUD complet) ---
// DELETE /api/equipements/:id
router.delete('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const deletedEquipement = await Equipement.findByIdAndDelete(req.params.id);
        if (!deletedEquipement) {
            return res.status(404).json({ message: 'Équipement non trouvé' });
        }
        res.status(204).send(); // 204 No Content pour une suppression réussie
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;