// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const bcrypt = require('bcryptjs'); // Assurez-vous d'avoir ce module si vous l'utilisez

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ===================================
// ÉTAPE 1 : MIDDLEWARES (À PLACER EN HAUT)
// ===================================
// Middleware pour parser les requêtes JSON (req.body)
app.use(express.json());

// Middleware CORS pour permettre à votre frontend de communiquer
// Placez-le ici pour qu'il s'applique à toutes les routes
app.use(cors());

// ===================================
// ÉTAPE 2 : CONNEXION À LA BASE DE DONNÉES
// ===================================
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/maintenance_db', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('Connexion à MongoDB réussie !'))
.catch(err => console.error('Erreur de connexion à MongoDB :', err));

// ===================================
// ÉTAPE 3 : IMPORTATION ET UTILISATION DES ROUTES
// ===================================
// Importez vos fichiers de routes
const userRoutes = require('./routes/userRoutes');
const interventionRoutes = require('./routes/interventionRoutes');
const projetRoutes = require('./routes/projetRoutes');
const intervenantRoutes = require('./routes/intervenantRoutes');
const equipementRoutes = require('./routes/equipementRoutes'); 
const pieceRoutes = require('./routes/pieceRoutes');
const consommationEnergetiqueRoutes = require('./routes/consommationEnergetiqueRoutes');
const authRoutes = require('./routes/authRoutes');

// Utilisez les routes. Elles doivent se trouver après les middlewares.
app.use('/api/users', userRoutes);
app.use('/api/interventions', interventionRoutes);
app.use('/api/projets', projetRoutes);
app.use('/api/intervenants', intervenantRoutes);
app.use('/api/equipements', equipementRoutes);
app.use('/api/pieces', pieceRoutes);
app.use('/api/consommations-energetiques', consommationEnergetiqueRoutes);
app.use('/api/auth', authRoutes); // Route pour l'authentification

// Route de test simple pour vérifier si le serveur est actif
app.get('/', (req, res) => {
    res.send('API de Maintenance active !');
});

// ===================================
// ÉTAPE 4 : DÉMARRER LE SERVEUR
// ===================================
app.listen(PORT, () => {
    console.log(`Serveur Backend démarré sur le port ${PORT}`);
});