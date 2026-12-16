// ─────────────────────────────────────────────────────────────────────────────
//  CONTACTO — llena aquí tus datos.
//  Un canal vacío ('') no aparece en la página publicada.
// ─────────────────────────────────────────────────────────────────────────────
export const contact = {
  email: 'amiigood3009@gmail.com',
  whatsapp: '+52 472 137 9165', // con código de país
  calendar: '', // enlace de tu agenda (Cal.com, Calendly…), p. ej. 'https://cal.com/sweetcode/30min'
  // Formulario: dirección a la que se envían los mensajes (p. ej. un endpoint de Formspree:
  // 'https://formspree.io/f/xxxxxxx'). Mientras esté vacío, el formulario no se muestra.
  formEndpoint: 'https://formspree.io/f/mgayzpeq',
  linkedin: '', // para el footer
  instagram: 'https://www.instagram.com/sweetcode.js/', // para el footer
  privacyUrl: '', // enlace a tu aviso de privacidad (página o PDF)
};

// The preview build (SHOW_EMPTY_PROJECTS=1) shows sample data so the design can be reviewed.
export const previewMode = process.env.SHOW_EMPTY_PROJECTS === '1';
const sample = {
  email: 'hola@tudominio.com',
  whatsapp: '+52 55 0000 0000',
  calendar: 'https://cal.com/tu-agenda',
  linkedin: 'https://www.linkedin.com/company/tu-empresa',
  instagram: 'https://www.instagram.com/tu-cuenta',
  privacyUrl: '#',
};

export const channel = (key: 'email' | 'whatsapp' | 'calendar' | 'linkedin' | 'instagram' | 'privacyUrl') => contact[key] || (previewMode ? sample[key] : '');
export const formEnabled = contact.formEndpoint !== '' || previewMode;
