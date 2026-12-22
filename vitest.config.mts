import { defineConfig } from 'vitest/config';

// Configuracion de los tests (npm test). Las variables de entorno van aqui y no en el script de npm
// para que funcione igual en Windows, Mac y Linux.
export default defineConfig({
    test: {
        include: ['test/**/*.test.ts'],
        env: {
            NODE_ENV: 'test',
            // Base de datos SOLO para los tests: se vacia en cada fichero de tests. Nunca la de desarrollo.
            // Con MONGO_URL_TEST se puede usar otra (por ejemplo una de Atlas), pero tiene que acabar en _test
            MONGO_URL: process.env.MONGO_URL_TEST ?? 'mongodb://127.0.0.1:27017/studate_test',
            JWT_SECRET: 'studate-test-access-secret',
            JWT_REFRESH_SECRET: 'studate-test-refresh-secret'
        },
        // Los ficheros de tests comparten la base de datos: se ejecutan uno detras de otro
        fileParallelism: false,
        testTimeout: 20000,
        hookTimeout: 20000
    }
});
