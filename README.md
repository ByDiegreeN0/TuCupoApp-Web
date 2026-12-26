# TuCupoApp web

Versión web de la app móvil de citas para negocios. Tiene las mismas pantallas, reglas, textos y permisos, para dos roles: cliente y administrador.

![Inicio del cliente en la app y en la web](docs/comparison/06-inicio-cliente.webp)

- [docs/COMPONENTS.md](docs/COMPONENTS.md): qué librería se eligió y cómo se hizo cada componente.
- [docs/PROGRESS.md](docs/PROGRESS.md): decisiones, suposiciones, diferencias y pendientes.
- [docs/comparison/](docs/comparison/): capturas de la app y de la web, lado a lado.

## Instalar y ejecutar

Necesitas [Node.js](https://nodejs.org) 22.22 o más nuevo.

```bash
npm install
npm run dev
```

Abre <http://localhost:5173>. Sin configurar nada usa **datos simulados**: viven en la memoria del navegador y vuelven a empezar al recargar la página. La sesión sí se conserva.

| Usuario de prueba     | Contraseña   | Negocio          | Rol           |
| --------------------- | ------------ | ---------------- | ------------- |
| `admin@demo.co`       | `Admin123`   | Barbería Central | Administrador |
| `cliente@demo.co`     | `Cliente123` | Barbería Central | Cliente       |
| `admin.spa@demo.co`   | `Admin123`   | Spa Rosa         | Administrador |
| `cliente.spa@demo.co` | `Cliente123` | Spa Rosa         | Cliente       |

Para crear una cuenta usa el código `BARBERIA-CENTRAL` o `SPA-ROSA`. En desarrollo, las pantallas de inicio de sesión y de cuenta muestran un panel para cambiar de usuario y simular una falla de red.

## Con Docker

No necesitas Node.js, solo Docker.

```bash
# La app compilada, como se publicaría: http://localhost:8080
docker compose up --build

# Para desarrollar, con recarga automática: http://localhost:5173
docker compose --profile dev up --watch dev
```

Los puertos se cambian en `.env` (`WEB_PORT` y `DEV_PORT`). Si cambias `VITE_DATA_SOURCE` o `VITE_API_URL`, vuelve a compilar con `--build`: esos valores quedan dentro de la app.

## Probar

| Comando             | Qué revisa                                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck` | Tipos                                                                                                             |
| `npm run lint`      | Reglas de código                                                                                                  |
| `npm test`          | Reglas, permisos, cambios de estado, pantallas y recorridos                                                       |
| `npm run e2e`       | La app compilada en Chrome, en 360, 768 y 1440 píxeles: recorridos, teclado, zoom, contraste y errores de consola |
| `npm run build`     | Compilación de producción, en `dist/`                                                                             |

`npm run e2e` usa el Chrome instalado en tu computador. `npm run build` necesita `VITE_DATA_SOURCE`, para que nadie publique datos simulados sin querer.

## Conectar el backend

1. Copia `.env.example` como `.env` y cambia:

   ```bash
   VITE_DATA_SOURCE=api
   VITE_API_URL=http://localhost:8000/v1
   ```

2. En el `.env` **del backend**, agrega la dirección de la web. Un navegador no deja leer las respuestas si falta:

   ```bash
   CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:4173,http://localhost:8080
   ```

   Son desarrollo, `npm run preview` y Docker. Conserva lo que ya tengas, separado por comas. En producción pon tu dominio, por ejemplo `https://citas.ejemplo.com`, sin `/` al final.

3. Reinicia los dos. Con Docker, vuelve a compilar la web: `docker compose up --build -d`.

Usa en `VITE_API_URL` la misma dirección que tenga `PUBLIC_BASE_URL` en el backend, por ejemplo `http://192.168.1.10:8000/v1`. De ahí salen las fotos, y la web publicada bloquea las que vengan por `http` de otra dirección.

Con ese `.env`, `npm run dev` también usa el backend. `npm test` y `npm run e2e` siguen con datos simulados.

Con `api`, el servidor simulado no queda dentro de la app compilada. **Todo lo que empieza por `VITE_` se puede leer en el navegador: nunca pongas ahí claves secretas.**

## Publicar

Sirve la carpeta `dist/` o la imagen de Docker. Ten en cuenta:

- Usa siempre `https`, en la web y en el backend.
- Cualquier dirección que no sea un archivo debe responder `index.html`. Así funcionan los enlaces directos. La imagen de Docker ya lo hace ([docker/nginx.conf](docker/nginx.conf)).

## Cambiar la marca

| Qué                                               | Dónde                                                                                                         |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Nombre, frase, logo y colores de **cada negocio** | Los entrega el backend. La web calcula el resto de los colores con [palette.ts](src/shared/theme/palette.ts)  |
| Cómo se ve **antes** de conocer el negocio        | `npm run brand pink` activa otra paleta de [palettes/](src/shared/theme/palettes/). También cambia los íconos |
| Nombre general de la app                          | `appName` en [es.ts](src/shared/texts/es.ts), `index.html` y `public/site.webmanifest`                        |

## Cómo está organizado

```text
src/
  app/            rutas, menú y protección por permisos
  <módulo>/       auth, business, appointments, services, clients, dashboard, account, faq
    domain/         reglas y tipos, sin React
    application/    hooks que usan las pantallas
    infrastructure/ repositorios: Mock (simulado) y Http (backend)
    ui/             pantallas y componentes
  shared/         componentes base, textos, colores, fechas y moneda
  mock-server/    servidor simulado
e2e/              pruebas en el navegador
```

Una pantalla usa un hook, el hook usa un repositorio y el repositorio elige entre datos simulados o reales.
