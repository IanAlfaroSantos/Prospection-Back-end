
import SearchHistory from './Search.model.js';
import { automatedSearch } from './search.service.js';

export const startSearch = async (req, res) => {
    const category = req.body.category || req.body.query || 'General';
    const country = req.body.country || req.body.location || 'Guatemala';
    const maxResults = Number(req.body.maxResults || 10);
    const subcategory = req.body.subcategory || '';

    try {
        const history = await SearchHistory.create({
            country,
            category,
            subcategory,
            maxResults,
            user: req.usuario?._id,
            status: 'en_progreso'
        });

        const results = await automatedSearch(country, category, subcategory, maxResults);

        history.resultsFound = results.length;
        history.status = 'completado';
        await history.save();

        const mappedResults = results.map((r) => ({
            _id: r._id,
            title: r.name,
            link: r.website,
            snippet: r.category || r.sector || category,
            country: r.country,
            category: r.category || r.sector || category,
            subcategory: r.subcategory || '',
            website: r.website || '',
            fullAddress: r.fullAddress || r.address || '',
            phone: r.phone || '',
            whatsapp: r.whatsapp || '',
            extension: r.extension || '',
            email: r.email || '',
            source: r.source || 'Brave Search'
        }));

        return res.json({
            message: 'Búsqueda completada',
            results: mappedResults,
            historyId: history._id
        });
    } catch (error) {
        console.error('[Search Error] Fatal search failure:', error);
        return res.status(500).json({ message: 'Error interno en el buscador. Intenta de nuevo.' });
    }
};

export const getHistory = async (req, res) => {
    try {
        const history = await SearchHistory.find({ user: req.usuario?._id }).sort({ createdAt: -1 });
        return res.json(history);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};
