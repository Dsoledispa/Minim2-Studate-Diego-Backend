import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../../src/app';
import { clearTestDb, connectTestDb, createUser, disconnectTestDb, loginAs } from '../helpers/db';

// H13 · Escenario: Sin permisos no se entra
//   Dado un estudiante con sesion
//   Cuando pide la lista de Planes del backoffice
//   Entonces la API responde 403
describe('E2E · Sin permisos no se entra', () => {
    beforeAll(async () => {
        await connectTestDb();
        await clearTestDb();
        await createUser('Laia', 'laia@example.com');
        await createUser('Admin', 'admin@example.com', 'admin');
    });

    afterAll(disconnectTestDb);

    it('sin token, la API responde 401', async () => {
        const res = await request(app).get('/users/me');

        expect(res.status).toBe(401);
    });

    it('con la contraseña mal, el login responde 401 y no da token', async () => {
        const res = await request(app).post('/auth/login').send({ email: 'laia@example.com', password: 'no-es-esta' });

        expect(res.status).toBe(401);
        expect(res.body.token).toBeUndefined();
    });

    it('un estudiante pide la lista de Planes y recibe 403', async () => {
        const token = await loginAs('laia@example.com');
        const res = await request(app).get('/plans').set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(403);
    });

    it('el admin pide la lista de Planes y recibe 200', async () => {
        const token = await loginAs('admin@example.com');
        const res = await request(app).get('/plans').set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
    });
});
