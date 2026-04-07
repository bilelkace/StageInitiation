// backend/models/Projet.js
const mongoose = require('mongoose');

const projetSchema = new mongoose.Schema({
    name: { // Nom du projet, pour une meilleure identification
        type: String,
        required: true,
        trim: true,
        unique: true // Chaque projet devrait avoir un nom unique
    },
    description: { // Votre 'description'
        type: String,
        required: true,
        trim: true
    },
    initialBudget: { // Votre 'BudgetInitial'
        type: Number,
        min: 0, // Le budget ne peut pas être négatif
        default: 0
    },
    currentBudget: { // Budget actuel/réel dépensé
        type: Number,
        min: 0,
        default: 0
    },
    startDate: { // Pour la 'GestionDelais'
        type: Date,
        default: Date.now
    },
    targetCompletionDate: { // Pour la 'GestionDelais' et 'ComparaisonDelai'
        type: Date
    },
    actualCompletionDate: { // Pour la 'ComparaisonDelai'
        type: Date
    },
    status: { // Statut général du projet
        type: String,
        enum: ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'],
        default: 'Planning'
    },
    currentStage: { // Étape actuelle du projet (pour 'Etapes')
        type: String,
        trim: true
    },
    stages: [{ // Tableau des étapes du projet (simples descriptions)
        name: { type: String, trim: true },
        description: { type: String, trim: true },
        // Vous pouvez ajouter status: String, startDate: Date, endDate: Date si besoin plus détaillé
    }],
    qualityControlStatus: { // Votre 'ControleQualité'
        type: String,
        enum: ['Pending', 'Approved', 'Rejected', 'N/A'], // N/A si non applicable encore
        default: 'N/A'
    },
    progressPercentage: { // Votre 'AvancementPourcentage'
        type: Number,
        min: 0,
        max: 100,
        default: 0
    },
    manager: { // Le responsable du projet (peut être une référence à un User plus tard)
        type: String,
        trim: true
    },
    documents: [{ // Votre 'Document'
        filename: { type: String, required: true },
        path: { type: String, required: true }, // Chemin ou URL du document
        uploadedBy: { type: String, trim: true },
        uploadedAt: { type: Date, default: Date.now }
    }],
    notes: [{ // Notes générales sur le projet
        timestamp: { type: Date, default: Date.now },
        user: { type: String, trim: true },
        content: { type: String, trim: true }
    }]
}, {
    timestamps: true // Ajoute createdAt et updatedAt
});

module.exports = mongoose.model('Projet', projetSchema);