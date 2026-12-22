import cookieParser from 'cookie-parser';
import express from 'express';
import swaggerUi from 'swagger-ui-express'; // permite mostrar Swagger en el navegador.
import swaggerDocument from './config/swagger'; // importa el documento que hemos creado en swagger.ts
import { Cors } from './middleware/Cors';
import ErrorHandler from './middleware/ErrorHandler';
import Logger from './middleware/Logger';
import authRoutes from './routes/Auth';
import blockRoutes from './routes/Block';
import dateRoutes from './routes/Date';
import gradeRoutes from './routes/Grade';
import orlaRoutes from './routes/Orla';
import planRoutes from './routes/Plan';
import reportRoutes from './routes/Report';
import safetyAlertRoutes from './routes/SafetyAlert';
import userRoutes from './routes/Users';

// La aplicacion de Express: middlewares, rutas y errores. Aqui no se conecta a MongoDB ni se escucha en
// ningun puerto: de eso se encarga server.ts. Asi los tests (test/) usan exactamente la misma app que
// produccion, sin tener que arrancar el servidor.
const app = express();

// En los tests no se registra cada peticion: la salida de npm test se quedaria llena de lineas
if (process.env.NODE_ENV !== 'test') {
    app.use(Logger);
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Lee la cabecera Cookie y deja las cookies en req.cookies (la del refresh token la usa /auth)
app.use(cookieParser());

/** CORS */
app.use(Cors);

/** Routes */
// Cada router protege sus propias rutas con VerifyToken y RequireRole (ver src/routes/).
// /auth es publica: registro, login, refresh y logout.
app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/grades', gradeRoutes);
app.use('/orla', orlaRoutes);
app.use('/dates', dateRoutes);
app.use('/plans', planRoutes);
app.use('/blocks', blockRoutes);
app.use('/reports', reportRoutes);
app.use('/alerts', safetyAlertRoutes);

// La documentacion y el healthcheck son publicos
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

/** Healthcheck */
/**
 * @openapi
 * /ping:
 *   get:
 *     tags: [Health]
 *     summary: Comprueba que la API está viva
 *     security: []
 *     responses:
 *       200:
 *         description: La API responde
 *         content:
 *           application/json:
 *             example: { hello: world }
 */
app.get('/ping', (req, res) => res.status(200).json({ hello: 'world' }));

/** Error handling */
app.use((req, res, next) => {
    next(new Error('Not found'));
});

app.use(ErrorHandler);

export default app;
