import type { TextosP4Voz } from './es';

/** P4a (ru). Misma forma que `es.ts`. */
export const p4vozRu: TextosP4Voz = {
  lista: {
    titulo: 'Все голоса',
    intro:
      'Единый список голосов этого компьютера и, если настроить провайдера, облачных. Фильтруйте по провайдеру, языку или месту создания звука.',
    filtroProveedor: 'Провайдер',
    filtroIdioma: 'Язык',
    filtroOrigen: 'Где создаётся',
    todosProveedores: 'Все провайдеры',
    todosIdiomas: 'Все языки',
    origenTodos: 'Этот компьютер и облако',
    origenLocal: 'Только на этом компьютере',
    origenNube: 'Только в облаке',
    proveedores: {
      local: 'Естественные голоса (Kokoro и Piper)',
      windows: 'Голоса Windows',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'Рекомендуется',
    recomendadaAyuda: 'Самый естественный голос для этого языка.',
    variosIdiomas: 'Несколько языков',
    generos: { f: 'Женский', m: 'Мужской' },
    enEquipo: 'На этом компьютере',
    enNube: 'Облако',
    enNubeAyuda: 'Читаемый текст уходит с этого компьютера к провайдеру.',
    escuchar: 'Прослушать',
    detener: 'Остановить',
    usar: 'Использовать',
    enUso: 'Используется',
    falta: {
      programa: 'Нет программы синтеза речи',
      descarga: 'Ещё не загружен',
      configurar: 'Провайдер {proveedor} не настроен',
    },
    descargar: 'Загрузить',
    instalarPrograma: 'Установить программу',
    configurar: 'Настроить',
    vacia: 'Ни один голос не подходит под эти фильтры.',
    mostrarMas: 'Показать ещё {n}',
    actualizar: 'Обновить',
    errorNube: 'Не удалось получить голоса {proveedor}: {motivo}',
    noSuena: 'Не удалось воспроизвести звук.',
    sinVozLocal: {
      licencia:
        'Локального голоса для языка «{idioma}» нет: у существующих нет лицензии, разрешающей коммерческое использование. Используйте голос Windows или провайдера голосов.',
      motor:
        'Локального голоса для языка «{idioma}» нет: программа синтеза пока плохо его произносит. Используйте голос Windows или провайдера голосов.',
      ninguna:
        'Локального голоса для языка «{idioma}», который можно предложить, пока не существует. Используйте голос Windows или провайдера голосов.',
    },
    windowsNota:
      'Голоса Windows уже есть на компьютере: ничего не загружается и ничего его не покидает. Естественные голоса Экранного диктора не показаны, потому что Windows не предоставляет их другим приложениям.',
  },
  proveedores: {
    titulo: 'Провайдеры голосов',
    intro: 'Они необязательны. Если ни один не настроен, всё читается голосами этого компьютера.',
    azureAyuda: 'Укажите регион и ключ вашего ресурса Azure AI Speech (например, регион eastus).',
    elevenAyuda: 'Укажите ключ API вашей учётной записи ElevenLabs.',
    region: 'Регион',
    clave: 'Ключ',
    claveNueva: 'Вставьте ключ сюда',
    claveGuardada: 'Сохранён и зашифрован. Введите другой, чтобы заменить его.',
    aviso:
      'С голосом {proveedor} читаемый текст отправляется на {destino}. Пути и всё, что похоже на ключ, не отправляются. Это может стоить денег в вашей учётной записи.',
    acepto: 'Я понимаю, что текст покидает этот компьютер',
    guardar: 'Сохранить',
    quitar: 'Убрать',
    confirmarQuitar: 'Убрать {proveedor} и удалить его ключ с этого компьютера?',
    guardado: 'Провайдер {proveedor} сохранён.',
    quitado: 'Провайдер {proveedor} убран вместе с ключом.',
    estado: {
      listo: 'Готов к работе',
      sinRegion: 'Не указан регион',
      sinClave: 'Не указан ключ',
      sinAceptar: 'Уведомление не принято',
      sinConfigurar: 'Не настроен',
    },
    motivo: {
      region: 'Введите регион вашего ресурса.',
      regionForma: 'Регион пишется строчными буквами без пробелов, например eastus.',
      clave: 'Вставьте ключ.',
      aviso: 'Отметьте флажок уведомления.',
    },
  },
  grupos: { windows: 'Голоса Windows', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};
