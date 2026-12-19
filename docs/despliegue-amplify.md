# Despliegue en AWS Amplify (dos aplicaciones gratis)

La misma base de código se despliega dos veces en Amplify, una por
aplicación, compartiendo la base de datos de Turso:

| Aplicación Amplify | APP_MODE   | Abre en   |
|--------------------|------------|-----------|
| irrompible-programas | programas | /programs |
| irrompible-libre     | libre     | /libre    |

## Pasos

1. En la consola de AWS Amplify, crear una aplicación nueva conectada al
   repositorio de GitHub `alsportia/irrompible`, rama `amplify-dos-apps`
   (o `main` cuando se fusione).
2. Amplify detecta Next.js y usa `amplify.yml`. No hace falta backend de
   Amplify: la base de datos sigue en Turso.
3. En variables de entorno de cada aplicación, definir:
   - `APP_MODE`: `programas` o `libre`, según la aplicación.
   - `TURSO_DATABASE_URL` y `TURSO_AUTH_TOKEN`: los mismos valores que en
     Railway.
   - `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` si se usan.
4. Desplegar. Repetir para la segunda aplicación cambiando solo `APP_MODE`.

El plan Basic de Amplify es gratuito e incluye hasta 25 aplicaciones y
100 GB de transferencia al mes entre todas. Si se supera un límite, el
recurso se pausa hasta el mes siguiente; no se factura.

Railway puede seguir funcionando en paralelo hasta comprobar que las dos
aplicaciones de Amplify van bien.
