import http from 'http';
import mongoose from 'mongoose';
import app from './app';
import { config } from './config/config';
import { StartExpireDates } from './jobs/ExpireDates';
import Logging from './library/Logging';
import { StartChat } from './sockets/Chat';

// Punto de entrada de la API: conecta con MongoDB y, si va bien, arranca el servidor.
// La app de Express (rutas y middlewares) esta en app.ts.

/** Connect to Mongo */
mongoose
    .connect(config.mongo.url, { retryWrites: true, w: 'majority' })
    .then(() => {
        Logging.info('Mongo connected successfully.');
        StartServer();
    })
    .catch((error) => Logging.error(error));

/** Only Start Server if Mongoose Connects */
const StartServer = () => {
    // Creamos el servidor HTTP con Express y lo ponemos a escuchar en el puerto del .env.
    // Express y socket.io comparten este mismo servidor (y el mismo puerto)
    const server = http.createServer(app);

    /** Chat (socket.io) */
    StartChat(server);

    /** Cierre de los Dates caducados, cada minuto */
    StartExpireDates();

    server.listen(config.server.port, () => Logging.info(`Server is running on port ${config.server.port}`));
};
