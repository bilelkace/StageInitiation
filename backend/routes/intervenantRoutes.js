// backend/routes/intervenantRoutes.js
const express = require('express');
const router = express.Router();
const Intervenant = require('../models/Intervenant'); // Importe le modèle Intervenant
const { protect, authorize } = require('../middleware/authMiddleware');
// --- 1. GET ALL INTERVENANTS (Consulter tous les intervenants) ---
// GET /api/intervenants
router.get('/',protect,authorize('Admin', 'Manager','Requester'), async (req, res) => {
    try {
        const intervenants = await Intervenant.find({});
        res.status(200).json(intervenants);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 2. GET A SINGLE INTERVENANT BY ID (Consulter un intervenant par ID) ---
// GET /api/intervenants/:id
router.get('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const intervenant = await Intervenant.findById(req.params.id);
        if (!intervenant) {
            return res.status(404).json({ message: 'Intervenant non trouvé' });
        }
        res.status(200).json(intervenant);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 3. CREATE A NEW INTERVENANT (Ajouter un nouvel intervenant) ---
// POST /api/intervenants
router.post('/',protect,authorize('Admin', 'Manager'), async (req, res) => {
    const newIntervenant = new Intervenant(req.body);
    try {
        const savedIntervenant = await newIntervenant.save();
        res.status(201).json(savedIntervenant);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) { // Pour l'unicité du champ 'employeeId' et 'email'
            let field = Object.keys(err.keyValue)[0];
            return res.status(400).json({ message: `Un intervenant avec ce ${field} existe déjà.` });
        }
        res.status(500).json({ message: err.message });
    }
});

// --- 4. UPDATE AN INTERVENANT (Modifier un intervenant - mise à jour partielle) ---
// PATCH /api/intervenants/:id
router.patch('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const updatedIntervenant = await Intervenant.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!updatedIntervenant) {
            return res.status(404).json({ message: 'Intervenant non trouvé' });
        }
        res.status(200).json(updatedIntervenant);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) {
            let field = Object.keys(err.keyValue)[0];
            return res.status(400).json({ message: `Un intervenant avec ce ${field} existe déjà.` });
        }
        res.status(500).json({ message: err.message });
    }
});

// --- 5. DELETE AN INTERVENANT (Méthode supplémentaire pour CRUD complet) ---
// DELETE /api/intervenants/:id
router.delete('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const deletedIntervenant = await Intervenant.findByIdAndDelete(req.params.id);
        if (!deletedIntervenant) {
            return res.status(404).json({ message: 'Intervenant non trouvé' });
        }
        res.status(204).send(); // 204 No Content pour une suppression réussie
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;