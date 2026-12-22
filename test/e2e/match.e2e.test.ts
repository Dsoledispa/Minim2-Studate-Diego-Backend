import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import app from '../../src/app';
import { clearTestDb, connectTestDb, disconnectTestDb, loginAs, PASSWORD } from '../helpers/db';

// H13 · Escenario: El recorrido del match funciona de punta a punta
//   Dado dos estudiantes recien registrados que han iniciado sesion
//   Cuando los dos se dan A+ en La Orla
//   Entonces se abre un Date entre ellos
//   Y los dos lo ven en su lista de Dates
//
// Es un recorrido: cada paso usa lo que ha dejado el anterior y se ejecutan en orden
describe('E2E · El recorrido del match', () => {
    let anaId: string;
    let brunoId: string;
    let anaToken: string;
    let brunoToken: string;
    let dateId: string;

    beforeAll(async () => {
        await connectTestDb();
        await clearTestDb();
    });

    afterAll(disconnectTestDb);

    it('Ana y Bruno se registran (201, rol user y sin contraseña en la respuesta)', async () => {
        const ana = await request(app).post('/auth/register').send({ name: 'Ana', email: 'ana@example.com', password: PASSWORD });
        const bruno = await request(app).post('/auth/register').send({ name: 'Bruno', email: 'bruno@example.com', password: PASSWORD });

        expect(ana.status).toBe(201);
        expect(bruno.status).toBe(201);
        expect(ana.body.user.role).toBe('user');
        expect(ana.body.user.password).toBeUndefined();

        anaId = ana.body.user._id;
        brunoId = bruno.body.user._id;
    });

    it('los dos inician sesión y reciben su token', async () => {
        anaToken = await loginAs('ana@example.com');
        brunoToken = await loginAs('bruno@example.com');

        expect(anaToken).toEqual(expect.any(String));
        expect(brunoToken).toEqual(expect.any(String));
    });

    it('a Ana le sale el Expediente de Bruno en La Orla', async () => {
        const res = await request(app).get('/orla/next').set('Authorization', `Bearer ${anaToken}`);

        expect(res.status).toBe(200);
        expect(res.body.user._id).toBe(brunoId);
    });

    it('Ana le da A+ a Bruno y todavía no hay Date', async () => {
        const res = await request(app).post('/orla/votes').set('Authorization', `Bearer ${anaToken}`).send({ to: brunoId, value: 'A+' });

        expect(res.status).toBe(201);
        expect(res.body.date).toBeNull();
    });

    it('Bruno le da A+ a Ana y se abre el Date entre los dos', async () => {
        const res = await request(app).post('/orla/votes').set('Authorization', `Bearer ${brunoToken}`).send({ to: anaId, value: 'A+' });

        expect(res.status).toBe(201);
        expect(res.body.date).not.toBeNull();

        dateId = res.body.date._id;
    });

    it('los dos ven el Date en su lista de Dates', async () => {
        for (const token of [anaToken, brunoToken]) {
            const res = await request(app).get('/dates').set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.dates.map((date: { _id: string }) => date._id)).toContain(dateId);
        }
    });
});
