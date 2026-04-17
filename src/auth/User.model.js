import { Schema, model } from 'mongoose';

const UserSchema = Schema({
    name: {
        type: String,
        required: [true, 'El nombre es obligatorio']
    },
    lastName: {
        type: String,
        required: [true, 'El apellido es obligatorio']
    },
    username: {
        type: String,
        required: [true, 'El nombre de usuario es obligatorio'],
        unique: true
    },
    email: {
        type: String,
        required: [true, 'El correo es obligatorio'],
        unique: true
    },
    phone: {
        type: String,
        required: [true, 'El número de teléfono es obligatorio']
    },
    password: {
        type: String,
        required: [true, 'La contraseña es obligatoria']
    },
    organization: { // PARA MARCA BLANCA
        type: String,
        required: [true, 'El nombre de tu empresa es obligatorio']
    },
    profileImage: {
        type: String,
        default: '' // Base64 encoding
    },
    companyLogo: {
        type: String,
        default: '' // Base64 encoding
    },
    resetCode: {
        type: String,
        default: ''
    },
    resetCodeExpires: {
        type: Date
    },
    role: {
        type: String,
        default: 'USER_ROLE'
    },
    status: {
        type: Boolean,
        default: true
    }
});

UserSchema.methods.toJSON = function() {
    const { __v, password, _id, ...user } = this.toObject();
    user.uid = _id;
    return user;
}

export default model('User', UserSchema);
