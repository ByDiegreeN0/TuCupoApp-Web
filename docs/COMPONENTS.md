# Componentes

## Librería elegida: HeroUI v3

La app móvil usa HeroUI Native. Su versión web, `@heroui/react`, comparte con ella Tailwind CSS 4, los nombres de los colores y las medidas. Por eso, al ponerle la paleta de la app, ya se parece sin tocar casi nada.

### Comparación

Se hizo la misma pantalla pequeña en las tres, con la paleta real: botón, campo, tarjeta, ventana de confirmación y calendario.

![Prueba de las tres librerías](comparison/00-prueba-librerias.webp)

|                               | **HeroUI 3.2**         | Mantine 9.9                                      | Radix 1.10 + react-day-picker 10 |
| ----------------------------- | ---------------------- | ------------------------------------------------ | -------------------------------- |
| Parecido sin ajustar          | Muy alto               | Medio: trae sus propios grises, bordes y medidas | Ninguno: no trae estilos         |
| Calendario                    | Sí                     | Sí, en otro paquete                              | No, hay que sumar otra librería  |
| Accesibilidad                 | Muy buena (React Aria) | Buena                                            | Muy buena                        |
| Licencia                      | Apache 2.0             | MIT                                              | MIT                              |
| Peso de la prueba, comprimida | JS 145 kB, CSS 45 kB   | JS 119 kB, CSS 45 kB                             | JS 108 kB, CSS 6 kB              |
| Trabajo para igualar la app   | Poco                   | Medio                                            | Mucho                            |

Radix pesa menos, pero habría que escribir todos los estilos. La diferencia de peso se descarga una vez y queda guardada en el navegador. Solo se usan componentes gratuitos.

### Otras librerías

| Para                       | Librería                           | Motivo                                                                         |
| -------------------------- | ---------------------------------- | ------------------------------------------------------------------------------ |
| Gráfica de barras apiladas | Recharts 3 (MIT)                   | Barras en SVG que toman nuestros colores. Se descarga solo al abrir el panel   |
| Íconos                     | lucide-react (ISC)                 | La misma familia de la app                                                     |
| Recortar fotos             | react-easy-crop (MIT)              | El teléfono trae recorte; el navegador no                                      |
| Piezas sin estilo          | React Aria Components (Apache 2.0) | Ya viene con HeroUI. Da teclado y lector de pantalla a los componentes propios |

## Tabla de componentes

**Tal cual**: el componente de la librería con nuestros colores. **Ajustado**: el de la librería con cambios de medida o de conducta. **Propio**: hecho aquí.

### Base

| Componente                                                                 | Solución                    | Motivo                                                                      |
| -------------------------------------------------------------------------- | --------------------------- | --------------------------------------------------------------------------- |
| `AppCard`                                                                  | Tal cual, `Card`            | Mismo redondeo y borde                                                      |
| `AppSwitch`                                                                | Tal cual, `Switch`          |                                                                             |
| `PersonAvatar`                                                             | Tal cual, `Avatar`          | Muestra las iniciales si no hay foto                                        |
| `Skeletons`                                                                | Tal cual, `Skeleton`        | Cada pantalla arma su silueta                                               |
| Avisos (`useNotices`, `RefreshNotice`)                                     | Tal cual, `Toast`           |                                                                             |
| `AppButton`                                                                | Ajustado, `Button`          | Altura y ancho de la app. Bloquea el doble clic y también sirve como enlace |
| `FormTextField`                                                            | Ajustado, `TextField`       | Mismo tamaño, borde y mensaje de error. Agrega el ojo de la contraseña      |
| `SearchInput`                                                              | Ajustado, `SearchField`     | Espera a que termines de escribir                                           |
| `AppDialog`                                                                | Ajustado, `Modal`           | Botones apilados a todo el ancho                                            |
| `OptionPill`, `OptionRow`                                                  | Propio sobre React Aria     | La píldora con el color del negocio no existe en HeroUI                     |
| `ActionBar`                                                                | Propio                      | Barra de acciones fija abajo                                                |
| `EmptyState`                                                               | Propio                      | Íconos que flotan. Quietos con "reducir movimiento"                         |
| `ErrorState`, `QueryState`                                                 | Propio                      | Reúnen los cuatro estados: cargando, vacío, error y datos                   |
| `PaginatedList`                                                            | Propio                      | Carga más al bajar, con botón por si falla                                  |
| `ProgressBar`                                                              | Propio                      | Avance de los cinco pasos                                                   |
| `ImageField`, `CropDialog`                                                 | Propio, con react-easy-crop | Elegir, recortar, reducir y subir una foto                                  |
| `IconButton`, `DataRow`, `FadeInView`, `AppText`, `Icon`, `Screen`, `Form` | Propio                      | Piezas pequeñas, con los nombres de la app                                  |
| `AppLink`, `PageTitle`                                                     | Propio, solo en la web      | Un doble clic abre una sola vez; título de cada página                      |

### Pantallas

| Componente                                                               | Solución                | Motivo                                                                 |
| ------------------------------------------------------------------------ | ----------------------- | ---------------------------------------------------------------------- |
| `TabBar`                                                                 | Propio                  | Cápsula de color en la pestaña activa. Desde 768 px es un menú lateral |
| `DayPicker`                                                              | Ajustado, `Calendar`    | Día elegido, día de hoy y días cerrados como en la app                 |
| `FaqScreen`                                                              | Ajustado, `Accordion`   | Color de la flecha y de las líneas                                     |
| `AppointmentsChart`                                                      | Ajustado, Recharts      | Se lee con cursor, dedo o flechas del teclado                          |
| `NextAppointmentCard`                                                    | Propio                  | Tarjeta de la próxima cita                                             |
| `BigTime`                                                                | Propio                  | La hora en tamaño grande                                               |
| `BookingSuccess`                                                         | Propio                  | Animación de cita confirmada                                           |
| `StatusLabel`                                                            | Propio                  | Estado con ícono y texto, nunca solo color                             |
| `AppointmentHistory`                                                     | Propio                  | Línea de tiempo de los cambios                                         |
| `PeriodTotals`                                                           | Propio                  | Totales y barra de proporciones                                        |
| `TimePicker`, `ServicePicker`, `ServiceRow`                              | Propio sobre React Aria | Elegir hora y servicio                                                 |
| `AppointmentCard`, `ClientCard`, `ServiceCard`, `BookingSummary`         | Propio                  | Tarjetas de cada módulo                                                |
| `BusinessLogo`, `BusinessHeader`, `BusinessCodeForm`, `BusinessCodeCard` | Propio                  | Marca y código de cada negocio                                         |

`Stripes`, las franjas de barbería, **ya no existe en la app móvil**: se quitó al pasar a varios negocios. Por eso tampoco está aquí, y la tarjeta de la próxima cita no las lleva.
