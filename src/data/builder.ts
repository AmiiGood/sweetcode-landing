// "Arma tu proyecto": the options of the interactive brief (texts are drafts pending approval).
import type { Lang } from '../i18n/ui';
import { services } from './services';

export interface Group { key: string; label: string; multi: boolean; options: string[] }

export const builder: Record<Lang, {
  label: string; title: string; subtitle: string; obj: string; call: string; comment: string;
  send: string; sent: string; needType: string; file: string; groups: Group[];
  msgIntro: string; msgOutro: string;
}> = {
  es: {
    label: 'Arma tu proyecto',
    title: 'Arma tu proyecto en 30 segundos.',
    subtitle: 'Elige lo que necesitas y mira cómo se escribe tu brief. Después lo envías con un clic.',
    obj: 'proyecto',
    call: 'sweetCode.cotizar(proyecto);',
    comment: '// → te respondemos con una propuesta clara',
    send: 'Enviar este brief',
    sent: 'Listo: copiamos tu brief al formulario de contacto.',
    needType: 'Elige primero qué necesitas.',
    file: 'brief.ts',
    groups: [
      { key: 'tipo', label: '¿Qué necesitas?', multi: false, options: services.es.items.map((s) => s.name) },
      { key: 'plataformas', label: '¿Dónde vivirá?', multi: true, options: ['Web', 'iOS', 'Android', 'Escritorio'] },
      { key: 'funciones', label: '¿Qué debe hacer?', multi: true, options: ['Usuarios y acceso', 'Pagos en línea', 'Panel de administración', 'Inteligencia artificial', 'Notificaciones', 'Varios idiomas', 'Integraciones', 'Reportes y métricas'] },
      { key: 'etapa', label: '¿En qué etapa está?', multi: false, options: ['Es una idea', 'Ya tengo diseño', 'Ya existe y quiero mejorarlo'] },
      { key: 'entrega', label: '¿Para cuándo?', multi: false, options: ['Lo antes posible', 'En 1–3 meses', 'Sin prisa'] },
    ],
    msgIntro: 'Hola, Sweet Code. Este es mi brief:',
    msgOutro: 'Más detalles: ',
  },
  en: {
    label: 'Build your brief',
    title: 'Build your brief in 30 seconds.',
    subtitle: 'Pick what you need and watch your brief write itself. Then send it with one click.',
    obj: 'project',
    call: 'sweetCode.quote(project);',
    comment: '// → we reply with a clear proposal',
    send: 'Send this brief',
    sent: 'Done: your brief is now in the contact form.',
    needType: 'First, choose what you need.',
    file: 'brief.ts',
    groups: [
      { key: 'type', label: 'What do you need?', multi: false, options: services.en.items.map((s) => s.name) },
      { key: 'platforms', label: 'Where will it live?', multi: true, options: ['Web', 'iOS', 'Android', 'Desktop'] },
      { key: 'features', label: 'What should it do?', multi: true, options: ['Users & sign-in', 'Online payments', 'Admin panel', 'Artificial intelligence', 'Notifications', 'Multiple languages', 'Integrations', 'Reports & analytics'] },
      { key: 'stage', label: 'What stage is it in?', multi: false, options: ['Just an idea', 'Design is ready', 'It exists, I want to improve it'] },
      { key: 'timeline', label: 'When do you need it?', multi: false, options: ['As soon as possible', 'In 1–3 months', 'No rush'] },
    ],
    msgIntro: 'Hi Sweet Code, here is my brief:',
    msgOutro: 'More details: ',
  },
};
