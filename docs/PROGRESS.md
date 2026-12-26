# Avance

Estado al 26 de diciembre de 2026: **terminada**, con las diferencias y pendientes de abajo.

Se copió la app móvil como estaba ese día, con el cambio a varios negocios que aún no tenía commit.

## Decisiones

| Tema                        | Decisión                                                                           | Por qué                                                              |
| --------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Tecnología                  | Vite, React Router, Tailwind CSS 4, TanStack Query, React Hook Form, Zod y Zustand | La propuesta del encargo; casi todo ya lo usa la app                 |
| Librería                    | HeroUI v3                                                                          | [COMPONENTS.md](COMPONENTS.md)                                       |
| Varios negocios             | Igual que la app: código al registrarse, y nombre, logo y colores del negocio      | El color principal llega del backend y los demás se calculan         |
| Antes de conocer el negocio | Paleta neutra y el nombre "TuCupoApp"                                              | Igual que la app                                                     |
| Direcciones                 | Las mismas rutas de la app                                                         | `/home`, `/book`, `/appointments/:id`…                               |
| Permisos                    | Cada ruta pide un permiso. Sin él, lleva al inicio                                 | Nunca se mira el nombre del rol. Un permiso desconocido no abre nada |
| Fechas                      | Siempre en hora de Bogotá                                                          | Probado con el navegador en hora de Tokio                            |
| Doble clic                  | Botones y enlaces ignoran el segundo                                               |                                                                      |
| Falla de red                | El formulario y las ventanas siguen abiertos con lo escrito                        |                                                                      |
| Botón atrás                 | Dentro de "Agendar" retrocede un paso                                              | Como el botón atrás de Android                                       |
| Ancho                       | Listas y formularios 640 px; clientes y servicios hasta 1152 px                    | Cómodo de leer                                                       |

### Dónde se guarda la sesión

El token se guarda en `localStorage`.

**El riesgo:** si alguien lograra ejecutar código malicioso en la página (XSS), podría leerlo y usar la cuenta.

**Por qué ahí:** el backend entrega el token en la respuesta, no en una cookie. Guardarlo solo en memoria obligaría a iniciar sesión en cada recarga.

**Cómo se reduce:**

- La app publicada solo ejecuta sus propios archivos y solo envía datos a nuestro backend (política de seguridad en `vite.config.ts`).
- Nunca se inserta texto como HTML. El lint lo prohíbe.
- Cerrar sesión borra el token y cierra las demás pestañas.
- Si otra persona entra desde otra pestaña, las demás borran de la memoria los datos de la anterior antes de abrir la sesión nueva.

**Lo más seguro a futuro** es que el backend use una cookie `HttpOnly`, que el código de la página no puede leer. Requiere cambiar el backend.

## Suposiciones

- La web se usa en navegadores actuales (Chrome, Edge, Firefox y Safari de los últimos dos años).
- "A mi nombre" significa que los commits llevan solo tu autoría.
- Los datos simulados se pierden al recargar, igual que al cerrar la app.

## Diferencias con la app

| En la web                                                              | En la app                                                         |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------- |
| No hay "deslizar para actualizar". Se actualiza al volver a la pestaña | Se desliza hacia abajo                                            |
| La gráfica dice "Pasa el cursor, toca o usa las flechas…"              | "Toca o desliza…"                                                 |
| El calendario muestra solo las semanas del mes                         | Deja una fila vacía abajo                                         |
| "Completadas", "Pendientes" y "Canceladas" en 14 px                    | Android las encoge un poco para que quepan                        |
| Los campos usan letra de 16 px en iPhone                               | 14 px. Con menos de 16, Safari acerca la página al tocar un campo |
| Si falla la red al cancelar, la ventana sigue abierta con el motivo    | Se cierra                                                         |
| "Compartir código" copia el código si el navegador no puede compartir  | Abre el menú del teléfono                                         |
| El comentario se puede agrandar desde la esquina                       | Tamaño fijo                                                       |
| Menú lateral desde 768 px, efectos al pasar el cursor y foco visible   | No aplica                                                         |

En las capturas, los números y las horas no coinciden siempre: los datos simulados dependen de la hora en que se abre cada una.

## Comprobado

- Tipos, lint, pruebas y compilación de producción.
- En Chrome, con los cuatro usuarios de prueba, en 360, 768 y 1440 px y sin errores en la consola.
- Reservar usando solo el teclado.
- Con el backend real, en Chrome, Firefox y WebKit: dos personas en dos pestañas no mezclan sus datos, y el panel abierto de un día para otro pasa solo al día nuevo.
- Contraste mínimo de 4,5 y demás reglas WCAG 2.2 AA con axe, en la barbería (oscura), el spa (claro) y la paleta neutra.
- Texto al 200 % en teléfono y página al 200 % en tableta y escritorio.
- La imagen de Docker, sin permisos de administrador y con la política de seguridad activa.
- **Con el backend real**, en una copia temporal con sus datos de demostración: iniciar sesión, registrarse, agendar, cancelar, editar, completar, buscar clientes, crear un servicio con foto y eliminarlo.

## Pendiente

- Agregar la dirección de la web a `CORS_ALLOWED_ORIGINS` en el backend ([README](../README.md#conectar-el-backend)).
- Probar en Safari, en un iPhone y en un Android reales, y con un lector de pantalla real (NVDA o VoiceOver). Se revisó la estructura de forma automática, no de oído.
- Elegir dominio y `https` para publicar.
- El archivo principal pesa cerca de 290 kB comprimido. Es aceptable; si se quiere bajar, se pueden separar las pantallas del administrador.
