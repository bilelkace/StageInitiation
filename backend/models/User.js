// backend/models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); 
const userSchema = new mongoose.Schema({
    username: { // Correspond à votre 'userName'
        type: String,
        required: false,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: false,
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^[\w-]+(?:\.[\w-]+)*@(?:[\w-]+\.)+[a-zA-Z]{2,7}$/, 'Veuillez entrer une adresse email valide']
    },
    password: {
        type: String,
        required: false
    },
    role: {
        type: String,
        enum: ['Requester', 'Technician', 'Manager', 'Admin'],
        default: 'Requester'
    },
    firstName: {
        type: String,
        trim: true
    },
    lastName: {
        type: String,
        trim: true
    },
    phone: {
        type: String,
        trim: true
    },
    address: {
        type: String,
        trim: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true // Ajoute automatiquement les champs _id, createdAt et updatedAt
});
// --- Middleware Mongoose pour hacher le mot de passe avant de sauvegarder ---
userSchema.pre('save', async function(next) {
    // Ne hache que si le mot de passe a été modifié (ou est nouveau)
    if (!this.isModified('password')) {
        return next();
    }
    try {
        const salt = await bcrypt.genSalt(10); // Générer un "sel"
        this.password = await bcrypt.hash(this.password, salt); // Hacher le mot de passe
        next();
    } catch (err) {
        next(err); // Passer l'erreur au middleware suivant
    }
});

// --- Méthode pour comparer les mots de passe hachés ---
userSchema.methods.matchPassword = async function(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};


module.exports = mongoose.model('User', userSchema);