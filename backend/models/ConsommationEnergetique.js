// backend/models/ConsommationEnergetique.js
const mongoose = require('mongoose');

const consommationEnergetiqueSchema = new mongoose.Schema({
    energyType: { // Votre 'TypeEnergie' (ex: Électricité, Gaz, Eau)
        type: String,
        required: true,
        trim: true,
        enum: ['Électricité', 'Gaz', 'Eau', 'Fioul', 'Autres']
    },
    month: { // Votre 'Mois' (1 pour Janvier, 12 pour Décembre)
        type: Number,
        required: true,
        min: 1,
        max: 12
    },
    year: { // L'année de la consommation
        type: Number,
        required: true,
        min: 2000, // Définir une année minimale raisonnable
        max: 2100  // Définir une année maximale raisonnable
    },
    value: { // Votre 'Valeur' de la consommation
        type: Number,
        required: true,
        min: 0 // La consommation ne peut pas être négative
    },
    unit: { // L'unité de la valeur (ex: kWh, m³, litres)
        type: String,
        required: true,
        trim: true
    },
    building: { // Votre 'Batiment' où la consommation a eu lieu
        type: String,
        required: true,
        trim: true
    },
    notes: { // Notes ou commentaires supplémentaires
        type: String,
        trim: true
    }
}, {
    timestamps: true // Ajoute `createdAt` et `updatedAt`
});

// Ajout d'un index unique composé pour éviter les doublons:
// une consommation pour un type d'énergie donné, pour un mois/année et un bâtiment, doit être unique.
consommationEnergetiqueSchema.index({ energyType: 1, month: 1, year: 1, building: 1 }, { unique: true });

module.exports = mongoose.model('ConsommationEnergetique', consommationEnergetiqueSchema);