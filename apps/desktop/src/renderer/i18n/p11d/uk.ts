import type { TextosP11d } from './es';

/** P11 (uk). Misma forma que `es.ts`. */
export const p11dUk: TextosP11d = {
  git: {
    pestana: 'Нове',
    boton: (n: number): string => `Нове (${n})`,
    botonAyuda:
      'Нові коміти у віддаленому репозиторії та, якщо GitHub під’єднано, нові issues, pull requests і коментарі.',
    descripcion:
      'Що нового у віддаленому репозиторії цього проєкту. У вашій теці нічого не зміниться, доки ви не натиснете «Отримати зміни».',
    commitsTitulo: (rama: string): string => `Нові коміти в ${rama}`,
    commitsNinguno: 'У віддаленому репозиторії немає нових комітів.',
    sinRevisar:
      'Віддалений репозиторій цього проєкту ще не перевірявся. Натисніть «Оновити», щоб перевірити зараз.',
    sinRemoto: 'Ця гілка не відстежує віддалену гілку: отримувати нічого.',
    errorRemoto:
      'Не вдалося перевірити віддалений репозиторій. Перевірте з’єднання й доступ Git до репозиторію (виконайте «git fetch» у Терміналі) і натисніть «Оновити».',
    yMas: (n: number): string => `…і ще ${n}.`,
    traer: 'Отримати зміни',
    consultado: (fecha: string): string => `Перевірено: ${fecha}`,
    actualizar: 'Оновити',
    githubTitulo: 'На GitHub',
    githubNinguna: 'Немає нових issues, pull requests і коментарів.',
    githubSinSesion:
      'Під’єднайте обліковий запис GitHub, щоб бачити тут нові issues, pull requests і коментарі цього репозиторію.',
    githubError:
      'Не вдалося звернутися до GitHub. Перевірте з’єднання й доступ вашого облікового запису до цього репозиторію та натисніть «Оновити».',
    githubLimite:
      'GitHub попросив зачекати перед наступним запитом. Показано останні відомі дані; спробуйте пізніше.',
    githubNota:
      'Лише читання: «Позначити як прочитане» зберігається на цьому комп’ютері, а не в GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Коментар',
    abrir: 'Відкрити',
    marcarLeido: 'Позначити як прочитане',
    marcarTodo: 'Позначити все як прочитане',
    nuevo: 'Нове',
    errorAccion: 'Не вдалося виконати дію',
    ajustesIndice: 'Історія, Git і пошта',
  },
};
