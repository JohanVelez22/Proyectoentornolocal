import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (ru). Misma forma que `es.ts`. */
export const qa022Ru: TextosQa022 = {
  soltar: {
    enHerramienta: 'Отпустите, чтобы открыть в «{nombre}»',
    noAdmite: '«{nombre}» не принимает перетаскиваемые файлы. Выберите файл кнопкой инструмента.',
  },
  vozATexto: {
    cargando: 'Проверка установленной программы и моделей…',
    falloEstado: 'Не удалось проверить, что установлено.',
  },
  listaComas: {
    escaparSinComillas:
      'Действует, только если в результате есть кавычки. Выберите их в списке кавычек.',
  },
};
