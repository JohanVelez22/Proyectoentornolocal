/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22En: TextosR22 = {
  auditoria: {
    titulo: 'Security audit',
    intro:
      'Checks this local project for known security problems. It only reads: it never runs anything or touches your database, and it never leaves this computer.',
    avisoLegal:
      'Only for your own projects, on this computer. It is a help, not a guarantee: review every finding.',
    elegir: 'Choose a project',
    sinProyectos: 'No projects yet.',
    opcionSondas: 'Also test the running site',
    opcionSondasAyuda:
      'Requests pages from the local site (read-only) to spot sensitive files on view, headers, cookies and how it answers input with “<>” or quotes. The project must be running.',
    opcionCapturas: 'Save an evidence screenshot',
    opcionCapturasAyuda:
      'Saves an image of the site home page for the report. You can delete it later.',
    auditar: 'Audit',
    auditando: 'Auditing…',
    cancelar: 'Cancel',
    faseCodigo: 'Checking the code…',
    faseSondas: 'Testing the site…',
    faseCapturas: 'Saving the screenshot…',
    sinHallazgos: 'No known problems found.',
    sinHallazgosNota:
      'This is not a guarantee that it is safe: it covers the most common problems.',
    estadoSinProyecto: 'The project could not be read.',
    estadoNoAbre: 'The site did not answer; only the code was checked.',
    archivosMirados: 'files checked',
    conSondas: 'The running site was tested.',
    donde: 'Where',
    evidencia: 'What was seen',
    comoArreglar: 'How to fix it',
    casos: 'cases',
    caso: 'case',
    copiarInforme: 'Copy report',
    guardarInforme: 'Save report',
    informeCopiado: 'Report copied.',
    evidenciaTitulo: 'Evidence',
    personalizadosTitulo: 'Project-defined audits',
    arregloLabel: 'How to fix it',
    borrarCapturas: 'Delete screenshots',
    capturasBorradas: 'Screenshots deleted.',
    resumenTitulo: 'Result',
    ultima: 'Last audit',
    verInforme: 'View report',
    noLocalAviso:
      'The site is audited only if it is local (localhost or a .test/.localhost domain).',
    niveles: {
      critico: 'Critical',
      alto: 'High',
      medio: 'Medium',
      bajo: 'Low',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'SQL injection',
        texto:
          'A query is built by pasting in data that comes from outside. Someone could read or delete the database. Use prepared statements with parameters (? or :name); never paste text.',
      },
      inyeccion_comandos: {
        titulo: 'Command injection',
        texto:
          'Something is run on the system with outside data. Commands could be run on your machine. Avoid calling the system with user data; if unavoidable, validate and escape strictly.',
      },
      secreto_en_codigo: {
        titulo: 'Secret in the code',
        texto:
          'A key, token or password is written in the code. Anyone who sees the code has it. Move it to a .env or the secret store and change it if it has already leaked.',
      },
      env_versionado: {
        titulo: '.env in the repository',
        texto:
          'The .env is not in .gitignore: its secrets could be pushed to the repository. Add it to .gitignore and rotate any key already pushed.',
      },
      depuracion_activa: {
        titulo: 'Debug mode on',
        texto:
          'Debug mode shows errors, paths and internal data to anyone. Turn it off in production (APP_DEBUG=false, DEBUG=False, display_errors=Off).',
      },
      xss_salida: {
        titulo: 'Unescaped output (XSS)',
        texto:
          'Something from outside is printed on the page without escaping it. Scripts could be injected. Always escape output (htmlspecialchars, auto-escaping templates; avoid v-html or innerHTML with user data).',
      },
      clave_insegura: {
        titulo: 'Insecure app key',
        texto:
          'The application key is empty or the example one. Generate your own random key (for example, php artisan key:generate).',
      },
      credencial_debil: {
        titulo: 'Weak credential',
        texto:
          'There is an empty or very common password (root, admin…). Set a strong, unique password.',
      },
      cors_abierto: {
        titulo: 'CORS open to everyone',
        texto:
          'Access is allowed from any origin (Access-Control-Allow-Origin: *). Limit it to the origins you really need.',
      },
      archivo_expuesto: {
        titulo: 'Sensitive file on view',
        texto:
          'A private file can be downloaded from the web (.env, .git, .sql backups…). Block it on the server or move it out of the public folder.',
      },
      xss_reflejado: {
        titulo: 'Reflected XSS',
        texto:
          'The site returned a “<>” marker without escaping it: it is vulnerable to scripts injected through the address. Escape the output.',
      },
      sql_error: {
        titulo: 'SQL error exposed',
        texto:
          'Adding a quote to a parameter made the site return a database error: possible SQL injection. Use prepared statements and do not show errors.',
      },
      sin_cabeceras: {
        titulo: 'Missing security headers',
        texto:
          'The site does not send headers that protect the browser (X-Content-Type-Options, X-Frame-Options or CSP, Referrer-Policy…). Add them on the server.',
      },
      cookie_insegura: {
        titulo: 'Insecure cookie',
        texto:
          'A cookie lacks HttpOnly, Secure or SameSite, so it is easier to steal or misuse. Add those flags.',
      },
      listado_directorios: {
        titulo: 'Directory listing open',
        texto:
          'The server shows the contents of a folder (Index of /). Turn directory listing off.',
      },
      revela_version: {
        titulo: 'Server version on view',
        texto:
          'The server states its exact version (Server, X-Powered-By), which helps an attacker look up known flaws. Hide it.',
      },
    },
  },
};
