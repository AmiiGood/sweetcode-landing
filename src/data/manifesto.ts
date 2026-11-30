// Manifesto as four pairs: a line of code that "compiles" into a line of the approved text.
// Token classes — syntax: k keyword · v variable · f function · p punctuation · s string
//                 keywords (keep their color from code to text): g green · l lilac · y yellow · c coral
import type { Lang } from '../i18n/ui';

export type Token = [text: string, cls: string];
export interface Row { code: Token[]; text: Token[] }

export const manifesto: Record<Lang, { file: string; compiling: string; done: string; rows: Row[] }> = {
  es: {
    file: 'manifiesto.ts',
    compiling: 'compilando…',
    done: '✓ compilado · 0 errores',
    rows: [
      {
        code: [['const ', 'k'], ['buenSoftware', 'v'], [' = ', 'p'], ['seNotaEn', 'f'], ['(', 'p'], ['detalles', 'g'], [');', 'p']],
        text: [['Creemos que el buen software se nota en los ', ''], ['detalles', 'g'], ['.', '']],
      },
      {
        code: [['cadaLinea', 'v'], ['.', 'p'], ['forEach', 'f'], ['(', 'p'], ['l ', 'v'], ['=> ', 'k'], ['escribir', 'f'], ['(', 'p'], ['l, ', 'v'], ['intencion', 'l'], ['));', 'p']],
        text: [['Por eso diseñamos y escribimos cada línea con ', ''], ['intención', 'l'], [':', '']],
      },
      {
        code: [['const ', 'k'], ['codigo', 'v'], [' = ', 'p'], ['"claro"', 'y'], [', ', 'p'], ['ui', 'v'], [' = ', 'p'], ['seEntiendeSola', 'f'], ['();', 'p']],
        text: [['código ', ''], ['claro', 'y'], [', interfaces que se entienden solas', '']],
      },
      {
        code: [['producto', 'v'], ['.', 'p'], ['crecer', 'c'], ['({ ', 'p'], ['con', 'v'], [': ', 'p'], ['tuNegocio', 'v'], [' });', 'p']],
        text: [['y productos que ', ''], ['crecen', 'c'], [' con tu negocio.', '']],
      },
    ],
  },
  en: {
    file: 'manifesto.ts',
    compiling: 'compiling…',
    done: '✓ compiled · 0 errors',
    rows: [
      {
        code: [['const ', 'k'], ['greatSoftware', 'v'], [' = ', 'p'], ['livesIn', 'f'], ['(', 'p'], ['details', 'g'], [');', 'p']],
        text: [['We believe great software lives in the ', ''], ['details', 'g'], ['.', '']],
      },
      {
        code: [['everyLine', 'v'], ['.', 'p'], ['forEach', 'f'], ['(', 'p'], ['l ', 'v'], ['=> ', 'k'], ['write', 'f'], ['(', 'p'], ['l, ', 'v'], ['intent', 'l'], ['));', 'p']],
        text: [['That’s why we design and write every line with ', ''], ['intent', 'l'], [':', '']],
      },
      {
        code: [['const ', 'k'], ['code', 'v'], [' = ', 'p'], ['"clean"', 'y'], [', ', 'p'], ['ui', 'v'], [' = ', 'p'], ['explainsItself', 'f'], ['();', 'p']],
        text: [['', ''], ['clean', 'y'], [' code, interfaces that explain themselves,', '']],
      },
      {
        code: [['product', 'v'], ['.', 'p'], ['grow', 'c'], ['({ ', 'p'], ['with', 'v'], [': ', 'p'], ['yourBusiness', 'v'], [' });', 'p']],
        text: [['and products that ', ''], ['grow', 'c'], [' with your business.', '']],
      },
    ],
  },
};
