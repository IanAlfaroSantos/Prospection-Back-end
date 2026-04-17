import mongoose from 'mongoose';
const responseSchema = new mongoose.Schema({
    sender: { type: String, required: true },
    subject: { type: String },
    body: { type: String },
    date: { type: Date, default: Date.now },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
    contact: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact' },
    classification: { 
        type: String, 
        enum: [
            'interesado', 
            'solicita_informacion', 
            'no_interesado', 
            'llamar_despues', 
            'reagendar', 
            'fuera_de_oficina', 
            'invalido', 
            'no_clasificado'
        ],
        default: 'no_clasificado'
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    assignmentDate: { type: Date },
    observations: { type: String },
    status: { type: String, enum: ['pendiente', 'en_seguimiento', 'cerrado', 'perdido'], default: 'pendiente' }
}, {
    timestamps: true
});
const Response = mongoose.model('Response', responseSchema);
export default Response;
