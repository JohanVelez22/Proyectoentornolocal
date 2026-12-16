import type { TextosExportarProyecto } from './es';

export const exportarProyectoEn: TextosExportarProyecto = {
  codigos: {
    'portable.destino_invalido': 'Choose where to save the .wolfcore file from the dialog.',
    'portable.sin_carpeta': 'The project folder no longer exists.',
    'portable.clave_requerida':
      'A password is required: the .env and the encrypted database can only be moved or opened with it.',
    'portable.clave_incorrecta':
      "The password doesn't match this file. Nothing was changed on this computer.",
    'portable.no_existe': 'The file is no longer where it was selected.',
    'portable.danado':
      'The file is not a valid WolfCore Dev project or it is damaged. Nothing was changed.',
    'portable.version_no_soportada':
      'The file was created with a newer version of WolfCore Dev (format {version}). Update the application to import it.',
    'portable.demasiado_grande': 'The project exceeds the maximum allowed size ({maximo}).',
    'portable.demasiados_archivos': 'The project has too many files (maximum {maximo}).',
    'portable.sin_confirmar': 'The import still needs to be confirmed.',
    'portable.dominio_ocupado':
      'The domain {dominio} is already used by another project: choose another one.',
    'portable.origen_invalido': "This file doesn't allow bringing in the files that way.",
    'portable.carpeta_invalida':
      "That folder can't be used: choose another one that is not a system folder, with a name that has no slashes or trailing dots.",
    'portable.carpeta_en_uso': 'That folder already belongs to another project.',
    'portable.carpeta_no_vacia':
      'The destination folder already exists and is not empty: choose another name or another folder.',
    'portable.sin_puerto': "The project needs a port and the file doesn't include one.",
    'portable.base_invalida': 'The database name is not valid.',
    'portable.base_existe':
      'A database named {nombre} already exists: enter a different name so it is not overwritten.',
    'portable.en_curso': 'A project export or import is already in progress.',
  },
  ui: {
    menu: 'Export project…',
    exportar: {
      titulo: (nombre: string) => `Export “${nombre}”`,
      intro:
        'A single .wolfcore file is saved so you can open this project on another computer with WolfCore Dev.',
      siempre: 'Always included',
      siempreTexto:
        'Name, domain and extension; type and framework; PHP and Node versions and PHP extensions; web server, public folder and site options (HTTPS, subdomains, Xdebug, custom php.ini); database engine and version.',
      nunca: 'WolfCore Dev keys, tokens and service passwords are never included.',
      opcional: 'Choose what else to include',
      base: 'Database dump',
      baseDetalle: (nombre: string, tamano: string) => `Database ${nombre} (${tamano}).`,
      baseApagada:
        'The database is not on a running WolfCore Dev server: start it so it can be included.',
      sinBase: 'This project has no related database.',
      archivos: 'Project files',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `${total} files (${tamano}). ${fuera} are left out: vendor, node_modules, caches, logs and files with secrets.`,
      gitConRepositorio: 'There is no Git remote: the .git folder travels with the files.',
      gitSinRepositorio: (remoto: string, rama: string) =>
        `The .git folder is not included: the remote address (${remoto}) and the branch (${rama}) are saved instead.`,
      env: '.env file, encrypted with a password',
      envAviso:
        'The .env may contain passwords and keys. It is only included encrypted with the password you enter here; whoever receives the file will need it.',
      envSinMarcar: {
        archivo: 'If unchecked, the .env.example template is exported.',
        claves: 'If unchecked, only the variable names are exported, without their values.',
        ninguno: 'This project has no .env.',
      },
      clave: 'Password',
      claveOpcional: 'Password (optional)',
      claveRepetir: 'Repeat the password',
      claveAyuda:
        'At least 10 characters. It is not stored anywhere: if you forget it, the encrypted data cannot be recovered.',
      claveBase: 'With a password, the database dump is also included encrypted.',
      claveCorta: 'The password must be at least 10 characters long.',
      claveDistinta: "The two passwords don't match.",
      vista: 'Preview',
      calculando: 'Calculating…',
      tamano: (tamano: string) => `Approximate size: ${tamano} uncompressed.`,
      entra: {
        datos: 'Project data and settings',
        base: 'Database dump',
        baseCifrada: 'Database dump (encrypted)',
        archivos: (total: number) => `${total} project files`,
        repositorio: '.git folder',
        envCifrado: 'Encrypted .env',
        envEjemplo: '.env template, without secrets',
      },
      exportarBoton: 'Export…',
      exportando: 'Exporting…',
      fases: {
        archivos: 'Gathering the files…',
        base: 'Dumping the database…',
        empaquetar: 'Creating the file…',
      },
      hecho: (archivo: string, tamano: string) => `Project exported to ${archivo} (${tamano}).`,
      avisos: {
        base_no_incluida: 'The database was not included: it was not available.',
        base_fallo: 'The database could not be dumped; the file was created without it.',
        env_no_incluido: 'The .env was not included: the project does not have one.',
      },
    },
    importar: {
      boton: 'Import WolfCore project…',
      titulo: 'Import a WolfCore project',
      soltar: 'Drop the .wolfcore file here to import it',
      pasos: {
        archivo: 'File',
        archivos: 'Files',
        dominio: 'Domain',
        requisitos: 'Requirements',
        opciones: 'Options',
        resumen: 'Summary',
      },
      archivo: {
        texto:
          'Choose the .wolfcore file that was exported on another computer. It is fully checked before anything is changed, and nothing it contains is ever executed.',
        elegir: 'Choose file…',
        cambiar: 'Choose another file',
        ninguno: 'No file chosen.',
        leyendo: 'Reading and checking the file…',
        origen: (fecha: string, version: string) =>
          `Exported on ${fecha} with WolfCore Dev ${version}.`,
        ignoradas: (n: number) =>
          `${n} entries in the file that do not belong to a project will be ignored.`,
        trae: 'What it contains',
        proyecto: (nombre: string, tipo: string) => `Project ${nombre} (${tipo})`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `Database ${nombre} (${motor})`,
        baseSinVolcado: 'no dump',
        baseCifrada: 'encrypted dump',
        baseEnClaro: 'with dump',
        archivos: (total: number, tamano: string) => `${total} files (${tamano})`,
        sinArchivos: 'It does not include the project files.',
        remoto: (remoto: string) => `Git remote: ${remoto}`,
        env: {
          cifrado: '.env encrypted with a password',
          ejemplo: '.env template, without secrets',
          ninguno: 'No .env',
        },
      },
      archivos: {
        titulo: 'Where do the project files come from?',
        origenes: {
          paquete: 'Extract them from the file',
          clonar: 'Clone them from the saved Git remote',
          carpeta: 'I already have them in a folder on this computer',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto} (branch ${rama})`,
        carpetaPadre: 'Folder where the project will be created',
        carpetaExistente: 'Project folder',
        elegirCarpeta: 'Choose folder…',
        sinCarpeta: 'No folder chosen.',
        nombre: 'Name of the new folder',
        nombreInvalido: 'Enter a folder name without slashes, colons or a trailing dot.',
        destino: (ruta: string) => `${ruta} will be created.`,
        noSeToca: 'No file that already exists in that folder is deleted or overwritten.',
      },
      dominio: {
        titulo: 'Domain on this computer',
        nombre: 'Name',
        ocupado: (original: string) =>
          `${original} is already used by another project on this computer: a different name is suggested.`,
        resultado: (dominio: string) => `The project will open at ${dominio}.`,
        invalido: 'Enter a name made of letters, numbers or hyphens.',
        faltaConfirmar: 'Tick the checkbox to confirm that extension.',
      },
      requisitos: {
        texto:
          'This is what the project needs on this computer. You can install what is missing now, or continue and install it later from Services.',
        seguirSin:
          'Something is still missing: the project will be created, but it will not open until it is installed.',
      },
      opciones: {
        titulo: 'What to do when importing',
        base: 'Restore the database',
        baseNombre: 'Database name on this computer',
        baseNoSePisa: 'An existing database is never overwritten.',
        baseNombreInvalido: 'Use only letters, numbers, hyphens and underscores (maximum 64).',
        env: 'Use the .env from the file',
        envAjuste:
          'The .env is adjusted for this computer (site address and database host and port), with a backup first if one already existed.',
        envEjemplo:
          'Without the .env from the file, the template is used and you will need to fill in its values.',
        clave: 'File password',
        claveAyuda:
          'The one entered when exporting. It is required for the .env and for the encrypted database.',
        composer: 'Run composer install',
        npm: 'Run npm install',
        sinScripts:
          'For security, they are installed without running the project scripts. Review the code and run them yourself if you trust it.',
        confirmar:
          'I understand that the project will be created on this computer with what the file contains.',
        importarBoton: 'Import project',
        faltaClave: 'Enter the file password or uncheck the .env and the database.',
        faltaConfirmar: 'Tick the confirmation checkbox.',
      },
      progreso: {
        titulo: 'Importing the project…',
        noCierre: 'Do not close WolfCore Dev until it finishes.',
        fases: {
          validar: 'Checking the file…',
          archivos: 'Preparing the files…',
          env: 'Preparing the .env…',
          sitio: 'Creating the site…',
          base: 'Restoring the database…',
          dependencias: 'Installing dependencies…',
        },
      },
      resumen: {
        listo: (dominio: string) => `The project was imported at ${dominio}.`,
        parcial: 'The import finished with some items to review.',
        sinSitio: 'The files are in their folder, but the site could not be created.',
        carpeta: (ruta: string) => `Folder: ${ruta}`,
        copiaEnv: (ruta: string) => `Backup of the previous .env: ${ruta}`,
        hecho: 'What is ready',
        falta: 'What is left to do',
        nadaPendiente: 'Nothing is pending.',
        pasos: {
          archivos: 'Project files',
          env: '.env file',
          sitio: 'Site and domain',
          base: 'Database',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: 'Done', omitido: 'Skipped', fallo: 'Failed' },
        motivos: {
          no_pedido: 'not requested',
          no_viene: 'the file does not include it',
          sin_servidor: 'no server for that engine is installed',
          base_existe: 'a database with that name already existed and was left untouched',
          sin_sitio: 'the site was not created',
          sin_env: 'the project has no .env',
          ya_habia_env: 'the folder already had a .env and it was kept',
          sin_composer_json: 'there is no composer.json',
          sin_package_json: 'there is no package.json',
          error: 'an error occurred',
        },
        pendientes: {
          confiar:
            'The project came from another computer and is untrusted: review its code and mark it as trusted to use its commands and processes.',
          subdominios: 'The subdomains were not created: add them in Edit project.',
          extensiones_php: (lista: string) =>
            `Enable these PHP extensions that the project used: ${lista}.`,
          php_ini:
            'Some php.ini settings from the file were not applied for security reasons: review them in Edit project.',
          xdebug: 'Xdebug arrived turned off: enable it in Edit project if you need it.',
          apache: 'The project used Apache, which is not installed: it was created with Nginx.',
          env_revisar: 'Fill in the .env values: it was created from the template.',
          wp_config: 'Check the database details in wp-config.php.',
          dependencias: 'Install the project dependencies (Composer or npm).',
          sin_scripts:
            'The dependencies were installed without running scripts: run them yourself if you trust the project.',
          usuario_bd:
            "The database's own user could not be created: the .env keeps the previous one.",
          repositorio_sin_remoto:
            'The Git repository arrived without a remote or hooks: set up the remote if you need it.',
        },
        abrir: 'Open the site',
      },
      siguiente: 'Next',
      atras: 'Back',
    },
  },
};
