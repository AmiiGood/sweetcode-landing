// ─────────────────────────────────────────────────────────────────────────────
//  PORTAFOLIO — llena aquí tus proyectos (4 espacios).
//
//  · Un proyecto aparece en la página solo cuando tiene `name` (en español) e `image`.
//    Mientras ninguno esté completo, la sección y su enlace del menú se ocultan.
//  · Imágenes: guárdalas en  public/proyectos/  y escribe aquí la ruta, p. ej. '/proyectos/mi-app.jpg'.
//      - device 'browser' → captura de página completa, 1440 px de ancho (alta, p. ej. 1440×3000).
//      - device 'phone'   → captura de pantalla completa del móvil, 390 px de ancho (alta, p. ej. 390×1600).
//    La captura hace scroll dentro del marco mientras el visitante baja por la página.
//  · `url` es opcional: si la pones, aparece el enlace "Ver proyecto".
// ─────────────────────────────────────────────────────────────────────────────
import type { Lang } from '../i18n/ui';

type Text = Record<Lang, string>;
export interface Project {
  device: 'browser' | 'phone';
  name: Text;
  type: Text; // p. ej. { es: 'Plataforma web', en: 'Web platform' }
  summary: Text; // una o dos frases
  tags: string[]; // tecnologías, p. ej. ['Astro', 'Node.js']
  image: string; // '/proyectos/archivo.jpg'
  url?: string;
}

const empty = (device: Project['device']): Project => ({
  device,
  name: { es: '', en: '' },
  type: { es: '', en: '' },
  summary: { es: '', en: '' },
  tags: [],
  image: '',
  url: '',
});

export const projects: Project[] = [empty('browser'), empty('phone'), empty('browser'), empty('phone')];

export const isComplete = (p: Project) => p.name.es.trim() !== '' && p.image.trim() !== '';
export const completeProjects = projects.filter(isComplete);

// The preview build sets SHOW_EMPTY_PROJECTS=1 so the empty slots can be reviewed.
export const showEmptySlots = process.env.SHOW_EMPTY_PROJECTS === '1';
export const portfolioVisible = completeProjects.length > 0 || showEmptySlots;
