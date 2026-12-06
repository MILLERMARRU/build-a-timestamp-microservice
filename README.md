# Timestamp Microservice

API HTTP que convierte una fecha en su timestamp Unix (milisegundos) y en una cadena UTC.

```bash
curl http://localhost:8000/api/2015-12-25
# {"unix":1451001600000,"utc":"Fri, 25 Dec 2015 00:00:00 GMT"}

curl http://localhost:8000/api/1451001600000
# {"unix":1451001600000,"utc":"Fri, 25 Dec 2015 00:00:00 GMT"}
```

## Requisitos

- Node.js 20.11 o superior (la plantilla usa `import.meta.dirname`)
- npm

## Instalación

```bash
git clone https://github.com/MILLERMARRU/build-a-timestamp-microservice.git
cd build-a-timestamp-microservice
npm install
npm start
# Your app is listening on port 8000
```

La raíz `/` sirve una página con ejemplos de uso.

## API

### `GET /api/:date?`

| Entrada               | Ejemplo                    | Interpretación                            |
| --------------------- | -------------------------- | ----------------------------------------- |
| Sin fecha             | `/api`                     | Hora actual del servidor                  |
| Entero                | `/api/1451001600000`       | Milisegundos desde el 1 de enero de 1970  |
| Cadena de fecha       | `/api/2016-12-25`          | Cualquier formato que acepte `new Date()` |
| Texto con espacios    | `/api/05%20October%202011` | Igual que el anterior                     |

Respuesta correcta (`200`):

```json
{ "unix": 1482624000000, "utc": "Sun, 25 Dec 2016 00:00:00 GMT" }
```

Fecha que no se puede interpretar (`400`):

```json
{ "error": "Invalid Date" }
```

Una ruta inexistente responde `404` con un cuerpo JSON. Los errores no controlados se registran en consola y responden `500` sin exponer detalles internos.

Un entero siempre se lee como timestamp: `/api/2016` corresponde a 2016 milisegundos después de 1970, no al año 2016.

## Zona horaria

`new Date("05 October 2011")` interpreta la fecha en la hora local del proceso, así que el mismo pedido daría resultados distintos según dónde corra el servidor. Para evitarlo, al arrancar se fija la zona horaria del proceso.

| Variable    | Valor por defecto | Descripción                                           |
| ----------- | ----------------- | ----------------------------------------------------- |
| `TIME_ZONE` | `UTC`             | Zona IANA para fechas sin zona, p. ej. `America/Lima` |

Si `TIME_ZONE` no es una zona válida, se usa `UTC`. Las fechas que ya indican su zona (`2015-12-25T10:30:00Z`, `... GMT+0100`) no se ven afectadas.

## Arquitectura

```
ruta  ->  controlador  ->  servicio  ->  analizador  ->  estrategias
                              |
                            reloj
```

- **Estrategias** (`src/parsers/`): cada una reconoce un formato. `unixTimestampParser` acepta enteros y `dateStringParser` delega en `new Date()`.
- **Analizador** (`date-parser.js`): prueba las estrategias en orden y lanza `InvalidDateError` si el resultado no es una fecha válida.
- **Servicio** (`timestamp.service.js`): devuelve `{ unix, utc }`. Si no hay entrada, pide la hora al reloj.
- **Controlador** (`timestamp.controller.js`): llama al servicio y convierte `InvalidDateError` en una respuesta `400`. Los demás errores pasan al manejador centralizado.
- **Contenedor** (`container.js`): único lugar donde se crean y conectan las piezas.

`server.js` conserva el código de la plantilla de freeCodeCamp intacto. La API se monta en la zona marcada para el alumno; los `import` pueden ir ahí porque en módulos ES se evalúan antes que el resto del archivo.

Cómo se reflejan los principios SOLID:

- **Responsabilidad única**: análisis de fechas, formato de la respuesta, HTTP, configuración y arranque están en módulos separados.
- **Abierto/cerrado**: un formato nuevo (por ejemplo, segundos Unix) se agrega con otra estrategia en la lista, sin modificar el analizador.
- **Sustitución de Liskov**: cualquier objeto con `canParse()` y `parse()` funciona como estrategia, y cualquier objeto con `now()` como reloj.
- **Segregación de interfaces**: el servicio solo exige `parse()` del analizador y `now()` del reloj.
- **Inversión de dependencias**: el servicio recibe el analizador y el reloj por parámetro en lugar de crearlos. Las pruebas usan un reloj fijo, así que no dependen de la hora real.

## Pruebas

```bash
npm test
```

Usan el runner nativo `node:test`:

- `test/config.test.js`: zona horaria por defecto, valores válidos e inválidos.
- `test/date-parser.test.js`: cada estrategia, fechas inválidas, fechas fuera de rango y extensión con una estrategia nueva.
- `test/timestamp.service.test.js`: el servicio con reloj fijo y analizador falso.
- `test/routes.test.js`: peticiones HTTP reales para cada formato, `/api` y `/api/`, errores 400, 404 y 500.

## Estructura

```
.
├── server.js                       # Plantilla de freeCodeCamp + montaje de la API
├── views/index.html                # Página de inicio con ejemplos
├── public/styles.css
├── src/
│   ├── config/index.js             # Variables de entorno
│   ├── clock/system-clock.js       # Reloj inyectable
│   ├── errors/invalid-date.error.js
│   ├── parsers/
│   │   ├── date-parser.js          # Combina las estrategias
│   │   ├── unix-timestamp.parser.js
│   │   └── date-string.parser.js
│   ├── services/timestamp.service.js
│   ├── controllers/timestamp.controller.js
│   ├── routes/timestamp.routes.js
│   ├── middlewares/
│   │   ├── not-found.middleware.js
│   │   └── error-handler.middleware.js
│   └── container.js
└── test/
```

## Contexto

Proyecto de certificación [Build a Timestamp Microservice](https://www.freecodecamp.org/espanol/learn/back-end-development-and-apis-v9/lab-timestamp-microservice/lab-timestamp-microservice) del currículo de desarrollo back-end y APIs de freeCodeCamp. La plantilla inicial (`server.js`, `views/`, `public/`) proviene del curso.

## Licencia

[MIT](LICENSE)
