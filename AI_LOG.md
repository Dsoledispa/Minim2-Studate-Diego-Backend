# AI_LOG

Herramienta: Claude Code (Anthropic). Modelo: Claude Opus 5.5.

## 1. Limpieza del código del Seminario 7

- **Pregunta:** cómo quitar autores, libros y chat del seminario y dejar el repo preparado para Studate.
- **Prompt:** «Lo que hemos hecho ha sido copiar y pegar lo que teníamos del seminario 7. Ahora hay que adaptarlo a lo nuestro, que es Studate. Para eso hay que hacer limpieza y dejar el repo preparado: quitar los autores, los libros y el chat, y dejar la estructura simple, la cáscara, para luego poner lo nuestro. De momento solo quitar y limpiar, para tener una base sólida. Dime el plan de acción: cómo lo eliminarías y cuál sería la forma correcta de hacerlo.»
- **Incoherencias:** ninguna importante.
- **Solución:** guardamos el código del seminario en el tag `seminari7-base` antes de borrar y mantuvimos las piezas genéricas (paginación, Joi, ErrorHandler, VerifyToken, RequireRole).

## 2. Modelo User

- **Pregunta:** qué campos necesita el usuario de Studate.
- **Prompt:** «Empezamos por el modelo User. Antes de tocar nada, dime qué campos tendría, cómo quedaría la estructura del modelo, y ponme ejemplos de cada campo para ver qué necesitamos de verdad. Luego me pasas el plan de acción y lo vemos.»
- **Incoherencias:** no decía dónde guardar la foto de perfil.
- **Solución:** la foto se guarda en el propio usuario en base64 con un límite de tamaño. El email sigue siendo único también para los archivados.

## 3. Prehook "está activo"

- **Pregunta:** qué es el prehook de usuarios activos y cómo hacerlo.
- **Prompt:** «Ahora el prehook de Mongoose de "está activo". No me acuerdo bien de en qué consistía. Explícame de qué va, por qué tiene sentido esta tarea, y dame el plan de acción.»
- **Incoherencias:** el prehook solo frenaba el login y el refresh. Un usuario desactivado seguía usando la API con su token hasta que caducaba.
- **Solución:** `VerifyToken` comprueba en cada petición que el usuario sigue activo y si no responde 401.

## 4. Gestión de usuarios

- **Pregunta:** listado paginado con búsqueda, editar y cambiar rol.
- **Prompt:** «Siguiente: gestión de usuarios, listado paginado, búsqueda, editar y cambiar rol. Hay que montar esta funcionalidad. ¿Cómo lo harías? ¿Cuál sería el plan de acción?»
- **Incoherencias:** faltaba el filtro por titulación que luego pedía la pantalla del frontend.
- **Solución:** añadimos el filtro `degree` a `GET /users` (Joi, service y Swagger).

## 5. Archivar, restaurar y eliminar

- **Pregunta:** soft delete y hard delete de usuarios.
- **Prompt:** «Ahora archivar, restaurar y eliminar para siempre usuarios. ¿Cómo lo harías? Y recuérdame cómo era esto del soft delete y el hard delete, porque nos lo comentaron en clase y si no me equivoco había que usar soft delete: para gestionarlo bien, los usuarios se archivan más que eliminarse. Dame el plan de acción.»
- **Incoherencias:** ninguna importante.
- **Solución:** solo se puede eliminar un usuario archivado (409 si no) y un admin no se puede archivar ni eliminar a sí mismo.

## 6. Modelo Grade (La Orla)

- **Pregunta:** qué atributos necesita un voto de La Orla.
- **Prompt:** «Montamos lo mismo con el modelo Grade, el de La Orla. ¿Qué atributos necesita este modelo para lo que queremos montar en Studate? Dame el plan de acción.»
- **Incoherencias:** con el `populate`, un usuario inactivo salía como `null` (pasaba por el prehook). Y el 409 de un voto repetido decía "from ya existe".
- **Solución:** `populate` con `withInactive: true`, y comprobar antes de guardar si la pareja ya tiene voto para responder "Este usuario ya ha votado ese perfil".

## 7. Modelo Date

- **Pregunta:** qué atributos necesita un Date y cómo abrirlo con el A+ mutuo.
- **Prompt:** «Igual con el modelo Date, el de las citas. ¿Qué atributos necesita para lo que queremos en Studate? Dame el plan de acción.»
- **Incoherencias:** un modelo llamado `Date` tapa el `Date` de JavaScript. Y un usuario normal no tenía forma de sacar la lista de usuarios para abrir un Date (`GET /users` es solo del admin).
- **Solución:** el modelo se importa como `DateModel`. Añadimos `GET /users/directory` para cualquier usuario con sesión.

## 8. Swagger

- **Pregunta:** ampliar la documentación de Swagger con todo lo nuevo.
- **Prompt:** «Toca montar la documentación de la API en Swagger. Ya has visto cómo lo hacemos: Joi conectado con Swagger. Simplemente sería ampliarlo con todo lo nuevo.»
- **Incoherencias:** algunos errores usaban ejemplos genéricos que no eran los mensajes reales de la API.
- **Solución:** respuestas propias con el mensaje real (`GradeConflict`, `DateConflict`, `NotYourDate`) y el 401 de cuenta no activa.

# Mínimo 1

### 1. Requisitos del examen

- **Pregunta:** cómo vamos a trabajar durante el Mínimo 1.
- **Prompt:** «Estamos en el examen del mínimo 1 y ahora te paso los requisitos a cumplir. Hay que hacer commits constantes de cada cosa relevante que hagamos. Como lo hemos hecho en AI_LOG hay que registrar los prompts que hagamos en cada repositorio. Primero modificaremos el backend y luego el frontend, yo te dictaré el orden de las cosas. Una cosa que tiene que usarse bien es el JWT: lo que hagamos solo tiene que tener acceso el rol de admin, ya que modificaremos el backoffice, terreno del admin. En cada repositorio ya estamos en la rama develop; por cada feat relevante que hagamos tiene que estar en su propia rama con sus commits, que se acabarán pasando a develop y lo subiré yo a main.»
- **Incoherencias:** ninguna importante.
- **Solución:** una rama `feat/<modelo>` por funcionalidad que sale de `develop` y vuelve a ella con un merge `--no-ff`, sin push y sin tocar `main`. Las rutas nuevas llevan `VerifyToken` + `RequireRole('admin')` en el backend y `adminGuard` en el frontend. Los prompts se registran en `AI_LOG.md` y en `AI_LOG_M1.md`.

### 2. Elección del nuevo modelo

- **Pregunta:** qué modelo nuevo añadir que se relacione con una entidad existente que no sea User y que tenga un vector de subdocumentos con al menos 3 tipos de datos distintos.
- **Prompt:** «Empezaremos a crear un nuevo modelo tanto en el backend como en el frontend. Tienes nuestro blog que explica nuestra idea de proyecto (https://studateapp.blogspot.com/). Ahora me gustaría que me recomendaras un modelo que cumpla con los siguientes requisitos: nuevo modelo con relación a una entidad existente que no sea user. Ha de contener un vector de objetos (subdocumentos) con al menos 3 tipos de datos distintos. Primero decidimos este modelo y una vez lo tengamos claro procederemos a hacer el feat, que lo llamaremos por el nombre del modelo escogido. Y para que no haya dudas, solo trabajaremos dentro del backoffice.»
- **Incoherencias:** el blog no habla de un rol admin: el Plan lo cierran los dos usuarios desde la app. Aquí el que lo gestiona es el admin, desde el backoffice.
- **Solución:** elegimos el modelo `Plan`, que en el blog es el "Cambio de Aula". Va relacionado con `Date` (un Plan por Date) y tiene un vector `spins` con las tiradas de la ruleta: `place` (String), `walkingMinutes` (Number), `scheduledAt` (Date) y `accepted` (Boolean).

### 3. Requisitos totales y plan por feats

- **Pregunta:** qué hay que hacer en total con `Plan` y cómo dividirlo en feats, separando backend y frontend.
- **Prompt:** «Una vez tengamos el modelo Plan (usemos su nombre en inglés) hay que hacer su CRUD completo (hard delete y soft delete incluidos) más lo que sea necesario para realizar el mínimo 1. Hay que hacer la paginación desde el servidor, usando populate en MongoDB para las relaciones. Esto tiene que poder filtrarse con al menos 2 combinaciones a la misma ruta de la lista (uno de texto y otro que sea necesario, que no sea texto). Por supuesto esto tiene que estar correctamente validado con Joi, usando los 400, 422, 404, 409. Ya en el frontend tenemos que añadir un Service nuevo que concentre todas las peticiones. Necesitamos 2 nuevos componentes standalone (lista y formulario/detalles) integrados en una vista existente de la entidad relacionada. Usaremos 3 llamadas del nuevo endpoint, obligatoriamente el listado paginado (paginación de servidor + cerca). Cuando hagamos la parte visual quiero un mockup, un HTML que guardarás en el repo de frontend para ver cómo quedará la página modificada. Dime el plan de acción dividido en feats y qué pertenece al backend y qué al frontend.»
- **Incoherencias:** la vista de Dates la usan el admin y los usuarios normales (la ruta solo tiene `authGuard`), así que los componentes de Plan no pueden ir protegidos por la ruta. Además, borrar un Date para siempre dejaría su Plan huérfano.
- **Solución:** tres feats en el backend (`feat/plan-model`, `feat/plan-list`, `feat/plan-crud`) y cuatro en el frontend (`feat/plan-mockup`, `feat/plan-service`, `feat/plan-list`, `feat/plan-form`). Los componentes van dentro de la vista de Dates, solo con `isAdmin()`, y la API responde 403 a cualquier rol que no sea admin. Al borrar un Date se borra también su Plan.

### 4. B1: modelo Plan (`feat/plan-model`)

- **Pregunta:** cómo es el modelo `Plan`, su validación con Joi y sus datos de ejemplo.
- **Prompt:** «Me parece bien la división. Por cada feat quiero ver el código nuevo que vas a añadir, así validando tu plan de acción por cada feat con mi ok. Para el feat 3 te pediré el mockup HTML que te he mencionado previamente. Venga, empezamos con el B1, dime cuál es el plan de acción (recuerda que quiero ver el código que vamos a implementar).»
- **Incoherencias:** ninguna en el código. Antes de proponerla comprobamos que la regla custom de Joi ("una sola tirada aceptada") da un error con `details`, que el ErrorHandler responde como 422. El permiso de Claude Code bloqueó `npm run seed -- --reset` porque borra la BD, así que lo lancé yo a mano.
- **Solución:** `src/models/Plan.ts` con el subdocumento `Spin` (String, Number, Date, Boolean), los esquemas Joi `plan.create`, `plan.update` y `planList`, y Planes de ejemplo en el seed.

### 5. B2: listado paginado y detalle de Planes (`feat/plan-list`)

- **Pregunta:** cómo listar los Planes paginados desde el servidor, con populate y filtros combinables, solo para admin.
- **Prompt:** «Ya está hecho. Comprueba que está bien, haz los commits, cierras el feat y procedemos al siguiente feat donde me dirás el plan de acción.»
- **Incoherencias:** la búsqueda con regex no ignora los acentos: "cafeteria" no encuentra "Cafetería" (sí lo encuentra "cafe").
- **Solución:** `PlanService.getPlans` hace `find` + populate anidado (Plan, luego Date, luego los dos usuarios) + `skip`/`limit` + `countDocuments`. Los filtros `search`, `status`, `date` y `archived` se combinan en `GET /plans`, y `GET /plans/:planId` devuelve el detalle. Las dos rutas llevan `VerifyToken` + `RequireRole('admin')`.

### 6. B3: CRUD de Planes (`feat/plan-crud`)

- **Pregunta:** cómo crear, editar, archivar, restaurar y eliminar Planes con los códigos 404 y 409 correctos, solo para admin.
- **Prompt:** «Procede, tienes mi ok» (cierre de B2, junto al que Claude propuso el plan de B3) y «OK» (aprobación del plan de B3).
- **Incoherencias:** el borrado físico de un Date dejaba su Plan huérfano: el populate habría devuelto `date: null`. En las pruebas, un `POST /plans` sin body daba 500: Express 5 deja `req.body` en `undefined` y Joi lo da por bueno aunque haya campos `required`. El fallo venía de antes y también afectaba a `POST /grades` y `POST /dates`.
- **Solución:** `PlanService` devuelve `{ error }` y el controlador lo traduce a 404 o 409 con una tabla de mensajes. El Plan se edita con `save()` para que pasen los validadores del modelo. El hard delete solo se permite si el Plan está archivado, y `DateService.deleteDate` elimina también el Plan del Date. `ValidateJoi` valida `req.body ?? {}`, así que una petición sin body responde 422.

### 7. F1: mockup de la vista de Dates con los Planes (`feat/plan-mockup`)

- **Pregunta:** cómo quedará la vista de Dates del admin con los dos componentes nuevos de Plan.
- **Prompt:** «Seed reseteado. Vale, pues entonces móntame ya el mockup de la página que vamos a modificar, así te valido si me parece bien el resultado final.»
- **Incoherencias:** para enseñar en la tabla de Dates qué Date tiene Plan habría que pedir los Planes de cada fila, una petición por Date.
- **Solución:** `mockups/plan-dates.html`, un HTML estático con los estilos y los datos reales del seed. El botón "Plan" de cada Date filtra la lista de Planes por ese Date (`GET /plans?date=`), así que basta con una sola llamada. Los Planes salen en una sección nueva debajo de los Dates (`app-plans-list`), y el formulario y detalle (`app-plan-form`) se abre como panel en la misma vista. Todo solo para el admin.

### 8. F2: modelo y PlanService del frontend (`feat/plan-service`)

- **Pregunta:** cómo concentrar en un solo servicio todas las peticiones a `/plans`.
- **Prompt:** «Tienes mi visto bueno del resultado final, procede.» (validación del mockup; Claude cierra F1 y propone el plan de F2)
- **Incoherencias:** al editar, las tiradas llegan de la API con su `_id`, pero el esquema Joi de la tirada no lo acepta (422). Antes de enviarlas hay que quitarlo.
- **Solución:** `models/plan.model.ts` con los tipos del Plan tal como llega con el populate y el tipo `SpinInput` (la tirada sin `_id`). `services/plan.service.ts` con las 7 llamadas: listado con `search`, `status`, `date` y `archived`, detalle, crear, editar, archivar, restaurar y eliminar. Lleva su spec de Vitest.

### 9. F3: lista de Planes en la vista de Dates (`feat/plan-list`)

- **Pregunta:** cómo integrar un componente standalone con la lista paginada de Planes en la vista de Dates, solo para el admin.
- **Prompt:** «procede» (aprobación de F2; Claude cierra F2 y propone el plan de F3)
- **Incoherencias:** en el mockup, el botón "Plan" de un Date con el Plan archivado saltaba solo a "Archivados". Con datos reales, la API filtra siempre por `archived` y no se sabe de antemano si ese Date tiene el Plan archivado. Además, el spec de `DatesList` del admin fallaría con la petición nueva a `/plans` si no se actualiza.
- **Solución:** `components/plans-list` (standalone) con el buscador, el estado y Activos/Archivados combinados en `GET /plans`, paginación de servidor, populate de la pareja, y archivar, restaurar y eliminar con `confirm-modal`. `DatesList` lo muestra solo si `isAdmin()` y su botón "Plan" le pasa el Date con un `input()`. Si ese Date no tiene un Plan activo, la lista lo dice y avisa de que puede estar en "Archivados".

### 10. F4: formulario y detalle de un Plan (`feat/plan-form`)

- **Pregunta:** cómo crear, editar y ver un Plan con un componente standalone de formulario y detalle, con las tiradas como lista dinámica.
- **Prompt:** «procede» (aprobación de F3; Claude implementa F3, la prueba contra la API real y propone el plan de F4)
- **Incoherencias:** en la prueba real de F3, la barra de filtros heredaba el `justify-content: space-between` global y separaba los controles (lo corregimos). Para F4: el `<input type="datetime-local">` trabaja en hora local sin zona y la API guarda ISO en UTC, así que hay que convertir en los dos sentidos. Además, al editar las tiradas llegan con `_id` y Joi no lo acepta. En la prueba real, al eliminar un Date la lista de Planes seguía mostrando su Plan (que la API ya había borrado en cascada) porque `DatesList` no avisaba a `PlansList`.
- **Solución:** `components/plan-form` (standalone) con formulario reactivo: `FormArray` de tiradas (de 1 a 3) y un validador de grupo con las mismas reglas que Joi (una sola aceptada; confirmado con aceptada). Pide el detalle con `GET /plans/:id`, crea con `POST` y edita con `PUT` enviando `SpinInput` sin `_id`. Un Plan archivado se ve en solo lectura. `plans-list` lo abre con "Nuevo Plan", "Editar" y "Ver", y recarga la página al guardar. Al eliminar un Date, `DatesList` quita el filtro de ese Date o recarga la lista de Planes (con `viewChild`).

### 11. Formato de Prettier en dates-list (`fix/dates-list-format`)

- **Pregunta:** dejar con el formato de Prettier los ficheros de la vista de Dates que hemos tocado.
- **Prompt:** «Arregla lo del formato como un fix.»
- **Incoherencias:** en el frontend había 22 ficheros que ya no cumplían Prettier antes del examen. Solo 3 (los de `dates-list`) se han tocado en el Mínimo 1.
- **Solución:** `prettier --write` solo en `dates-list.ts`, `.html` y `.spec.ts`, en su propia rama de fix. Comprobamos que, quitando espacios, saltos de línea y comas finales, el contenido es idéntico (solo cambia el formato). Los tests, el lint y el build siguen igual. Los otros 19 ficheros no se tocan para no mezclar cambios ajenos al examen.

# Sprint 2

Modelo en el Sprint 2: Claude Fable 5.2.

### 1. Estructura: la sesión, los modelos y la paginación (`feat/estructura`)

- **Pregunta:** cómo dejar el backend preparado para la web en React, la web en Docker y la app del móvil, con todos los modelos del sprint ya creados.
- **Prompt:** «Según la planificación establecida previamente, vamos a proceder de esta forma. Empezamos por la estructura, que es la base de todo. Las tareas son las del bloque 1 del plan (de la 1 a la 15). Primero el backend. Hay que dejar la sesión preparada para la web en local, la web en Docker y el móvil: CORS con varios orígenes, la cookie del refresh configurable para poder servir la API detrás de /api, y el refresh token también en el body para el móvil, sin quitar la cookie de la web. Además hay que crear ya todos los modelos (User, Grade, Date, Plan, Message, Block, Report y SafetyAlert) con los campos nuevos que tenemos en el plan de la base de datos, porque son la base de todo lo demás. La paginación del servidor pasa a 10 por página: 5 se queda muy corto. Y todo tiene que ir seguro con JSON Web Token: solo el registro y el login (y el refresh y el logout) van sin token, y la protección se pone en las rutas, como le gusta al profesor. [...] Las cosas se hacen por feats: una rama por grupo de tareas, como en el Mínimo 1, y un commit por tarea. Dime el plan de acción.» Después de ver el plan y los ajustes que proponía Claude, lo aprobamos tal cual («procede»), le dimos permiso para rehacer el seed y la base de datos local, y le pedimos que, si salía alguna incompatibilidad que no hubiéramos tenido en cuenta, la dejara bien resuelta pensando en el futuro.
- **Incoherencias:**
  - El plan hablaba del rol "student", pero el backend y el plan de la base de datos usan `user` y `admin`.
  - El plan decía que el refresh leyera la cookie y, si no había, el body. Un teléfono también guarda cookies: con ese orden, la cookie de una sesión anterior podía renovar la cuenta equivocada.
  - Los contactos de confianza son datos de terceras personas y habrían salido en todos los listados de usuarios.
  - Al eliminar un usuario para siempre se borraban sus Dates, pero no los Planes de esos Dates, que se quedaban huérfanos. Venía del Mínimo 1.
  - Los modelos nuevos todavía no tienen rutas, así que el servidor no los importa: sin hacer nada, sus colecciones y sus índices no se habrían creado.
- **Solución:**
  - El rol sigue siendo `user`; "estudiante" es solo el nombre que se verá en pantalla.
  - `CORS_ORIGINS` con una lista de orígenes, y `REFRESH_COOKIE_PATH` y `COOKIE_SECURE` para la cookie. Con la cabecera `X-Client: movil`, el login devuelve el refresh token en el JSON y no pone cookie; en `/auth/refresh` manda el body sobre la cookie. La web no cambia.
  - `Message`, `Block`, `Report` y `SafetyAlert` con sus índices y sus esquemas de Joi. `trustedContacts` con `select: false`. `Date` con `startedAt`, `closedAt`, `closedReason` e `history`, que empieza con la entrada `pending` al abrirse.
  - Paginación de 10 con una sola constante (`PAGE_SIZE`).
  - Un `fix` aparte para el borrado: con cada Date se borran su Plan y sus mensajes, y con el usuario, sus bloqueos, partes y alertas.
  - El seed importa los modelos nuevos, espera a sus índices con `init()` y crea datos de ejemplo de todo. Swagger documenta los esquemas nuevos y los dos modos del refresh.

### 2. Primer despliegue en Docker: la imagen de la API (`feat/docker`)

- **Pregunta:** cómo meter la API en una imagen de Docker que sirva igual en local y en el servidor, a partir del Seminario 10.
- **Prompt:** «Según la planificación establecida previamente, vamos a proceder de esta forma. Con la estructura hecha y el login funcionando, toca el primer despliegue en Docker (bloque 2 del plan, de la 16 a la 19). Lo hacemos ya, con poco dentro, para ver si hay problemas con el servidor y no dejarlo para el final. Se hace como en el Seminario 10: te paso los repos del seminario y los datos del servidor. La conexión tiene que ir por HTTPS. A simple vista, con lo que tenemos del Seminario 10 ya tendríamos todo; si consideras que falta algo, me lo comentas. La contraseña no se escribe en ningún sitio. Hace falta el Dockerfile de la API, el de la web servida con nginx y el docker compose con MongoDB, la API y la web en el repo de despliegue. Primero que funcione en local y después en el servidor, y al final probar desde fuera que se puede iniciar sesión. Dime el plan de acción.» Después del análisis del Seminario 10: «Continúa con la parte local» mientras se consiguen los datos del servidor.
- **Incoherencias:**
  - En el Seminario 10 el seed no va en la imagen porque se ejecuta con `tsx` (dependencia de desarrollo): para llenar la base de datos del servidor hay que tener el código allí.
  - Al arrancar, `server.ts` no termina el proceso si MongoDB no responde: el contenedor se quedaría vivo sin servidor. Con el `healthcheck` de MongoDB en el compose y los 30 segundos de reintento de Mongoose no llega a pasar, así que no se ha tocado.
- **Solución:**
  - `Dockerfile` en dos etapas con `node:24-alpine`: la primera compila y la segunda se queda con `build/` y las dependencias de producción, sin código fuente ni `.env`, y corre como el usuario `node`. `.dockerignore` deja fuera `node_modules`, `build`, `.git` y cualquier `.env`.
  - El seed se compila con el resto (`build/seed.js`) y se ejecuta dentro del contenedor con `node`, sin `tsx`.
  - Un workflow de GitHub Actions pasa lint y build y publica la imagen en ghcr.io (`latest` desde `main`, `develop` desde `develop`).
  - Probado en local: `docker build`, el seed contra un MongoDB en una red de Docker sin puerto público, y el login con la cookie en `/api/auth` (la ruta que tendrá detrás de nginx).

### 3. La Orla del estudiante (`feat/orla`)

- **Pregunta:** cómo montar La Orla en el backend: el siguiente Expediente, votar con el A+ mutuo que abre el Date, el cupo de 30 A+ al día y deshacer en 10 segundos.
- **Prompt:** «Según la planificación establecida previamente, vamos a proceder de esta forma. Ahora la pantalla principal de Studate, La Orla (bloque 3 del plan, de la 20 a la 25). Recuerda que esto es como un Tinder, pero para estudiantes: te sale el Expediente de alguien y le pones A+ o F. Primero el backend: el siguiente perfil (que no sea yo, que no lo haya votado y sin bloqueos entre los dos), votar, el A+ mutuo que abre el Date, el cupo de 30 A+ al día y deshacer en 10 segundos. Todo con JSON Web Token, como el resto. [...] Dime el plan de acción.» Tras ver el plan, Diego lo aprobó para proceder con el backend.
- **Incoherencias:**
  - El `/grades` que ya existía es el CRUD del backoffice (solo admin). La Orla es el flujo del estudiante y necesita otras reglas (el `from` del token, el cupo, el bloqueo), así que no encajaba en `/grades`.
  - `GradeService.createGrade` ya abría el Date, pero descarta el Date que devuelve y acepta usuarios inactivos (el admin puede). La Orla necesita el Date en la respuesta y solo estudiantes activos.
- **Solución:**
  - Un router nuevo `/orla` (rol `user`) con `OrlaService`: `getNext` (excluye al propio usuario, a los ya votados y a los bloqueados en los dos sentidos, y añade el cupo restante), `vote` (reutiliza `openDateIfMutual` y devuelve el Date) y `undo`.
  - Cupo de 30 A+ por día natural con el índice `(from, value, createdAt)` en Grade; las F no cuentan. Deshacer solo un voto propio de menos de 10 s, borrando también el Date que ese A+ hubiera abierto.
  - Joi del body del voto, Swagger con el tag Orla, y 23 pruebas con `fetch` contra la API local, todas en verde.

### 4. Mi perfil (`feat/perfil`)

- **Pregunta:** cómo dejar que el estudiante edite su perfil, su foto y sus contactos de confianza sin poder cambiarse el rol.
- **Prompt:** «Según la planificación establecida previamente, vamos a proceder de esta forma. Ahora Mi perfil (bloque 4 del plan, de la 26 a la 28). Es lo mismo que en cualquier web que tiene un "mi perfil": tu zona de ajustes, pero personales. El estudiante edita su Expediente y su foto, pero no puede cambiarse el rol. Recuerda que de momento solo existen dos roles, administrador y estudiante; nada más por ahora. Aquí van también los contactos de confianza, y tienen que ser opcionales: no hay que obligar a nadie a ponerlos. Mismo estilo visual y mismo CSS global que el resto. Primero el backend y después la web. Dime el plan de acción.»
- **Incoherencias:**
  - `GET /users/me` solo devolvía `_id`, `name`, `email` y `role`: no servía para rellenar la pantalla de Mi perfil.
  - Los contactos de confianza tienen `select: false` (son datos de terceras personas): había que decidir dónde se ven. Solo en `GET /users/me`, para su dueño.
  - `VerifyToken` consulta el usuario en cada petición: no conviene cargarle el perfil entero y los contactos cada vez.
- **Solución:**
  - `getMe` (perfil completo con `+trustedContacts`) separado de `getUserById` (ligero, el de `VerifyToken`). `PUT /users/me` con `updateMe` y `findOneAndUpdate` con `runValidators`.
  - El esquema `user.updateMe` reutiliza los campos del perfil y deja fuera `email`, `role` y `active`: enviar `role: 'admin'` responde 422. Los contactos, como lista opcional de hasta 3 (`[]` los quita).
  - Swagger con `MyProfileInput` y la ruta PUT documentada; contrato y bitácora en LOGS.

### 5. Mis Dates y chat (`feat/chat`)

- **Pregunta:** cómo montar el chat de los Dates en tiempo real con socket.io, con el JWT también en el socket, y que todo quede registrado: los mensajes y cada cambio de estado del Date, con quién y cuándo.
- **Prompt:** «Según la planificación establecida previamente, vamos a proceder de esta forma. Toca montar lo de las citas: Mis Dates y el chat (bloque 5 del plan, de la 29 a la 33). Aquí es donde volvemos a usar socket.io, y como es un chat, tiene que ser en tiempo real. Usa bien JSON Web Token también en el socket: sin token no se conecta nadie. Usa los modelos nuevos que ya creamos en la estructura, adaptados a lo que queremos montar. Y todo tiene que quedar bien registrado con su historial: los mensajes y los movimientos de cada Date, es decir, cada cambio de estado con quién lo hizo y cuándo. Primero el backend y después la web, con el estilo y el CSS global de siempre. Dime el plan de acción.» Diego pidió que se hicieran todos los bloques seguidos sin parar en cada uno, preguntando solo si surgía algo.
- **Incoherencias:**
  - El chat del Seminario 10 tiene salas con nombre (`general`, `group:`, `direct:`) y el historial va por el propio socket. En Studate la sala es el Date y el historial tiene que ser paginado, así que el historial va por HTTP y el socket solo lleva lo que pasa ahora.
  - El middleware del socket del seminario rechaza todo con un `Authentication error` genérico; con eso el frontend no sabe si le basta con renovar el token.
  - `POST /dates` y `PUT /dates/:dateId` dejaban a un estudiante abrir y cambiar Dates a mano, y `updateStatus` cambiaba el estado sin apuntar nada en el `history`. El plan dice "estados automáticos y sin Dates a mano".
  - El cierre por caducidad estaba previsto en el modelo (índice `(status, expiresAt)` y `closedReason: 'expired'`) pero nadie lo ejecutaba.
  - La prórroga no es un cambio de estado, pero sí un movimiento del Date que hay que registrar.
- **Solución:**
  - `VerifySocketToken` lee el token del handshake y responde con los mismos mensajes que el 401 de la API; comprueba también que el usuario siga activo, como `VerifyToken`.
  - `ChatService` con las reglas (solo los dos del Date, turno de `firstTurn` mientras está pendiente, nada en un Date cerrado) y `sockets/Chat.ts` con los eventos `date:join`, `date:message`, `date:read`, `date:updated` y `chat:error`; el texto se valida con el mismo Joi que una ruta.
  - `GET /dates/:dateId/messages` paginado (página 1, los más nuevos). `POST` y `PUT /dates` solo admin; `updateStatus`, `extendDate`, el primer mensaje y el cierre por caducidad escriben en el `history` con `by`, `reason` y `at`. `jobs/ExpireDates.ts` cierra los pendientes caducados cada minuto y avisa a la sala.
  - README con la tabla de eventos del socket, contrato en LOGS y 56 comprobaciones con `fetch` y `socket.io-client`.

### 6. Seguridad (`feat/seguridad`)

- **Pregunta:** cómo montar la conciencia digital en el backend: bloquear, mandar un parte al admin y el botón de ayuda con los contactos de confianza opcionales.
- **Prompt:** «Según la planificación establecida previamente, vamos a proceder de esta forma. Ahora las funcionalidades de conciencia digital, la seguridad (bloque 6 del plan, de la 34 a la 38). Bloquear: si alguien te da mala espina, lo bloqueas y ya no vuelve a aparecer, ni en La Orla ni en los chats. Reportar: de momento el parte va al administrador, y el administrador, según la gravedad, ya verá cómo actuar. A futuro esto se podría automatizar o conectar con otros sistemas, como la policía, pero ahí hay que ir con mucho cuidado; de momento, solo al administrador. Y el botón de ayuda con los contactos de confianza, que son opcionales: no se obliga a nadie a tenerlos, y si no hay, el aviso llega igualmente a los administradores. Primero el backend y después la web. Dime el plan de acción.» Diego pidió que se hicieran todos los bloques seguidos sin parar en cada uno, preguntando solo si surgía algo.
- **Incoherencias:**
  - "Ya no vuelve a aparecer en los chats" no está resuelto con solo guardar el bloqueo: el Date que tienen los dos seguiría abierto. Se decidió que bloquear cierra el Date (`closedReason: 'blocked'`, que el modelo ya tenía previsto) y que desbloquear no lo reabre.
  - Un parte o una alerta pueden llevar el Date desde el que se mandan; si no se comprueba, cualquiera podría colgarlos de un Date ajeno.
  - "Avisar a los contactos de confianza" no tiene un servicio de correo real en el proyecto: se simula en el log del servidor, como ya hacía el email de bienvenida.
  - Los admin tienen que recibir la alerta "al momento": hacía falta una sala del socket solo para ellos, que no existía.
- **Solución:**
  - `BlockService` (bloquear cierra el Date y avisa a su sala; desbloquear; `isBlockedBetween`), `ReportService` (crear con el Date comprobado, listar con filtros, revisar con gravedad, resolución, quién y cuándo) y `SafetyAlertService` (crear con el Date o Plan comprobado, avisar a los contactos, listar, atender).
  - Sala `admins` en el socket: los sockets con rol `admin` entran al conectar y reciben `alert:new` y `alert:updated` (`emitToAdmins`).
  - Rutas `/blocks`, `/reports` y `/alerts` con sus roles (mandar es del estudiante, ver y revisar del admin), Joi para los filtros nuevos, Swagger con tres tags, contrato en LOGS y 43 comprobaciones con `fetch` y `socket.io-client`.

### 7. Cierre y documentación (`feat/documentacion`)

- **Pregunta:** cómo dejar el repo listo para la entrega: GitHub Actions, LOGS y README al día, el diagrama de clases y el flujo de arquitectura.
- **Prompt:** «Según la planificación establecida previamente, vamos a proceder de esta forma. Ya toca el segundo despliegue y el cierre (bloque 9 del plan, de la 49 a la 54). Subimos la última versión al servidor y la probamos de punta a punta, en la web y en el móvil. También hay que hacer lo de GitHub Actions, con el lint, el build y los tests en cada push, en el backend y en el frontend. Y dejar todo al día: LOGS y README, el diagrama de clases, el flujo de arquitectura, y el GitHub Project y las horas. Dime el plan de acción.»
- **Incoherencias:**
  - El plan pide "tests en cada push" en el backend, pero el backend no tiene tests automáticos (se decidió en el Sprint 1 probar con curl y apuntarlo en la bitácora): el workflow pasa lint y build, y los tests van en el del frontend, que sí los tiene.
  - El diagrama de clases del equipo incluye los modelos previstos para el Sprint 3 y la entrega final (`Session`, `Place`, `University`), que no están en el código: se deja así, agrupado por sprints, y el README lo explica.
  - El despliegue de verdad depende del puerto que reenvía el proxy de la UPC a la máquina, que todavía no se sabe: se deja preparado y documentado, y se hace cuando se sepa.
- **Solución:**
  - Los workflows ya estaban desde el bloque de Docker; se revisan y se documenta qué pasa cada uno.
  - `docs/diagrama-bd.svg` en el repo, comprobado contra `src/models/`, y una sección del README que lo explica.
  - El flujo de arquitectura, en el README del repo de despliegue, enlazado desde aquí. LOGS y README repasados contra el código.

# Mínimo 2

Encargo del enunciado para Diego (G3): "Implementar tests end-to-end i tests de contracte, i integrar-ne
l'execució a les pipelines de CI/CD". Card: [H13](https://github.com/mariacazorla/STUDUDATE---BACKEND/issues/16). Las mismas entradas están en [AI_LOG_M2.md](AI_LOG_M2.md).

### 1. Qué pide el Mínimo 2 y qué ficheros tocar

- **Pregunta:** qué le pide el enunciado a Diego y qué ficheros habría que tocar, como punto de control.
- **Prompt:** (con el PDF del enunciado adjunto) «Vale, ha empezado el segundo mínimo, que consiste en hacer solo lo que me han pedido a mí, Diego, del grupo 3. Por ahora solo analicemos qué me piden hacer a mí, qué ficheros hay que tocar, a modo de punto de control.»
- **Incoherencias:** el backend no tenía ningún test ni librería de tests, y el contrato entre backend y frontend solo existía como texto en los LOGS.md.
- **Solución:** primer análisis de los dos repos (backend Express sin tests; frontend con 7 tests unitarios que simulan `fetch`) y una propuesta inicial con Pact para el contrato y Playwright para los E2E, sin tocar código.

### 2. Teoría de testing, alcance y "a la antigua"

- **Pregunta:** qué es un test de contrato, por qué Pact, qué teoría de testing aplicamos y qué alcance es razonable.
- **Prompt:** «Tengo dudas, ¿qué es un test de contrato, y por qué usar Pact? Vale, ahora te explico la situación. Esto es un entregable de clase, pero también lo hecho tiene que estar integrado dentro del proyecto final de Studate, entonces sí meteremos el Gherkin dentro del GitHub Projects que tenemos. No podemos usar en esta ocasión Playwright porque la idea es que lo entregable lo puedan validar y testear mis profesores, que son de la vieja escuela, así que hay que hacer los tests a la antigua. Creo yo que podemos definir este ejercicio en dos partes, la parte de testing y la parte de CI/CD, ¿me equivoco? Necesito que me expliques un poco de teoría de testing, para ver qué buscamos aplicar. También los profesores buscan que no usemos la IA, como mucho para consultar, lo que estoy haciendo ahora. Eso significa que lo que vayamos a hacer se debería de poder hacer dentro de dos horas de trabajo humano, es decir, tampoco nos pongamos locos a hacer cosas. Se podría decir que lo que tenemos que hacer es una muestra y ya en el proyecto final metemos todo lo aprendido a nivel general. Analiza todo esto.»
- **Incoherencias:** la propuesta inicial usaba Playwright, que necesita navegadores; se descarta porque los profesores tienen que poder ejecutarlo con `npm test`.
- **Solución:** explicación de la pirámide de tests, caja negra, AAA, aislamiento y dobles de test, contrato desde el consumidor y desde el proveedor, y CI frente a CD. Los E2E pasan a ser de la API (Supertest y Vitest, sin navegador).

### 3. El enunciado manda y una sola card

- **Pregunta:** cómo trabajar si se puede usar la IA, qué es lo obligatorio y qué cambia en el alcance.
- **Prompt:** «A ver, sí podemos usar IA. Lo que haré será pedirte que me muestres los fragmentos de código a añadir y yo los validaré y lo añades. Además, por favor, vuélvete a leer el entregable del segon mínim, el PDF, y guárdate a fuego lo que tengo que hacer. Hay que aplicar test de contrato y se tiene que crear una SOLA card de Gherkin. Por favor, ten esto clarísimo, esto es el rey de todo. Ahora que sabes que voy a usar la IA, podemos hacer más cosas, pero más que hacer más, busco hacer las cosas bien hechas. Analiza esto y guarda el propósito de este mínim 2 a fuego para este repositorio, que es el del PDF. Otra cosa es las matizaciones que yo te diga, pero lo del PDF va a misa.»
- **Incoherencias:** el prompt pone el acento en el contrato, pero el enunciado pide también los tests end-to-end: no se pueden quedar fuera.
- **Solución:** el encargo literal queda guardado como regla del Mínimo 2: E2E, contrato y su ejecución en la CI/CD, con una sola card Gherkin. Se vuelve a Pact por ser el contrato de verdad (desde el consumidor) y cada fragmento de código se enseña antes de escribirlo.

### 4. Qué es Pact y su flujo

- **Pregunta:** cómo funciona Pact, cuál es su flujo y cómo se valida.
- **Prompt:** «Que quede clara una cosa: en este mínimo 2 nada se despliega a la máquina del servidor, así que esa parte nos la ahorramos por ahora, pero sí la haremos para el proyecto final. Mira, si algo creo yo el Gherkin o como se llame, pero aun así deberías de tener acceso tú mismo. Necesito que me expliques mejor cómo funciona lo de Pact, cuál es su flujo, cómo lo puedo validar yo, a nivel teórico para entenderlo. Luego de entender bien esto me harás el plan de acción.»
- **Incoherencias:** ninguna importante. Se comprueba que el `gh` local tiene acceso al GitHub Project y se mira el formato de las cards H1 a H12.
- **Solución:** explicación del consumidor y el proveedor, las interacciones, los matchers, los provider states, el fichero de contrato, cómo pasa de un repo a otro y tres sabotajes para comprobar que funciona.

### 5. Por qué no un Pact Broker ahora

- **Pregunta:** qué esfuerzo supone usar un Pact Broker desde ya.
- **Prompt:** «¿Y por qué no usamos el Pact Broker desde ya, qué esfuerzo extra supone usar esto desde ya? Justifícamelo. Quiero tener bien claro el alcance de lo que vamos a hacer antes de meternos a esto.»
- **Incoherencias:** un broker propio tendría que estar en una dirección pública (el servidor ea3), y en este mínimo no se despliega nada; lo que más aporta un broker (`can-i-deploy` antes de desplegar) también depende del despliegue.
- **Solución:** la única opción realista sería PactFlow (plan gratuito), con una cuenta externa, secretos en los dos repos, versionado y un webhook: unas 2 o 3 horas más. Se decide una copia del contrato en `pacts/` del backend y una comprobación en la CI del frontend de que está al día. El broker queda para el proyecto final.

### 6. Plan de acción y card H13

- **Pregunta:** el plan de acción completo, la card y cómo seguir el avance.
- **Prompts:**
  - «Vale, ahora sí me lo has justificado. Ya miraremos si nos vale la pena la versión completa para el proyecto final, no ahora. Vale, ahora sí, elabórame el plan de acción.»
  - «Claro que la gente usa Windows, el raro soy yo. Del H13 quita la parte de tareas y ya está. Sube la card y muéstrame qué vas a añadir en el paso 2. ¿Sabes qué? Quiero un md de este plan de acción para saber en cada momento en qué punto nos encontramos, además así evitarás que te desvíes del objetivo también. Crea una carpeta llamada docs para ello y ahí pon ese md.»
- **Incoherencias:** ninguna importante.
- **Solución:** card H13 (issue #16) con la historia de usuario y cinco escenarios Gherkin, en el Project como "In progress"; el plan en seis pasos en `docs/PLAN-minim2.md`, fuera de los repos; versiones con al menos un mes publicadas (Pact 17.1.4, Supertest 7.3.2, Vitest 5.1.2).

### 7. Tests end-to-end del backend (`feat/e2e-tests`)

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

### 8. Contrato del frontend (`feat/contract-tests`)

- **Pregunta:** cómo escribir el contrato del lado del consumidor en `packages/shared`.
- **Prompts:**
  - «Hazlo tú, actívalo. Mira, mejor continuamos con el paso 3 y luego con lo nuevo miramos cómo ha ido, ¿te parece?»
  - «Activa también el CI del repo del frontend. Vale, procede con esto, impleméntalo.»
- **Incoherencias:**
  - GitHub Actions estaba desactivado en los dos repos: el primer push no lanzó ninguna CI. Se activa en los dos.
  - Pact avisaba en cada test de que pasaba el fichero del formato V3 al V4, aunque el fichero final sale bien: `logLevel: 'error'` para que la salida de `npm test` se lea.
- **Solución:** un único fichero con 4 interacciones (login web con la cookie `HttpOnly`, login del móvil, login incorrecto y `GET /users/me`) que llaman a los servicios reales configurados como la web y como el móvil. Comprobado que el contrato sale idéntico en dos ejecuciones y que cambiar la ruta del login hace fallar los 3 tests de login.

### 9. Verificación en el backend (`feat/contract-tests`)

- **Pregunta:** cómo verifica el backend el contrato contra la API de verdad.
- **Prompts:**
  - «Vale, muéstrame el código que propones implementar del paso 4.»
  - «Vale, me parece bien, procede con esto.»
- **Incoherencias:** el token del contrato es inventado y la API lo rechazaría: un filtro de peticiones lo cambia por uno real de Laia, firmado como lo firma el login. El verificador necesita una URL, así que la API se arranca en un puerto libre que elige el sistema.
- **Solución:** `test/contract/studate-frontend.pact.test.ts` con el provider state y el filtro, la copia del contrato en `pacts/`, los scripts `test:e2e` y `test:contract` y `PACT_DO_NOT_TRACK` en la CI. Sabotaje `token` → `accessToken`: falla solo la interacción del login web.

### 10. CI del frontend y legibilidad (`ci/contract-sync`, `fix/contract-legible`)

- **Pregunta:** cómo comprobar en la CI que el backend verifica la misma versión del contrato, y cómo hacer legibles los fallos.
- **Prompts:**
  - «Sí, que las cosas sean legibles para las personas. Ahora sí, propónme qué vamos a implementar en el paso 5.»
  - «Vale, procede con lo acordado, que es lo que me acabas de mostrar. Procede.»
- **Incoherencias:** cuando falla la verificación, Pact lanza un error cuyo mensaje es un JSON larguísimo. Copiar el contrato desde Windows puede cambiar los saltos de línea y dar un falso rojo.
- **Solución:** en el backend, un resumen legible con la interacción que falla y el motivo. En el frontend, el contrato como artefacto (`contrato-pact`) y el job "Contrato al día en el backend", que compara con `jq -S` la carpeta `pacts/` de la rama equivalente del backend; la imagen de la web depende de él. El repo del backend sale de la variable `BACKEND_REPO`. Probado en local en tres casos (igual, cambiado y sin fichero).

### 11. Documentación (`docs/minim2`)

- **Pregunta:** cómo documentar lo hecho para poder validarlo siguiendo la documentación.
- **Prompts:**
  - «Vale, me parece bien tu propuesta a añadir dentro del paso 6. Dime cómo harás la documentación, yo misma la seguiré y así validaré todo lo hecho hoy.»
  - «Vale, me parece bien. Aun así me gustaría un resumen al final de los comandos que yo debería de ejecutar para validar esto, así voy al grano y no tengo que ir buscando entre esta documentación. Procede con esto.»
- **Incoherencias:** el README del backend decía que no había tests automáticos, y su estructura y el recorrido de una petición nombraban `server.ts` donde ahora está `app.ts`.
- **Solución:** apartado "Tests" en el README del backend (antes de ejecutarlos, comandos, qué prueba cada test, el sabotaje, cómo copiar el contrato en Windows y en Linux, la CI y los límites) y "Tests de contrato con la API" en el del frontend; CONTRIBUTING, LOGS (tareas, Contrato y bitácora) y este AI_LOG. En la CI del frontend, la diferencia del contrato con etiquetas que dicen qué es cada lado.
