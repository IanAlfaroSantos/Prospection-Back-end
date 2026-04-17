import nodemailer from 'nodemailer';
const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
export const sendWelcomeEmail = async (email, name) => {
    const mailOptions = {
        from: `"Prospector CA" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: '¡Bienvenido a Prospector CA!',
        html: `<h1>Hola ${name}</h1><p>Tu cuenta ha sido creada exitosamente. Bienvenido a la plataforma de prospección comercial más avanzada de Centroamérica.</p>`
    };
    try {
        await transporter.sendMail(mailOptions);
    } catch (error) {
        console.error('Error sending welcome email:', error);
    }
};
export const sendLoginNotification = async (email, username) => {
    const mailOptions = {
        from: `"Prospector CA" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Notificación de Inicio de Sesión',
        html: `<p>Hola, se ha detectado un nuevo inicio de sesión en tu cuenta (${username}) el ${new Date().toLocaleString()}.</p>`
    };
    try {
        await transporter.sendMail(mailOptions);
    } catch (error) {
        console.error('Error sending login notification email:', error);
    }
};
