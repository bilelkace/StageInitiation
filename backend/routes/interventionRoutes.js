// backend/routes/interventionRoutes.js (anciennement ticketRoutes.js)
const express = require('express');
const router = express.Router();
const Intervention = require('../models/Intervention'); // <-- CHANGEMENT ICI : 'Intervention'
const { protect, authorize } = require('../middleware/authMiddleware');
// --- 1. GET ALL INTERVENTIONS (READ all) ---
// GET /api/interventions
router.get('/',protect,authorize('Admin', 'Manager','Requester'), async (req, res) => {
    try {
        const interventions = await Intervention.find({}).populate('equipementId'); // Peupler l'équipement si besoin
        res.status(200).json(interventions);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 2. GET A SINGLE INTERVENTION BY ID (READ one) ---
// GET /api/interventions/:id
router.get('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const intervention = await Intervention.findById(req.params.id).populate('assetId');
        if (!intervention) {
            return res.status(404).json({ message: 'Intervention non trouvée' }); // <-- Message mis à jour
        }
        res.status(200).json(intervention);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 3. CREATE A NEW INTERVENTION (CREATE) ---
// POST /api/interventions
router.post('/',protect,authorize('Admin', 'Manager'), async (req, res) => {
    console.log('Corps de la requête reçu:', req.body); 
  // <-- CHANGEMENT ICI : 'Intervention'
    try {  const nouvelleIntervention = await Intervention.create(req.body);
        res.status(201).json(nouvelleIntervention);
    } catch (error) {
        console.error('Erreur de validation Mongoose :', error); 
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        if (error.code === 11000) {
            return res.status(400).json({ message: "Le numéro d'intervention existe déjà." }); // <-- Message mis à jour
        }
        res.status(500).json({ message: error.message });
    }
});

// --- 4. UPDATE AN INTERVENTION (PARTIAL UPDATE using PATCH) ---
// PATCH /api/interventions/:id
router.patch('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const updatedIntervention = await Intervention.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); // <-- CHANGEMENT ICI
        if (!updatedIntervention) {
            return res.status(404).json({ message: 'Intervention non trouvée' }); // <-- Message mis à jour
        }
        res.status(200).json(updatedIntervention);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) {
            return res.status(400).json({ message: "Le numéro d'intervention existe déjà." }); // <-- Message mis à jour
        }
        res.status(500).json({ message: err.message });
    }
});

// --- 5. DELETE AN INTERVENTION ---
// DELETE /api/interventions/:id
router.delete('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const deletedIntervention = await Intervention.findByIdAndDelete(req.params.id); // <-- CHANGEMENT ICI
        if (!deletedIntervention) {
            return res.status(404).json({ message: 'Intervention non trouvée' }); // <-- Message mis à jour
        }
        res.status(204).send();
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;