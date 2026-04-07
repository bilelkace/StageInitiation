const mongoose = require('mongoose');

const pieceRemplaceeSchema = new mongoose.Schema({
    nom: { type: String, required: true },
    quantite: { type: Number, required: true, min: 1 },
    cout: { type: Number, required: true, min: 0 }
});

const interventionSchema = new mongoose.Schema({
   
    numero: { type: String, required: true, unique: true, trim: true },
    dateDemande: { type: Date, default: Date.now },
    description: { type: String, required: true, trim: true },
    natureProbleme: { type: String, required: true, trim: true },
    priorite: { type: String, required: true, enum: ['urgent', 'standard'] },
    typeMaintenance: { type: String, required: true, trim: true },
    localisation: { type: String, required: true, trim: true},
    batiment: { type: String, required: true, trim: true },
    equipementId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Equipement',
        required: true
    },
    nomIntervenant: { type: String, required: true, trim: true },
    actionsRealisees: { type: String, required: true, trim: true },
    piecesRemplacees: [pieceRemplaceeSchema],
    dureeIntervention: {
        debut: { type: Date, required: true },
        fin: { type: Date, required: true }
    },
    validationResponsable: { type: Boolean, required: true, default: false },
}, {
    timestamps: true
});
interventionSchema.pre('save', function(next) {
    // ÉTAPE 3: Vérifiez la valeur de 'numero' juste avant l'enregistrement
    console.log('Valeur de "numero" avant l\'enregistrement:', this.numero);
    next();
});
module.exports = mongoose.model('Intervention', interventionSchema);