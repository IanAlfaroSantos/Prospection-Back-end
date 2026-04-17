import { Router } from 'express';
import {
    getAllCompanies,
    getCompanyDetails,
    getStats,
    createManualCompany,
    contactCompany,
    addContactToCompany,
    sendGlobalMassEmail,
    deleteContact,
    getCompanyCategories
} from './companies.controller.js';
import { validarJWT } from '../middlewares/validar-jwt.js';

const router = Router();

router.get('/', validarJWT, getAllCompanies);
router.get('/categories', validarJWT, getCompanyCategories);
router.get('/stats', validarJWT, getStats);
router.get('/:id', validarJWT, getCompanyDetails);
router.post('/', validarJWT, createManualCompany);
router.post('/mass-email', validarJWT, sendGlobalMassEmail);
router.post('/:id/contact', validarJWT, contactCompany);
router.post('/:id/contacts', validarJWT, addContactToCompany);
router.delete('/contact/:id', validarJWT, deleteContact);

export default router;
