// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');

dotenv.config(); // Charge les variables d'environnement depuis .env

const app = express();
const PORT = process.env.PORT || 5000; // Le port par défaut sera 5000

// Middlewares
app.use(express.json()); // Pour parser les requêtes JSON (req.body)
app.use(cors()); // Permet à votre application Angular de communiquer avec ce backend

// Connexion à MongoDB
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/maintenance_db', {
    // Les options suivantes sont recommandées pour éviter les warnings
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log('Connexion à MongoDB réussie !'))
.catch(err => console.error('Erreur de connexion à MongoDB :', err));

// Route de test simple
app.get('/', (req, res) => {
    res.send('API de Maintenance active !');
});

// Démarrer le serveur
app.listen(PORT, () => {
    console.log(`Serveur Backend démarré sur le port ${PORT}`);
});