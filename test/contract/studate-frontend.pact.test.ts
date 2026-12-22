import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { Verifier } from '@pact-foundation/pact';
import { afterAll, beforeAll, describe, it } from 'vitest';
import app from '../../src/app';
import { signAccessToken } from '../../src/services/AuthService';
import { clearTestDb, connectTestDb, createUser, disconnectTestDb } from '../helpers/db';

// H13 · Escenario: El backend cumple el contrato del frontend
//   Dado el contrato que generan los servicios del frontend
//   Cuando el backend lo verifica contra la API con una base de datos de test
//   Entonces cada interaccion del contrato se cumple
//
// Tests de contrato (Pact), lado del proveedor. El contrato lo escribe el frontend (packages/shared en el
// repo del frontend) y aqui se guarda una copia en pacts/. Pact lee cada interaccion, prepara los datos de
// su "Dado" (provider state), lanza la peticion a la API de verdad y compara la respuesta con la esperada.
// Si el backend quita o cambia algo que el frontend usa, este test falla y dice que.

// Los provider states: tienen que llamarse exactamente igual que en el contrato
const EXISTE_LAIA = 'existe la estudiante laia@example.com con la contraseña studate26';

// Lo que necesitamos del informe que da Pact cuando falla la verificación
interface InformePact {
    interactionResults?: {
        description: string;
        result: string;
        mismatch?: { mismatches?: { path?: string; mismatch: string }[] };
    }[];
}

// Pact lanza un error cuyo mensaje es un JSON muy largo. Aquí se deja solo lo que una persona necesita leer:
// qué interacciones fallan y por qué. El informe completo, interacción por interacción, ya sale antes en la
// salida. Si el error no tiene ese formato, se devuelve tal cual
const resumenDelFallo = (error: unknown) => {
    try {
        const informe = JSON.parse(error instanceof Error ? error.message : String(error)) as InformePact;

        const fallos = (informe.interactionResults ?? [])
            .filter((interaccion) => interaccion.result !== 'OK')
            .map((interaccion) => {
                const motivos = (interaccion.mismatch?.mismatches ?? []).map((m) => `${m.path ?? ''} ${m.mismatch}`.trim());
                return `  - ${interaccion.description}: ${motivos.join('; ')}`;
            });

        return new Error(`La API no cumple el contrato del frontend:\n${fallos.join('\n')}`);
    } catch {
        return error;
    }
};

describe('Contrato · la API cumple el contrato del frontend', () => {
    let server: Server;
    let baseUrl: string;

    // El token del contrato es inventado (access-token). Antes de cada peticion se cambia por uno real de
    // Laia, firmado con el mismo secreto que usa la API en los tests
    let laiaToken = '';

    beforeAll(async () => {
        await connectTestDb();

        // La API escucha en un puerto libre que elige el sistema (el 0), solo mientras dura el test
        server = app.listen(0);
        await new Promise((resolve) => server.once('listening', resolve));
        baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    afterAll(async () => {
        await new Promise((resolve) => server.close(resolve));
        await disconnectTestDb();
    });

    it('verifica cada interacción de pacts/studate-frontend-studate-api.json', async () => {
        const verifier = new Verifier({
            provider: 'studate-api',
            providerBaseUrl: baseUrl,
            pactUrls: [path.resolve(process.cwd(), 'pacts', 'studate-frontend-studate-api.json')],

            stateHandlers: {
                // Base de datos vacia con Laia dentro (la contraseña la pone createUser: studate26)
                [EXISTE_LAIA]: async () => {
                    await clearTestDb();
                    const laia = await createUser('Laia Puig', 'laia@example.com');
                    laiaToken = signAccessToken(laia);
                }
            },

            // Solo toca las peticiones que llevan token (GET /users/me): el login no lleva
            requestFilter: (req, res, next) => {
                if (req.headers.authorization) {
                    req.headers.authorization = `Bearer ${laiaToken}`;
                }
                next();
            },

            logLevel: 'warn'
        });

        try {
            await verifier.verifyProvider();
        } catch (error) {
            throw resumenDelFallo(error);
        }
    });
});
