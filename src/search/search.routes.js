import { Router } from 'express';
import { startSearch, getHistory } from './search.controller.js';
import { validarJWT } from '../middlewares/validar-jwt.js';

const router = Router();

router.post('/start', validarJWT, startSearch);
router.get('/history', validarJWT, getHistory);

export default router;
