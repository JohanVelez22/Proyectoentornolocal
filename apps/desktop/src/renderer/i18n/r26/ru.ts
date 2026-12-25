/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Ru: TextosR26 = {
  recorridos: {
    noMientrasCorre: 'Нельзя удалить, пока выполняется сценарий.',
    paraguas: {
      titulo: 'Проверить проект',
      funcionamiento: 'Работа',
      seguridad: 'Безопасность',
    },
    titulo: 'Сценарии',
    intro:
      'Тесты, которые проходят по вашему локальному сайту так, как это сделал бы человек: каждый шаг оставляет снимок экрана, а если что-то не удаётся, мы сообщаем, на каком шаге и как это исправить.',
    aviso:
      'Они выполняются только на локальном сайте проекта. Тестовые учётные данные хранятся зашифрованными отдельно, никогда внутри файла сценария.',
    sinRecorridos: 'В этом проекте пока нет сценариев.',
    sinRecorridosNota:
      'Создайте сценарий или опишите его ИИ. Они сохраняются как читаемые файлы .md внутри .wolfcore/recorridos, чтобы версионировать их вместе с проектом.',
    paso: 'шаг',
    pasos: 'шаги',
    noSePudoLeer: 'Не удалось прочитать этот сценарий',
    correr: 'Запустить',
    correrTodos: 'Запустить все',
    nuevo: 'Новый сценарий',
    generarIa: 'Создать с помощью ИИ',
    probarIa: 'Проверить с помощью ИИ',
    ia: {
      describe: 'Опишите обычными словами сценарий, который хотите проверить',
      marcador:
        'Например: открыть /login, ввести почту и пароль, нажать «Войти» и проверить, что появляется «Панель».',
      generar: 'Создать сценарий',
      generado: 'Сценарий создан. Проверьте и запустите его.',
      errorGenerar: 'Не удалось создать сценарий. Попробуйте описать его подробнее.',
    },
    detener: 'Остановить',
    borrar: 'Удалить',
    confirmarBorrar:
      'Удалить сценарий «{nombre}»? Его тестовые учётные данные также будут удалены.',
    corriendo: 'Воспроизведение «{nombre}»…',
    pasoActual: 'Шаг {n}',
    exito: 'Все шаги пройдены.',
    falloEn: 'Сбой на шаге {n}.',
    rechazado: 'Не удалось запустить: {motivo}',
    comoArreglar: 'Как это исправить',
    descripcionPaso: {
      ir: 'Перейти к {ruta}',
      pulsar: 'Нажать «{objetivo}»',
      escribir: 'Ввести в «{campo}»',
      escribirSecreto: 'Ввести тестовые учётные данные в «{campo}»',
      verTexto: 'Проверить, что появляется «{texto}»',
      verEstado: 'Проверить код ответа {codigo}',
      esperar: 'Подождать {ms} мс',
    },
    evidenciaTitulo: 'Снимки экрана',
    borrarCapturas: 'Удалить снимки экрана',
    capturasBorradas: 'Снимки экрана удалены.',
    copiarInforme: 'Скопировать отчёт',
    informeCopiado: 'Отчёт скопирован.',
    nombreNuevo: 'Новый сценарий',
    nuevoCreado: 'Сценарий создан. Отредактируйте его в .wolfcore/recorridos, чтобы добавить шаги.',
    iaProximamente: 'Помощь ИИ для сценариев появится в этой же версии.',
  },
};
