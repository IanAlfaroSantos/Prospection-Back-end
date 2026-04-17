'use strict';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { dbConnection } from './mongo.js';
import authRoutes from '../src/auth/auth.routes.js';
import companyRoutes from '../src/companies/companies.routes.js';
import searchRoutes from '../src/search/search.routes.js';
import campaignRoutes from '../src/campaigns/campaigns.routes.js';
import responseRoutes from '../src/responses/responses.routes.js';
import limiter from '../src/middlewares/validar-cant-peticiones.js';

const middlewares = (app) => {
    app.use(express.urlencoded({ limit: '50mb', extended: true }));
    app.use(cors());
    app.use(express.json({ limit: '50mb' }));
    app.use(helmet());
    app.use(morgan('dev'));
    app.use(limiter);
}

const routes = (app) => {
    app.use('/api/auth', authRoutes);
    app.use('/api/companies', companyRoutes);
    app.use('/api/search', searchRoutes);
    app.use('/api/campaigns', campaignRoutes);
    app.use('/api/responses', responseRoutes);
}

const conectarDB = async () => {
    try {
        await dbConnection();
        console.log('¡¡Conexión a la base de datos exitosa!!');
    } catch (error) {
        console.error('Error al conectar a la base de datos:', error);
        process.exit(1);
    }
}

export const initServer = async () => {
    const app = express();
    const port = process.env.PORT || 3000;

    app.set('trust proxy', 1);

    try {
        middlewares(app);
        await conectarDB();
        routes(app);
        app.listen(port);
        console.log(`Server running on port ${port}`);
    } catch (error) {
        console.log(`Server init failed: ${error}`);
    }
}
