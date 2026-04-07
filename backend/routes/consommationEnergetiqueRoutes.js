// backend/routes/consommationEnergetiqueRoutes.js
const express = require('express');
const router = express.Router();
const ConsommationEnergetique = require('../models/ConsommationEnergetique'); // Importe le modèle
const { protect, authorize } = require('../middleware/authMiddleware');
// --- 1. GET ALL CONSOMMATIONS ENERGETIQUES (Consulter) ---
// GET /api/consommations-energetiques
router.get('/',protect,authorize('Admin', 'Manager','Requester'), async (req, res) => {
    try {
        const consommations = await ConsommationEnergetique.find({});
        res.status(200).json(consommations);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 2. GET A SINGLE CONSOMMATION ENERGETIQUE BY ID (Consulter une spécifique) ---
// GET /api/consommations-energetiques/:id
router.get('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const consommation = await ConsommationEnergetique.findById(req.params.id);
        if (!consommation) {
            return res.status(404).json({ message: 'Consommation énergétique non trouvée' });
        }
        res.status(200).json(consommation);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 3. CREATE A NEW CONSOMMATION ENERGETIQUE (Ajouter) ---
// POST /api/consommations-energetiques
router.post('/',protect,authorize('Admin', 'Manager'), async (req, res) => {
    const newConsommation = new ConsommationEnergetique(req.body);
    try {
        const savedConsommation = await newConsommation.save();
        res.status(201).json(savedConsommation);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) { // Pour l'index unique composé
            return res.status(400).json({ message: "Une consommation pour ce type d'énergie, ce mois, cette année et ce bâtiment existe déjà." });
        }
        res.status(500).json({ message: err.message });
    }
});

// --- 4. UPDATE A CONSOMMATION ENERGETIQUE (Modifier) ---
// PATCH /api/consommations-energetiques/:id
router.patch('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        // Le `runValidators: true` est important si vous mettez à jour des champs avec des validations
        const updatedConsommation = await ConsommationEnergetique.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!updatedConsommation) {
            return res.status(404).json({ message: 'Consommation énergétique non trouvée' });
        }
        res.status(200).json(updatedConsommation);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) {
            return res.status(400).json({ message: "Une consommation pour ce type d'énergie, ce mois, cette année et ce bâtiment existe déjà." });
        }
        res.status(500).json({ message: err.message });
    }
});

// --- 5. DELETE A CONSOMMATION ENERGETIQUE (Méthode supplémentaire pour CRUD complet) ---
// DELETE /api/consommations-energetiques/:id
router.delete('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const deletedConsommation = await ConsommationEnergetique.findByIdAndDelete(req.params.id);
        if (!deletedConsommation) {
            return res.status(404).json({ message: 'Consommation énergétique non trouvée' });
        }
        res.status(204).send(); // 204 No Content pour une suppression réussie
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;