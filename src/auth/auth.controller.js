import bcryptjs from 'bcryptjs';
import User from './User.model.js';
import { generarJWT } from '../helpers/generar-jwt.js';
import { sendWelcomeEmail, sendRecoveryCode, sendSecurityAlert } from '../utils/email.service.js';

export const register = async (req, res) => {
    const { name, lastName, username, phone, email, password, organization } = req.body;
    try {
        const user = new User({ name, lastName, username, phone, email, password, organization });
        
        // Encriptar password
        const salt = bcryptjs.genSaltSync();
        user.password = bcryptjs.hashSync(password, salt);
        
        await user.save();
        
        const token = await generarJWT(user.id);
        
        // Un saludo de bienvenida (Marca Blanca)
        sendWelcomeEmail(email, name).catch(console.error);

        res.json({
            user,
            token
        });
    } catch (error) {
        res.status(500).json({ msg: error.message });
    }
};

export const login = async (req, res) => {
    const { identifier, password } = req.body; // username or email
    try {
        const user = await User.findOne({ 
            $or: [{ email: identifier }, { username: identifier }] 
        });
        if (!user) return res.status(400).json({ msg: 'Usuario no encontrado' });
        
        const validPassword = bcryptjs.compareSync(password, user.password);
        if (!validPassword) return res.status(400).json({ msg: 'Password incorrecto' });
        
        const token = await generarJWT(user.id);
        
        sendSecurityAlert(user.email, user.name, "Nuevo inicio de sesión en tu cuenta").catch(console.error);

        res.json({
            user,
            token
        });
    } catch (error) {
        res.status(500).json({ msg: 'Error de servidor' });
    }
};

export const getMe = async (req, res) => {
    res.json(req.usuario);
};

export const updateProfile = async (req, res) => {
    const { name, lastName, username, phone, organization, profileImage, companyLogo } = req.body;
    try {
        const updateData = { name, lastName, username, phone, organization };
        if (profileImage !== undefined) updateData.profileImage = profileImage;
        if (companyLogo !== undefined) updateData.companyLogo = companyLogo;

        const user = await User.findByIdAndUpdate(req.usuario._id, updateData, { new: true });
        
        sendSecurityAlert(user.email, user.name, "Actualización de perfil y/o marca blanca").catch(console.error);
        
        res.json(user);
    } catch (error) {
        res.status(500).json({ msg: "Error al actualizar perfil" });
    }
};

export const changePassword = async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    try {
        const user = await User.findById(req.usuario._id);
        const validPassword = bcryptjs.compareSync(oldPassword, user.password);
        if (!validPassword) return res.status(400).json({ msg: "La contraseña anterior es incorrecta" });

        const salt = bcryptjs.genSaltSync();
        user.password = bcryptjs.hashSync(newPassword, salt);
        await user.save();

        sendSecurityAlert(user.email, user.name, "Cambio de contraseña exitoso").catch(console.error);

        res.json({ success: true, msg: "Contraseña actualizada exitosamente" });
    } catch (error) {
        res.status(500).json({ msg: "Error de servidor" });
    }
};

export const forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ msg: "Usuario no encontrado" });

        // Generate 6-digit code and save it
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        user.resetCode = code;
        user.resetCodeExpires = Date.now() + 15 * 60 * 1000; // 15 mins
        await user.save();

        await sendRecoveryCode(email, code);

        res.json({ success: true, msg: "Código enviado a tu correo" });
    } catch (error) {
        res.status(500).json({ msg: "Error al enviar el código" });
    }
};

export const resetPassword = async (req, res) => {
    const { email, code, newPassword } = req.body;
    try {
        const user = await User.findOne({ 
            email, 
            resetCode: code, 
            resetCodeExpires: { $gt: Date.now() } 
        });
        
        if (!user) return res.status(400).json({ msg: "El código es inválido o ha expirado" });

        const salt = bcryptjs.genSaltSync();
        user.password = bcryptjs.hashSync(newPassword, salt);
        user.resetCode = undefined;
        user.resetCodeExpires = undefined;
        await user.save();

        sendSecurityAlert(user.email, user.name, "Restablecimiento de contraseña exitoso").catch(console.error);

        res.json({ success: true, msg: "Contraseña restablecida con éxito" });
    } catch (error) {
        res.status(500).json({ msg: "Error al resetear contraseña" });
    }
};
