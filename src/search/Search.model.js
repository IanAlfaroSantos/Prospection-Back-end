import mongoose from 'mongoose';
const searchHistorySchema = new mongoose.Schema({
    country: { type: String, required: true },
    category: { type: String, required: true },
    subcategory: { type: String },
    maxResults: { type: Number },
    resultsFound: { type: Number, default: 0 },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['completado', 'fallido', 'en_progreso'], default: 'en_progreso' }
}, {
    timestamps: true
});
const SearchHistory = mongoose.model('SearchHistory', searchHistorySchema);
export default SearchHistory;
