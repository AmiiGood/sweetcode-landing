# Sweet Code · Landing

Landing page de Sweet Code, en español e inglés. Hecha con [Astro](https://astro.build), animaciones con [GSAP](https://gsap.com) y scroll suave con [Lenis](https://lenis.darkroom.engineering).

![Hero con el logo en 3D](docs/hero-3d.gif)

## Requisitos

- Node.js 18.20 o superior (recomendado 20+)

## Comandos

```bash
npm install          # instala dependencias
npm run dev          # servidor local en http://localhost:4321
npm run build        # genera el sitio estático en dist/
npm run preview      # sirve dist/ localmente
```

Para revisar el diseño con los espacios vacíos del portafolio y datos de contacto de ejemplo:

```bash
SHOW_EMPTY_PROJECTS=1 npm run build && npm run preview
```

## Dónde se edita el contenido

| Qué | Archivo |
| --- | --- |
| Textos generales (ES / EN) | `src/i18n/ui.ts` |
| Manifiesto (código que "compila" en texto) | `src/data/manifesto.ts` |
| Servicios | `src/data/services.ts` |
| Arma tu proyecto (configurador) | `src/data/builder.ts` |
| **Portafolio** (4 proyectos) | `src/data/projects.ts` + imágenes en `public/proyectos/` |
| **Contacto y redes** | `src/data/contact.ts` |

### Portafolio

Cada proyecto aparece cuando tiene `name` (en español) e `image`. Mientras no haya ninguno completo, la sección y su enlace del menú se ocultan.

- Marco `browser`: captura de página completa, 1440 px de ancho.
- Marco `phone`: captura completa del móvil, 390 px de ancho.

La captura hace scroll dentro del marco mientras el visitante baja por la página.

### Contacto

Cada canal vacío (`''`) se oculta. El formulario se muestra cuando `formEndpoint` tiene una dirección (por ejemplo, un formulario de [Formspree](https://formspree.io)).

## Interacciones destacadas

- **Logo en 3D** (Three.js, `src/scripts/logo3d.ts`): se arma en el hero, sigue al mouse, se separa en capas al hacer scroll y se rearma con un clic. Si el dispositivo no tiene WebGL o pide menos animaciones, se muestra el logo en SVG.
- **Terminal** (`src/components/CommandPalette.astro`): se abre con ⌘K / Ctrl+K, con `/` o con el botón `>_` del menú. Escribe `ayuda` para ver los comandos.
- **Arma tu proyecto** (`src/components/Builder.astro`): el brief se escribe como código mientras eliges opciones y se envía al formulario de contacto con un clic.

## Estructura

```
src/
  components/   Hero, Manifiesto, Servicios, Portafolio, Contacto, Footer, cursor y logo
  data/         contenido editable y datos del logo
  i18n/         textos en español e inglés
  layouts/      layout base (fuentes, Lenis)
  pages/[lang]/ página por idioma: /es/ y /en/
  styles/       estilos globales y colores de marca
brand/          logo de Sweet Code en SVG (color, fondo oscuro, monocromo, isotipo)
```

## Marca

- Azul marino `#100045` · Verde `#20FE98` · Amarillo `#F3E04E` · Coral `#FF8688` · Lila `#A96DFC`
- Tipografías: Montserrat (titulares y texto) y JetBrains Mono (detalles técnicos)

## Accesibilidad

Si el visitante tiene activada la opción de reducir animaciones, todo el contenido se muestra completo y sin movimiento.

## Despliegue

Es un sitio estático: cualquier servicio que sirva la carpeta `dist/` funciona (Vercel, Netlify, Cloudflare Pages…). Comando de build: `npm run build`, carpeta de salida: `dist`.
