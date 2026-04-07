// backend/models/Piece.js
const mongoose = require('mongoose');

const pieceSchema = new mongoose.Schema({
    nom: { // Votre 'nom' de la pièce (ex: Filtre à air, Ampoule LED, Vis M8)
        type: String,
        required: true,
        unique: true, // Pour s'assurer que chaque pièce a un nom unique
        trim: true
    },
    reference: { // Une référence interne ou du fabricant pour la pièce
        type: String,
        trim: true,
        unique: true, // Optionnel: si chaque pièce a une référence unique
        sparse: true // Permet plusieurs documents avec 'null' si la référence n'est pas toujours présente
    },
    description: { // Description détaillée de la pièce
        type: String,
        trim: true
    },
    quantiteDisponible: { // Votre 'QuantitéDisponible'
        type: Number,
        required: true,
        min: 0, // La quantité ne peut pas être négative
        default: 0
    },
    seuilCritique: { // Votre 'SeuilCritique' (alerte de stock bas)
        type: Number,
        min: 0,
        default: 5 // Par défaut, un seuil critique de 5 unités
    },
    emplacementStockage: { // Où la pièce est stockée (ex: Entrepôt A, Rayon 3)
        type: String,
        trim: true
    },
    historiqueEntreeSortie: [{ // Votre 'HistoriqueEntréeSortie'
        timestamp: { type: Date, default: Date.now },
        typeMouvement: { // 'Entrée' ou 'Sortie'
            type: String,
            enum: ['Entrée', 'Sortie'],
            required: true
        },
        quantite: { // Quantité du mouvement
            type: Number,
            required: true,
            min: 1
        },
        raison: { // Raison du mouvement (ex: Achat, Utilisation pour intervention, Retour)
            type: String,
            trim: true
        },
        utilisateur: { // Qui a effectué le mouvement (peut être une référence à un User ou Intervenant plus tard)
            type: String,
            trim: true
        }
    }],
    // Vous pouvez ajouter d'autres attributs si nécessaire, comme:
    // fournisseur: { type: String, trim: true },
    // coutUnitaire: { type: Number, min: 0 },
    // dateDernierInventaire: { type: Date }
}, {
    timestamps: true // Ajoute automatiquement les champs `createdAt` et `updatedAt`
});

module.exports = mongoose.model('Piece', pieceSchema); // <-- Nom du modèle: 'Piece'