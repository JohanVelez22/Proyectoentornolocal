import type { TextosP5 } from './es';

/** P5, perfiles de uso (uk). Misma forma que `es.ts`. */
export const p5Uk: TextosP5 = {
  titulo: 'Профіль використання',
  descripcion:
    'Виберіть, скільки ви хочете бачити. Профіль лише показує або приховує модулі меню та інструменти: нічого не видаляється, а пошук (Ctrl+K) знаходить усе.',
  pregunta: 'Скільки ви хочете бачити?',
  notaAsistente:
    'Це можна змінити будь-коли: Налаштування › Профіль використання. Нічого не видаляється, а Ctrl+K знаходить усе.',
  perfiles: {
    novato: {
      nombre: 'Початківець',
      texto: 'Я тільки починаю: лише потрібне, щоб створювати й відкривати сайти.',
    },
    intermedio: {
      nombre: 'Середній',
      texto: 'Я вже роблю проєкти: плюс тунелі, налагодження, журнали та більше інструментів.',
    },
    experto: {
      nombre: 'Експерт',
      texto: 'Хочу все: усі модулі та всі інструменти.',
    },
    personalizado: {
      nombre: 'Власний',
      texto: 'Ви самі вирішуєте, що показувати, позначка за позначкою.',
    },
  },
  personalizar: 'Вибрати, що показувати',
  resumen: (modulos: number, herramientas: number) =>
    `Видно модулів: ${modulos}, інструментів: ${herramientas}`,
  modulos: 'Модулі меню',
  herramientas: 'Інструменти',
  siempreVisible: 'Завжди видно',
  motivoEsencial: 'Необхідно для роботи із застосунком: приховати не можна.',
  notaPersonalizar: 'Якщо поставити або зняти позначку, профіль стане «Власний».',
  restablecer: 'Скинути',
  restablecerAyuda: (perfil: string) => `Повертає профіль «${perfil}» і скасовує ваші зміни.`,
  mostrarOcultar: 'Показати або приховати інструменти',
  ocultasEnPerfil: (n: number) =>
    n === 1
      ? '1 інструмент приховано у вашому профілі'
      : `Приховано інструментів у вашому профілі: ${n}`,
  ocultoEnPerfil: 'Приховано у вашому профілі',
  mostrarEnMenu: (nombre: string) => `Показати «${nombre}» у меню`,
  mostrarEnHerramientas: (nombre: string) => `Показати «${nombre}» в Інструментах`,
  mostrar: 'Показати',
  errorGuardar: 'Не вдалося зберегти профіль',
};
