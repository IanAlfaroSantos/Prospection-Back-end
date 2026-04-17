import mongoose from 'mongoose';
const campaignSchema = new mongoose.Schema({
    title: { type: String, required: true },
    subject: { type: String, required: true },
    body: { type: String, required: true },
    status: { 
        type: String, 
        enum: ['borrador', 'programado', 'enviando', 'completado', 'pausado', 'error'], 
        default: 'borrador' 
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    sentAt: { type: Date },
    stats: {
        total: { type: Number, default: 0 },
        sent: { type: Number, default: 0 },
        failed: { type: Number, default: 0 },
        responded: { type: Number, default: 0 }
    }
}, {
    timestamps: true
});
const Campaign = mongoose.model('Campaign', campaignSchema);
const recipientSchema = new mongoose.Schema({
    campaign: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
    contact: { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
    status: { 
        type: String, 
        enum: ['pendiente', 'enviado', 'fallido', 'rebotado', 'respondido'], 
        default: 'pendiente' 
    },
    sentAt: { type: Date },
    error: { type: String }
}, {
    timestamps: true
});
const CampaignRecipient = mongoose.model('CampaignRecipient', recipientSchema);
export { Campaign, CampaignRecipient };
