import type { TextosInstalaciones } from './es';

export const instalacionesUk: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada': 'Дозвіл адміністратора скасовано: нічого не встановлено.',
    'ia.lmstudio_sin_cli':
      'Не знайдено інструмент lms з LM Studio: відкрийте LM Studio один раз і спробуйте знову.',
    'ia.catalogo_sin_red':
      'Не вдалося прочитати онлайн-каталог: і далі використовується каталог, який уже є в застосунку.',
    'ia.catalogo_invalido':
      'Відповідь онлайн-каталогу недійсна або завелика: її відкинуто, і далі використовується каталог, який уже є в застосунку.',
    'ia.lmstudio_descarga_fallo': 'LM Studio не вдалося завантажити модель (код {codigo}).',
    'ia.explorador_nombre': 'Недійсна назва моделі.',
    'ia.servidor_imagen':
      'Не вдалося під’єднатися до локального сервера зображень. Переконайтеся, що ComfyUI або Stable Diffusion WebUI запущено, і повторіть спробу.',
    'ia.respuesta_grande':
      'Провайдер повернув завелике зображення. Спробуйте менший розмір або іншого провайдера.',
    'ia.imagen_no_generada': 'Провайдер не повернув жодного зображення.',
    'ia.sin_modelo_imagen':
      'У цього провайдера немає моделі, що створює зображення: виберіть іншого або встановіть модель із їх підтримкою.',
    'ia.lmstudio_servidor_fallo': 'Не вдалося запустити сервер LM Studio (код {codigo}).',
    'ia.lmstudio_sin_app': 'LM Studio не знайдено на цьому комп’ютері.',
  },
  ui: {
    winget: {
      instalar: 'Встановити',
      actualizar: 'Оновити',
      seEjecutara: 'WolfCore Dev виконає саме цю команду:',
      confirmar: 'Так, встановити',
      ejecutando: (s: number) =>
        `Встановлення… (${s} с). Це може тривати кілька хвилин: не закривайте WolfCore Dev.`,
      hecho: 'Встановлення завершено.',
      yaEstaba: 'Вже було встановлено й оновлено.',
      fallo: 'Встановлення завершилося невдало: перегляньте сповіщення з подробицями.',
      verSalida: 'Показати вивід інсталятора',
      sinWinget:
        'На цьому комп’ютері немає winget (Інсталятор програм): встановіть його з Microsoft Store.',
      instalado: 'Встановлено',
      noInstalado: 'Не встановлено',
      paginaOficial: 'Офіційна сторінка',
    },
    progreso: {
      fases: {
        preparando: 'Підготовка…',
        descargando: 'Завантаження…',
        verificando: 'Перевірка завантаження…',
        instalando: 'Встановлення…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'Хід встановлення',
      aviso: 'Це може тривати кілька хвилин: не закривайте WolfCore Dev.',
      desinstalar: {
        fases: {
          deteniendo: 'Зупинка…',
          quitando: 'Видалення файлів…',
          limpiando: 'Очищення…',
        },
        etiqueta: 'Перебіг видалення',
        aviso: 'Це може тривати трохи: не закривайте WolfCore Dev.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'Сучасна версія PowerShell. У Windows є Windows PowerShell 5.1; деяким елементам цієї сторінки (наприклад, CompletionPredictor) потрібен PowerShell 7.',
      instalada: (v: string) => `Встановлено: ${v}`,
      instaladaSinVersion: 'Встановлено',
      noInstalada: 'Не встановлено',
      ultima: (v: string) => `Останній випуск: ${v}`,
      sinUltima: 'Не вдалося дізнатися останню версію (немає з’єднання).',
      desactualizada: 'Є новіша версія',
      alDia: 'Актуально',
      instalar: 'Встановити PowerShell 7',
      actualizar: 'Оновити PowerShell 7',
      viaWinget:
        'Встановлюється через winget, лише для вашого користувача й без прав адміністратора. Буде виконано команду:',
      viaMsi:
        'На цьому комп’ютері немає winget: буде використано офіційний інсталятор MSI PowerShell. Кроки:',
      pasoDescargar: 'Завантажити офіційний MSI з випуску github.com/PowerShell/PowerShell.',
      pasoHuella:
        'Перевірити його SHA-256 за файлом hashes.sha256 того самого випуску. Без контрольної суми нічого не встановлюється.',
      pasoMsiexec:
        'Запустити msiexec /package <MSI> /quiet /norestart з правами адміністратора (Windows спитає один раз).',
      hecho: 'Готово. Відкрийте новий термінал, щоб користуватися PowerShell 7.',
      hechoMsi: (v: string) =>
        `PowerShell ${v} встановлено. Відкрийте новий термінал, щоб ним користуватися.`,
    },
    pasos: {
      titulo: 'Встановити все, чого бракує',
      ayuda:
        'Перегляньте команди: після підтвердження WolfCore Dev виконає їх одну за одною, без прав адміністратора, і покаже перебіг кожної.',
      boton: (n: number) => `Встановити те, чого бракує (${n})`,
      nada: 'Нічого з того, чого бракує, не можна встановити звідси.',
      confirmar: 'Так, виконати команди',
      progreso: (i: number, n: number) => `Крок ${i} з ${n}`,
      estado: {
        pendiente: 'Очікує',
        enCurso: 'Виконується…',
        ok: 'Готово',
        fallo: 'Помилка',
      },
      terminado: (ok: number, n: number) => `Готово: встановлено ${ok} з ${n}.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `Цей комп’ютер — не ${sistema}: WolfCore Dev встановлює лише в системі, де його відкрито. На комп’ютері з ${sistema} скористайтеся командами з посібника вище.`,
      linuxSinWsl:
        'Щоб встановлювати в Linux з цього комп’ютера, потрібен дистрибутив WSL: створіть його інструментом WSL.',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio не встановлено. Його встановлюють через winget (ElementLabs.LMStudio), лише для вашого користувача:',
      sinCli:
        'LM Studio встановлено, але вона ще не створила свій інструмент lms. Відкрийте її звідси, і WolfCore Dev перевірить усе сам.',
      iniciar: 'Запустити сервер',
      iniciarAyuda:
        'Запускає сервер LM Studio лише на 127.0.0.1:1234 (не видно з інших комп’ютерів). Буде виконано:',
      iniciando: (s: number) => `Запуск сервера… (${s} с)`,
      iniciado: 'Сервер LM Studio запущено на 127.0.0.1:1234.',
      abrir: 'Відкрити LM Studio',
      abriendo: 'Відкриваю LM Studio…',
      esperandoCli: (s: number) => `Чекаємо, поки LM Studio завершить підготовку… (${s} с)`,
      noAparecio:
        'LM Studio ще не створила інструмент lms. Дайте їй повністю завантажитися й натисніть «Перевірити знову».',
      abrirFallo: 'Не вдалося відкрити LM Studio.',
      listo: 'Готово: інструмент lms тепер доступний.',
    },
    agentes: {
      grupoCli: 'Консольні (CLI)',
      grupoCliAyuda:
        'Використовуються в терміналі. Пакети npm встановлюються з Node від WolfCore Dev; Antigravity CLI — через winget.',
      grupoGui: 'З інтерфейсом (GUI)',
      grupoGuiAyuda:
        'Настільні програми. Встановлюються через winget з офіційного пакета з перевіреною контрольною сумою.',
      sinHermes:
        'Hermes Agent не має настільної програми у winget, а його інсталятор — скрипт без опублікованої контрольної суми: WolfCore Dev його не запускає. Скористайтеся офіційним посібником.',
    },
    locales: {
      puerto: 'Порт',
      guardarPuerto: 'Зберегти порт',
      puertoGuardado: (p: number) =>
        `Порт ${p} збережено: його буде використано під час наступного запуску.`,
      autoIniciar: 'Вмикати під час запуску WolfCore Dev',
      ayuda:
        'Завжди лише на 127.0.0.1 (не видно з інших комп’ютерів). Порт від 1024 до 65535, він має бути вільним.',
    },
    omni: {
      instalar: 'Встановити OmniRoute',
      instalarAyuda:
        'Встановлюється з Node від WolfCore Dev у власну теку (ваш глобальний npm не змінюється). Потім перевіряється автоматично.',
      instalado: 'Перевірено: OmniRoute встановлено. Тепер його можна запустити.',
    },
  },
};
