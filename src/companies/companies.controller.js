import { Company, Contact } from './Company.model.js';
import User from '../auth/User.model.js';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

export const getAllCompanies = async (req, res) => {
    try {
        const filter = {};
        const category = req.query.category;
        if (category && category !== 'Todos') filter.sector = category;
        const companies = await Company.find(filter).sort({ createdAt: -1 });
        const enrichedCompanies = await Promise.all(companies.map(async (company) => {
            const contactCount = await Contact.countDocuments({ company: company._id });
            return { ...company._doc, contactCount };
        }));
        res.json(enrichedCompanies);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCompanyCategories = async (_req, res) => {
    try {
        const categories = await Company.distinct('sector', { sector: { $nin: [null, ''] } });
        res.json({ categories: categories.sort((a, b) => a.localeCompare(b, 'es')) });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const getCompanyDetails = async (req, res) => {
    try {
        const company = await Company.findById(req.params.id);
        if (!company) return res.status(404).json({ message: 'Empresa no encontrada' });
        const contacts = await Contact.find({ company: req.params.id });
        res.json({ ...company._doc, contacts });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createManualCompany = async (req, res) => {
    try {
        const { name, website, sector, country, address, fullAddress, contacts } = req.body;
        const existing = await Company.findOne({ $or: [{ name, country }, ...(website ? [{ website }] : [])] });
        if (existing) return res.status(400).json({ success: false, message: 'La empresa ya existe' });

        const company = new Company({
            name,
            website,
            sector: sector || 'General',
            country: country || 'Desconocido',
            source: 'Manual',
            address: fullAddress || address || '',
            fullAddress: fullAddress || address || ''
        });
        await company.save();

        if (contacts && contacts.length > 0) {
            const contactDocs = contacts.map((c) => ({ email: c.email, type: c.type || 'General', company: company._id }));
            await Contact.insertMany(contactDocs);
        }
        res.status(201).json({ success: true, company });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const contactCompany = async (req, res) => {
    try {
        const { id } = req.params;
        const { subject, body } = req.body;
        const userUid = req.usuario._id;
        const user = await User.findById(userUid);
        const orgName = user?.organization || 'Mi Empresa';

        const contacts = await Contact.find({ company: id });
        if (!contacts || contacts.length === 0) {
            return res.status(400).json({ success: false, message: 'No hay contactos registrados' });
        }

        const emails = contacts.map((c) => c.email);
        await transporter.sendMail({
            from: `"${orgName}" <${process.env.EMAIL_USER}>`,
            bcc: emails.join(','),
            subject,
            html: `<div style="font-family: sans-serif; max-width: 600px; padding: 20px;">${body.replace(/\n/g, "<br/>")}</div>`
        });

        res.json({ success: true, msg: 'Enviado correctamente' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const sendGlobalMassEmail = async (req, res) => {
    try {
        const { subject, body, category } = req.body;
        const userUid = req.usuario._id;
        const user = await User.findById(userUid);
        const orgName = user?.organization || 'Mi Empresa';

        const companyFilter = category && category !== 'Todos' ? { sector: category } : {};
        const companies = await Company.find(companyFilter).select('_id');
        const companyIds = companies.map((company) => company._id);
        const allContacts = await Contact.find(companyIds.length ? { company: { $in: companyIds } } : {});

        if (allContacts.length === 0) return res.status(400).json({ success: false, message: 'No hay contactos para esta categoría' });

        const emails = [...new Set(allContacts.map((c) => c.email))];
        await transporter.sendMail({
            from: `"${orgName}" <${process.env.EMAIL_USER}>`,
            bcc: emails.join(','),
            subject,
            html: `<div style="font-family: sans-serif; max-width: 600px; padding: 20px;">${body.replace(/\n/g, "<br/>")}</div>`
        });

        res.json({ success: true, count: emails.length, category: category || 'Todos' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const addContactToCompany = async (req, res) => {
    try {
        const { id } = req.params;
        const { email, role } = req.body;
        const contact = new Contact({
            email,
            role: role || 'General',
            company: id
        });
        await contact.save();
        res.status(201).json({ success: true, contact });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteContact = async (req, res) => {
    try {
        const { id } = req.params;
        await Contact.findByIdAndDelete(id);
        res.json({ success: true, msg: 'Contacto eliminado' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getStats = async (_req, res) => {
    try {
        const totalCompanies = await Company.countDocuments();
        const totalContacts = await Contact.countDocuments();
        const statsByCountry = await Company.aggregate([{ $group: { _id: '$country', count: { $sum: 1 } } }]);
        const statsBySector = await Company.aggregate([{ $group: { _id: '$sector', count: { $sum: 1 } } }]);
        res.json({ totalCompanies, totalContacts, statsByCountry, statsBySector });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
