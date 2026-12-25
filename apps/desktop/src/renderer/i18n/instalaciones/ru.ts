import type { TextosInstalaciones } from './es';

export const instalacionesRu: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada':
      'Разрешение администратора отменено: ничего не установлено.',
    'ia.lmstudio_sin_cli':
      'Не найден инструмент lms из LM Studio: откройте LM Studio один раз и попробуйте снова.',
    'ia.catalogo_sin_red':
      'Не удалось прочитать онлайн-каталог: продолжает использоваться каталог, который уже есть в приложении.',
    'ia.catalogo_invalido':
      'Ответ онлайн-каталога недействителен или слишком велик: он отброшен, продолжает использоваться каталог, который уже есть в приложении.',
    'ia.lmstudio_descarga_fallo': 'LM Studio не удалось скачать модель (код {codigo}).',
    'ia.explorador_nombre': 'Недопустимое название модели.',
    'ia.servidor_imagen':
      'Не удалось подключиться к локальному серверу изображений. Убедитесь, что ComfyUI или Stable Diffusion WebUI запущен, и повторите попытку.',
    'ia.respuesta_grande':
      'Провайдер вернул слишком большое изображение. Попробуйте меньший размер или другого провайдера.',
    'ia.imagen_no_generada': 'Провайдер не вернул ни одного изображения.',
    'ia.sin_modelo_imagen':
      'У этого провайдера нет модели, создающей изображения: выберите другого или установите модель с их поддержкой.',
    'ia.lmstudio_servidor_fallo': 'Не удалось запустить сервер LM Studio (код {codigo}).',
    'ia.lmstudio_sin_app': 'LM Studio не найдена на этом компьютере.',
  },
  ui: {
    winget: {
      instalar: 'Установить',
      actualizar: 'Обновить',
      seEjecutara: 'WolfCore Dev выполнит именно эту команду:',
      confirmar: 'Да, установить',
      ejecutando: (s: number) =>
        `Установка… (${s} с). Это может занять несколько минут: не закрывайте WolfCore Dev.`,
      hecho: 'Установка завершена.',
      yaEstaba: 'Уже было установлено и обновлено.',
      fallo: 'Установка завершилась неудачно: смотрите уведомление с подробностями.',
      verSalida: 'Показать вывод установщика',
      sinWinget:
        'На этом компьютере нет winget (Установщик приложений): установите его из Microsoft Store.',
      instalado: 'Установлено',
      noInstalado: 'Не установлено',
      paginaOficial: 'Официальная страница',
    },
    progreso: {
      fases: {
        preparando: 'Подготовка…',
        descargando: 'Загрузка…',
        verificando: 'Проверка загрузки…',
        instalando: 'Установка…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'Ход установки',
      aviso: 'Это может занять несколько минут: не закрывайте WolfCore Dev.',
      desinstalar: {
        fases: {
          deteniendo: 'Остановка…',
          quitando: 'Удаление файлов…',
          limpiando: 'Очистка…',
        },
        etiqueta: 'Ход удаления',
        aviso: 'Это может занять немного времени: не закрывайте WolfCore Dev.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'Современная версия PowerShell. В Windows есть Windows PowerShell 5.1; некоторым элементам этой страницы (например, CompletionPredictor) нужен PowerShell 7.',
      instalada: (v: string) => `Установлено: ${v}`,
      instaladaSinVersion: 'Установлено',
      noInstalada: 'Не установлено',
      ultima: (v: string) => `Последний выпуск: ${v}`,
      sinUltima: 'Не удалось узнать последнюю версию (нет подключения).',
      desactualizada: 'Есть более новая версия',
      alDia: 'Актуально',
      instalar: 'Установить PowerShell 7',
      actualizar: 'Обновить PowerShell 7',
      viaWinget:
        'Устанавливается через winget, только для вашего пользователя и без прав администратора. Будет выполнена команда:',
      viaMsi:
        'На этом компьютере нет winget: будет использован официальный установщик MSI PowerShell. Шаги:',
      pasoDescargar: 'Скачать официальный MSI из выпуска github.com/PowerShell/PowerShell.',
      pasoHuella:
        'Проверить его SHA-256 по файлу hashes.sha256 того же выпуска. Без контрольной суммы ничего не устанавливается.',
      pasoMsiexec:
        'Запустить msiexec /package <MSI> /quiet /norestart с правами администратора (Windows спросит один раз).',
      hecho: 'Готово. Откройте новый терминал, чтобы использовать PowerShell 7.',
      hechoMsi: (v: string) =>
        `PowerShell ${v} установлен. Откройте новый терминал, чтобы им пользоваться.`,
    },
    pasos: {
      titulo: 'Установить всё недостающее',
      ayuda:
        'Проверьте команды: после подтверждения WolfCore Dev выполнит их одну за другой, без прав администратора, и покажет ход каждой.',
      boton: (n: number) => `Установить недостающее (${n})`,
      nada: 'Ничего недостающего отсюда установить нельзя.',
      confirmar: 'Да, выполнить команды',
      progreso: (i: number, n: number) => `Шаг ${i} из ${n}`,
      estado: {
        pendiente: 'Ожидает',
        enCurso: 'Выполняется…',
        ok: 'Готово',
        fallo: 'Ошибка',
      },
      terminado: (ok: number, n: number) => `Готово: установлено ${ok} из ${n}.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `Этот компьютер — не ${sistema}: WolfCore Dev устанавливает только в системе, где он открыт. На компьютере с ${sistema} используйте команды из руководства выше.`,
      linuxSinWsl:
        'Чтобы устанавливать в Linux с этого компьютера, нужен дистрибутив WSL: создайте его инструментом WSL.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio не установлен. Он устанавливается через winget (ElementLabs.LMStudio), только для вашего пользователя:',
      sinCli:
        'LM Studio установлена, но ещё не создала свой инструмент lms. Откройте её отсюда, и WolfCore Dev проверит всё сам.',
      iniciar: 'Запустить сервер',
      iniciarAyuda:
        'Запускает сервер LM Studio только на 127.0.0.1:1234 (не виден с других компьютеров). Будет выполнено:',
      iniciando: (s: number) => `Запуск сервера… (${s} с)`,
      iniciado: 'Сервер LM Studio запущен на 127.0.0.1:1234.',
      abrir: 'Открыть LM Studio',
      abriendo: 'Открываю LM Studio…',
      esperandoCli: (s: number) => `Ждём, пока LM Studio завершит подготовку… (${s} с)`,
      noAparecio:
        'LM Studio ещё не создала инструмент lms. Дайте ей полностью загрузиться и нажмите «Проверить снова».',
      abrirFallo: 'Не удалось открыть LM Studio.',
      listo: 'Готово: инструмент lms теперь доступен.',
    },
    agentes: {
      grupoCli: 'Консольные (CLI)',
      grupoCliAyuda:
        'Используются в терминале. Пакеты npm устанавливаются с Node из WolfCore Dev; Antigravity CLI — через winget.',
      grupoGui: 'С интерфейсом (GUI)',
      grupoGuiAyuda:
        'Настольные приложения. Устанавливаются через winget из официального пакета с проверенной контрольной суммой.',
      sinHermes:
        'У Hermes Agent нет настольного приложения в winget, а его установщик — скрипт без опубликованной контрольной суммы: WolfCore Dev его не запускает. Следуйте официальному руководству.',
    },
    locales: {
      puerto: 'Порт',
      guardarPuerto: 'Сохранить порт',
      puertoGuardado: (p: number) =>
        `Порт ${p} сохранён: он будет использован при следующем запуске.`,
      autoIniciar: 'Включать при запуске WolfCore Dev',
      ayuda:
        'Всегда только на 127.0.0.1 (не виден с других компьютеров). Порт от 1024 до 65535, он должен быть свободен.',
    },
    omni: {
      instalar: 'Установить OmniRoute',
      instalarAyuda:
        'Устанавливается с Node из WolfCore Dev в собственную папку (ваш глобальный npm не затрагивается). Затем проверяется автоматически.',
      instalado: 'Проверено: OmniRoute установлен. Теперь его можно запустить.',
    },
  },
};
