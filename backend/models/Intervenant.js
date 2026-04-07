// backend/models/Intervenant.js
const mongoose = require('mongoose');

const intervenantSchema = new mongoose.Schema({
    employeeId: { // Un identifiant unique pour l'intervenant (peut être un matricule)
        type: String,
        required: true,
        unique: true, // Chaque intervenant doit avoir un ID d'employé unique
        trim: true
    },
    firstName: { // Votre 'prenom'
        type: String,
        required: true,
        trim: true
    },
    lastName: { // Votre 'nom'
        type: String,
        required: true,
        trim: true
    },
    email: { // Votre 'email'
        type: String,
        required: true,
        unique: true, // Chaque email doit être unique
        trim: true,
        lowercase: true,
        match: [/^[\w-]+(?:\.[\w-]+)*@(?:[\w-]+\.)+[a-zA-Z]{2,7}$/, 'Veuillez entrer une adresse email valide']
    },
    phone: { // Votre 'telephone'
        type: String,
        trim: true
    },
    specialty: { // Compétence ou domaine d'expertise de l'intervenant
        type: String,
        trim: true,
        enum: ['Électricité', 'Plomberie', 'CVC', 'Mécanique', 'Généraliste', 'Sécurité', 'Autre']
    },
    isActive: { // Pour marquer un intervenant comme actif ou inactif
        type: Boolean,
        default: true
    },
    // Vous pouvez ajouter d'autres informations pertinentes comme son adresse, date d'embauche, etc.
}, {
    timestamps: true // Ajoute createdAt et updatedAt
});

module.exports = mongoose.model('Intervenant', intervenantSchema);