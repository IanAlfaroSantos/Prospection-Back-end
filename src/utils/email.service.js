import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export const sendWelcomeEmail = async (email, name) => {
    try {
        await transporter.sendMail({
            from: `"Plataforma de Prospección" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "¡Bienvenido a bordo! 🚀",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                    <h2 style="color: #6366f1;">Hola ${name},</h2>
                    <p>¡Bienvenido a tu nueva plataforma estratégica de prospección!</p>
                    <p>Tu cuenta ha sido creada exitosamente. Ya puedes empezar a buscar leads y generar nuevas oportunidades de negocio con tu propia marca.</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                    <p style="font-size: 12px; color: #999;">Si no te registraste, por favor ignora este correo.</p>
                </div>
            `
        });
    } catch (error) {
        console.error("Error sending welcome email:", error);
    }
};

export const sendRecoveryCode = async (email, code) => {
    try {
        await transporter.sendMail({
            from: `"Seguridad de Plataforma" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Código de recuperación de contraseña 🔐",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; text-align: center;">
                    <h2 style="color: #6366f1;">Recuperación de Contraseña</h2>
                    <p>Has solicitado restablecer tu contraseña. Utiliza el siguiente código de 6 dígitos para continuar:</p>
                    <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <span style="font-size: 32px; font-weight: 800; letter-spacing: 10px; color: #6366f1;">${code}</span>
                    </div>
                    <p style="color: #ef4444; font-weight: bold;">Este código expira en 15 minutos.</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                    <p style="font-size: 12px; color: #999;">Si no solicitaste este cambio, te recomendamos actualizar tu seguridad.</p>
                </div>
            `
        });
    } catch (error) {
        console.error("Error sending recovery email:", error);
    }
};

export const sendSecurityAlert = async (email, name, action) => {
    try {
        await transporter.sendMail({
            from: `"Alertas de Seguridad" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `Alerta de Seguridad: ${action} 🛡️`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                    <h2 style="color: #6366f1;">Hola ${name},</h2>
                    <p>Te informamos que se ha realizado la siguiente acción en tu cuenta:</p>
                    <div style="background-color: #fefce8; padding: 15px; border-left: 4px solid #facc15; margin: 15px 0;">
                        <strong>${action}</strong>
                    </div>
                    <p>Si fuiste tú, no necesitas hacer nada. Si no reconoces esta acción, cambia tu contraseña inmediatamente.</p>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                    <p style="font-size: 12px; color: #999;">Security Team</p>
                </div>
            `
        });
    } catch (error) {
        console.error("Error sending security alert:", error);
    }
};
