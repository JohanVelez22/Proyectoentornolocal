import type { TextosP11d } from './es';

/** P11 (ru). Misma forma que `es.ts`. */
export const p11dRu: TextosP11d = {
  git: {
    pestana: 'Новое',
    boton: (n: number): string => `Новое (${n})`,
    botonAyuda:
      'Новые коммиты в удалённом репозитории и, если GitHub подключён, новые issues, pull requests и комментарии.',
    descripcion:
      'Что нового в удалённом репозитории этого проекта. В вашей папке ничего не изменится, пока вы не нажмёте «Получить изменения».',
    commitsTitulo: (rama: string): string => `Новые коммиты в ${rama}`,
    commitsNinguno: 'В удалённом репозитории нет новых коммитов.',
    sinRevisar:
      'Удалённый репозиторий этого проекта ещё не проверялся. Нажмите «Обновить», чтобы проверить сейчас.',
    sinRemoto: 'Эта ветка не отслеживает удалённую ветку: получать нечего.',
    errorRemoto:
      'Не удалось проверить удалённый репозиторий. Проверьте соединение и доступ Git к репозиторию (выполните «git fetch» в Терминале) и нажмите «Обновить».',
    yMas: (n: number): string => `…и ещё ${n}.`,
    traer: 'Получить изменения',
    consultado: (fecha: string): string => `Проверено: ${fecha}`,
    actualizar: 'Обновить',
    githubTitulo: 'На GitHub',
    githubNinguna: 'Нет новых issues, pull requests и комментариев.',
    githubSinSesion:
      'Подключите учётную запись GitHub, чтобы видеть здесь новые issues, pull requests и комментарии этого репозитория.',
    githubError:
      'Не удалось обратиться к GitHub. Проверьте соединение и доступ вашей учётной записи к этому репозиторию и нажмите «Обновить».',
    githubLimite:
      'GitHub попросил подождать перед следующим запросом. Показаны последние известные данные; повторите попытку позже.',
    githubNota:
      'Только чтение: «Отметить как прочитанное» сохраняется на этом компьютере, а не в GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Комментарий',
    abrir: 'Открыть',
    marcarLeido: 'Отметить как прочитанное',
    marcarTodo: 'Отметить всё как прочитанное',
    nuevo: 'Новое',
    errorAccion: 'Не удалось выполнить действие',
    ajustesIndice: 'История, Git и почта',
  },
};
