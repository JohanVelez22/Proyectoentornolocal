import type { TextosP11a } from './es';

/** P11a (ru). Misma forma que `es.ts`. */
export const p11aRu: TextosP11a = {
  buscar: {
    abrirUbicacion: 'Открыть расположение',
    mas: 'Другие действия',
    copiarRuta: 'Копировать путь',
    rutaCopiada: 'Путь скопирован',
    abrirTerminal: 'Открыть терминал здесь',
    comprimir: 'Сжать…',
    descomprimir: 'Распаковать…',
    atajos:
      '↑ ↓ — перемещение; Enter открывает файл в редакторе или показывает папку в проводнике; Esc отменяет или возвращает к тексту.',
    filtrosActivos:
      'Включены фильтры (только файлы или пропускать также): возможно, они исключают то, что вы ищете.',
    buscarSinFiltros: 'Искать без фильтров',
  },
  comprimir: {
    titulo: 'Сжатие файлов и папок',
    ayuda:
      'Архив всегда создаётся как новый файл: существующий никогда не перезаписывается, по ссылкам переход не выполняется.',
    pasos: {
      origen: 'Что сжать',
      opciones: 'Параметры',
      crear: 'Создать',
    },
    zona: 'Перетащите сюда файлы или папки',
    faltaOrigen: 'Добавьте хотя бы один файл или папку.',
    formato: 'Формат',
    noDisponible: 'недоступен на этом компьютере',
    nivel: 'Степень сжатия',
    niveles: {
      sin: 'Без сжатия (только упаковка)',
      rapido: 'Быстро',
      normal: 'Обычная',
      maximo: 'Максимальная (медленнее)',
    },
    contrasena: 'Пароль (необязательно)',
    repetir: 'Повторите пароль',
    noCoinciden: 'Пароли не совпадают.',
    contrasenaAyuda:
      'Шифрование AES-256. Пароль нигде не сохраняется: если вы его забудете, содержимое восстановить нельзя. Имена файлов остаются видимыми.',
    contrasenaSoloZip: 'Пароль доступен только для ZIP.',
    partes: 'Разделить на части',
    sinDividir: 'Не разделять',
    personalizado: 'Другой размер…',
    tamParte: 'Размер каждой части (МБ)',
    partesAyuda:
      'Создаются файлы .001, .002… Чтобы открыть их, выберите любой из них в «Распаковать»: они объединятся автоматически.',
    excluir: 'Исключить (необязательно)',
    excluirAyuda: 'Имена или шаблоны через запятую. Пример: node_modules, *.log',
    atras: 'Назад',
    siguiente: 'Далее',
    crear: 'Сжать…',
    comprimiendo: 'Сжатие…',
    cancelar: 'Отмена',
    resumenElementos: 'Элементы',
    resumenContrasena: 'Пароль',
    si: 'Да (AES-256)',
    no: 'Нет',
    progreso: 'Файлы: {hechos} из {total} · {bytes} из {totalBytes}',
    dividiendo: 'Разделение на части…',
    listo: 'Архив создан: {archivo}',
    listoPartes: 'Создано частей: {n}. Первая — {archivo}',
    excluidos: 'Исключено по шаблонам: {n}.',
    cancelado: 'Отменено. Файл не создан.',
    abrirCarpeta: 'Открыть папку',
    otro: 'Сжать другое',
  },
  ayuda: {
    errorTitulo: 'Не удалось выполнить',
    pedir: 'Попросить помощи у Zen-Pas',
    pregunta:
      'При работе с «{herramienta}» в WolfCore Dev возникла ошибка: «{error}». Что она означает и как её исправить?',
  },
  descomprimir: {
    ayuda:
      'Выберите архив или перетащите его сюда. Перед распаковкой можно просмотреть содержимое, отметить нужное и проверить, не повреждён ли архив. За пределы папки назначения ничего не записывается.',
    formatos:
      'Открываются ZIP (в том числе с паролем), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz и tar.zst, а также многотомные архивы (.001, .002…). Архивы 7z и RAR с паролем здесь открыть нельзя.',
    pasos: {
      archivo: 'Архив',
      contenido: 'Содержимое и параметры',
      extraer: 'Распаковать',
    },
    cifradas: 'Некоторые элементы защищены паролем: введите его, чтобы распаковать или проверить.',
    contrasena: 'Пароль',
    faltaContrasena: 'Введите пароль архива.',
    conCandado: 'с паролем',
    soloMarcado: 'Распаковать только отмеченное',
    marcados: 'Отмечено: {n}',
    marcarTodo: 'Отметить всё',
    desmarcarTodo: 'Снять отметки',
    faltaSeleccion: 'Отметьте хотя бы один элемент.',
    colMarca: 'Распаковать',
    probar: 'Проверить',
    probando: 'Проверка…',
    pruebaOk: 'Ошибок нет: проверено {archivos} ({bytes}).',
    pruebaMal: 'Архив повреждён. Элементов с ошибками: {n}.',
    pruebaCancelada: 'Проверка отменена.',
    conflictos: 'Если файл уже существует',
    politica: {
      preguntar: 'Спрашивать перед перезаписью',
      sobrescribir: 'Перезаписать',
      renombrar: 'Сохранить оба (переименовать новый)',
      omitir: 'Пропустить существующие',
    },
    renombrados: 'Переименовано, чтобы ничего не перезаписать: {n}.',
    saltados: 'Пропущено, так как уже существовали: {n}.',
    abrirCarpeta: 'Открыть папку',
    nombresTar:
      'В 7z, RAR и tar буквы не из латиницы могут отображаться в этом списке неверно; после распаковки имена правильные.',
  },
  origen: {
    sinMarca:
      'Этот файл был помечен как загруженный из интернета, но папка назначения не поддерживает такую метку (так бывает на дисках FAT, exFAT и сетевых дисках): {n} файлов остались без неё, и Windows не предупредит при их открытии. Проверьте их, прежде чем открывать или запускать.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'Неверный пароль.',
    'herramientas.descomprimir_falta_contrasena':
      'Архив защищён паролем: введите его, чтобы продолжить.',
    'herramientas.descomprimir_partes': 'Отсутствует часть архива: {nombre}.',
    'herramientas.descomprimir_seleccion': 'Ничего не отмечено для распаковки.',
    'herramientas.comprimir_formato': 'Этот компьютер не может создавать архивы {formato}.',
    'herramientas.comprimir_sin_confirmar': 'Сжатие не подтверждено.',
    'herramientas.comprimir_invalido': 'Один из параметров сжатия недопустим.',
    'herramientas.comprimir_contrasena_formato': 'Пароль поддерживается только для ZIP.',
    'herramientas.comprimir_partes':
      'Получится больше {maximo} частей: выберите больший размер части.',
    'herramientas.comprimir_fallo': 'Не удалось создать архив: {detalle}',
    'herramientas.comprimir_ocupado': 'Сжатие уже выполняется.',
  },
};
