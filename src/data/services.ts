// Services (approved list). Descriptions are drafts pending the client's approval.
import type { Lang } from '../i18n/ui';

export const services: Record<Lang, { label: string; title: string; items: { name: string; desc: string }[] }> = {
  es: {
    label: 'Servicios',
    title: 'Lo que construimos.',
    items: [
      { name: 'Desarrollo web', desc: 'Sitios y plataformas rápidos, accesibles y fáciles de administrar.' },
      { name: 'Aplicaciones móviles', desc: 'Apps para iOS y Android con una experiencia fluida.' },
      { name: 'Software a la medida', desc: 'Sistemas hechos para cómo trabaja tu equipo, no al revés.' },
      { name: 'Diseño UX/UI', desc: 'Interfaces claras, diseñadas y probadas antes de programar.' },
      { name: 'Integraciones y automatización', desc: 'Conectamos tus herramientas y automatizamos el trabajo repetitivo.' },
    ],
  },
  en: {
    label: 'Services',
    title: 'What we build.',
    items: [
      { name: 'Web development', desc: 'Fast, accessible websites and platforms that are easy to manage.' },
      { name: 'Mobile apps', desc: 'iOS and Android apps with a smooth experience.' },
      { name: 'Custom software', desc: 'Systems built around how your team works, not the other way around.' },
      { name: 'UX/UI design', desc: 'Clear interfaces, designed and tested before any code is written.' },
      { name: 'Integrations & automation', desc: 'We connect your tools and automate repetitive work.' },
    ],
  },
};
