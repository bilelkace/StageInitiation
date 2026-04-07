// backend/models/Equipement.js
const mongoose = require('mongoose');

const equipementSchema = new mongoose.Schema({
    nom: { // Un nom pour l'équipement, pour une meilleure identification
        type: String,
        required: true,
        trim: true
    },
    serialNumber: { // Numéro de série unique (pour distinguer chaque équipement)
        type: String,
        unique: true,
        required: true,
        trim: true
    },
    informationTechnique: { // Votre 'informationTechnique'
        type: String,
        trim: true
    },
    dureeVieEstimee: { // Votre 'DuréeVieEstimé' (ex: en années)
        type: Number,
        min: 0
    },
    dateMiseEnService: { // Votre 'DateMiseEnService'
        type: Date
    },
    type: { // Votre 'Type' d'équipement (ex: Imprimante, Climatiseur, Véhicule)
        type: String,
        required: true,
        trim: true
    },
    localisation: { // Votre 'Localisation' (ex: Bâtiment B, Bureau 101)
        type: String,
        trim: true
    },
    status: { // Statut actuel de l'équipement (ex: En service, Hors service, En maintenance)
        type: String,
        enum: ['En service', 'En maintenance', 'Hors service', 'Retiré'],
        default: 'En service'
    },
    // Vous pouvez ajouter d'autres attributs ici si nécessaire, comme:
    // fabricant: { type: String, trim: true },
    // modele: { type: String, trim: true },
    // dateAchat: { type: Date },
    // coutAchat: { type: Number, min: 0 },
    // affectationA: { type: String, trim: true }, // À qui l'équipement est-il affecté
}, {
    timestamps: true // Ajoute automatiquement les champs `createdAt` et `updatedAt`
});

module.exports = mongoose.model('Equipement', equipementSchema); // <-- Nom du modèle: 'Equipement'