# AI_LOG Mínimo 2

Herramienta: Claude Code (Anthropic). Modelo: Claude Opus 5.5.

Prompts del examen del Mínimo 2. Las mismas entradas están también al final de `AI_LOG.md`. Este fichero es
igual en el backend y en el frontend, porque el Mínimo 2 cruza los dos repositorios.

Encargo del enunciado para Diego (G3): "Implementar tests end-to-end i tests de contracte, i integrar-ne
l'execució a les pipelines de CI/CD". Card: [H13](https://github.com/mariacazorla/STUDUDATE---BACKEND/issues/16).

## 1. Qué pide el Mínimo 2 y qué ficheros tocar

- **Pregunta:** qué le pide el enunciado a Diego y qué ficheros habría que tocar, como punto de control.
- **Prompt:** (con el PDF del enunciado adjunto) «Vale, ha empezado el segundo mínimo, que consiste en hacer solo lo que me han pedido a mí, Diego, del grupo 3. Por ahora solo analicemos qué me piden hacer a mí, qué ficheros hay que tocar, a modo de punto de control.»
- **Incoherencias:** el backend no tenía ningún test ni librería de tests, y el contrato entre backend y frontend solo existía como texto en los LOGS.md.
- **Solución:** primer análisis de los dos repos (backend Express sin tests; frontend con 7 tests unitarios que simulan `fetch`) y una propuesta inicial con Pact para el contrato y Playwright para los E2E, sin tocar código.

## 2. Teoría de testing, alcance y "a la antigua"

- **Pregunta:** qué es un test de contrato, por qué Pact, qué teoría de testing aplicamos y qué alcance es razonable.
- **Prompt:** «Tengo dudas, ¿qué es un test de contrato, y por qué usar Pact? Vale, ahora te explico la situación. Esto es un entregable de clase, pero también lo hecho tiene que estar integrado dentro del proyecto final de Studate, entonces sí meteremos el Gherkin dentro del GitHub Projects que tenemos. No podemos usar en esta ocasión Playwright porque la idea es que lo entregable lo puedan validar y testear mis profesores, que son de la vieja escuela, así que hay que hacer los tests a la antigua. Creo yo que podemos definir este ejercicio en dos partes, la parte de testing y la parte de CI/CD, ¿me equivoco? Necesito que me expliques un poco de teoría de testing, para ver qué buscamos aplicar. También los profesores buscan que no usemos la IA, como mucho para consultar, lo que estoy haciendo ahora. Eso significa que lo que vayamos a hacer se debería de poder hacer dentro de dos horas de trabajo humano, es decir, tampoco nos pongamos locos a hacer cosas. Se podría decir que lo que tenemos que hacer es una muestra y ya en el proyecto final metemos todo lo aprendido a nivel general. Analiza todo esto.»
- **Incoherencias:** la propuesta inicial usaba Playwright, que necesita navegadores; se descarta porque los profesores tienen que poder ejecutarlo con `npm test`.
- **Solución:** explicación de la pirámide de tests, caja negra, AAA, aislamiento y dobles de test, contrato desde el consumidor y desde el proveedor, y CI frente a CD. Los E2E pasan a ser de la API (Supertest y Vitest, sin navegador).

## 3. El enunciado manda y una sola card

- **Pregunta:** cómo trabajar si se puede usar la IA, qué es lo obligatorio y qué cambia en el alcance.
- **Prompt:** «A ver, sí podemos usar IA. Lo que haré será pedirte que me muestres los fragmentos de código a añadir y yo los validaré y lo añades. Además, por favor, vuélvete a leer el entregable del segon mínim, el PDF, y guárdate a fuego lo que tengo que hacer. Hay que aplicar test de contrato y se tiene que crear una SOLA card de Gherkin. Por favor, ten esto clarísimo, esto es el rey de todo. Ahora que sabes que voy a usar la IA, podemos hacer más cosas, pero más que hacer más, busco hacer las cosas bien hechas. Analiza esto y guarda el propósito de este mínim 2 a fuego para este repositorio, que es el del PDF. Otra cosa es las matizaciones que yo te diga, pero lo del PDF va a misa.»
- **Incoherencias:** el prompt pone el acento en el contrato, pero el enunciado pide también los tests end-to-end: no se pueden quedar fuera.
- **Solución:** el encargo literal queda guardado como regla del Mínimo 2: E2E, contrato y su ejecución en la CI/CD, con una sola card Gherkin. Se vuelve a Pact por ser el contrato de verdad (desde el consumidor) y cada fragmento de código se enseña antes de escribirlo.

## 4. Qué es Pact y su flujo

- **Pregunta:** cómo funciona Pact, cuál es su flujo y cómo se valida.
- **Prompt:** «Que quede clara una cosa: en este mínimo 2 nada se despliega a la máquina del servidor, así que esa parte nos la ahorramos por ahora, pero sí la haremos para el proyecto final. Mira, si algo creo yo el Gherkin o como se llame, pero aun así deberías de tener acceso tú mismo. Necesito que me expliques mejor cómo funciona lo de Pact, cuál es su flujo, cómo lo puedo validar yo, a nivel teórico para entenderlo. Luego de entender bien esto me harás el plan de acción.»
- **Incoherencias:** ninguna importante. Se comprueba que el `gh` local tiene acceso al GitHub Project y se mira el formato de las cards H1 a H12.
- **Solución:** explicación del consumidor y el proveedor, las interacciones, los matchers, los provider states, el fichero de contrato, cómo pasa de un repo a otro y tres sabotajes para comprobar que funciona.

## 5. Por qué no un Pact Broker ahora

- **Pregunta:** qué esfuerzo supone usar un Pact Broker desde ya.
- **Prompt:** «¿Y por qué no usamos el Pact Broker desde ya, qué esfuerzo extra supone usar esto desde ya? Justifícamelo. Quiero tener bien claro el alcance de lo que vamos a hacer antes de meternos a esto.»
- **Incoherencias:** un broker propio tendría que estar en una dirección pública (el servidor ea3), y en este mínimo no se despliega nada; lo que más aporta un broker (`can-i-deploy` antes de desplegar) también depende del despliegue.
- **Solución:** la única opción realista sería PactFlow (plan gratuito), con una cuenta externa, secretos en los dos repos, versionado y un webhook: unas 2 o 3 horas más. Se decide una copia del contrato en `pacts/` del backend y una comprobación en la CI del frontend de que está al día. El broker queda para el proyecto final.

## 6. Plan de acción y card H13

- **Pregunta:** el plan de acción completo, la card y cómo seguir el avance.
- **Prompts:**
  - «Vale, ahora sí me lo has justificado. Ya miraremos si nos vale la pena la versión completa para el proyecto final, no ahora. Vale, ahora sí, elabórame el plan de acción.»
  - «Claro que la gente usa Windows, el raro soy yo. Del H13 quita la parte de tareas y ya está. Sube la card y muéstrame qué vas a añadir en el paso 2. ¿Sabes qué? Quiero un md de este plan de acción para saber en cada momento en qué punto nos encontramos, además así evitarás que te desvíes del objetivo también. Crea una carpeta llamada docs para ello y ahí pon ese md.»
- **Incoherencias:** ninguna importante.
- **Solución:** card H13 (issue #16) con la historia de usuario y cinco escenarios Gherkin, en el Project como "In progress"; el plan en seis pasos en `docs/PLAN-minim2.md`, fuera de los repos; versiones con al menos un mes publicadas (Pact 17.1.4, Supertest 7.3.2, Vitest 5.1.2).

## 7. Tests end-to-end del backend (`feat/e2e-tests`)

- **Pregunta:** cómo montar la base de tests y los E2E de la API, y llevarlos a la CI.
- **Prompts:**
  - «Mira, yo no sé si los profesores usan Windows, esto debería de funcionar tanto para Windows como para Linux. Vale, tienes mi OK, procede con esto.»
  - «Vale, hazme ese arreglo que me has recomendado y pon todo a develop, así yo lo despliego y miramos cómo funciona esto antes de continuar con el paso 3.»
  - «¿Sabes qué? Haz tú mismo el push, que a veces me olvido que puedes hacerlo.»
- **Incoherencias:**
  - La app de Express se montaba dentro de `server.ts`, al conectar con MongoDB: para testearla sin arrancar el servidor hay que separarla en `app.ts`. El comentario de Swagger de `/ping` se va con ella, y `swagger.ts` tiene que leer `app.ts`.
  - Vite avisaba de que la configuración en ESM no encaja en un paquete CommonJS: la configuración pasa a `vitest.config.mts`.
  - Las variables de entorno no pueden ir en el script de npm (`VAR=x` no funciona en Windows): van en la configuración de Vitest.
- **Solución:** `src/app.ts`, `test/helpers/db.ts` con el seguro de `_test`, los E2E del recorrido del match y de permisos, `--reporter=verbose` para que se lea cada paso, y el job "Tests end-to-end y de contrato" con `mongo:8`, del que depende la imagen.

## 8. Contrato del frontend (`feat/contract-tests`)

- **Pregunta:** cómo escribir el contrato del lado del consumidor en `packages/shared`.
- **Prompts:**
  - «Hazlo tú, actívalo. Mira, mejor continuamos con el paso 3 y luego con lo nuevo miramos cómo ha ido, ¿te parece?»
  - «Activa también el CI del repo del frontend. Vale, procede con esto, impleméntalo.»
- **Incoherencias:**
  - GitHub Actions estaba desactivado en los dos repos: el primer push no lanzó ninguna CI. Se activa en los dos.
  - Pact avisaba en cada test de que pasaba el fichero del formato V3 al V4, aunque el fichero final sale bien: `logLevel: 'error'` para que la salida de `npm test` se lea.
- **Solución:** un único fichero con 4 interacciones (login web con la cookie `HttpOnly`, login del móvil, login incorrecto y `GET /users/me`) que llaman a los servicios reales configurados como la web y como el móvil. Comprobado que el contrato sale idéntico en dos ejecuciones y que cambiar la ruta del login hace fallar los 3 tests de login.

## 9. Verificación en el backend (`feat/contract-tests`)

- **Pregunta:** cómo verifica el backend el contrato contra la API de verdad.
- **Prompts:**
  - «Vale, muéstrame el código que propones implementar del paso 4.»
  - «Vale, me parece bien, procede con esto.»
- **Incoherencias:** el token del contrato es inventado y la API lo rechazaría: un filtro de peticiones lo cambia por uno real de Laia, firmado como lo firma el login. El verificador necesita una URL, así que la API se arranca en un puerto libre que elige el sistema.
- **Solución:** `test/contract/studate-frontend.pact.test.ts` con el provider state y el filtro, la copia del contrato en `pacts/`, los scripts `test:e2e` y `test:contract` y `PACT_DO_NOT_TRACK` en la CI. Sabotaje `token` → `accessToken`: falla solo la interacción del login web.

## 10. CI del frontend y legibilidad (`ci/contract-sync`, `fix/contract-legible`)

- **Pregunta:** cómo comprobar en la CI que el backend verifica la misma versión del contrato, y cómo hacer legibles los fallos.
- **Prompts:**
  - «Sí, que las cosas sean legibles para las personas. Ahora sí, propónme qué vamos a implementar en el paso 5.»
  - «Vale, procede con lo acordado, que es lo que me acabas de mostrar. Procede.»
- **Incoherencias:** cuando falla la verificación, Pact lanza un error cuyo mensaje es un JSON larguísimo. Copiar el contrato desde Windows puede cambiar los saltos de línea y dar un falso rojo.
- **Solución:** en el backend, un resumen legible con la interacción que falla y el motivo. En el frontend, el contrato como artefacto (`contrato-pact`) y el job "Contrato al día en el backend", que compara con `jq -S` la carpeta `pacts/` de la rama equivalente del backend; la imagen de la web depende de él. El repo del backend sale de la variable `BACKEND_REPO`. Probado en local en tres casos (igual, cambiado y sin fichero).

## 11. Documentación (`docs/minim2`)

- **Pregunta:** cómo documentar lo hecho para poder validarlo siguiendo la documentación.
- **Prompts:**
  - «Vale, me parece bien tu propuesta a añadir dentro del paso 6. Dime cómo harás la documentación, yo misma la seguiré y así validaré todo lo hecho hoy.»
  - «Vale, me parece bien. Aun así me gustaría un resumen al final de los comandos que yo debería de ejecutar para validar esto, así voy al grano y no tengo que ir buscando entre esta documentación. Procede con esto.»
- **Incoherencias:** el README del backend decía que no había tests automáticos, y su estructura y el recorrido de una petición nombraban `server.ts` donde ahora está `app.ts`.
- **Solución:** apartado "Tests" en el README del backend (antes de ejecutarlos, comandos, qué prueba cada test, el sabotaje, cómo copiar el contrato en Windows y en Linux, la CI y los límites) y "Tests de contrato con la API" en el del frontend; CONTRIBUTING, LOGS (tareas, Contrato y bitácora) y este AI_LOG. En la CI del frontend, la diferencia del contrato con etiquetas que dicen qué es cada lado.
