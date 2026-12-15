import type { TextosP5 } from './es';

/** P5, perfiles de uso (ru). Misma forma que `es.ts`. */
export const p5Ru: TextosP5 = {
  titulo: 'Профиль использования',
  descripcion:
    'Выберите, сколько вы хотите видеть. Профиль только показывает или скрывает модули меню и инструменты: ничего не удаляется, а поиск (Ctrl+K) находит всё.',
  pregunta: 'Сколько вы хотите видеть?',
  notaAsistente:
    'Это можно изменить в любой момент: Настройки › Профиль использования. Ничего не удаляется, а Ctrl+K находит всё.',
  perfiles: {
    novato: {
      nombre: 'Новичок',
      texto: 'Я только начинаю: лишь необходимое, чтобы создавать и открывать сайты.',
    },
    intermedio: {
      nombre: 'Средний',
      texto: 'Я уже делаю проекты: плюс туннели, отладка, журналы и больше инструментов.',
    },
    experto: {
      nombre: 'Эксперт',
      texto: 'Хочу всё: все модули и все инструменты.',
    },
    personalizado: {
      nombre: 'Свой',
      texto: 'Вы сами решаете, что показывать, галочка за галочкой.',
    },
  },
  personalizar: 'Выбрать, что показывать',
  resumen: (modulos: number, herramientas: number) =>
    `Видно модулей: ${modulos}, инструментов: ${herramientas}`,
  modulos: 'Модули меню',
  herramientas: 'Инструменты',
  siempreVisible: 'Всегда видно',
  motivoEsencial: 'Необходимо для работы с приложением: скрыть нельзя.',
  notaPersonalizar: 'Если поставить или снять галочку, профиль станет «Свой».',
  restablecer: 'Сбросить',
  restablecerAyuda: (perfil: string) => `Возвращает профиль «${perfil}» и отменяет ваши изменения.`,
  mostrarOcultar: 'Показать или скрыть инструменты',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? '1 инструмент скрыт в вашем профиле' : `Скрыто инструментов в вашем профиле: ${n}`,
  ocultoEnPerfil: 'Скрыто в вашем профиле',
  mostrarEnMenu: (nombre: string) => `Показать «${nombre}» в меню`,
  mostrarEnHerramientas: (nombre: string) => `Показать «${nombre}» в Инструментах`,
  mostrar: 'Показать',
  errorGuardar: 'Не удалось сохранить профиль',
};
