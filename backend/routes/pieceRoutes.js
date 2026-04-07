// backend/routes/pieceRoutes.js
const express = require('express');
const router = express.Router();
const Piece = require('../models/Piece'); // Importe le modèle Piece
const { protect, authorize } = require('../middleware/authMiddleware');
// --- 1. GET ALL PIECES (Consulter toutes les pièces) ---
// GET /api/pieces
router.get('/',protect,authorize('Admin', 'Manager','Requester'), async (req, res) => {
    try {
        const pieces = await Piece.find({});
        res.status(200).json(pieces);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 2. GET A SINGLE PIECE BY ID (Consulter une pièce par ID) ---
// GET /api/pieces/:id
router.get('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const piece = await Piece.findById(req.params.id);
        if (!piece) {
            return res.status(404).json({ message: 'Pièce non trouvée' });
        }
        res.status(200).json(piece);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- 3. CREATE A NEW PIECE (Ajouter une nouvelle pièce) ---
// POST /api/pieces
router.post('/',protect,authorize('Admin', 'Manager'), async (req, res) => {
    const newPiece = new Piece(req.body);
    try {
        const savedPiece = await newPiece.save();
        res.status(201).json(savedPiece); // 201 Created pour un succès de création
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) { // Pour l'unicité du nom ou de la référence
            let field = Object.keys(err.keyValue)[0];
            return res.status(400).json({ message: `Une pièce avec ce ${field} existe déjà.` });
        }
        res.status(500).json({ message: err.message });
    }
});

// --- 4. UPDATE A PIECE (Modifier une pièce - mise à jour partielle) ---
// PATCH /api/pieces/:id
router.patch('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const updatedPiece = await Piece.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        if (!updatedPiece) {
            return res.status(404).json({ message: 'Pièce non trouvée' });
        }
        res.status(200).json(updatedPiece);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ message: err.message });
        }
        if (err.code === 11000) {
            let field = Object.keys(err.keyValue)[0];
            return res.status(400).json({ message: `Une pièce avec ce ${field} existe déjà.` });
        }
        res.status(500).json({ message: err.message });
    }
});

// --- 5. DELETE A PIECE (Méthode supplémentaire pour CRUD complet) ---
// DELETE /api/pieces/:id
router.delete('/:id',protect,authorize('Admin', 'Manager'), async (req, res) => {
    try {
        const deletedPiece = await Piece.findByIdAndDelete(req.params.id);
        if (!deletedPiece) {
            return res.status(404).json({ message: 'Pièce non trouvée' });
        }
        res.status(204).send(); // 204 No Content pour une suppression réussie
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// --- Méthodes spécifiques pour la gestion de stock (Entrée/Sortie) ---

// POST /api/pieces/:id/entreeStock
router.post('/:id/entreeStock',protect,authorize('Admin', 'Manager'), async (req, res) => {
    const { quantite, raison, utilisateur } = req.body;
    if (!quantite || quantite <= 0) {
        return res.status(400).json({ message: 'La quantité pour l\'entrée en stock doit être un nombre positif.' });
    }

    try {
        const piece = await Piece.findById(req.params.id);
        if (!piece) {
            return res.status(404).json({ message: 'Pièce non trouvée' });
        }

        piece.quantiteDisponible += quantite;
        piece.historiqueEntreeSortie.push({
            typeMouvement: 'Entrée',
            quantite,
            raison: raison || 'Achat / Réapprovisionnement',
            utilisateur: utilisateur || 'Système'
        });

        const updatedPiece = await piece.save();
        res.status(200).json(updatedPiece);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST /api/pieces/:id/sortieStock
router.post('/:id/sortieStock',protect,authorize('Admin', 'Manager'), async (req, res) => {
    const { quantite, raison, utilisateur } = req.body;
    if (!quantite || quantite <= 0) {
        return res.status(400).json({ message: 'La quantité pour la sortie de stock doit être un nombre positif.' });
    }

    try {
        const piece = await Piece.findById(req.params.id);
        if (!piece) {
            return res.status(404).json({ message: 'Pièce non trouvée' });
        }

        if (piece.quantiteDisponible < quantite) {
            return res.status(400).json({ message: 'Stock insuffisant pour cette sortie.' });
        }

        piece.quantiteDisponible -= quantite;
        piece.historiqueEntreeSortie.push({
            typeMouvement: 'Sortie',
            quantite,
            raison: raison || 'Utilisation pour intervention',
            utilisateur: utilisateur || 'Système'
        });

        const updatedPiece = await piece.save();
        res.status(200).json(updatedPiece);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});


module.exports = router;