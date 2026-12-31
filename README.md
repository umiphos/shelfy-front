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
   `meta[name="theme-color"]`, que se calcula al iniciar la aplicación.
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
