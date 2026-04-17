import { Router } from 'express';
import { Company, Contact } from '../companies/Company.model.js';

const router = Router();

// Simple endpoint to return empty data so frontend doesn't 404
router.get('/', async (req, res) => {
    // Return empty array for now since user wants mock data removed
    res.json([]);
});

export default router;
