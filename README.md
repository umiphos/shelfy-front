# Precio Inbox — Frontend

Catálogo digital para negocios locales. Los dueños crean su catálogo,
suben productos con fotos y precio, y comparten una URL pública que
sus clientes pueden ver y usar para pedir directo por WhatsApp.

Este repositorio es el frontend (React + Vite). El backend vive en un
repositorio separado (FastAPI + PostgreSQL).

Producción: [precioinbox.com](https://precioinbox.com)

## Flujo principal

- **Público**: `/catalogo/:slug` muestra el catálogo de un negocio,
  `/catalogo/:slug/:productId` abre la ficha con su código público
  (por ejemplo, `/catalogo/mi-negocio/PI12345678`) y el botón de "Pedir por WhatsApp".
- **Dueño del negocio**: `/registro` y `/login` para crear cuenta,
  `/panel` para administrar el catálogo, `/productos` para dar de
  alta y editar productos.

## Stack

- React 19 + React Router 7
- Vite
- Tailwind CSS 4 y variables CSS en `src/index.css` y `src/themes/colors.css`

## Desarrollo local

```bash
npm install
npm run dev
```

Requiere una variable de entorno `VITE_API_BASE_URL` apuntando al
backend (ver `.env.example`). Abre el frontend en `http://localhost:5173`
y usa `http://localhost:8000` para la API. Usar el mismo hostname permite
que el navegador envíe la cookie de sesión al API.

Para el panel publicado, usa un origen HTTPS del mismo sitio que la API,
como `https://precioinbox.com` para `https://api.precioinbox.com`.

```bash
npm run build    # build de producción
npm run lint      # eslint
```

## Paleta base

Edita `src/themes/colors.css`. Las ocho variables principales controlan acciones
(`--primary`), bloques secundarios (`--secondary`), detalles (`--accent`),
fondo (`--background`), tarjetas y campos (`--surface`), texto (`--text`),
descripciones (`--text-muted`) y contornos (`--border`).

Los botones y enlaces de `UI.jsx` comparten tamaños y variantes. Los campos
comparten borde y foco. Usa las clases del tema en los componentes nuevos.
Para ajustar los indicadores de inventario revisa `--success`, `--warning`
y `--warning-soft`. Sus valores son independientes de la marca.
Las vistas públicas, la autenticación y el panel usan la misma paleta.
Usa `ErrorMessage` para avisos de error y `--error`, `--error-soft` y
`--error-border` para ajustar sus colores.

### Validación manual

1. Con `npm run dev`, compara inicio, login, panel y un catálogo con la versión
   anterior. Revisa el menú móvil, la selección de texto, los botones y el
   foco al navegar con Tab. Compara las etiquetas de disponibilidad.
2. Cambia temporalmente `--primary` y `--background` en local y recarga.
   Comprueba los botones principales, el fondo y el contenido de la etiqueta
   `meta[name="theme-color"]`, que se actualiza al iniciar y al cambiar de tema.
3. Verifica que cambiar la marca conserva los colores de disponibilidad.
   Prueba pasar el cursor y presionar un botón principal. Pulsa la etiqueta
   de un campo para enfocarlo. Abre «Ver público» desde el panel y comprueba
   que «Inicio» en el menú móvil del catálogo lleva a la portada.
4. En móvil y escritorio, abre el catálogo de ejemplo desde la portada.
   Filtra por categoría, busca un nombre sin resultados y limpia la búsqueda.
   Abre un producto, cambia la foto si hay varias y revisa las acciones
   de compartir y pedir por WhatsApp cuando estén disponibles.
5. En local, revisa registro, inicio de sesión y el aviso de credenciales
   incorrectas. En el panel, comprueba el enlace público y la lista de productos.
   Abre los formularios de alta y edición, cambia la casilla de envío y revisa
   el aviso al seleccionar una imagen de más de 2 MB. Cancela sin guardar.
6. Revierte los valores de prueba y recarga antes de publicar.

## Temporadas

En `src/themes/config.js`, cambia `settings.mode` y publica el frontend.
La selección manual `ano-nuevo` muestra la franja en portada, catálogo y
ficha del 31 de diciembre de 2026 al 2 de enero de 2027, inclusive.
Mantiene la paleta base. Desmarca «Animaciones» para dejar las estrellas
quietas o «Año Nuevo» para ocultarlas. La franja permite volver a activarlas.
Desde el 3 de enero desaparece sola. San Valentín no se activa en esta selección.

| Modo | Resultado |
| --- | --- |
| `"default"` | Desactiva todas las temporadas y sus controles. |
| `"manual"` | Solo admite el identificador de `settings.selected` si está vigente. |
| `"auto"` | Usa la primera edición habilitada y vigente para la sección, en orden de lista. |

Las fechas de inicio y fin son inclusivas en `America/Mexico_City`. Se usa
el reloj del dispositivo. Una fecha inválida, un rango invertido o una
selección sin coincidencias deja la apariencia base si no hay otra edición
elegible. El modo manual tampoco permite saltar las fechas. El navegador
vuelve a consultar el día al cambiar el minuto y al recuperar la pestaña.
Esta regla visual no sustituye una validación de servidor para un futuro panel.

### Agregar una edición

1. Copia una entrada de `editions`. Usa un identificador estable, un nombre
   visible y fechas completas `AAAA-MM-DD`. Por ejemplo, una campaña puede
   empezar el `2027-12-26` y terminar el `2028-01-02`. Cada edición requiere
   su propio intervalo. Pon `enabled: false` para deshabilitarla.
2. Elige las secciones en `sections`. Usa `home` para inicio, `catalog` para
   el catálogo, `product` para la ficha y `auth` para registro y acceso.
   Autenticación solo admite colores. Panel y gestión quedan fuera.
3. En `src/themes/colors.css` copia el selector de San Valentín y sustituye
   su identificador. Sobrescribe solo los colores necesarios y verifica
   contraste de texto, botones y foco. Con `palette: false` conserva la
   paleta base incluso con adornos activos.
4. En `decoration` usa un icono importado de Lucide o `null` para ocultarlo.
   Con `motion: false` queda estático. El diseño de los dos extremos y la
   animación breve están en `src/themes/season.css`.

La franja superior permite volver al tema base y reactivar la edición vigente.
La elección se guarda por identificador y fecha de inicio en ese navegador.
La preferencia de movimiento vale para todas las ediciones. Con reducción
de movimiento del sistema, los adornos quedan estáticos. Si falla el acceso
a localStorage, las preferencias duran hasta recargar la pestaña.

### Validar localmente sin esperar a febrero

1. En tu copia local usa `mode: "manual"` y `selected: "san-valentin"`.
   En `.env.local` agrega `VITE_SEASON_DATE=2027-02-01` y reinicia
   `npm run dev`. La compilación de producción ignora esta simulación.
2. Repite con el 31 de enero, 1 y 14 de febrero y 15 de febrero de 2027,
   reiniciando Vite al cambiar la fecha. Solo los dos días de febrero
   dentro del intervalo deben mostrar la franja. Repite en modo automático.
3. En móvil y escritorio prueba portada, catálogo, producto y acceso.
   Comprueba que apagar el tema restaura la apariencia base y que puedes
   reactivarlo. Recarga y navega al panel y de vuelta. El panel siempre
   debe quedar sin franja y sin colores de temporada.
4. Desactiva solo las animaciones y verifica que los corazones permanecen.
   Activa la reducción de movimiento del sistema y verifica que no se mueven.
   Prueba también con almacenamiento bloqueado y navega sin recargar.
5. Elimina la variable local y revierte los cambios locales de configuración antes de publicar.
