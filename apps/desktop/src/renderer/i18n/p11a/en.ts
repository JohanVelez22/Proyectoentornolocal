import type { TextosP11a } from './es';

/** P11a (en). Misma forma que `es.ts`. */
export const p11aEn: TextosP11a = {
  buscar: {
    abrirUbicacion: 'Open location',
    mas: 'More actions',
    copiarRuta: 'Copy path',
    rutaCopiada: 'Path copied',
    abrirTerminal: 'Open terminal here',
    comprimir: 'Compress…',
    descomprimir: 'Extract…',
    atajos:
      '↑ ↓ to move; Enter opens the file in the editor or shows the folder in the file explorer; Esc cancels or returns to the text.',
    filtrosActivos:
      'Filters are active (only files or also skip): they may be leaving out what you are looking for.',
    buscarSinFiltros: 'Search without filters',
  },
  comprimir: {
    titulo: 'Compress files and folders',
    ayuda:
      'The archive is always a new file: an existing one is never overwritten and links are not followed.',
    pasos: {
      origen: 'What to compress',
      opciones: 'Options',
      crear: 'Create',
    },
    zona: 'Drop files or folders here',
    faltaOrigen: 'Add at least one file or folder.',
    formato: 'Format',
    noDisponible: 'not available on this computer',
    nivel: 'Compression level',
    niveles: {
      sin: 'No compression (store only)',
      rapido: 'Fast',
      normal: 'Normal',
      maximo: 'Maximum (slower)',
    },
    contrasena: 'Password (optional)',
    repetir: 'Repeat the password',
    noCoinciden: 'The passwords do not match.',
    contrasenaAyuda:
      'AES-256 encryption. The password is not stored anywhere: if you forget it, the contents cannot be recovered. File names remain visible.',
    contrasenaSoloZip: 'A password is only available for ZIP.',
    partes: 'Split into parts',
    sinDividir: 'Do not split',
    personalizado: 'Other size…',
    tamParte: 'Size of each part (MB)',
    partesAyuda:
      'Files .001, .002… are created. To open them, pick any of them in Extract: they are joined automatically.',
    excluir: 'Exclude (optional)',
    excluirAyuda: 'Names or patterns separated by commas. Example: node_modules, *.log',
    atras: 'Back',
    siguiente: 'Next',
    crear: 'Compress…',
    comprimiendo: 'Compressing…',
    cancelar: 'Cancel',
    resumenElementos: 'Items',
    resumenContrasena: 'Password',
    si: 'Yes (AES-256)',
    no: 'No',
    progreso: '{hechos} of {total} files · {bytes} of {totalBytes}',
    dividiendo: 'Splitting into parts…',
    listo: 'Archive created: {archivo}',
    listoPartes: 'Created in {n} parts. The first one is {archivo}',
    excluidos: 'Excluded by your patterns: {n}.',
    cancelado: 'Cancelled. No file was created.',
    abrirCarpeta: 'Open folder',
    otro: 'Compress something else',
  },
  ayuda: {
    errorTitulo: 'Could not complete',
    pedir: 'Ask Zen-Pas for help',
    pregunta:
      'While using “{herramienta}” in WolfCore Dev I got this error: “{error}”. What does it mean and how do I fix it?',
  },
  descomprimir: {
    ayuda:
      'Choose an archive or drop it here. Before extracting you can see its contents, tick what to take out and test that it is not damaged. Nothing is written outside the destination folder.',
    formatos:
      'Opens ZIP (also with a password), 7z, RAR, tar, tar.gz, tar.bz2, tar.xz and tar.zst, and split archives (.001, .002…). Password-protected 7z and RAR cannot be opened here.',
    pasos: {
      archivo: 'Archive',
      contenido: 'Contents and options',
      extraer: 'Extract',
    },
    cifradas: 'Some entries are password-protected: enter the password to extract or test.',
    contrasena: 'Password',
    faltaContrasena: 'Enter the archive password.',
    conCandado: 'password-protected',
    soloMarcado: 'Extract only what is ticked',
    marcados: 'Ticked: {n}',
    marcarTodo: 'Tick all',
    desmarcarTodo: 'Untick all',
    faltaSeleccion: 'Tick at least one item.',
    colMarca: 'Extract',
    probar: 'Test',
    probando: 'Testing…',
    pruebaOk: 'No errors: {archivos} checked ({bytes}).',
    pruebaMal: 'The archive is damaged. Entries with errors: {n}.',
    pruebaCancelada: 'Test cancelled.',
    conflictos: 'If a file already exists',
    politica: {
      preguntar: 'Ask before overwriting',
      sobrescribir: 'Overwrite',
      renombrar: 'Keep both (rename the new one)',
      omitir: 'Skip the ones that already exist',
    },
    renombrados: 'Renamed so nothing was overwritten: {n}.',
    saltados: 'Skipped because they already existed: {n}.',
    abrirCarpeta: 'Open folder',
    nombresTar:
      'In 7z, RAR and tar, accented letters may look wrong in this list; the names come out right when extracted.',
  },
  origen: {
    sinMarca:
      'This file was marked as downloaded from the internet, but the destination folder does not support that mark (this happens on FAT, exFAT or network drives): {n} files were left without it and Windows will not warn you when you open them. Check them before opening or running them.',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'The password is not correct.',
    'herramientas.descomprimir_falta_contrasena':
      'The archive is password-protected: enter the password to continue.',
    'herramientas.descomprimir_partes': 'A part of the archive is missing: {nombre}.',
    'herramientas.descomprimir_seleccion': 'Nothing is ticked for extraction.',
    'herramientas.comprimir_formato': 'This computer cannot create {formato} archives.',
    'herramientas.comprimir_sin_confirmar': 'The compression has not been confirmed.',
    'herramientas.comprimir_invalido': 'A compression option is not valid.',
    'herramientas.comprimir_contrasena_formato': 'A password is only supported for ZIP.',
    'herramientas.comprimir_partes':
      'There would be more than {maximo} parts: choose a larger part size.',
    'herramientas.comprimir_fallo': 'The archive could not be created: {detalle}',
    'herramientas.comprimir_ocupado': 'A compression is already in progress.',
  },
};
