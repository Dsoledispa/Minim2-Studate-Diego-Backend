import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../src/app';
import { config } from '../../src/config/config';
import User from '../../src/models/User';

// La contraseña de todos los usuarios de los tests (como en el seed)
export const PASSWORD = 'studate26';

// Conecta con la base de datos de los tests. Si su nombre no acaba en _test, se niega y para los tests:
// asi es imposible vaciar la base de datos de desarrollo por error
export const connectTestDb = async () => {
    await mongoose.connect(config.mongo.url);

    const name = mongoose.connection.db?.databaseName ?? '';

    if (!name.endsWith('_test')) {
        await mongoose.disconnect();
        throw new Error(`Los tests solo usan una base de datos que acabe en _test, y esta es "${name}"`);
    }
};

// Borra los documentos de todas las colecciones (los indices se quedan), para empezar de cero
export const clearTestDb = async () => {
    for (const collection of Object.values(mongoose.connection.collections)) {
        await collection.deleteMany({});
    }
};

export const disconnectTestDb = () => mongoose.disconnect();

// Crea un usuario directamente en la base de datos. Hace falta para el admin: el registro siempre crea "user".
// La contraseña se cifra sola en el pre('save') del modelo
export const createUser = (name: string, email: string, role: 'user' | 'admin' = 'user') =>
    User.create({ name, email, password: PASSWORD, role });

// Inicia sesion por la API, como lo haria la app, y devuelve el access token
export const loginAs = async (email: string) => {
    const res = await request(app).post('/auth/login').send({ email, password: PASSWORD });

    return res.body.token as string;
};
