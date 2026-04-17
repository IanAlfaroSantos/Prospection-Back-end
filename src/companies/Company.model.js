import mongoose from 'mongoose';
const companySchema = new mongoose.Schema({
    name: { type: String, required: true },
    country: { type: String, required: true },
    sector: { type: String, required: true },
    subcategory: { type: String },
    website: { type: String },
    category: { type: String },
    phone: { type: String },
    email: { type: String },
    landline: { type: String },
    mobile: { type: String },
    whatsapp: { type: String },
    extension: { type: String },
    contactName: { type: String },
    contactRole: { type: String },
    address: { type: String },
    fullAddress: { type: String },
    source: { type: String },
    status: { 
        type: String, 
        enum: ['nuevo', 'contactado', 'interesado', 'no-interesado', 'oportunidad', 'cliente', 'descartado'], 
        default: 'nuevo' 
    },
    observations: { type: String },
    lastUpdated: { type: Date, default: Date.now }
}, {
    timestamps: true
});
companySchema.index({ name: 1, country: 1 }, { unique: true });
companySchema.index({ website: 1 }, { unique: true, sparse: true });
companySchema.index({ email: 1 }, { unique: true, sparse: true });
const Company = mongoose.model('Company', companySchema);
const contactSchema = new mongoose.Schema({
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    name: { type: String },
    email: { type: String, required: true },
    phone: { type: String },
    whatsapp: { type: String },
    extension: { type: String },
    role: { type: String }, 
    isIT: { type: Boolean, default: false }
}, {
    timestamps: true
});
contactSchema.index({ company: 1, email: 1 }, { unique: true });
const Contact = mongoose.model('Contact', contactSchema);
export { Company, Contact };
