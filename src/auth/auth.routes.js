import { Router } from 'express';
import { 
    register, 
    login, 
    getMe, 
    updateProfile, 
    changePassword, 
    forgotPassword, 
    resetPassword 
} from './auth.controller.js';
import { validarJWT } from '../middlewares/validar-jwt.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', validarJWT, getMe);

// Profile and Password Management
router.put('/profile', validarJWT, updateProfile);
router.put('/change-password', validarJWT, changePassword);

// Recovery flow (Public)
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;
