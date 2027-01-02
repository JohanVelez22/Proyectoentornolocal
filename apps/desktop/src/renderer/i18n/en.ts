/** English UI texts. Same keys and same function signatures as es.ts (a test checks it). */
import type { Textos } from './es';
import { terminalRemotaEn } from './terminalRemota/en';
import { agendaEn } from './agenda/en';
import { editoresEn } from './editores/en';
import { piezasTerminalEn } from './piezasTerminal/en';
import { instalacionesEn } from './instalaciones/en';
import { exportarProyectoEn } from './exportarProyecto/en';
import { topologiaEn } from './topologia/en';
import { q10En } from './q10/en';
import { q8En } from './q8/en';
import { q11En } from './q11/en';
import { qa022En } from './qa022/en';
import { r11En } from './r11/en';
import { textosP8 } from './p8';
import { r17En } from './r17';
import { r18En } from './r18';
import { r19En } from './r19';
import { r22En } from './r22';
import { r23En } from './r23';
import { r24En } from './r24';
import { r25En } from './r25';
import { r26En } from './r26';
import { r27En } from './r27';
import { r28En } from './r28';
import { r29En } from './r29';
import { trasladoEn } from './traslado/en';
import { p10En } from './p10/en';
import { p4vozEn } from './p4voz/en';
import { p4En } from './p4/en';
import { p5En } from './p5/en';
import { p11aEn } from './p11a/en';
import { p11dEn } from './p11d/en';
import { r20En } from './r20/en';
import { r21En } from './r21/en';
import { p11cEn } from './p11c/en';
import { p2En } from './p2/en';
import { p3En } from './p3/en';
import { p6En } from './p6/en';
import { p7En } from './p7/en';
import { p11bEn } from './p11b/en';
import { p11eEn } from './p11e/en';
import { reporteEn } from './reporte/en';
import { q5bEn } from './q5b/en';
import { telegramPantallaEn } from './telegramPantalla/en';
import { githubEn } from './github/en';
import { p12En } from './p12/en';

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

const p8En = textosP8('en');

export const en: Textos = {
  app: {
    nombre: 'WolfCore Dev',
    /** Desplegable con búsqueda: nada coincide con lo escrito. */
    desplegableSinResultados: (q: string) => `No results found for “${q}”.`,
    lema: 'Your local stack, ready to work',
    version: 'Version',
  },
  copiaCliente: {
    titulo: 'New copy for a client',
    abrir: 'New copy for a client',
    descripcion: (nombre: string): string =>
      `Creates a new project with the code from “${nombre}”, with an empty database and a new .env.`,
    origen: 'Source project',
    avisoDatos:
      'Only the code is copied. No data, uploads, secrets or .env travel: the client starts fresh.',
    conBase: 'Create a new, empty database',
    sinBase: 'No database: set it up later in the .env manager.',
    instalarDependencias: 'Install dependencies (Composer, npm) after copying',
    crear: 'Create the copy',
    creando: 'Copying…',
    errorSinProyecto: 'Choose a source project.',
    publicarSubdominio: 'Publish with a subdomain…',
    corregir: 'Fix',
    reanudar: 'Resume the copy',
    deshacer: {
      boton: 'Undo what was created',
      titulo: 'Undo the copy?',
      texto:
        'The folder, database and project this copy created will be deleted. The source project is left untouched. This cannot be undone.',
      confirmar: 'Undo what was created',
      hecho: 'The copy was undone.',
    },
  },
  dominios: {
    descripcion:
      'All your projects with their domain, subdomains, tunnel provider and status. From here you can turn on “Open on startup” and manage subdomains. Projects with real data never appear here: they are not published.',
    cuenta: {
      conectada: 'Cloudflare account connected',
      noConectada: 'No Cloudflare account connected',
      gestionar: 'Manage in Tunnels',
    },
    limitesTitulo: 'Cloudflare free plan limits',
    limites:
      'Up to 200 subdomains per domain and 1,000 tunnels per account. The exact limits and your account usage are shown in the Cloudflare dashboard.',
    columnas: {
      proyecto: 'Project',
      subdominios: 'Subdomains',
      proveedor: 'Provider',
      direccionPublica: 'Public address',
      estado: 'Status',
      abrirAlIniciar: 'Open on startup',
      acciones: 'Actions',
    },
    proveedor: {
      cloudflareNombre: 'Cloudflare (own domain)',
      cloudflareRapido: 'Quick Cloudflare',
      ngrok: 'ngrok',
      expose: 'Expose',
      tailscale: 'Tailscale',
      ninguno: 'No tunnel',
    },
    estadoApagado: 'Off',
    abrirAlIniciar: 'Open on startup',
    soloDominioPropio: 'Only for own-domain tunnels (named Cloudflare).',
    configurarTunel: 'Configure the tunnel',
    configEnProyectos:
      '“Configure the tunnel” opens that project under Projects, where the tunnel and its provider are set.',
    vacioTitulo: 'No domains yet',
    vacio: 'Create a project with a domain to see it here and publish it through a tunnel.',
    irAProyectos: 'Go to Projects',
  },
  nav: {
    dominios: 'Domains',
    ayuda: 'Help',
    inicio: 'Home',
    proyectos: 'Projects',
    agentes: 'Agents',
    servicios: 'Services',
    basesDeDatos: 'Databases',
    correo: 'Mail',
    php: 'PHP',
    ia: 'AI',
    tuneles: 'Tunnels',
    contenedores: 'Containers',
    herramientas: 'Tools',
    doctor: 'Doctor',
    depuracion: 'Debugging',
    confianza: 'Certificates',
    registros: 'Logs',
    ajustes: 'Settings',
    telegram: 'Remote control',
    contraer: 'Collapse menu',
    expandir: 'Expand menu',
  },
  resumenGlobal: {
    servicios: (n: number) => plural(n, 'service running', 'services running'),
    tuneles: (n: number) => plural(n, 'active tunnel', 'active tunnels'),
    cargando: 'Connecting to the core…',
    conErrores: 'with errors',
    sinConexion: 'No connection to the core',
    /** Short pill text (always visible, 14 characters at most). */
    cortoApagado: 'All off',
    cortoEncendidos: (n: number) => `${n} running`,
    cortoErrores: (n: number) => plural(n, 'with error', 'with errors'),
    cortoCargando: 'Connecting…',
    cortoSinConexion: 'Offline',
    irAServicios: 'Open Services',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: error`,
    variosErrores: (n: number) => `${n} services with errors`,
    irAlServicio: 'Go to the service',
    problemasInicio: (n: number) => plural(n, 'problem in Home', 'problems in Home'),
  },
  estado: {
    encendido: 'Running',
    apagado: 'Stopped',
    iniciando: 'Starting…',
    error: 'Error',
    externo: 'External',
    activo: 'Active',
    aviso: 'Attention',
  },
  acciones: {
    aumentar: 'Increase',
    disminuir: 'Decrease',
    irA: (destino: string) => `Go to ${destino}`,
    elegirOpcion: 'Choose an option',
    ejemploPrefijo: 'e.g.',
    encender: 'Start',
    apagar: 'Stop',
    iniciarTodo: 'Start all',
    detenerTodo: 'Stop all',
    abrir: 'Open',
    copiar: 'Copy',
    copiado: 'Copied to clipboard',
    copiarCompleto: 'Copy the full text',
    guardar: 'Save',
    cerrar: 'Close',
    abrirCarpeta: 'Open folder',
    abrirCarpetaFallo: 'Could not open the folder: the file may have been moved or deleted.',
    instalar: 'Install',
    reintentar: 'Retry',
    cancelar: 'Cancel',
    borrar: 'Delete',
    editar: 'Edit',
    duplicar: 'Duplicate',
    renovar: 'Renew',
    masAcciones: 'More actions',
    actualizar: 'Update',
    quitar: 'Remove',
    reinstalar: 'Reinstall',
  },
  errores: {
    titulo: 'The action could not be completed',
    arranque: 'Could not read the environment status',
    desconocido: 'An unexpected error occurred.',
    uacHuerfano:
      'If a Windows permission window appears, you can cancel it: it no longer does anything.',
    /** Details the core sends as a code inside an error. */
    detalles: {
      'sintaxis.comillas_sin_cerrar': 'unclosed quotes',
      'sintaxis.tras_comillas': 'a space or “;” is missing after the quotes',
      'sintaxis.punto_y_coma_inesperado': '“;” without a directive',
      'sintaxis.llave_inesperada': '“{” without a directive',
      'sintaxis.falta_punto_y_coma': 'missing “;” at the end of the directive',
      'sintaxis.sobra_llave': 'extra “}”',
      'sintaxis.falta_llave': 'missing “}”',
    },
    codigos: {
      'acme.fallo': 'Could not complete the request to Let’s Encrypt.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt can’t see the “_acme-challenge” TXT record yet. Make sure you created it in your domain’s DNS and try again in a few minutes.',
      'acme.pedido_caducado': 'The Let’s Encrypt request expired. Start again.',
      ...terminalRemotaEn.codigos,
      ...agendaEn.codigos,
      ...p7En.codigos,
      ...editoresEn.codigos,
      ...githubEn.codigos,
      ...p11dEn.codigos,
      ...r20En.codigos,
      ...r21En.codigos,
      ...r28En.codigos,
      ...piezasTerminalEn.codigos,
      ...instalacionesEn.codigos,
      ...exportarProyectoEn.codigos,
      ...p11cEn.codigos,
      'sitios.servidor_web_invalido': 'Choose Nginx or Apache.',
      'sitios.servidor_web_tipo':
        "This kind of project can't be served by Apache: only PHP and static sites.",
      'sitios.servidor_web_sin_confirmar': "Confirm the change of the site's web server.",
      'pruebas.sin_confirmar': 'Press “Run tests” to confirm the command.',
      'pruebas.sin_ejecutor': "Couldn't find how to run this project's tests.",
      'pruebas.comando_cambio': 'The test command changed since it was shown: review it again.',
      'pruebas.en_curso': "This project's tests are already running.",
      'pruebas.sin_gestor':
        "This project's Node doesn't include corepack to run {gestor}: use npm or install another Node version.",
      'revision.sin_confirmar': 'The fix must be confirmed first.',
      'revision.sin_copia':
        'The database could not be copied, so nothing was changed. Check that it is running in Services and that the disk has free space.',
      'revision.opcion_invalida': 'The check options are not valid.',
      'revision.no_disponible':
        'The check is not available right now. Close and reopen WolfCore Dev and try again.',
      'revision.en_curso': 'A check is already running. Wait for it to finish or stop it.',
      'contenedores.compose_proyecto_ajeno':
        'There are already containers with this Compose project name started from another folder. Nothing is touched, to avoid mixing projects.',
      'contenedores.compose_proveedor':
        'This Compose file declares a provider: Compose would run a program from the project folder on your computer. It will not be started or stopped.',
      'contenedores.no_detenido': 'Only a stopped container can be deleted. Stop it first.',
      'contenedores.imagen_en_uso': 'A container uses this image: it cannot be removed.',
      'contenedores.sin_archivo_compose':
        'This project has no compose.yaml or docker-compose.yml file in its folder.',
      'contenedores.sin_compose':
        "{motor} has no Compose available. Install the engine's Compose plugin (Docker Desktop already includes it).",
      'ia.uso_destino_existe':
        'A file with that name already exists (.csv was added). Choose another name so it is not overwritten.',
      'ia.uso_no_guardado':
        'The AI usage history could not be saved. Check the disk space and the permissions of the data folder.',
      'ia.uso_sin_confirmar': 'Confirm before deleting the AI usage history: it cannot be undone.',
      'herramientas.juego_invalido': 'Invalid snippet data: {campo}.',
      'herramientas.juego_sin_runtime': '{lenguaje} is not installed. Install it from Versions.',
      'herramientas.juego_ocupado': 'A snippet is already running.',
      'herramientas.juego_no_lanza':
        'The interpreter could not be started. Check that the version is still installed.',
      'herramientas.voz_ruta_voz':
        'The folder where the voice is installed has characters the voice program does not support (for example, letters from another alphabet). Move the application data folder to a path without them.',
      'herramientas.transcripcion_ruta_modelo':
        'The folder where the model is installed has characters the transcription program does not support (for example, letters from another alphabet). Move the application data folder to a path without them.',
      'herramientas.motor_sin_confirmar': 'You need to confirm the download before installing.',
      'herramientas.motor_desconocido': 'That package is not in the catalog or is not installed.',
      'herramientas.motor_ocupado':
        'An installation is already in progress. Wait for it to finish.',
      'herramientas.salida_invalida': 'That cannot be saved as that file type.',
      'herramientas.ocr_fallo': 'The text in the image could not be read.',
      'herramientas.ocr_ocupada': 'A reading is already in progress. Wait for it to finish.',
      'herramientas.ocr_sin_motor': 'Reading images is not available in this window.',
      'herramientas.ocr_imagen_grande':
        'The image is too large to read ({ancho}×{alto} px; maximum {maximo}).',
      'herramientas.ocr_idioma': 'Choose between one and three of the installed languages.',
      'herramientas.ocr_idioma_no_instalado':
        'The language “{idioma}” is not installed. Install it before reading.',
      'herramientas.ocr_plazo': 'The reading took more than {segundos} s and was canceled.',
      'herramientas.ocr_cancelada': 'Reading canceled.',
      'herramientas.ocr_opciones': 'The reading options are not valid.',
      'herramientas.voz_fallo': 'The text could not be converted to speech.',
      'herramientas.voz_ocupada': 'A conversion is already in progress. Wait for it to finish.',
      'herramientas.voz_sin_motor': 'The voice program is not installed.',
      'herramientas.voz_no_instalada': 'That voice is not installed.',
      'herramientas.voz_texto_vacio': 'Type the text you want to hear.',
      'herramientas.voz_texto_largo':
        'The text is too long to convert at once (maximum {maximo} characters).',
      'herramientas.voz_plazo': 'The conversion took more than {segundos} s and was canceled.',
      'herramientas.voz_cancelada': 'Conversion canceled.',
      'herramientas.transcripcion_fallo': 'The audio could not be transcribed.',
      'herramientas.transcripcion_ocupada':
        'A transcription is already in progress. Wait for it to finish.',
      'herramientas.transcripcion_sin_motor': 'The transcription program is not installed.',
      'herramientas.transcripcion_sin_modelo': 'The chosen model is not installed.',
      'herramientas.transcripcion_formato':
        'That audio format cannot be transcribed. Supported formats: {formatos}.',
      'herramientas.transcripcion_archivo': 'That audio could not be read.',
      'herramientas.transcripcion_grande': 'The audio is too long or too large (maximum {maximo}).',
      'herramientas.transcripcion_vacia': 'The audio is empty or has no speech.',
      'herramientas.transcripcion_plazo':
        'The transcription took more than {segundos} s and was canceled.',
      'herramientas.transcripcion_cancelada': 'Transcription canceled.',
      'grabacion.config_invalida': 'The recording settings are not valid.',
      'grabacion.sin_confirmar': 'You must first confirm what will be recorded.',
      'grabacion.ocupada': 'A recording is already in progress.',
      'grabacion.fuente_invalida':
        'That screen or window is no longer available. Refresh the list.',
      'grabacion.area_invalida': 'The chosen area is not valid. Choose it again.',
      'grabacion.no_disponible': 'The screen cannot be recorded on this computer.',
      'grabacion.permiso_denegado':
        'The system does not allow recording the screen. Grant the permission in the system settings.',
      'grabacion.sin_grabacion': 'There is no recording to save.',
      'grabacion.trozo_invalido': 'The recorder sent invalid data and stopped.',
      'grabacion.escritura_fallo':
        'The recording could not be written to disk. Check the free space.',
      'grabacion.destino_invalido': 'The recording cannot be saved to that location.',
      'grabacion.destino_existe': 'A file with that name already exists; it is not overwritten.',
      'herramientas.wsl_faltan_requisitos':
        'The distribution is missing programs ({faltan}). Install them with the commands in the guide (they ask for your Linux password) and try again.',
      'herramientas.wsl_instalacion_fallo':
        'The official installer did not finish properly (code {codigo}). None of your files were changed; check your internet connection and try again.',
      'herramientas.config_sin_confirmar':
        'Confirm the change before continuing: nothing was written.',
      'herramientas.tema_invalido':
        'The Oh My Posh theme is not valid or changed since it was downloaded. Download the themes again.',
      'herramientas.path_respaldo_distinto':
        'The backup changed after it was shown, so it was not applied. Open it again and review it.',
      'herramientas.path_respaldo_ajeno':
        'That backup is not from this session, so it is not applied with one click. Open it as a proposal and save it the normal way.',
      'herramientas.path_invalido':
        'PATH entry {entrada} is not valid ({razon}). Nothing was saved.',
      'herramientas.path_largo':
        'The resulting PATH is {longitud} characters long and the maximum allowed is {maximo}. Remove entries and try again.',
      'herramientas.path_cambiado':
        'The PATH changed while you were editing it (another program modified it). Reload it and repeat the change.',
      'herramientas.path_sin_confirmar': 'The confirmation to change the PATH is missing.',
      'herramientas.path_sin_respaldo':
        'There is no backup to restore, or the prior backup could not be saved. Nothing was changed.',
      'herramientas.path_cancelado':
        'The administrator permission was cancelled: the system PATH did not change.',
      'herramientas.path_no_guardado': 'The PATH could not be saved ({motivo}).',
      'herramientas.descomprimir_invalido':
        'The file is damaged or is not a valid compressed file.',
      'herramientas.descomprimir_necesita_7zip':
        'This format (loose .gz, .bz2 or .xz, .cab, .iso…) cannot be opened here. ZIP, 7z, RAR, tar.gz, tar.bz2 and tar.xz can.',
      'herramientas.descomprimir_formato':
        'This Windows cannot safely open {formato} files: its “tar” program does not support them or their contents could not be read. Try another format or update Windows.',
      'herramientas.descomprimir_sin_confirmar': 'The confirmation to extract is missing.',
      'herramientas.descomprimir_peligroso':
        'The archive has dangerous paths or has been tampered with: nothing was extracted ({nombre}).',
      'herramientas.descomprimir_cifrado':
        'The archive is password-protected and this tool cannot open it.',
      'herramientas.descomprimir_metodo':
        'The archive uses a compression method this tool does not support.',
      'herramientas.descomprimir_demasiado':
        'The archive exceeds a safety limit ({limite}, maximum {maximo}). You can raise it under Advanced if you trust the file.',
      'herramientas.descomprimir_pisa':
        'Some files already exist and would be overwritten ({cantidad}): {lista}. The confirmation to overwrite is missing.',
      'herramientas.descomprimir_conflicto':
        'There is a file where a folder would go (or the other way round): {nombre}.',
      'herramientas.descomprimir_destino': 'The destination folder is not valid (it is a file).',
      'herramientas.descomprimir_ocupado': 'An extraction is already in progress.',
      ...p11aEn.errores,
      ...p11eEn.errores,
      'chat.argumento_invalido': 'Invalid argument: {campo}.',
      'chat.no_existe': 'That conversation no longer exists.',
      'chat.no_guardado':
        'The Chat history could not be saved. Check the disk space and the permissions of the data folder.',
      'chat.mensaje_vacio': 'Write a message or attach an image.',
      'chat.mensaje_largo': 'The message is too long (maximum {maximo} characters).',
      'chat.datos_sensibles':
        'The message seems to contain keys or secrets ({cantidad}). Decide whether to remove them before sending.',
      'chat.nube_sin_aceptar': 'Before sending, accept the cloud notice for: {proveedores}.',
      'chat.sin_modelo':
        'No local model is available. Install one in AI › Local or choose a cloud provider.',
      'chat.sin_vision':
        'This model does not support images. Choose one with vision or remove the images.',
      'chat.imagen_invalida': 'The image is not valid: use PNG, JPEG or WebP up to 5 MB.',
      'chat.imagen_grande': 'The image has too many pixels: {megapixeles} megapixels at most.',
      'chat.demasiadas_imagenes': 'Up to {maximo} images are allowed per message.',
      'chat.reservado':
        "That information isn't allowed: I keep it private to respect the integrity of the project. I'll gladly explain how to use any part of WolfCore Dev.",
      'chat.nombre_archivo':
        "A file name can't be used on this computer. Ask the model for a simpler name.",
      'chat.fuera_de_normas':
        'This question is outside the Chat rules. For help with WolfCore Dev, ask Zen-Pas.',
      'chat.ocupado': 'This conversation is already waiting for a reply.',
      'chat.demasiadas': 'Too many replies are in progress. Wait or stop one.',
      'chat.sin_respuesta': 'The model returned no reply. Try again or choose another model.',
      'chat.combo_sin_opciones':
        'No provider in the combo can be used right now (the key or the model is missing).',
      'voz.sin_via': 'Voice dictation is turned off. Turn it on in AI › Voice.',
      'voz.audio_invalido': 'The recorded audio is not valid. Try again.',
      'voz.audio_largo': 'The audio is longer than {segundos} seconds.',
      'voz.sin_texto': 'Nothing could be understood in the audio.',
      'voz.formato_local':
        'Local transcription does not support this audio format: choose a provider in AI › Voice.',
      'voz.nube_sin_aceptar': 'Accept in AI › Voice that the audio leaves your computer.',
      'voz.nube_sin_confirmar':
        'Confirm that you understand the audio leaves your computer before saving.',
      'voz.sin_modelo': 'Enter the transcription model in AI › Voice.',
      'voz.proveedor_sin_audio': 'That provider does not offer audio transcription.',
      'voz.argumento_invalido': 'Invalid value in the voice settings: {campo}.',
      'voz.ocupado': 'A dictation is already being transcribed: wait for it to finish.',
      'voz.proveedor_sin_voz': 'That provider does not offer voices (text to speech).',
      'voz.texto_invalido': 'The text to read aloud is not valid.',
      'voz.lectura_sin_proveedor': 'No provider voice is chosen in AI › Voice.',
      'voz.lectura_nube_sin_aceptar': 'Accept in AI › Voice that the text leaves your computer.',
      'voz.lectura_nube_sin_confirmar':
        'Accept the notice first: the text being read leaves your computer.',
      'telegram.archivo_grande': 'The Telegram file is too large.',
      'telegram.pin_formato': 'The PIN must have 6 to 12 digits.',
      'telegram.pin_incorrecto':
        'The PIN is not correct. You have {restantes} attempts left before the lock.',
      'telegram.pin_bloqueado':
        'Remote actions are locked because of wrong PINs. Try again in {minutos} minutes or reset the PIN.',
      'telegram.pin_existe':
        'There is already a PIN. To change it, use “Change PIN” with the current one.',
      'telegram.sin_pin': 'First create a PIN in Security (PIN).',
      'telegram.codigo_incorrecto': 'The code is not correct. You have {restantes} attempts left.',
      'telegram.codigo_caducado':
        'The code expired, was already used or ran out of attempts. Request a new one.',
      'telegram.codigo_limite':
        '3 codes were already requested in the last hour. Wait {minutos} minutes.',
      'telegram.codigo_requerido': 'Enter the code that was sent to your recovery email.',
      'telegram.sin_correo': 'No recovery email is linked.',
      'telegram.correo_envio': 'The email could not be sent. Check the provider in Email.',
      'telegram.seguridad_no_guardada':
        'The attempt could not be saved to disk: for safety, the PIN was not checked. Check the space and permissions of the data folder.',
      'telegram.autorizacion_requerida':
        'To change or remove the recovery email, enter your current PIN or the code sent to that email.',
      'chat.sin_confirmar': 'Confirm the action in the dialog before continuing.',
      'chat.documento_tipo':
        'That file type cannot be attached: use PDF, DOCX, XLSX, text or code.',
      'chat.documento_grande': 'The document is too large (up to {maximo}).',
      'chat.documento_invalido': 'The document is damaged or is not the type its name says.',
      'chat.documento_peligroso':
        'The document looks tampered with (a ZIP bomb or disallowed content) and was not opened.',
      'chat.documento_cifrado':
        'The PDF is password-protected: remove the protection and attach it again.',
      'chat.documento_complejo':
        'The document is too large or complex to read: try with a part of it.',
      'chat.documento_vacio':
        'The document has no readable text. If it is a scan, use “Image to text” in Tools.',
      'chat.documento_ocupado':
        'Another document is being read or a conversion is running: please wait a moment.',
      'chat.documento_caducado': 'The document is no longer ready: remove it and attach it again.',
      'chat.demasiados_documentos': 'There are too many documents: up to {maximo} per message.',
      'chat.documentos_sin_confirmar':
        'First confirm that the content of the documents will be sent to {proveedores}.',
      'telegram.token_invalido':
        'That text does not look like a Telegram token. It should look like 123456789:AAH… (given by @BotFather).',
      'telegram.token_rechazado':
        'Telegram does not accept that token. Check that you copied all of it or ask @BotFather for a new one.',
      'telegram.sin_chat': 'Link a chat first: send /start to the bot and approve it here.',
      'telegram.sin_token': 'Save the bot token first.',
      'telegram.sin_red': 'Could not connect to Telegram. Check your internet connection.',
      'telegram.plazo': 'Telegram did not respond in time. Try again.',
      'telegram.respuesta_rara': 'Telegram replied with something unexpected (code {estado}).',
      'telegram.limite': 'Telegram asks you to wait {segundos} seconds before continuing.',
      'telegram.conflicto':
        'Another program is reading this bot’s messages (or it has an active webhook). Use a bot only for WolfCore Dev.',
      'telegram.sin_confirmar': 'Confirm the action in the dialog before continuing.',
      'telegram.chat_no_pendiente':
        'That chat is no longer in the pending list. Ask them to send /start to the bot again.',
      'telegram.ya_vinculado': 'A chat is already linked. Unlink it before approving another.',
      'telegram.argumento_invalido': 'Invalid argument: {campo}.',
      'wsl.sin_confirmar': 'Confirm the action in the dialog before continuing.',
      'wsl.virtualizacion_apagada':
        'Virtualization is turned off in this computer’s firmware (BIOS/UEFI). Turn it on there and try again.',
      'wsl.ocupado': 'A WSL installation is already in progress.',
      'wsl.reinicio_fallo':
        'The restart could not be scheduled or cancelled. If none was scheduled, there is nothing to cancel.',
      'edicion.sin_confirmar': 'Confirm the action in the dialog before continuing.',
      'edicion.sin_entender': 'Tick the box confirming that Windows will be left unactivated.',
      'edicion.no_es_home':
        'This Windows no longer shows as a Home edition, so nothing was changed.',
      'edicion.no_leida': 'The Windows edition could not be read, so nothing was changed.',
      'edicion.ocupado': 'An edition action is already in progress.',
      'red.red_cambio': 'The network changed during the search, so it was stopped. Search again.',
      'proyectos.paso_generar_no_omitible':
        'The steps that create the project with the official command cannot be skipped.',
      'proyectos.sin_venv':
        'The .venv virtual environment is missing: run “Create the virtual environment” first.',
      'ia.reglas_bloque_alterado':
        'The WolfCore Dev block (between its marks) cannot be changed, removed or added from here: edit only what is outside it.',
      'ia.reglas_secreto':
        'The new text seems to contain a key or a secret: it is not saved. These files are usually pushed to the repository.',
      'ia.plantillas_grande':
        'The file is larger than {maximo} KB: it does not look like a templates file, so nothing was imported.',
      'ia.plantillas_clave':
        'The file contains a key field ("{campo}"): for your safety nothing was imported. Templates never carry keys.',
      'ia.plantillas_url':
        'The address of "{nombre}" is not a secure http(s) address or not the official one for its type: nothing was imported.',
      'ia.plantillas_nombre_repetido': 'The name "{nombre}" appears twice: change it to import.',
      'ia.plantillas_nombre_existe':
        'There is already a provider called "{nombre}": give it another name to import it.',
      'ia.plantillas_invalidas':
        'The templates file is not valid or contains something it should not (a key, an unsafe address or extra fields): nothing was imported.',
      'ia.plantillas_sin_confirmar': 'Confirm that you want to import the provider templates.',
      'conversor.rango_invalido':
        'The pages you entered are not valid: use numbers within the document, such as 1-3, 5.',
      'conversor.pocos_pdf': 'You need between 2 and 50 PDFs to merge.',
      'herramientas.fuente_no_es_tuya':
        'That font is not installed for your user: only user fonts can be removed.',
      'plantillas.sin_archivos':
        'The folder has no files to save: everything in it was left out (for example .env, vendor or node_modules).',
      'herramientas.politica_directiva':
        'An organization policy sets the PowerShell execution policy: it cannot be changed from here.',
      'herramientas.fuente_fallo':
        'The font could not be installed. Check your internet connection and try again.',
      'doctor.puerto_huerfano':
        'Port {puerto} of {servicio} is held by a leftover WolfCore Dev process ({proceso}).',
      'doctor.puerto_mismo':
        '{servicio} is already running outside WolfCore Dev ({programa}). You can use it as it is, or close it so WolfCore Dev manages it.',
      'herramientas.mejora_sin_gpu':
        'No Vulkan-compatible GPU was found: the classic method is used, which is not AI.',
      'herramientas.redimension_medida': 'The size for resizing is not valid.',
      'herramientas.redimension_salida':
        'The result ({ancho}×{alto} px) would exceed the safe limit ({maximo}).',
      'herramientas.svg_invalido': 'The SVG contains elements that cannot be saved.',
      'herramientas.mejora_entrada_grande':
        'The image ({ancho}×{alto} px) is too large to enhance at that factor: the result would exceed {maximo}.',
      'herramientas.mejora_no_instalada': 'The AI enhancement program is not installed.',
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh is not installed: install it first.',
      'herramientas.ohmyposh_alterado':
        'The Oh My Posh program changed since it was installed, so your profile is not written. Install it again.',
      'herramientas.mejora_fallo': 'The enhancement program could not process the image.',
      'herramientas.mejora_plazo':
        'The enhancement took longer than {segundos} s and was cancelled.',
      'herramientas.mejora_cancelada': 'Enhancement cancelled.',
      'herramientas.mejora_ocupada': 'An enhancement is already running: wait for it to finish.',
      'bd.diagrama_invalido': 'The diagram could not be saved: its content is not valid.',
      'ia.combo_cambio':
        'The .env changed since the preview: review it again before applying the combo.',
      'ia.combo_quita_clave':
        'The .env AI block holds a saved key: applying the combo would remove it. Confirm separately that you want to remove it.',
      'ia.reglas_sin_confirmar': 'Confirm that you want to write the rules to the project file.',
      'ia.reglas_cambio': 'The file changed since the preview: review it again before writing.',
      'ia.reglas_marcas_rotas':
        'The WolfCore Dev markers in the file are incomplete or repeated: fix them by hand; nothing was changed.',
      'ia.reglas_demasiado_grande': 'The file is too large (over 1 MiB): it was not changed.',
      'ia.combo_invalido':
        'The combo is not valid: check the name, provider, model, agent and fallbacks.',
      'ia.combo_no_existe': 'The combo no longer exists.',
      'lobo.pregunta_invalida': 'Type a question of up to 800 characters.',
      'lobo.datos_sensibles':
        'The question looks like it contains a key or a secret: nothing was sent.',
      'lobo.nube_sin_confirmar':
        'To use a cloud provider, accept the notice first: your question leaves this computer.',
      'lobo.sin_modelo_local':
        'No local Ollama model is available: start Ollama and install a model, or choose a cloud provider.',
      'lobo.sin_respuesta': 'The assistant returned no answer. Try again.',
      'lobo.demasiadas':
        'Zen-Pas already has questions in progress: wait for them to finish or cancel them.',
      'lobo.argumento_invalido': 'Invalid value ({campo}).',
      'ia.combo_sin_confirmar':
        'Confirm that you want to apply the combo to the project .env file.',
      'ia.combo_datos_sensibles':
        'The text looks like it contains a key or a secret: nothing was sent to the provider.',
      'asistentes.no_existe': 'That assistant is not supported.',
      'asistentes.no_instalado': '{asistente} is not installed.',
      'asistentes.no_compatible': '{asistente} cannot be connected yet.',
      'asistentes.enlace_rechazado':
        '{archivo} is a link (symbolic link or junction): it was not modified.',
      'asistentes.vista_desfasada':
        'The file changed after the preview. Please review the preview again.',
      'asistentes.sin_carpeta': 'The settings folder of {asistente} does not exist.',
      'asistentes.entrada_no_editable':
        'The wolfcore entry in {archivo} has a format that cannot be edited safely; please edit it by hand.',
      'git.cambios_locales':
        'There are unsaved changes in the folder: commit or discard them before pulling. Nothing was touched.',
      'git.divergencia':
        'The branch has diverged from the remote (different local and remote commits): resolve it by hand. Nothing was touched.',
      'git.sin_upstream':
        'The current branch does not track any remote branch: there is nothing to pull from.',
      'git.sin_rama': 'The repository is on a detached commit (no branch): nothing was touched.',
      'git.traer_fallo': 'The changes could not be fetched: {detalle}',
      'git.traer_sin_red':
        'The changes could not be fetched: there seems to be no connection. Check your internet and try again.',
      'github.sin_sesion':
        'There is no GitHub session with access to this repository. Sign in to GitHub and try again.',
      'git.no_repositorio': 'The folder is not a git repository.',
      'git.destino_no_vacio': 'The destination folder is not empty.',
      'git.destino_es_archivo': 'The destination is a file, not a folder.',
      'git.no_encontrado': 'git was not found: install it first.',
      'git.gh_no_encontrado': 'GitHub CLI (gh) was not found: install it first.',
      'git.plazo': 'The clone exceeded the {minutos} min limit and was cancelled.',
      'git.token_invalido': 'The GitHub token is not valid.',
      'git.url_con_credenciales':
        'The URL must not include a user or password: use a token instead.',
      'servicios.desconocido': 'Unknown service: {id}.',
      'servicios.no_instalado': '{nombre} is not installed. Install it from Services.',
      'servicios.puerto_invalido': 'The port must be a number between 1024 and 65535.',
      'servicios.puerto_web_rango': 'The port must be 80, 443 or a number between 1024 and 65535.',
      'servicios.puerto_privilegiado':
        'Port {puerto} needs administrator permissions on this system and WolfCore Dev does not ask for them. Use {alternativo}.',
      'servicios.puerto_web_repetido': 'The HTTP and HTTPS ports cannot be the same.',
      'servicios.puerto_reservado_web':
        'Port {puerto} is reserved by the system: choose another one.',
      'arranque.servicio_invalido': 'The service “{id}” does not support starting automatically.',
      'arranque.proceso_no_existe': 'The process “{id}” no longer exists.',
      'arranque.grupo_no_existe': 'The startup group “{id}” no longer exists.',
      'servicios.puerto_asignado': 'Port {puerto} is already assigned to {otro}.',
      'servicios.puerto_ocupado':
        'Port {puerto} is used by {nombre} (PID {pid}). Close it or choose another port.',
      'servicios.confirmacion_borrado': 'To delete the data of {nombre}, type "{id}".',
      'servicios.ftp_no_disponible': 'The FTP server is not available.',
      'sistema.sin_cliente_ftp':
        'No FTP client is associated on this computer. Install one (for example FileZilla) or copy the address.',
      'servicios.mailpit_no_responde': 'Mailpit is not responding. Start it from Services.',
      'servicios.no_encendio': '{nombre} did not manage to start. Check Services and its logs.',
      'servicios.iniciar_todo_fallos':
        'Start all could not start: {nombres}. Check Services and their logs.',
      'servicios.respaldo_fallo':
        '{nombre} was not updated: the backup beforehand failed and nothing was changed.',
      'servicios.espacio_insuficiente':
        'Not enough space to copy the data: {necesarios} MB needed, {libres} MB free.',
      'servicios.actualizacion_revertida':
        'Version {version} did not start; {nombre} went back to {anterior}. The backup is kept.',
      'servicios.restauracion_fallo':
        'The new version did not start and the data of {nombre} could not be restored. Nothing was started: the touched data is in {fallida} and the backup in {respaldo}.',
      'servicios.otra_rama':
        '{nombre} {version} belongs to a different major version: create it as a new instance.',
      'servicios.misma_version': '{id} already uses version {version}.',
      'servicios.respaldo_sin_cambio':
        'conda-forge does not have {nombre} {version} yet; {id} stays on {anterior}. Try again later.',
      'servicios.instancia_bloqueada':
        '{nombre} is blocked: an update could not restore its data. The touched data is in {fallida} and the backup in {respaldo}. Resolve it in Services → Versions before starting it.',
      'servicios.datos_apartados':
        '{nombre} has no data in its folder, but there is data set aside by an update: an empty folder is not created. Check Services → Versions.',
      'servicios.puerto_reservado':
        'Port {puerto} is reserved by the system ({desde}–{hasta}): choose another one.',
      'servicios.clave_insuficiente':
        'The master key of {nombre} is too short: it will not start without a secure key.',
      'servicios.borrado_con_bloqueo':
        '{nombre} has an instance blocked after an update: resolve it before deleting its data.',
      'servicios.config_no_revertida':
        '{nombre} {version} did not start and the configuration could not go back to {anterior}. Choose {anterior} again in Services → Versions.',
      'servicios.puerto_revertido_apagada':
        '{nombre} did not start on the new port; it went back to {anterior}, but it did not start there either: it is stopped on port {anterior}.',
      'servicios.puerto_no_revertido':
        '{nombre} did not start on port {nuevo} and the configuration could not go back to {anterior}: it is stopped.',
      'instancias.id_invalido': 'The instance identifier is not valid.',
      'instancias.no_existe': 'Instance {id} does not exist.',
      'instancias.existe': 'Instance {id} already exists.',
      'instancias.una_sola': '{nombre} supports a single instance.',
      'instancias.ultima': '{id} is the only instance: it cannot be removed.',
      'instancias.sin_puerto_libre': 'No free port was found for the instance.',
      'instancias.confirmacion': 'To continue, type "{id}".',
      'instancias.sin_datos': '{id} has no data in its folder: choose a backup to restore.',
      'instancias.respaldo_no_existe': 'That backup of {id} does not exist.',
      'instancias.respaldo_en_uso': '{id} is blocked and needs that copy: resolve it first.',
      'instancias.version_requerida':
        'It is unknown which version {id} should go back to: choose an installed version of the same major version.',
      'instalador.version_en_uso':
        'Cannot uninstall {servicio} {version}: instance {instancia} uses it.',
      'limpieza.sin_confirmar': 'Confirmation is required to clean up versions.',
      'limpieza.seleccion_invalida': 'The version selection is not valid.',
      'limpieza.en_curso': 'A version cleanup is already running.',
      'limpieza.no_existe': '{servicio} {version} is no longer installed.',
      'limpieza.en_uso': '{servicio} {version} is now in use: it was not removed.',
      'limpieza.ruta_insegura':
        'The folder of {servicio} {version} is not safe (a link or a path outside bin): it was not touched.',
      'limpieza.version_bloqueada':
        '{servicio} {version} has files in use or locked: it was not removed nor left half-done.',
      'limpieza.otro_volumen':
        '{servicio} {version} is on a different disk than the temporary data folder: it could not be moved whole and was not touched.',
      'limpieza.contenido_ajeno':
        '{servicio} {version} has packages you installed (npm, pip…): you must accept losing them to remove it.',
      'limpieza.destino_ocupado':
        'A {servicio} {version} folder already exists in bin: it is not overwritten. Remove it before recovering the other one.',
      'bd.encender_servicio': 'Start {nombre} to manage its databases.',
      'bd.sin_credenciales': 'There are no saved credentials for {nombre}.',
      'bd.confirmacion_borrado': 'To delete the database {nombre}, type its exact name.',
      'bd.vector_sin_bases': 'Choose at least one database.',
      'bd.vector_demasiadas': 'Too many databases in a single operation.',
      'bd.vector_ocupado': 'Another pgvector operation is already running. Wait for it to finish.',
      'bd.vector_confirmacion': 'Confirm the operation to continue.',
      'bd.vector_no_instalado': 'pgvector is not installed: use "Install pgvector" in Databases.',
      'bd.usuario_privilegiado':
        'User {usuario} is an administrator or a system role: choose a dedicated user for the project.',
      'bd.env_sin_confirmar': 'Confirm the .env change before it is written.',
      'bd.env_cambio':
        'The .env changed since the preview was shown. Review the changes again and confirm once more.',
      'bd.env_enlace':
        "This project's .env is a link or is outside its folder. It was not modified: change the port by hand.",
      'bd.env_no_aplicable':
        "This project's .env cannot be changed automatically. Change the port by hand.",
      'bd.env_no_confiado': p12En.codigos['bd.env_no_confiado'],
      'bd.env_instancias':
        'The instances given are not two different instances of the same engine.',
      'bd.env_base_no_copiada':
        'The database {base} is not on {destino}. The .env was not changed.',
      'bd.usuario_en_uso':
        'Another project already uses user {usuario}: its password is not changed so that project keeps its connection. Nothing was created.',
      'bd.rol_sin_login':
        'User {usuario} exists but cannot log in (role without LOGIN or a server access rule). Nothing was changed.',
      'bd.usuario_clave_distinta':
        'User {usuario} already exists with another password. Use its current password: it is not changed so other projects keep connecting.',
      'bd.mongosh_faltante': 'mongosh is missing: install it from Services to manage MongoDB.',
      'tuneles.sitio_no_encontrado': 'The project was not found.',
      'tuneles.sitio_no_confiable': p12En.codigos['tuneles.sitio_no_confiable'],
      'tuneles.confirmacion_requerida':
        'Publishing {dominio} on the internet must be confirmed in WolfCore Dev.',
      'tuneles.confirmacion_obsoleta':
        'The tunnel for {dominio} changed after you confirmed: confirm again.',
      'tuneles.cloudflared_no_instalado': 'cloudflared is not installed. Install it from Services.',
      'tuneles.proveedor_no_disponible': 'The tunnel provider {proveedor} is not available.',
      'tuneles.cloudflare_sin_cuenta':
        'Connect your Cloudflare account first in the tunnel options.',
      'tuneles.cloudflare_sin_credencial':
        'This tunnel has no saved credential: create it again in the tunnel options.',
      'tuneles.cloudflare_datos_invalidos':
        'The tunnel name (lowercase, numbers and hyphens) or the public domain is not valid.',
      'tuneles.cloudflare_conexion_en_curso': 'A Cloudflare connection is already in progress.',
      'tuneles.cloudflare_dominio_distinto':
        'Cloudflare registered {registrado} instead of {dominio}: the domain is not in the zone you authorized. Delete that record in the Cloudflare dashboard.',
      'tuneles.cloudflare_conexiones_activas':
        'The tunnel {nombre} has active connections (cloudflared requires -f to delete it). Close it on every computer where it is open and try again, or use “Forget only here”.',
      'tuneles.nombre_en_uso': 'The tunnel {nombre} is already used by another site.',
      'tuneles.abrir_al_iniciar_no_aplica':
        'Only named Cloudflare tunnels (your own domain) can open on startup.',
      'tuneles.dominio_en_uso': 'The domain {dominio} is already used by another site.',
      'tuneles.confirmacion_olvidar':
        'Forgetting or recreating the tunnel {nombre} must be confirmed.',
      'tuneles.cloudflare_fallo': 'cloudflared could not complete the operation: {detalle}',
      'tuneles.credencial_no_protegida':
        'The credential could not be restricted to your user, so it was not used.',
      'tuneles.sin_cifrado': 'System encryption is not available: credentials cannot be saved.',
      'tuneles.token_invalido':
        'The token is not valid: only letters, numbers and _ . - (8 to 200 characters). Save it again in the tunnel options.',
      'tuneles.binario_alterado':
        'The installed {nombre} file is no longer the one verified at installation, so it will not be used. Reinstall it from Services.',
      'tuneles.ngrok_no_instalado':
        'ngrok is not installed on this computer. Install it from ngrok.com and try again.',
      'tuneles.ngrok_sin_token': 'The ngrok token is missing: save it in the tunnel options.',
      'tuneles.expose_sin_token': 'The Expose token is missing: save it in the tunnel options.',
      'tuneles.tailscale_no_instalado':
        'Tailscale is not installed on this computer. WolfCore Dev does not install it: get it from tailscale.com.',
      'tuneles.tailscale_sin_sesion':
        'Tailscale is not signed in: sign in to Tailscale and try again.',
      'tuneles.tailscale_puerto_ocupado':
        'Tailscale already publishes something on HTTPS port {puerto}. WolfCore Dev does not overwrite it: remove it with Tailscale and try again.',
      'lan.sitio_no_encontrado': 'The site was not found.',
      'lan.confirmacion_requerida':
        'Sharing {dominio} on the local network must be confirmed in WolfCore Dev.',
      'lan.datos_reales':
        '{dominio} has real data: it is not shared on the local network, not even with confirmation. Use a copy without customer data.',
      'lan.sin_red':
        'No local network is connected (Wi-Fi or Ethernet). Connect to a network and try again.',
      'lan.ip_no_valida':
        'The address {ip} is no longer one of your local network. Reopen the dialog and confirm again.',
      'lan.requiere_https': '{dominio} redirects to HTTPS: share it with the HTTPS option.',
      'lan.sin_puertos':
        'There are no free ports between 8100 and 8199 for the local network (shared sites and the CA link use that range). Stop sharing a site or close the CA dialog and try again.',
      'tuneles.expose_no_instalado':
        'Expose is not installed. On Windows it only works with expose.phar: put it in {carpeta}.',
      'tuneles.expose_datos_reales':
        'Expose is not used with sites that have real data: its request inspector is visible on the whole local network. Use another provider.',
      'tuneles.datos_reales':
        '{dominio}: has client data; turn off "real data" on its card before exposing it.',
      'tuneles.confirmacion_requerida_tailnet':
        'Sharing {dominio} with your tailnet must be confirmed in WolfCore Dev.',
      'tuneles.tailscale_estado_ilegible':
        'Could not read what Tailscale already publishes on this computer, so nothing was opened to avoid overwriting it. Check that Tailscale is running and try again.',
      'tuneles.tailscale_no_habilitado':
        'Serve or Funnel is not enabled on your tailnet. Enable it at {enlace} and try again.',
      'tuneles.ngrok_desactualizado':
        'Your ngrok is an old version that does not support what WolfCore Dev needs. Update it (ngrok update) and try again.',
      'hosts.dominio_invalido': 'A domain is not valid.',
      'hosts.tiempo_agotado':
        'The administrator prompt got no answer within {segundos} s; the hosts file was not changed.',
      'https.sin_dominio': 'A certificate needs at least one domain.',
      'https.sin_autoridad':
        'The WolfCore Dev certificate authority does not exist. Install the CA in Settings › HTTPS before issuing certificates.',
      'clientehttp.peticion_invalida': 'Invalid data in the request: {campo}.',
      'clientehttp.variable_sin_definir':
        'The variable “{nombre}” is not defined in the active environment.',
      'clientehttp.secreto_faltante':
        'A stored secret value is missing: type it again and save the request or the environment.',
      'clientehttp.secreto_no_guardado':
        'A secret value could not be stored: it cannot have line breaks or exceed 16 KB, and the system encryption must be available.',
      'clientehttp.url_invalida': 'The URL is not valid.',
      'clientehttp.url_con_credenciales':
        'The URL cannot carry a user or password: use the authentication tab.',
      'clientehttp.protocolo': 'Only http:// and https:// URLs are accepted.',
      'clientehttp.cabecera_invalida': 'The header “{nombre}” is not valid.',
      'clientehttp.cuerpo_grande': 'The request body is larger than 1 MB.',
      'clientehttp.plazo': 'The request exceeded the {segundos} s timeout.',
      'clientehttp.cancelado': 'Request cancelled.',
      'clientehttp.sin_conexion':
        'Could not connect ({motivo}). Check the address, the port and that the server is running.',
      'clientehttp.certificado': 'The server certificate could not be verified ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'More than {max} redirects in a row.',
      'clientehttp.curl_invalido': 'The text is not a valid curl command.',
      'clientehttp.curl_grande': 'The curl text is too large (64 KB at most).',
      'clientehttp.no_existe': 'The item no longer exists.',
      'clientehttp.limite': 'The limit of stored items was reached.',
      'ejemplohttp.no_arranca': 'The example server could not be started.',
      'laboratoriogit.sin_git': 'Git is not installed on this computer.',
      'laboratoriogit.orden_invalida': 'That command is not in the lab list.',
      'laboratoriogit.nombre_invalido':
        'The name can only contain letters, numbers, hyphens and underscores (up to 30 characters).',
      'laboratoriogit.mensaje_invalido':
        'The message must be one line, up to 200 characters, and not start with “-”.',
      'laboratoriogit.archivo_invalido': 'That file is not one of the practice files.',
      'laboratoriogit.contenido_invalido': 'The content must be text of up to 2000 characters.',
      'laboratoriogit.ruta_insegura':
        'The lab folder is not the expected one, so it is left alone.',
      'laboratoriogit.fallo_sistema':
        'The system did not allow the lab folder to be prepared or used. Try “Reset lab”.',
      'herramientas.pid_invalido': 'The PID is not valid.',
      'herramientas.pid_sistema': 'PID {pid} belongs to the system and cannot be ended.',
      'herramientas.proceso_propio': 'You cannot end WolfCore Dev or the process that started it.',
      'herramientas.proceso_inexistente': 'Process {pid} no longer exists.',
      'procesos.acceso_denegado':
        'Could not end {nombre} (PID {pid}): access denied. It was opened with administrator permissions or with another account.',
      'procesos.no_elevable':
        '{nombre} (PID {pid}) is not a WolfCore Dev server: ending it with administrator permissions is not offered.',
      'procesos.sin_confirmar': 'The confirmation to end the process is missing.',
      'procesos.elevado_cancelado': 'The administrator permission was canceled; nothing was ended.',
      'procesos.elevado_tiempo':
        'Nobody accepted the administrator permission in time; nothing was ended.',
      'procesos.elevado_cambio':
        'Process {pid} changed since it was listed; nothing was ended. Refresh the list.',
      'procesos.elevado_fallo':
        'Could not end {nombre} (PID {pid}) even with administrator permissions. Restart the computer to free it.',
      'procesos.elevado_no_disponible':
        'Ending with administrator permissions is not available here.',
      'herramientas.sin_editor':
        'No code editor was found. Install one (VS Code, Cursor, PhpStorm, Sublime Text…).',
      'herramientas.editor_no_instalado':
        '{nombre} is not installed. Choose another editor in Settings.',
      'herramientas.editor_invalido': 'That editor is not valid.',
      'herramientas.carpeta_sitio_inexistente': 'The project folder does not exist.',
      'herramientas.ruta_no_absoluta': 'The path must be absolute.',
      'herramientas.sin_seleccion': 'Choose at least one item.',
      'herramientas.dominio_invalido': 'A domain or IP is not valid.',
      'herramientas.demasiados_dominios': 'A certificate allows at most {maximo} domains or IPs.',
      'buscar.consulta_invalida': 'Type what to search for (up to 500 characters).',
      'buscar.raiz_invalida': 'The folder or file does not exist or is not valid.',
      'buscar.regex_invalida': 'The regular expression is not valid.',
      'buscar.regex_lenta': 'The regular expression takes too long: simplify it or use plain text.',
      'buscar.demasiadas': 'There are already {maximo} searches running: cancel one or wait.',
      'buscar.ruta_vetada': 'That folder holds WolfCore Dev data: it is not searched.',
      'buscar.resultado_caducado': 'That result is no longer available: search again.',
      'buscar.resultado_invalido': 'That result cannot be opened.',
      'diff.raiz_invalida': 'Choose two folders that exist and are not links.',
      'diff.ruta_vetada': 'That folder holds WolfCore Dev data: it is not compared.',
      'diff.cancelado': 'Comparison cancelled.',
      'diff.plazo': 'The comparison took more than {segundos} s and was cancelled.',
      'diff.memoria':
        'The comparison needs too much memory (more than {maximo}) and was cancelled.',
      'diff.ocupado': 'A comparison is already running: cancel it or wait.',
      'diff.caducado': 'That comparison is no longer available: compare again.',
      'diff.archivo_invalido': 'That file can no longer be compared: it changed or disappeared.',
      'diff.fallo': 'The comparison failed.',
      'red.sin_confirmar': 'Confirm the action in the dialog before continuing.',
      'red.rango_no_permitido':
        'Only private networks (10.x, 172.16 to 172.31 and 192.168.x) of up to 254 devices are explored.',
      'red.sin_adaptador': 'There is no active network to explore.',
      'red.red_publica': 'Other devices are not explored on public networks.',
      'red.perfil_desconocido':
        'Could not check whether the network is private or public, so other devices are not explored.',
      'red.ocupado': 'Another My network operation is already running: wait for it to finish.',
      'red.equipo_no_valido': 'Only private IPv4 addresses of the local network are accepted.',
      'red.equipo_desconocido': 'That device is not in the list: read the network again.',
      'red.mac_invalida': 'That MAC address is not valid.',
      'red.alias_invalido': 'That device name is not valid.',
      'red.conocidos_llenos': 'There are too many saved devices.',
      'red.recurso_no_valido': 'That resource is not in the device’s list.',
      'red.carpeta_no_valida': 'That shared folder cannot be removed from here.',
      'red.lectura_fallo': 'Could not read this computer’s network.',
      'red.quitar_fallo': 'Could not stop sharing the folder.',
      'red.velocidad_fallo': 'Could not measure the speed: check the connection.',
      'red.ip_publica_fallo': 'Could not look up the public IP: check the connection.',
      'compartir.confirmacion_requerida':
        'Sharing on the internet must be confirmed in the WolfCore Dev window.',
      'compartir.topes_invalidos':
        'The limits are not valid: the per-file limit goes from 1 to 4096 MB, the total from 1 to 16384 MB, and the per-file limit cannot exceed the total.',
      'compartir.ftp_sin_red':
        'This computer is not connected to a local network: there is no one to share with via FTP.',
      'compartir.ftp_sin_puerto':
        'There is no free port for the Share FTP (2122–2141): close the program using them.',
      'contenedores.sin_maquina': 'Podman has no machine: create it first in Containers.',
      'contenedores.maquina_existe': 'Podman already has a machine: another one is not created.',
      'contenedores.maquina_ocupada': 'An operation on the Podman machine is already running.',
      'contenedores.maquina_fallo':
        'Podman could not complete the machine operation (code {codigo}). Check the Podman messages shown.',
      'contenedores.maquina_plazo': 'The Podman machine operation took too long and was stopped.',
      'contenedores.maquina_cancelada': 'Podman machine operation cancelled.',
      'compartir.ftp_subir_archivo': 'To allow uploads, share a folder (not a file).',
      'compartir.destino_sitio':
        'A site or project folder (or anything inside it) cannot be used to receive files: choose another one.',
      'ia.ollama_ajeno':
        'Start the WolfCore Dev Ollama to download or delete models: this Ollama is managed by another program.',
      'compartir.ocupado': 'Something is already shared: stop sharing first.',
      'compartir.ruta_invalida': 'Choose a folder or a file that exists.',
      'compartir.duracion_invalida': 'Choose 15 minutes, 1 hour, 24 hours or 7 days.',
      'compartir.proveedor_invalido': 'That tunnel is not supported: use Cloudflare or ngrok.',
      'compartir.raiz_unidad': 'The root of a drive is not shared. Choose a folder inside it.',
      'compartir.carpeta_usuario':
        'The whole personal folder (or one that contains it) is not shared. Choose a subfolder.',
      'compartir.carpeta_datos': 'The WolfCore Dev data folder is not shared.',
      'compartir.sitio_datos_reales':
        'A site with real data (or anything inside it) is not shared.',
      'compartir.carpeta_secretos': 'That folder holds keys (.ssh, .aws, .git…) and is not shared.',
      'compartir.carpeta_sistema': 'System folders are not shared.',
      'compartir.archivo_sensible':
        'That file looks like it holds a secret or real data and is not shared.',
      'compartir.carpeta_perfil':
        'The data of the user’s programs (AppData, .claude, .config…) is not shared.',
      'compartir.archivo_grande':
        'That file is too large to check and is not a media file or a package: it is not shared.',
      'compartir.tunel_sin_url': 'The tunnel did not give its address in {segundos} s. Try again.',
      'compartir.tunel_cerrado': 'The tunnel closed before it finished opening.',
      'compartir.fallo': 'Could not share.',
      'inspector.puerto_invalido':
        'Choose a port between {min} and 65535, or leave it empty to use a free one.',
      'inspector.puerto_ocupado':
        'Port {puerto} is already in use. Choose another or leave it empty to use a free one.',
      'inspector.inactivo': 'The inspector is not listening. Press “Start” first.',
      'inspector.peticion_no_existe':
        'That request is gone: it was cleared or dropped by the memory limit.',
      'inspector.respuesta_invalida':
        'The response is not valid ({campo}). Check the status code (200-599), the headers and the body (up to 64 KB).',
      'inspector.metodo_no_reenviable': 'The {metodo} method cannot be replayed.',
      'inspector.cuerpo_no_reenviable':
        'The body is truncated or binary: it cannot be replayed as is.',
      'inspector.confirmacion_requerida':
        'Exposing the inspector to the internet must be confirmed in the window. Nothing was opened.',
      'inspector.secreto_invalido': 'Paste the webhook secret (1 to 1024 characters).',
      'inspector.fallo': 'The inspector action could not be completed.',
      'disco.raiz_invalida': 'Choose a folder or drive that exists and can be read.',
      'disco.cancelado': 'Analysis cancelled.',
      'info.ruta_invalida': 'The path is not valid: it must be absolute and local.',
      'info.no_existe': 'The file or folder does not exist.',
      'info.sin_ruta':
        'This item is not a file on disk (for example, an attachment or something inside a zip): save it to a folder first.',
      'info.enlace': 'It is a link: choose the target file or folder instead.',
      'info.hash_grande': 'The file is over {maximo} MB: hashes are not calculated.',
      'disco.plazo': 'The analysis took more than {minutos} min and was cancelled.',
      'disco.memoria': 'The analysis needs too much memory (over {maximo}).',
      'disco.ocupado': 'An analysis is already running: cancel it or wait.',
      'disco.caducado': 'That analysis is no longer available: analyze again.',
      'disco.entrada_invalida': 'That folder no longer exists or has changed: analyze again.',
      'disco.fallo': 'The analysis failed.',
      'terminal.no_abrio': 'The terminal could not be opened.',
      'terminal.no_instalada': '{nombre} is not installed. Choose another terminal in Settings.',
      'wsl.no_disponible': 'WSL is not available on this computer.',
      'wsl.distro_invalida': 'That distribution does not exist or cannot be opened.',
      'terminal.invalida': 'That terminal is not valid.',
      'terminal.powershell_restringido':
        'PowerShell is in Constrained Language Mode on this computer (organization policy or AppLocker): WolfCore Dev cannot open the terminal. Open it yourself in the project folder.',
      'proyectos.no_existe': 'The project does not exist.',
      'sitios.subdominios_cambiaron':
        'The subdomains or the hosts file changed since the preview: review them and save again.',
      'sitios.bajo_demanda_invalido':
        'Invalid on-demand start: the minutes must be between 5 and 1440.',
      'sitios.subdominio_invalido':
        'Invalid subdomain: use letters, numbers and hyphens, without dots or spaces.',
      'sitios.dominio_invalido':
        'The domain {dominio} is not valid: use letters, numbers, hyphens and dots, with an extension such as .test.',
      'sitios.dominio_publico_sin_confirmar':
        '{dominio} exists on the internet: confirm that this site will hide the real one on this computer to use it.',
      'sitios.subdominio_ocupado': '{dominio} is already a domain of the site {sitio}.',
      'sitios.subdominios_sin_confirmar':
        'Confirm the hosts file change before saving the subdomains.',
      'sitios.datos_reales_sin_confirmar':
        'Turning off "real data" for "{nombre}" must be confirmed in WolfCore Dev.',
      'sitios.datos_reales_borrar_sin_confirmar':
        'Deleting "{nombre}", which has client data, must be confirmed in WolfCore Dev.',
      'sitios.datos_reales_cancelado': '"Real data" was left enabled for "{nombre}".',
      'sandbox.no_disponible': 'Windows Sandbox is not available on this computer.',
      'sandbox.cambio':
        'The configuration or the project changed since they were shown. Click “Open in Windows Sandbox” again.',
      'sandbox.externas_sin_confirmar':
        'The project links to outside folders: confirm separately that they will also be visible.',
      'sandbox.arbol_grande':
        'The project folder is too large to check its links (more than {entradas} entries or {segundos} s). Nothing was opened.',
      'sandbox.carpeta_protegida':
        'That folder is your user profile, one of its main folders or a system folder: it is not opened in Windows Sandbox.',
      'sandbox.carpeta_no_existe': 'That folder no longer exists. Please choose it again.',
      'sandbox.sin_confirmar': 'Confirm the action in the WolfCore Dev window before continuing.',
      'sandbox.ocupado':
        'Windows Sandbox is already being turned on. Please wait for it to finish.',
      'sandbox.no_activable':
        'Windows Sandbox cannot be turned on from here right now. Check its status again.',
      'sandbox.reinicio_fallo':
        'The restart could not be scheduled or cancelled. Do it from the Windows Start menu.',
      'sandbox.confirmacion_requerida':
        'Opening in Windows Sandbox must be confirmed in the WolfCore Dev window. Nothing was opened.',
      'proyectos.no_confiado': p12En.codigos['proyectos.no_confiado'],
      'proyectos.receta_en_curso': 'A recipe is already running for this project.',
      'proyectos.paso_no_omitible': 'The "Create the site" step cannot be skipped.',
      'workspaces.no_existe': 'That workspace does not exist.',
      'workspaces.invalido': 'The workspace is not valid: check its name and its items.',
      'workspaces.captadores_exclusivos':
        'Two mail catchers cannot run at the same time: only one runs.',
      'workspaces.elemento_fallo':
        'The operation could not be completed for {elemento}. Check Services and its logs.',
      'workspaces.base_no_responde':
        '{elemento} was not started because that project’s database is not responding.',
      'reverb.no_laravel': 'Reverb is only available in Laravel projects.',
      'reverb.no_confiado': p12En.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'The laravel/reverb package is missing: install it with composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Confirm that you want to turn Reverb on.',
      'reverb.sin_activar': 'Turn Reverb on in the project first.',
      'tareas.cron_invalida':
        'The cron expression is not valid. Use 5 fields: minute, hour, day of month, month and day of week (for example, 0 3 * * *).',
      'tareas.comando_invalido':
        'That command is not allowed. Use php, node, npm run or python with a project file, with no code on the command line (-r, -e, -c).',
      'tareas.invalida': 'The task is not valid: check its name, schedule and command.',
      'tareas.no_existe': 'That task no longer exists.',
      'tareas.sin_confirmar': 'Confirm the task’s command before it can run.',
      'tareas.sitio_no_confiado': p12En.codigos['tareas.sitio_no_confiado'],
      'tareas.receta_cambio': p12En.codigos['tareas.receta_cambio'],
      'tareas.aislado':
        'This is a test data folder (WOLFCORE_DATOS): allow scheduled tasks to run them.',
      'tareas.carpeta': 'The project folder does not exist: the task cannot run.',
      'tareas.en_curso': 'The task is already running.',
      'tareas.demasiadas': 'This project has too many tasks (maximum {maximo}).',
      'cli.no_autorizado':
        'The CLI command is not authorized: run it again with the WolfCore Dev app open.',
      'cli.orden_desconocida': 'WolfCore Dev does not know that CLI command.',
      'cli.argumentos_invalidos': 'The command arguments are not valid.',
      'cli.solicitud_grande': 'The request is too large (maximum {maximo} bytes).',
      'cli.formato_no_admitido': 'The request does not have the format the CLI accepts.',
      'cli.plazo':
        'The command took too long: it may still be running. Check its status in WolfCore Dev.',
      'cli.ocupado': 'WolfCore Dev is handling too many CLI commands: wait a moment.',
      'cli.requiere_confirmacion':
        'This command publishes or changes something and must be confirmed (--si) for {sitio}.',
      'cli.requiere_confirmacion_datos_reales':
        '{sitio} has real data: also confirm with the real-data option of the command (the domain of the site).',
      'cli.requiere_confirmacion_global':
        'Changing the PHP of all terminals must be confirmed (--si).',
      'cli.confirmacion_rechazada':
        'The confirmation in the WolfCore Dev window was rejected or unavailable: nothing was done.',
      'cli.confirmacion_vencida':
        'Nobody confirmed in the WolfCore Dev window in time: nothing was done.',
      'cli.tunel_fallo': 'The tunnel could not be opened. Check its log in WolfCore Dev.',
      'cli.inicio_fallo':
        'Not everything requested could be started. Check the logs in WolfCore Dev.',
      'cli.parada_fallo':
        'Not everything requested could be stopped. Check the logs in WolfCore Dev.',
      'cli.interno': 'Internal error in the CLI server.',
      'cli.proveedor_distinto':
        'The site uses a different tunnel provider ({proveedor}). Review it and confirm again.',
      'cli.sitio_no_encontrado': 'The site {sitio} does not exist.',
      'cli.carpeta_invalida':
        'The folder does not exist, is a system folder or is the WolfCore Dev data folder.',
      'cli.carpeta_sin_sitio':
        'That folder does not belong to any WolfCore Dev site: link it first.',
      'cli.ya_vinculada': 'That folder is already the site {sitio}.',
      'cli.tipo_no_soportado':
        'Projects of type {tipo} are created from the WolfCore Dev interface.',
      'cli.sitio_sin_php': 'The site {sitio} does not use PHP.',
      'cli.version_no_instalada':
        '{servicio} {version} is not installed. Install it from Services.',
      'cli.fuente_no_existe': 'That log does not exist yet.',
      'cli.token_no_protegido':
        'The token file could not be restricted to the current user: the CLI is not enabled.',
      'cli.carpeta_ajena':
        'The run/ folder of the data folder belongs to another user: the CLI is not enabled.',
      'cli.ruta_invalida': 'The WolfCore Dev path has characters that wolf.cmd cannot hold.',
      'cli.path_aislado': 'With a test data folder (WOLFCORE_DATOS) the user PATH is not changed.',
      'cli.sin_cliente':
        'This build of WolfCore Dev does not include the wolf client (it still has to be built).',
      'cli.demasiados_dialogos':
        'Too many confirmations in the last minute: wait a moment and try again.',
      'cli.error': 'The command could not be completed: {detalle}',
      'proyectos.carpeta_no_vacia':
        'The project folder already has files: choose another one or empty it.',
      'secretos.sin_cifrado':
        'System encryption is not available: the password of the dedicated user cannot be stored. Nothing was changed.',
      'proyectos.clave_bd_falta':
        'The stored password for user {usuario} is missing: nothing was written. In the .env manager, "Use own user" generates a new password.',
      'env.archivo_grande': 'The variables file is too large (maximum {maximo}).',
      'env.no_regular': 'The .env is not a regular file: it is not read or modified.',
      'env.clave_inexistente': 'The variable {clave} does not exist.',
      'env.cambio_invalido': 'A change to the .env is not valid.',
      'env.variable_invalida': 'The change to variable {clave} is not valid.',
      'env.solo_lectura': 'Variable {clave} spans several lines: edit it by hand in the file.',
      'env.usuario_compartido':
        'Database {base} is also used by project {proyecto}: confirm whether you want to share its user.',
      'env.cambio_externo':
        'The .env changed after the preview was shown: review it again before saving.',
      'env.meilisearch_no_disponible': 'Meilisearch is not installed: install it in Services.',
      'env.redis_no_disponible': 'Redis is not installed: install it in Services.',
      'env.sin_confirmar': 'Confirm that you want to save the .env changes.',
      'env.versionado':
        'Git already tracks this project’s .env: the next commit would upload its values. Confirm separately to continue.',
      'env.versionado_desconocido':
        'Could not check whether git tracks this project’s .env: confirm separately to continue.',
      'env.copia_invalida': 'The .env backup is not valid or no longer exists.',
      'env.sin_base': 'This project’s .env has no database connection.',
      'env.base_no_resuelta':
        'This project’s database is not on a local WolfCore Dev server: nothing was changed.',
      'env.motor_no_soportado': 'For now "Use own user" works with MySQL and MariaDB.',
      'env.ya_usa_usuario_propio': 'This project already uses its own user.',
      'plantillas.id_invalido': 'The template identifier is not valid.',
      'plantillas.no_existe': 'The template does not exist.',
      'plantillas.danada':
        'The template is damaged or was modified: it will not be used. Delete it and save it again.',
      'plantillas.demasiado_grande':
        'The project has too many files or is too large to save as a template (up to {maximo} files). Exclude large folders.',
      'plantillas.demasiado_pesada':
        'The project is too large to save as a template (up to {maximo}). Exclude large folders.',
      'plantillas.exclusion_invalida':
        'One of the exclusions is not valid (use relative names or paths, without "..").',
      'plantillas.nombre_invalido': 'The template name is not valid (1 to 60 characters).',
      'plantillas.esquema_fallo':
        'The project database schema could not be read: check that its service is running.',
      'plantillas.base_no_resuelta':
        'The template cannot be saved: the database server is remote or no local service uses that port.',
      'plantillas.sin_generador_base':
        'This project type has no base generator: the template must include the project files.',
      'plantillas.exclusiones_nuevas':
        'The template has a file that is now excluded ({archivo}): save it again from the project or delete it.',
      'plantillas.motor_distinto':
        'The template schema is from MySQL and the chosen server is MariaDB (or the other way around): there may be differences. Confirm that you want to continue.',
      'bd.sql_no_permitido':
        'The schema has a statement that is not structure and nothing was run: {sentencia}',
      'bd.extension_no_permitida':
        'The schema asks for extension {nombre}, which is not on the allowed list: nothing was restored.',
      'bd.esquema_fallo': 'The full schema could not be restored: nothing was left half done.',
      'bd.datos_no_permitidos':
        'The data dump contains something that is not data (only INSERT, LOCK TABLES and SET are accepted): nothing was imported.',
      'bd.datos_fallo':
        'The data could not be imported: the database was left as it was, nothing half done.',
      'bd.lentas_confirmar':
        'Changing slow query logging affects the whole server: it has to be confirmed. Nothing was changed.',
      'bd.lentas_umbral_invalido': 'The time must be between 0.1 and 60 seconds.',
      'bd.lentas_motor_no_soportado':
        'Slow queries can only be changed on MySQL, MariaDB and PostgreSQL managed by WolfCore Dev.',
      'bd.lentas_literal_no_permitido':
        'The SQL is not shown with its values: the database has real data or the query cannot be attributed to a known database.',
      'bd.lentas_entrada_no_existe': 'That query is no longer in the log. Read it again.',
      'bd.lentas_fallo':
        'The slow query log could not be read or changed. Check that the server is running.',
      'bd.registro_confirmar':
        'The query log affects the whole server: it must be confirmed. Nothing was changed.',
      'bd.registro_motor_no_soportado': 'The query log is for MySQL, MariaDB and PostgreSQL.',
      'bd.registro_no_gestionada':
        'It can only be used on a server managed by WolfCore Dev: on an external one it would change another program’s settings.',
      'bd.registro_minutos_invalidos':
        'The automatic shutdown must be between {min} and {max} minutes.',
      'bd.registro_fallo':
        'Could not read or change the query log. Check that the server is running.',
      'bd.esquema_base_no_existe': 'The database does not exist on that server.',
      'bd.esquema_motor_no_soportado': 'The schema viewer is for MySQL, MariaDB and PostgreSQL.',
      'bd.esquema_lectura_fallo':
        'The database schema could not be read. Check that the server is running.',
      'bd.explorador_motor_no_soportado': 'The data explorer is for MySQL, MariaDB and PostgreSQL.',
      'bd.explorador_base_no_existe': 'The database does not exist on that server.',
      'bd.explorador_tabla_no_valida': 'Choose a table to explore.',
      'bd.explorador_tabla_no_existe': 'The table does not exist in that database.',
      'bd.explorador_filtro_no_valido': 'The filter or sort order is not valid.',
      'bd.explorador_sql_vacio': 'Type a query.',
      'bd.explorador_una_sentencia': 'Run a single statement per write.',
      'bd.explorador_solo_lectura':
        'Read mode allows only queries (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE or VALUES). Use write mode to change data.',
      'bd.lector_no_disponible': 'Cannot open read mode: the read-only user is unavailable.',
      'bd.pgadmin_no_disponible': 'pgAdmin can’t be opened from here.',
      'bd.pgadmin_no_reparado':
        'pgAdmin couldn’t be repaired. If it’s open, close it and try again.',
      'bd.pgadmin_clave_perdida':
        'The pgAdmin password was lost. Use “Reset pgAdmin” to start over.',
      'bd.pgadmin_restablecer_innecesario':
        'pgAdmin can only be reset when the password has been lost.',
      'herramienta.dbeaver_no_disponible': 'DBeaver can’t be opened from here.',
      'perfiles.destino_invalido': 'Choose where to save the profile (a .wolfperfil file).',
      'perfiles.frase_debil': 'The CA passphrase must have at least {minimo} characters.',
      'respaldo_nube.carpeta_invalida':
        'That folder cannot be used: choose an existing regular folder (not a link, a drive root or the WolfCore Dev data folder).',
      'respaldo_nube.no_escribe':
        'Could not write to the chosen folder. Check that it exists and that you have write permission.',
      'respaldo_nube.verificacion':
        'The backup failed verification, so it was not saved. No earlier copy was deleted.',
      'respaldo_nube.archivo_invalido': 'That file is not a WolfCore Dev backup.',
      'copias.sin_destino': 'Choose where to store the backups.',
      'copias.en_curso': 'A backup is already running. Wait for it to finish.',
      'copias.fallo': 'The backup could not be made.',
      'copias.nada_que_copiar': 'There is nothing to back up with what you chose.',
      'copias.nada_que_restaurar': 'Choose what to restore.',
      'copias.proyecto_sin_carpeta': 'The project folder does not exist.',
      'copias.demasiado_grande': 'The backup would be too large (up to {maximo} GB).',
      'copias.no_escribe':
        'Could not write to the backup folder. Check that it exists and that you can write to it.',
      'copias.verificacion': 'The backup failed verification and was not saved.',
      'copias.no_encontrada': 'That backup is no longer in the destination.',
      'copias.copia_danada': 'The backup is damaged or was modified: nothing was restored.',
      'copias.contrasena_requerida': 'Type the backup password.',
      'copias.contrasena_incorrecta': 'The password is not correct: nothing was restored.',
      'copias.contrasena_debil': 'The password must have at least {minimo} characters.',
      'copias.clave_ilegible': 'A saved backup key could not be read: type it again.',
      'copias.sin_cifrado_sistema':
        'This computer cannot store encrypted keys (system encryption is not available).',
      'copias.confirmacion': 'Confirm the restore to continue.',
      'copias.no_preparada': 'Open the backup again to restore it.',
      'copias.sin_carpeta': 'Choose the folder to restore to.',
      'copias.destino_existe':
        'A folder or file with that name already exists in the destination: nothing was written.',
      'copias.instancia_apagada':
        'Start the WolfCore Dev instance {instancia} to use its database.',
      'copias.instancia_incompatible':
        'The database uses a different engine than instance {instancia}.',
      'copias.s3_invalido': 'The S3 storage field “{campo}” is not valid.',
      'copias.s3_sin_https':
        'The S3 endpoint must use HTTPS (only 127.0.0.1 or [::1] can skip it).',
      'copias.s3_sin_claves': 'The S3 access key or secret key is missing.',
      'copias.s3_credenciales': 'The storage rejected the access keys.',
      'copias.s3_no_existe': 'The bucket does not exist in that storage.',
      'copias.s3_red': 'Could not connect to the S3 storage. Check the endpoint and the network.',
      'copias.s3_respuesta': 'The S3 storage replied with an error ({estado}).',
      'copias.sin_cifrar':
        'This backup is not encrypted while backups are set to be encrypted: its origin cannot be checked.',
      'copias.nombre_no_coincide':
        'The backup does not match its name (different date, computer or type): nothing was restored.',
      'perfiles.frase_incorrecta': 'The passphrase is not correct: nothing was imported.',
      'perfiles.certificados_sin_ca':
        'Site certificates only travel together with the encrypted CA: include the CA with a passphrase.',
      'perfiles.no_existe': 'The profile file does not exist.',
      'perfiles.danado': 'The profile is damaged or was modified: nothing was imported.',
      'perfiles.demasiado_grande': 'The profile is too large (up to {maximo}).',
      'perfiles.version_no_soportada':
        'The profile comes from a newer version of WolfCore Dev (format {version}): update the app to import it.',
      'perfiles.sin_confirmar': 'Confirm that you want to import the profile.',
      'perfiles.vista_previa_vieja':
        'The data folder or the profile changed since the preview: review it again.',
      'perfiles.carpeta_datos_invalida':
        'WOLFCORE_DATOS is not a valid data folder: it must be absolute, not a system folder and different from the real one.',
      'perfiles.confirmar_reemplazar_ca':
        'The profile carries a CA and this computer already has one: compare the fingerprint and confirm separately that you want to replace it (only if it is your own CA).',
      'herramientas.imagen_tipo':
        'That file is not a supported image (PNG, JPG, WebP, GIF, BMP or ICO) or its content does not match its type.',
      'herramientas.imagen_grande': 'The image is too large (up to {maximo}).',
      'herramientas.imagen_dimensiones':
        'The image is too big ({ancho}×{alto} px; up to {maximo} px per side) and is not opened for safety.',
      'herramientas.zip_sin_archivos': 'There are no files to compress (links are not followed).',
      'herramientas.zip_demasiados': 'There are too many files to compress (up to {maximo}).',
      'herramientas.zip_grande': 'What you want to compress is too large (up to {maximo}).',
      'herramientas.pdf_invalido': 'The file is not a PDF that can be optimized.',
      'herramientas.pdf_grande': 'The PDF is too large (up to {maximo}).',
      'herramientas.pdf_cifrado': 'The PDF is password-protected and cannot be optimized.',
      'herramientas.pdf_plazo': 'The PDF took longer than {segundos} s and was cancelled.',
      'herramientas.salida_ocupada': 'No free name was found for the new file.',
      'captura.atajo_invalido':
        'That shortcut is not valid: use Ctrl, Alt, Shift or Super with a letter, a number or an F key.',
      'captura.atajo_no_permitido':
        'That shortcut is not allowed: use Ctrl or Super with another modifier (Ctrl+Alt without Shift is AltGr and breaks typing @) and avoid common shortcuts such as Ctrl+C or Alt+F4.',
      'captura.atajo_ocupado': 'The shortcut {atajo} is already used by another program.',
      'captura.no_disponible': 'Screen capture is not available on this computer.',
      'captura.permiso_denegado': 'The screen recording permission is missing.',
      'captura.sin_imagen': 'There is no image to capture.',
      'captura.imagen_invalida': 'The capture image is not valid.',
      'conversor.formato': 'That conversion is not available.',
      'disco.sin_confirmar': 'Confirm the cleanup in the dialog before continuing.',
      'disco.categoria_invalida': 'That cleanup category does not exist.',
      'disco.ruta_vetada':
        'The category touches a protected path (data, backups, projects or FlyEnv); nothing was cleaned.',
      'disco.sin_analisis': 'Analyze again before cleaning: the analysis expired or is missing.',
      'disco.ocupada': 'An analysis or cleanup is already running.',
      'disco.sin_registro': 'The cleanup log could not be created; nothing was deleted.',
      'apps.sin_confirmar': 'Confirm the uninstall in the dialog before continuing.',
      'apps.id_invalido': 'That app is not on the list of apps that can be uninstalled.',
      'dns.sin_confirmar': 'Confirm the DNS change in the dialog before continuing.',
      'dns.id_invalido': 'That network connection is not valid.',
      'dns.proveedor_invalido': 'That DNS provider is not available.',
      'editor.sin_confirmar': 'Confirm the save before continuing.',
      'editor.confirmacion_reforzada':
        'This file looks like it holds secrets or belongs to a site with real data: confirm with the extra check to save it.',
      'editor.ruta_invalida': 'The file path is not valid.',
      'editor.no_existe': 'The file does not exist.',
      'editor.no_regular': 'Only regular files can be edited.',
      'editor.ruta_vetada':
        'That file is inside the WolfCore Dev data folder: it cannot be opened or saved from the editor.',
      'editor.archivo_env':
        '.env files are managed from the project variables, not from the editor.',
      'editor.demasiado_grande': 'The file is too large for the editor (maximum {maximo}).',
      'editor.binario': 'The file is not text (it is binary): it cannot be edited here.',
      'editor.codificacion':
        'The file is not UTF-8: the editor does not open it so as not to damage it.',
      'editor.no_abierto':
        'That file was not opened in the editor (or its version changed): open it again.',
      'editor.eol_mixto': 'The file mixes line endings: confirm normalizing them to save.',
      'editor.contenido_invalido': 'The content is not valid text.',
      'editor.huella_invalida': 'The fingerprint of the open file is missing: open it again.',
      'editor.archivo_cambiado':
        'The file changed outside the editor since it was opened. Reload it or confirm overwriting it.',
      'editor.copia_fallo': 'The backup copy could not be made ({codigo}); nothing was saved.',
      'editor.lectura_fallo': 'The file could not be read ({codigo}).',
      'editor.escritura_fallo':
        'The file could not be saved ({codigo}). The original was not touched.',
      'memoria.sin_confirmar': 'Confirm the action in the dialog before continuing.',
      'memoria.modo_invalido': 'That level of memory release does not exist.',
      'memoria.no_disponible':
        'Freeing up memory is not available here or could not read the system.',
      'conversor.archivo_invalido': 'The file is damaged or is not the type its extension says.',
      'conversor.archivo_grande': 'The file is too large (up to {maximo}).',
      'conversor.archivo_peligroso':
        'The file looks like a ZIP bomb or has been tampered with (too much content, XML entities or invalid names) and is not opened for safety.',
      'conversor.limite_filas': 'The table has too many rows (up to {maximo}).',
      'conversor.limite_columnas': 'The table has too many columns (up to {maximo}).',
      'conversor.limite_paginas': 'The PDF has too many pages (up to {maximo}).',
      'conversor.pdf_cifrado': 'The PDF is password-protected and cannot be converted.',
      'conversor.plazo': 'The conversion took more than {segundos} s and was cancelled.',
      'conversor.ocupado':
        'A conversion is already running and another is waiting: wait for it to finish.',
      'conversor.cancelado': 'Conversion cancelled.',
      'conversor.libreoffice_ausente':
        'That conversion needs LibreOffice, which is not installed on this computer (WolfCore Dev does not install it).',
      'conversor.libreoffice_fallo': 'LibreOffice could not convert the document.',
      'conversor.limite_celdas': 'The table has too many cells (up to {maximo}).',
      'conversor.memoria': 'The file needs too much memory (more than {maximo}) and was cancelled.',
      'conversor.pdf_no_disponible': 'Printing to PDF is not available right now.',
      'herramientas.imagen_pixeles':
        'The image has too many pixels in total ({ancho}×{alto} px; up to {maximo}) and is not opened for safety.',
      'herramientas.zip_cambio': 'A file changed while it was being compressed: try again.',
      'herramientas.pdf_demasiado_complejo':
        'The PDF is too complex (it would inflate more memory than allowed) and was cancelled.',
      'herramientas.salida_denegada':
        'It is not possible to write to that location: check the permission or that the folder exists.',
      'herramientas.fuera_de_la_ca':
        'The WolfCore Dev CA only signs .test domains, localhost and local addresses: {dominio} cannot be included.',
      'perfiles.frase_requerida':
        'Enter the profile passphrase to import its databases or its CA (or import without the databases).',
      'perfiles.sin_espacio':
        'There is not enough free space to import the profile: {necesarios} needed, {libres} available.',
      'perfiles.ca_sin_restricciones':
        'This CA can sign any website: import it only if it is yours and compare the fingerprint. Confirm separately to continue.',
      'perfiles.ca_restricciones_ajenas':
        "The profile's CA has name constraints that are not WolfCore Dev's: it is not imported.",
      'perfiles.instantanea_fallo':
        'The environment snapshot could not be saved, so nothing was changed. Check the free disk space and the permissions of the data folder.',
      'perfiles.en_curso': 'A profile import is already in progress: wait for it to finish.',
      'importar.origen_apagado':
        "Could not connect to the other program's database server: start it from that program and try again. The sites were imported anyway.",
      'importar.origen_no_local': 'The source server must be on this computer (127.0.0.1).',
      'importar.origen_rechazado': 'The source server rejected the user or password.',
      'importar.origen_version':
        'The source server version cannot be imported with what WolfCore Dev has installed.',
      'importar.volcado_enorme':
        'The database data is larger than {maximo} MB: it is not imported in one go.',
      'importar.motor_no_soportado':
        'Only MySQL and MariaDB databases can be imported from other programs.',
      'importar.ruta_fuera':
        'A folder or file that points outside the installation or to a system folder was discarded.',
      'importar.carpeta_invalida':
        'A folder that no longer exists or is not a folder was discarded.',
      'importar.archivo_grande':
        'A configuration file is larger than {maximo} KB and was not read.',
      'importar.archivo_ilegible': 'A configuration file is not text or could not be read.',
      'importar.demasiados':
        'There are too many sites or configuration files: only the first ones were read.',
      'importar.candidato_desconocido':
        'That site no longer appears in the source program: search again.',
      'importar.ya_vinculado': 'That folder is already a WolfCore Dev site.',
      'importar.dominio_existe':
        'A site with the domain {dominio} already exists: change it before importing.',
      'importar.sin_php':
        'This site needs PHP and no version is installed: install one from Services.',
      'importar.base_existe':
        'The database {nombre} already exists at the destination and was not touched. Confirm the replacement to import it (a backup is made first).',
      'importar.base_fallo':
        'The database {nombre} could not be imported: it was left as it was, nothing half done.',
      'importar.sitio_fallo': 'The site could not be created.',
      'importar.origen_invalido':
        'The source server details are not valid (user, password or port).',
      'importar.sin_seleccion': 'Choose at least one site to import.',
      'importar.en_curso': 'An import is already in progress: wait for it to finish.',
      'importar.cancelado': 'Import cancelled: what was being imported was left as it was.',
      'importar.origen_estancado':
        "The other program's server stopped responding during the dump: the database was not imported.",
      'importar.sin_espacio':
        'There is not enough free space to import the database: about {necesarios} MB are needed and {libres} MB are free.',
      'importar.origen_fallo': "The other program's database could not be dumped.",
      'importar.clave_no_ascii':
        'The password has accents or symbols that cannot be passed to the dump: use an ASCII-only password.',
      'plantillas.sin_esquema': 'The template has no database schema.',
      'proyectos.carpeta_invalida': 'The project folder is not valid.',
      'proyectos.nombre_invalido':
        'The project name can only have lowercase letters, numbers and hyphens (up to 40).',
      'proyectos.argumento_invalido': 'A project value is not valid (field: {campo}).',
      'proyectos.base_existe': 'The database {nombre} already exists: choose another name.',
      'proyectos.dominio_existe': 'A site with the domain {dominio} already exists.',
      'proyectos.carpeta_de_otro_sitio':
        'That folder is the one of project {dominio} or is inside it: choose another one.',
      'proyectos.sin_python': 'No Python is installed: install it from Services.',
      'proyectos.venv_ajeno':
        "The project ships its own .venv and WolfCore Dev does not run the Python from someone else's repository: delete it and create the environment again.",
      'proyectos.paso_base_no_omitible':
        'The "Create the database" step of a new project cannot be skipped.',
      'proyectos.sin_composer':
        'Composer is not installed: install it with “Install what is missing” or from Services.',
      'proyectos.sin_php': 'No PHP is installed: install it from Services.',
      'proyectos.php_no_instalado': 'PHP {version} is not installed: install it from Services.',
      'proyectos.python_no_instalado':
        'Python {version} is not installed: install it from Services.',
      'mcp.token_invalido': 'The MCP server token is not valid.',
      'mcp.solicitud_cancelada': 'The MCP client cancelled the request: the action was not run.',
      'doctor.puerto_ocupado':
        'Port {puerto} of {servicio} is used by another program ({proceso}).',
      'doctor.puerto_iis': 'IIS ({programa}) is using port {puerto} of {servicio}.',
      'doctor.puerto_http_sys':
        'A Windows service ({programa}) is using port {puerto} of {servicio}.',
      'doctor.puerto_flyenv':
        '{programa} is using port {puerto} of {servicio}. Close it or change the WolfCore Dev port.',
      'doctor.puerto_xampp': '{programa} is using port {puerto} of {servicio}.',
      'doctor.puerto_skype': '{programa} is using port {puerto} of {servicio}.',
      'doctor.puerto_reservado':
        'Port {puerto} of {servicio} is in a range reserved by Windows ({desde}-{hasta}: Hyper-V, WSL or Docker).',
      'doctor.ca_por_vencer': 'The WolfCore Dev certificate authority expires in {dias} days.',
      'doctor.ca_vencida': 'The WolfCore Dev certificate authority has expired.',
      'doctor.certificado_por_vencer': 'The certificate for {dominio} expires in {dias} days.',
      'doctor.certificado_vencido': 'The certificate for {dominio} has expired.',
      'doctor.hosts_ilegible': 'The hosts file could not be read.',
      'doctor.hosts_utf16': 'The hosts file is saved as UTF-16: Windows may not read its entries.',
      'doctor.hosts_bloque_duplicado':
        'The hosts file has {bloques} WolfCore Dev blocks; there should be one.',
      'doctor.hosts_bloque_sin_cierre':
        'A WolfCore Dev block in the hosts file is missing its closing mark.',
      'doctor.hosts_dominios_faltantes':
        '{cantidad} of your site domains are missing from the hosts file.',
      'doctor.hosts_solo_lectura':
        'The hosts file is read-only (often set by an antivirus). WolfCore Dev can still write it with administrator permission.',
      'doctor.path_duplicados': 'The user PATH has {cantidad} repeated WolfCore Dev entries.',
      'doctor.path_ajeno_delante':
        'Another folder with {programa} ({origen}) comes before WolfCore Dev in the PATH: terminals will use that one.',
      'discos.sin_lectura': 'The health of the disks could not be read. Please try again.',
      'discos.sin_eventos': 'The disk events could not be read.',
      'discos.admin_cancelado': 'The administrator permission was cancelled: nothing was read.',
      'discos.admin_tiempo':
        'There was no response to the administrator permission in time: nothing was read.',
      'discos.admin_fallo':
        'The health of the disks could not be read with administrator permissions.',
      'doctor.disco_atencion': 'The disk {modelo} needs attention.',
      'doctor.disco_critico':
        'The disk {modelo} is in a critical state: make a backup as soon as possible.',
      'doctor.entorno_virtualizado':
        "WolfCore Dev is running inside an isolated copy (MSIX package), for example launched from another app's terminal: its data is saved to an isolated copy, not to the real folder. Close it and open it from the Start menu.",
      'actualizador.sin_actualizacion':
        'There is no update ready for that action. Check for updates again.',
      'actualizador.version_invalida': 'The given version is not valid.',
      'actualizador.integridad':
        'The download does not match the published checksum (sha512): it was discarded and nothing was installed.',
      'actualizador.sin_red':
        'Could not connect to GitHub to check for or download the update. Check your connection.',
      'actualizador.respaldo':
        'The backup before updating could not be made, so nothing was installed. Free up space and try again.',
      'actualizador.fallo': 'The update could not be completed. Try again later.',
      'cli.mcp_apagado':
        'The WolfCore Dev MCP server is off. Turn it on in Settings › MCP server and try again.',
      'asistentes.cli_inactiva':
        'To connect {asistente} the wolf command is needed: add it to the PATH from Settings and try again.',
      'actualizador.sin_clave':
        'Updates are turned off: this version has no publishing key configured.',
      'actualizador.firma_invalida':
        'The signature of the new version could not be verified (it is missing, does not match or is from another key): nothing was downloaded or installed.',
      'actualizador.url_no_permitida':
        'The new version points to a download outside GitHub: it was rejected and nothing was installed.',
      'doctor.copia_aislada_antigua':
        'There is an isolated copy of the WolfCore Dev data (from a time it ran inside an MSIX package): it is not the real folder and may hold old data. Review it and delete it by hand if you do not need it.',
      'doctor.vcredist_ausente':
        'Microsoft Visual C++ 2015-2022 (x64) is missing: PHP and other services will not start without it.',
      'doctor.enlazador_msvc_ausente':
        'Rust is installed but the Visual Studio Build Tools C++ tools (MSVC linker) are missing: cargo will not be able to link programs.',
      'doctor.antivirus_sin_exclusion':
        'The antivirus scans the WolfCore Dev data folder: PHP and services may start slowly.',
      'doctor.firewall_reglas':
        'Windows lets {cantidad|rule|rules} for WolfCore Dev programs (nginx, PHP or databases) accept connections from the network on the profiles {perfiles}: those programs are open to the network.',
      'doctor.firewall_no_comprobado':
        'Could not check the Windows firewall (administrator rights may be needed).',
      'doctor.firewall_reglas_ajenas':
        "Found {cantidad|inbound rule|inbound rules} from other programs (FlyEnv, Laragon, XAMPP or others) for nginx, PHP or databases on the profiles {perfiles}. They are not WolfCore Dev's: they are only shown and never removed from here.",
      'doctor.firewall_reglas_acotadas':
        'Found {cantidad|rule|rules} for WolfCore Dev programs limited to the local network (private profile only, local subnet and specific ports), like the ones the app itself recommends for sharing a site. They are only shown: they are not removed from here.',
      'doctor.firewall_almacen_inseguro':
        'The protected copy of the rules cannot be trusted (permissions or contents differ from what was shown): no rule was created or changed.',
      'doctor.firewall_quitadas':
        'WolfCore Dev removed {cantidad|firewall rule|firewall rules} earlier and kept a copy: you can recreate whatever you need.',
      'doctor.firewall_parcial':
        'Some rules were removed, but others were not: they changed since the list was shown, were not WolfCore Dev’s, or Windows would not let them go. Check the list.',
      'doctor.firewall_sin_cambios':
        'No rule was changed: they no longer match what was shown, or they could not be changed.',
      'doctor.firewall_registro_fallido':
        'The copy of the rules could not be saved to the protected registry key HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos: nothing was changed.',
      'doctor.proyecto_con_fallos': "Project {proyecto} can't open: {detalle}.",
      'doctor.servicio_en_error': '{servicio} is in an error state.',
      'doctor.revision_fallida': 'The {revision} check could not be completed.',
      'doctor.confirmacion_requerida': 'Confirm the fix before applying it.',
      'doctor.hallazgo_desconocido': 'That finding is gone: run the check again.',
      'doctor.solo_informa': 'This finding has no automatic fix: follow the instructions.',
      'doctor.reparacion_fallida': 'The fix could not be applied.',
      'doctor.reparacion_cancelada':
        'The administrator permission was cancelled: nothing was changed.',
      'doctor.reparacion_tiempo':
        'There was no response to the administrator permission in time: nothing was changed.',
      'doctor.reparacion_denegada': 'Windows or an antivirus denied access: nothing was changed.',
      'doctor.ya_resuelto': 'The problem was already gone: nothing needed to change.',
      'doctor.ca_vieja_sin_quitar':
        'The new certificate authority is in use, but the old one could not be removed from the Windows store. You can remove it from the HTTPS section.',
      'doctor.sin_puerto_libre': 'No free port was found to move the service.',
      'doctor.ca_vuelta_atras_incompleta':
        'The new authority could not be applied and the rollback was incomplete. Check the HTTPS section; there is a dated copy in etc/respaldos.',
      'doctor.firefox_sin_confianza':
        'Firefox does not trust the WolfCore Dev authority in {cantidad} profiles (it uses its own store).',
      'confianza.sin_ca': 'There is no certificate authority yet: create it from HTTPS.',
      'confianza.sin_raices':
        'No trusted roots were found for Python (neither certifi nor Windows): nothing was changed.',
      'confianza.node_variable_ajena':
        'You already have your own NODE_EXTRA_CA_CERTS: WolfCore Dev does not replace it.',
      'confianza.variable_fallida': 'The user variable could not be changed.',
      'firefox.abierto': 'Firefox is open: close it and try again.',
      'firefox.error': 'The user.js of that profile could not be changed; it was left as it was.',
      'firefox.fuera':
        'Some profiles are outside the Firefox folder: turn them on from CA trust, with their own confirmation.',
      'confianza.node_variable_cambiada':
        'NODE_EXTRA_CA_CERTS no longer points to the WolfCore Dev authority (it was changed by hand): it was not deleted.',
      'ia.clave_invalida': 'The provider rejected the key: check it or create a new one.',
      'ia.sin_saldo': 'The provider account has no balance or quota left.',
      'ia.limite': 'The provider is rate limiting requests: wait a moment and try again.',
      'ia.region': 'The provider does not serve your country or region.',
      'ia.sin_red': 'Could not connect to the provider: check the network or the base URL.',
      'ia.url_invalida':
        'The base URL is not valid: use https:// (or http:// only to 127.0.0.1 or [::1]), without user or password.',
      'ia.plazo': 'The provider did not answer within {segundos} s.',
      'ia.respuesta_rara': 'The provider returned something unexpected.',
      'ia.cancelado': 'The request to the provider was cancelled.',
      'ia.sin_clave': 'This provider needs a key: save it first.',
      'ia.clave_mal_formada': 'The key is not valid (no spaces or line breaks).',
      'ia.modelo_invalido': 'The model name is not valid.',
      'ia.modelo_no_disponible': 'The model does not exist or your account has no access to it.',
      'ia.proveedor_invalido': 'The provider settings are not valid.',
      'ia.env_conflicto':
        'The .env already defines {claves} with another value: confirm if you want to replace it.',
      'ia.env_sin_confirmar':
        'Confirm that you want to write the key to the .env (it is stored in plain text).',
      'ia.env_versionado':
        'Git already tracks the .env of this project: the next commit would upload the key even if it is in .gitignore. Remove it from the index with git rm --cached .env.',
      'ia.env_versionado_desconocido':
        'Could not check whether git already tracks the .env of this project: confirm separately that you want to write the key.',
      'ia.proveedor_no_existe': 'The AI provider no longer exists.',
      'ia.omniroute_sin_confirmar': 'Confirm the OmniRoute action before continuing.',
      'ia.omniroute_no_instalado':
        'OmniRoute is not installed: install it with the “Install OmniRoute” button.',
      'ia.omniroute_sin_node':
        'No Node was found to run OmniRoute. Install Node from Services or on your system.',
      'ia.omniroute_ya_escucha':
        'Something is already listening on 127.0.0.1:{puerto}: another OmniRoute is not started. If it is yours, you can already use it.',
      'ia.omniroute_no_gestionado':
        'This OmniRoute was not started by WolfCore Dev: stop it where you started it.',
      'ia.omniroute_fallo': 'OmniRoute could not be started: {detalle}',
      'ia.url_cambia_con_clave':
        'The provider has a saved key: confirm that you want to send it to the new URL.',
      'ia.mensaje_sin_confirmar':
        'Confirm sending the test message (it spends tokens from your account).',
      'ia.clave_ilegible': 'The saved provider key could not be read: delete it and save it again.',
      'ia.argumento_invalido': 'Invalid value ({campo}).',
      'correo.auth': 'The provider rejected the username or the key.',
      'correo.conexion': 'Could not connect to the SMTP server: check the host and port.',
      'correo.tls':
        'Could not establish a valid encrypted connection with the server (certificate, name or STARTTLS). Nothing was sent.',
      'correo.rechazado':
        'The server rejected the message or an address. Check the sender: many providers only accept a verified sender or domain.',
      'correo.plazo': 'The server did not answer in time (20 s).',
      'correo.host_invalido':
        'The SMTP server must be a host name or an IP, without scheme, port or path.',
      'correo.host_local':
        'That server points to this computer or the local network: confirm it to use it.',
      'correo.destinatario_invalido': 'The destination address is not valid.',
      'correo.proveedor_invalido': 'The provider data is not valid.',
      'correo.proveedor_no_existe': 'The mail provider no longer exists.',
      'correo.sin_clave': 'The provider has no saved key.',
      'correo.clave_ilegible':
        'The saved provider key could not be read: delete it and save it again.',
      'correo.cambia_con_clave':
        'The provider has a saved key: confirm that you want to send it to the new server.',
      'correo.env_sin_confirmar': 'Confirm that you want to write the mail variables to the .env.',
      'correo.ocupado': 'A test send is already in progress.',
      'correo.limite': 'Wait {segundos} s before another test send.',
      'correo.clave_mal_formada':
        'The key is not valid: only printable characters, no line breaks, up to 4096 characters.',
      'correo.argumento_invalido': 'Invalid value ({campo}).',
      'agentes.no_existe': 'That agent is not supported.',
      'agentes.sin_confirmar': 'Confirm the action in the dialog before continuing.',
      'agentes.no_instalable':
        'This agent is not installed from WolfCore Dev: follow the official guide ({guia}).',
      'agentes.sin_node': 'Install Node from Services to be able to install the agent.',
      'agentes.node_antiguo':
        '{agente} needs Node {requerida} or newer and the one that would be used is {actual}. Install a newer Node from Services.',
      'agentes.node_version_desconocida':
        'The Node version could not be determined and {agente} needs Node {requerida} or newer. Check the Node in Services.',
      'instalador.zip_demasiado_grande':
        'The downloaded package is too large or has too many files: it is not installed.',
      'rust.rustup_init_fallo': 'rustup-init did not finish correctly (code {codigo}): {detalle}',
      'rust.toolchain_fallo': 'Rust {version} could not be installed (code {codigo}): {detalle}',
      'rust.desinstalar_fallo': 'Rust {version} could not be uninstalled: {detalle}',
      'rust.descarga_fallo': 'rustup could not be downloaded (HTTP {estado}).',
      'agentes.instalacion_fallo': 'The agent could not be installed: {detalle}',
      'agentes.no_instalado': '{agente} is not installed.',
      'agentes.mcp_no_soportado':
        '{agente} does not document how to read the token from an environment variable: the MCP is not registered in it.',
      'agentes.config_ilegible':
        '{archivo} could not be parsed; it was not changed. Check it by hand.',
      'agentes.config_en_uso':
        '{archivo} changed while WolfCore Dev was editing it: close the agent and try again. It was not modified.',
      'agentes.proveedor_incompatible': '{agente} cannot use that AI provider.',
      'agentes.sin_cambios_preparados': 'There are no staged changes (git add) to describe.',
      'agentes.argumento_invalido': 'Invalid value ({campo}).',
      'git.commit_fallo': 'The commit failed: {detalle}',
      'git.mensaje_invalido': 'The commit message is empty or invalid.',
      'php.rama_no_instalada': 'PHP {rama} is not installed.',
      'php.argumento_invalido': 'Invalid value ({campo}).',
      'php.valor_invalido': 'The value for {clave} is not valid.',
      'php.ini_invalido':
        'PHP does not start with that php.ini; nothing was saved. Output: {salida}',
      'php.no_arranco':
        'PHP {rama} did not start again with the change; the previous state was restored and responds as before.',
      'php.caido_tras_restaurar':
        'PHP {rama} did not start again; the previous state was restored but it still does not respond. Check Services and the PHP logs.',
      'php.respaldo_no_existe': 'That php.ini copy does not exist.',
      'php.extension_no_existe': 'The {nombre} extension is not in this version ext folder.',
      'php.extension_no_catalogo': 'The {nombre} extension is not in the catalog for this version.',
      'php.variante_desconocida': 'Could not tell how this PHP was built.',
      'php.sin_variante': 'The catalog has no {nombre} for the {variante} build.',
      'php.huella_distinta':
        'The download does not match the published hash; nothing was installed.',
      'php.descarga_fallida': 'Could not download the extension: {detalle}',
      'php.extension_en_uso': 'The {nombre} DLL is in use. Stop PHP {rama} and try again.',
      'php.extension_sin_dll':
        'The {nombre} DLL could not be replaced and the ext folder of PHP {rama} was left without it. Stop PHP {rama} and try again: the previous one is put back when it starts.',
      'php.sitio_sin_php': 'That site does not use PHP.',
      'php.sitio_no_arranco':
        'The own PHP of {sitio} did not respond with the change; the previous settings were restored.',
      'php.sin_puertos_sitio': "There are no free ports left for the sites' own PHP.",
      'php.parche_destino_invalido': 'The PHP update folder is not valid; nothing was installed.',
      'php.parche_sin_novedad': 'PHP {rama} is already on the latest available patch.',
      'php.parche_no_arranca':
        'The new PHP {rama} patch does not start with your php.ini; it was discarded and everything stays as before.',
      'php.parche_sin_espacio':
        'There is not enough free space to prepare the PHP update: ≈{necesarios} MB are needed and {libres} MB are left.',
      'php.parche_sin_confirmar': 'The PHP change was not confirmed; nothing was touched.',
      'php.parche_no_preparado': 'There is no prepared patch for PHP {rama} yet. Prepare it first.',
      'php.parche_sin_anterior': 'PHP {rama} has no saved previous version to go back to.',
      'php.parche_en_uso':
        'There are still PHP {rama} processes running (for example, from a project). Close them and try again; nothing was changed.',
      'php.parche_revertido':
        'The PHP {rama} change could not be completed; everything was undone and the previous version keeps working.',
      'php.parche_no_revertido':
        'The PHP {rama} change could not be completed and could not be fully undone either. Check Services and the PHP logs.',
      'php.parche_rama_en_cambio':
        'PHP {rama} is being switched to another version right now. Wait for it to finish and try again.',
      'php.parche_procesos_ilegibles':
        'Could not check whether any PHP processes are running; nothing was changed.',
      'php.parche_espacio_ilegible':
        'Could not check the free disk space; the update was not prepared.',
      'xdebug.launch_invalido':
        'The project .vscode/launch.json cannot be parsed; nothing was changed.',
      'xdebug.launch_no_seguro':
        'The .vscode folder or its launch.json is a link or something else: nothing is written there.',
      'xdebug.sin_configurar': 'Set up Xdebug on the site before generating launch.json.',
      'nginx.sitio_no_existe': 'That site no longer exists.',
      'nginx.texto_invalido': 'The vhost text is too long, empty or has control characters.',
      'sitios.config_rechazada': 'Nginx rejected the regenerated configuration: {detalle}',
      'nginx.sintaxis': 'Line {linea}: {detalle}. Nothing was changed.',
      'nginx.directiva_prohibida':
        'Line {linea}: “{directiva}” is not allowed in a site vhost (it could affect other sites or files outside the project). Nothing was changed.',
      'nginx.ruta_fuera':
        'Line {linea}: “{directiva}” points outside the project folder or its logs and certificates. Nothing was changed.',
      'nginx.fuera_de_server':
        'Line {linea}: the full vhost can only have “server” blocks; “{directiva}” is outside them. Nothing was changed.',
      'nginx.dominio_ajeno':
        'Line {linea}: “{nombre}” is not a domain of this site. Add it as a site alias first.',
      'nginx.puerto_ajeno':
        'Line {linea}: the site can only listen on the Nginx ports set in Settings.',
      'nginx.version_no_existe': 'That vhost version is no longer in the history.',
      'nginx.argumento_invalido': 'Invalid argument: {campo}',
      'nginx.destino_interno':
        'Line {linea}: “{directiva}” points to an internal WolfCore Dev service (Adminer, Mailpit, databases, other sites’ PHP…) and would expose it on the network and tunnels. Nothing was changed.',
      'nginx.caido_tras_restaurar':
        'Nginx did not respond again: the previous vhost was restored, but it still does not respond. Check Services and the Nginx log. {salida}',
      'depuracion.puerto_ocupado':
        'Port {puerto} is already in use: dump capture cannot listen. Close the program using it (e.g. a Symfony server:dump).',
      'depuracion.no_iniciado': 'Dump capture is off.',
      'depuracion.tipo_no_soportado': 'Dump capture is for PHP and FastAPI sites.',
      'depuracion.confirmacion': 'Confirm dump capture in the dialog.',
      'depuracion.argumento_invalido': 'Invalid argument: {campo}',
      'depuracion.archivo_fuera_del_sitio':
        'That file is not inside the site folder: it will not be opened in the editor.',
      'contenedores.motor_invalido': 'Unknown container engine.',
      'contenedores.id_invalido': 'The container id is not valid.',
      'contenedores.argumento_invalido': 'Invalid argument: {campo}',
      'contenedores.sin_motor': '{motor} is not installed on this computer.',
      'contenedores.no_responde':
        '{motor} is not responding. Open Docker Desktop or start the Podman machine and try again.',
      'contenedores.remoto':
        'The default {motor} connection points to another computer: WolfCore Dev only uses local engines.',
      'contenedores.no_existe': 'The container no longer exists. Refresh the list.',
      'contenedores.accion_fallo': 'The engine could not do it: {detalle}',
      'contenedores.demasiados_registros':
        'At most {maximo} container logs can be followed at once.',
      'contenedores.sin_confirmar': 'Confirm the action in the dialog.',
      'catalogo.indice_invalido':
        'The {servicio} version index failed validation; the saved list is used instead.',
      'catalogo.sin_huella':
        '{servicio} {version} has no published checksum: confirm the installation in the dialog.',
      'catalogo.huella_debil':
        '{servicio} {version} only has a weak checksum (MD5 or SHA-1): confirm the installation in the dialog.',
      'catalogo.huella_no_coincide': 'The download does not match the published checksum.',
      'catalogo.paquete_invalido':
        'The downloaded package is not safe (paths outside the folder, links or excessive size).',
      'catalogo.extraccion_fallo': 'The downloaded .7z package could not be read or extracted.',
      'runtimes.falta_runtime':
        '{nombre} is not installed for this project: install it from Services.',
      'runtimes.falta_jdk': 'No JDK is installed for this project: install Java from Services.',
      'runtimes.instalacion_incompleta':
        'The {nombre} installation is incomplete: reinstall it from Services.',
      'procesos.escucha_publica':
        'The process listens on {direccion}:{puerto} ({programa}), open to the network. It was stopped: it may only listen on 127.0.0.1.',
      'procesos.escucha_publica_livereload':
        'The process listens on {direccion}:{puerto} ({programa}), open to the network. It was stopped: it may only listen on 127.0.0.1. This is Spring DevTools LiveReload: turn it off with spring.devtools.livereload.enabled=false.',
      'procesos.escucha_publica_inspector':
        'The process listens on {direccion}:{puerto} ({programa}), open to the network. It was stopped: it may only listen on 127.0.0.1. This is the Node inspector: use --inspect=127.0.0.1.',
      'catalogo.redireccion_ajena':
        'The download tried to go to a site that is not allowed ({host}).',
      'catalogo.demasiadas_redirecciones':
        'The download made too many redirects (more than {maximo}).',
      'catalogo.respuesta_grande': 'The server response is too large.',
      'catalogo.version_no_encontrada': 'Version {version} of {servicio} is not in the catalog.',
      'catalogo.huella_no_disponible':
        'Could not get the checksum for {servicio} {version} (offline or the source did not respond). Try again.',
      'catalogo.firma_invalida':
        'The PGP signature of {servicio} {version} is invalid or not published: nothing was installed.',
      'catalogo.firma_no_soportada':
        'The PGP signature of {servicio} {version} uses a format WolfCore Dev does not verify: nothing was installed.',
      'catalogo.clave_desconocida':
        'The signature of {servicio} {version} is from a key that is not among the keys pinned in the app: nothing was installed.',
      'catalogo.firma_vencida':
        'The signature of {servicio} {version} or its key has expired: nothing was installed. Update WolfCore Dev to get current keys.',
      'catalogo.reloj_atrasado':
        "The signature of {servicio} {version} is dated in the future: check this computer's date and time and try again.",
      'acceso_bd.datos_invalidos': 'The database access data is not valid.',
      'acceso_bd.sin_base': "This project's .env does not point to a database.",
      'acceso_bd.motor_no_soportado':
        'phpMyAdmin only opens MySQL and MariaDB databases; use Adminer for PostgreSQL.',
      'acceso_bd.servidor_no_resuelto':
        "This project's database is not on a local WolfCore Dev server.",
      'acceso_bd.no_listo': 'The tool is not ready: install it from Services and turn PHP on.',
      'auditoria.tabla_invalida': 'The table does not exist in that database.',
      'auditoria.columna_invalida':
        'The column does not exist in that table (and the user and hash columns must differ).',
      'auditoria.usuario_no_encontrado': 'No account has that user.',
      'auditoria.usuario_repetido':
        'More than one account has that user: nothing was reset, so the wrong one is not touched.',
      'auditoria.formato_no_soportado':
        'The current hash format cannot be reproduced: nothing was reset.',
      'auditoria.clave_larga':
        'bcrypt only uses the first 72 bytes of the password: choose a shorter one.',
      'auditoria.clave_invalida': 'The new password is not valid.',
      'auditoria.sin_confirmar': 'Confirm that you want to reset this password.',
      'auditoria.respaldo_previo_fallo':
        'Could not save a copy of the database before resetting: nothing was changed.',
      'auditoria.copia_fallo': 'Could not save the copy of the row: nothing was changed.',
      'auditoria.motor_no_soportado': 'The password audit is for MySQL, MariaDB and PostgreSQL.',
      'auditoria.cancelada': 'Audit cancelled.',
      'auditoria.usuario_invalido': 'The user must be between 1 and 256 characters.',
      'auditoria.en_curso': 'An audit is already running: wait for it to finish or cancel it.',
      'auditoria.sin_sitio': 'The project to audit was not found.',
      'recorridos.sin_sitio': 'The walkthrough project was not found.',
      'recorridos.sin_recorrido': 'The walkthrough was not found.',
      'recorridos.invalido': 'The walkthrough is not valid.',
      'recorridos.origen_externo':
        'A walkthrough can only run against a local site, not an external one.',
      'recorridos.en_curso':
        'A walkthrough is already running: wait for it to finish or cancel it.',
      'recorridos.sin_navegador': 'The walkthrough browser is not ready yet.',
      'recorridos.sin_almacen': 'The secrets store is not ready yet.',
      'recorridos.credencial_invalida': 'The test credential name is not valid.',
      'auditoria.base_sistema': 'A system database is not audited: choose a project database.',
      'auditoria.esquema_invalido': 'The schema does not exist in that database.',
      'auditoria.fila_cambio': 'The account changed in the meantime: nothing was reset. Try again.',
      'auditoria.verificacion_fallo':
        'The database did not store the password as expected: the change was undone.',
      'auditoria.columna_corta':
        'The hash column holds {largo} characters and the new hash needs {necesario}: nothing was changed. Widen the column.',
      'auditoria.datos_reales_sin_confirmar':
        'This database has real customer data: resetting a password requires the reinforced confirmation.',
      'instantaneas.id_invalido': 'The snapshot is not valid.',
      'instantaneas.no_encontrada': 'The snapshot was not found; it may have been deleted already.',
      'instantaneas.otra_base':
        'This snapshot belongs to another database: it cannot be applied to this one.',
      'instantaneas.sin_confirmar': 'Confirm that you want to go back to this snapshot.',
      'instantaneas.motor_no_soportado': 'Snapshots are for MySQL, MariaDB and PostgreSQL.',
      'instantaneas.demasiado_grande':
        'The database is larger than {maximo} MB, the most a snapshot holds.',
      'instantaneas.sin_espacio':
        'There is not enough free space for the snapshot: {necesarios} MB are needed and {libres} MB are free.',
      'instantaneas.limite':
        'This database already has {maximo} snapshots: delete one to take another.',
      'instantaneas.tomar_fallo': 'The snapshot could not be taken. The database was not touched.',
      'instantaneas.huella_no_coincide':
        'The snapshot file changed or is damaged: nothing was restored.',
      'instantaneas.respaldo_previo_fallo':
        'The current state of the database could not be saved: nothing was restored.',
      'instantaneas.restauracion_fallo':
        'The snapshot could not be restored. The database went back to how it was. Reason: {detalle}',
      'instantaneas.restauracion_sin_copia':
        'The snapshot could not be restored and the previous state had not been saved: the database may be empty or half restored. Reason: {detalle}',
      'instantaneas.restauracion_sin_revertir':
        'The snapshot could not be restored and the previous state could not be put back. That state is saved in the automatic snapshot {respaldo}: go back to it from Snapshots.',
    },
  },
  instantaneas: {
    abrir: 'Snapshots',
    titulo: (base: string) => `Snapshots of ${base}`,
    ayuda:
      'A snapshot saves the database exactly as it is now. You can go back to it whenever you want: before going back, a snapshot of the current state is saved automatically.',
    ubicacion:
      'They are stored in the WolfCore Dev data folder, readable only by your user. Services and their data are not touched.',
    notaEtiqueta: 'Note (optional)',
    notaMarcador: 'For example: before migrating',
    tomar: 'Take snapshot',
    tomada: 'Snapshot saved',
    cargando: 'Reading snapshots…',
    vacio: 'This database has no snapshots yet.',
    automatica: 'Automatic',
    sinNota: 'No note',
    detalle: (tablas: number, tamano: string) =>
      `${tablas} ${tablas === 1 ? 'table' : 'tables'} · ${tamano}`,
    volver: 'Go back to this snapshot',
    borrar: 'Delete',
    borrada: 'Snapshot moved to the trash',
    papelera: 'Deleted snapshots can be recovered for 7 days from the WolfCore Dev trash.',
    cerrar: 'Close',
    papeleraTitulo: 'Trash',
    papeleraVacia: 'There are no snapshots in the trash.',
    recuperar: 'Recover',
    recuperada: 'Snapshot recovered',
    borradaEl: (fecha: string) => `Deleted on ${fecha}`,
    borrarPregunta: 'Move this snapshot to the trash?',
    borrarSi: 'Move to the trash',
    notaAutomatica: (fecha: string) =>
      `Previous state, saved before going back to the snapshot from ${fecha}`,
    notaAutomaticaSinOrigen: 'Previous state, saved before going back to another snapshot',
    extensionesAviso: (lista: string) =>
      `It has PostgreSQL extensions (${lista}) that are only restored with this computer's fingerprint record.`,
    limites:
      "MySQL and MariaDB snapshots also keep routines, triggers and events. In PostgreSQL it is a compressed dump of a single database: it does not include the server's roles or users. A snapshot that cannot be checked as made on this computer is restored with a user limited to the database, which does not allow views, routines or triggers owned by other users.",
    basesBorradas: 'Snapshots of databases that no longer exist',
    basesBorradasAyuda: 'Choose a database to create it again from its snapshot.',
    dialogoVolver: {
      titulo: (base: string) => `Go back to a snapshot of ${base}`,
      cargando: 'Preparing the preview…',
      base: 'Database',
      instantanea: 'Snapshot',
      ahora: 'Now',
      tamano: 'Size',
      tablas: 'Tables',
      nota: 'Note',
      aviso: (base: string) =>
        `The database ${base} will be completely replaced by this snapshot: anything that changed since then is lost from the database. First, an automatic snapshot of the current state is saved; if anything fails, the database goes back to that state on its own.`,
      pedir: (base: string) => `To confirm, type ${base}`,
      confirmar: 'Go back to this snapshot',
      trabajando: (base: string) =>
        `Restoring ${base}… Do not close the program until it finishes.`,
      hecho: (base: string) => `The database ${base} went back to the snapshot`,
      respaldoPrevio: 'The previous state was saved in the automatic snapshot from',
      advertencias: 'The restore finished with warnings:',
      hechoConAvisos: (base: string) =>
        `The database ${base} went back to the snapshot, with warnings`,
      baseVacia:
        'The database does not exist or is empty: there is nothing to save before going back.',
      sinGuardarTitulo: 'The current state could not be saved',
      sinGuardarTexto:
        'WolfCore Dev could not save the current state of the database before going back. If you continue WITHOUT saving it and the restore fails, the current data in the database is lost.',
      sinGuardarConfirmar: 'I understand the current data in the database will be lost',
      sinGuardarBoton: 'Go back without saving the current state',
    },
  },
  avisoInicio: {
    titulo: 'WolfCore Dev notice',
  },
  tareas: {
    repoEjecutaResumen: 'What is in the repository runs as it is',
    titulo: 'Scheduled tasks',
    resumen: (n: number) => (n === 0 ? 'No tasks' : n === 1 ? '1 task' : `${n} tasks`),
    mostrar: 'Show tasks',
    ocultar: 'Hide',
    cargando: 'Loading tasks',
    errorCargar: 'The tasks could not be loaded',
    soloAbierta:
      'Tasks only run while WolfCore Dev is open. They do not use the Windows Task Scheduler: with the app closed or the computer asleep they do not run, and a missed run is not made up.',
    repoEjecuta:
      'In a trusted project, whatever is inside the repository runs as is: the file the task names, `artisan`, the `package.json` scripts, `.venv`… If they change after a `git pull`, the task will run the new version.',
    vacio:
      'This project has no scheduled tasks. Create one (for example “php artisan schedule:run” every minute in a Laravel project).',
    nueva: 'New task',
    pausada: 'paused',
    enCurso: 'Running…',
    nunca: 'Has not run yet',
    ultima: (f: string) => `Last: ${f}`,
    proxima: (f: string) => `next: ${f}`,
    codigo: (n: number) => `code ${n}`,
    resultadoTitulo: (n: string) => `“${n}”`,
    origen: { usuario: 'written here', 'wolfcore.yml': 'from wolfcore.yml' },
    describir: {
      cadaMinuto: 'Every minute',
      cadaN: (n: number) => `Every ${n} minutes`,
      cadaHora: 'Every hour, on the hour',
      diaria: (h: string) => `Every day at ${h}`,
      laborables: (h: string) => `Monday to Friday at ${h}`,
      personalizada: (e: string) => `Cron ${e}`,
    },
    estado: {
      ok: 'Succeeded',
      fallo: 'Failed',
      tiempo: 'Exceeded the time limit',
      cancelada: 'Cancelled',
      omitida: 'Skipped',
      bloqueada: 'Did not run',
    },
    motivo: {
      aislado:
        'This is a test data folder (WOLFCORE_DATOS): it does not run until you allow tasks for this session.',
      no_confiado: p12En.confianza.tareaNoConfiado,
      receta_cambio: p12En.codigos['tareas.receta_cambio'],
      sin_confirmar:
        'Its command needs confirming: it does not run until you review and confirm it.',
      comando_invalido: 'Its command is not allowed (only php, node, npm run and python).',
      cron_invalida: 'Its schedule is not a valid cron expression.',
      carpeta: 'The project folder does not exist.',
      solapada: 'The previous run was still going: this one was skipped.',
      retraso: 'It was late (the app was suspended): it is not made up.',
      error: 'The program could not be run.',
    },
    acciones: {
      ejecutar: 'Run now',
      editar: 'Edit',
      borrar: 'Delete',
      verRegistro: 'View log',
      revisarConfirmar: 'Review and confirm',
      activar: (n: string) => `Enable the task ${n}`,
    },
    borrar: {
      titulo: (n: string) => `Delete “${n}”?`,
      texto:
        'The task and its history are removed. What it already ran is not undone and the project files are not touched.',
      confirmar: 'Delete',
      hecho: (n: string) => `Task “${n}” deleted.`,
    },
    aislado: {
      titulo: 'Test data folder.',
      texto:
        'With WOLFCORE_DATOS no task runs on its own. Allow them only if you want to try them in this session.',
      permitir: 'Allow in this session',
      confirmarTitulo: 'Allow tasks in this test folder?',
      confirmarTexto:
        'Active tasks of trusted projects will start running until you close the app. The commands are each project’s own and run in its real folder.',
      permitido: 'Tasks allowed in this session.',
    },
    yml: {
      titulo: 'Suggestions from wolfcore.yml',
      texto:
        'The project file suggests these tasks. Nothing runs just because it is written there: review the command and confirm it to adopt it.',
      estado: { nueva: 'New', adoptada: 'Adopted', cambiada: 'Changed' },
      revisar: 'Review and adopt',
      cambiada:
        'The command in wolfcore.yml changed since you adopted it. The project’s task keeps the command you confirmed; adopt the new version if you recognise it.',
      guardarEn: 'Save to wolfcore.yml',
      escribirTitulo: 'Write the task to wolfcore.yml?',
      escribirTexto:
        'The task is added or updated in the project file (the rest is left alone) so it travels with the repository. Whoever clones it will have to confirm it on their computer.',
      escribir: 'Write',
      escrita: 'Task saved to wolfcore.yml.',
    },
    registro: {
      titulo: (n: string) => `Log of “${n}”`,
      historial: 'Latest runs',
      sinHistorial: 'No runs yet.',
      salida: 'Output of the last run',
      sinSalida: 'No output saved.',
      enmascarado: 'Logs hide passwords and keys, have a size limit and rotate on their own.',
      origen: { programada: 'scheduled', manual: 'manual' },
    },
    dialogo: {
      tituloNueva: 'New scheduled task',
      tituloEditar: 'Edit scheduled task',
      tituloAdoptar: 'Adopt the task from wolfcore.yml',
      tituloConfirmar: 'Confirm the task command',
      nombre: 'Name',
      nombrePlaceholder: 'Laravel tasks',
      horario: 'When',
      preset: {
        cadaMinuto: 'Every minute',
        cadaN: 'Every few minutes',
        cadaHora: 'Every hour',
        diaria: 'Every day at a time',
        laborables: 'Monday to Friday at a time',
        personalizada: 'Custom cron expression',
      },
      cadaNOpcion: (n: number) => `Every ${n} minutes`,
      hora: 'Time',
      horaPlaceholder: '03:00',
      horaInvalida: 'Enter a valid time, for example 03:00.',
      expresion: 'Cron expression',
      cronEquivale: 'Cron expression:',
      expresionAyuda:
        '5 fields: minute, hour, day of month, month and day of week (* , - /). At most once a minute.',
      proximas: 'Next runs:',
      comando: 'Command',
      comandoPlaceholder: 'php artisan schedule:run',
      comandoAyuda:
        'Only php, node, npm run and python, with a project file. It runs in the project folder, without a shell and with no code on the command line (-r, -e, -c).',
      comandoFijo:
        'This command has quoted arguments that cannot be written as text: it is kept as is and not edited here (delete it and create another if you need to change it).',
      argumentos: 'It will run with these arguments:',
      comillasSinCerrar: 'A quote is not closed.',
      tiempo: 'Time limit',
      minutos: 'minutes',
      tiempoAyuda:
        'If it takes longer it stops on its own (only that process and what it started).',
      activa: 'Enabled (runs on its own while the app is open)',
      advertencia:
        'By accepting you authorise this exact command: it will run on its own, in this project’s folder, every time it is due. If you change it you will have to confirm it again.',
      revise: 'I reviewed this command and recognise it.',
      guardar: 'Save and confirm the command',
      adoptar: 'Confirm and adopt',
      confirmar: 'Confirm the command',
      guardada: 'Task saved.',
      adoptada: 'Task adopted.',
      confirmada: 'Command confirmed.',
    },
  },
  workspaces: {
    titulo: 'Workspaces',
    descripcion: 'Named sets of databases, services and processes that start and stop together.',
    nuevo: 'New workspace',
    vacio:
      'There are no workspaces yet. Create one, for example “FastAPI bot” with PostgreSQL, Redis, Ollama and your project’s process.',
    elementos: (n: number) => (n === 1 ? '1 item' : `${n} items`),
    sinElementos: 'No items',
    estado: { apagado: 'Stopped', parcial: 'Partly on', encendido: 'Running' },
    acciones: {
      iniciar: 'Start',
      detener: 'Stop',
      editar: 'Edit',
      borrar: 'Delete',
      cerrar: 'Close',
    },
    borrar: {
      titulo: (n: string) => `Delete “${n}”?`,
      texto:
        'Deleting the workspace does not stop or delete anything: it only removes the set. What is running keeps running.',
      confirmar: 'Delete',
      hecho: (n: string) => `Workspace “${n}” deleted.`,
    },
    dialogo: {
      tituloNuevo: 'New workspace',
      tituloEditar: 'Edit workspace',
      nombre: 'Name',
      nombrePlaceholder: 'FastAPI bot',
      nombreVacio: 'Enter a name.',
      aviso:
        'A workspace only stores what to start. It does not open tunnels, does not share on the local network and does not start the processes of a project you do not trust.',
      secciones: {
        instancias: 'Databases',
        servicios: 'Services',
        procesos: 'Project processes',
      },
      sinOpciones: 'There is nothing to choose here.',
      captadorUnico: 'Only one mail catcher at a time: choosing another replaces the previous one.',
      yaNoExisten: (lista: string) => `These no longer exist and will be removed on save: ${lista}`,
      guardar: 'Save',
      guardado: (n: string) => `Workspace “${n}” saved.`,
    },
    resultado: {
      tituloIniciar: (n: string) => `“${n}”: how it ended up after starting`,
      tituloDetener: (n: string) => `“${n}”: how it ended up after stopping`,
      encendido: 'Running',
      apagado: 'Stopped',
      yaEncendido: 'Was already running',
      yaApagado: 'Was already stopped',
      noExiste: 'No longer exists: skipped',
      compartido: 'Still running: another running workspace uses it',
      reemplaza: (otro: string) => `Running; it stopped ${otro}, of the same mail group`,
      fallo: 'Did not start',
      falloApagar: 'Still running',
      ok: (n: string) => `“${n}” is ready.`,
      parcial: (n: string, encendidos: number, total: number) =>
        `“${n}”: ${encendidos} of ${total} are running. Check what did not start.`,
      parcialApagar: (n: string, siguen: number) =>
        `“${n}”: ${siguen} are still running. Check what did not stop.`,
    },
  },
  inicio: {
    titulo: 'Home',
    bienvenida: 'Your development environment at a glance.',
    paneles: {
      prototipo: 'Prototype',
      nota: 'Home in panels, for comparison. The usual Home does not change.',
      verTodo: 'View all',
      proyectosRecientes: 'Recent projects',
      sinProyectos: 'No projects yet.',
      sinServicios: 'No services installed yet.',
      copias: 'Backups',
      avisosRecientes: 'Recent notifications',
      sinAvisos: 'No notifications.',
    },
    tiles: {
      hostsSinRegistrar: (n: number) =>
        n === 1 ? 'domain not registered' : 'domains not registered',
      servicios: 'Services running',
      serviciosDe: (total: number) => `of ${total}`,
      sitios: 'Projects',
      tuneles: 'Active tunnels',
      hosts: 'Pending hosts',
      hostsOk: 'All good',
    },
    hosts: {
      titulo: 'Some domains are missing from the hosts file',
      texto:
        'These domains do not point to your computer yet. To fix it, Windows will ask for administrator permission.',
      corregir: 'Fix',
      reintentarPermiso: 'Retry with permission',
      corregido: 'Hosts file updated',
      fallo: 'Could not update the hosts file',
      verInstrucciones: 'View instructions',
      duplicados:
        'These domains are already in hosts outside the WolfCore Dev block (they are kept):',
      motivos: {
        cancelado: 'Administrator permission was canceled. The hosts file was not changed.',
        tiempo:
          'Nobody answered the administrator prompt in time. The site was saved; the hosts file was not changed. If you still see the Windows prompt, cancel it (it will no longer do anything). Apply the pending entries when you can (one prompt for all).',
        denegado:
          'Windows did not allow writing to the hosts file. An antivirus may be blocking it.',
      } as Record<string, string>,
      modalTitulo: 'Fix hosts manually',
      modalTexto:
        'Open PowerShell as administrator (right-click Start → Terminal (Admin)), paste this command and press Enter.',
    },
    servicios: {
      titulo: 'Services',
      ver: 'View services',
      irA: (nombre: string) => `Go to the ${nombre} service`,
      vacio: 'No services installed yet.',
    },
    tuneles: {
      titulo: 'Active tunnels',
      vacio: 'No tunnels open. You can open one from Projects.',
      sitioDesconocido: 'Unnamed site',
      irA: (nombre: string) => `Go to the ${nombre} project`,
    },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado} (process ${pid})`,
    titulo: 'Services',
    descripcion:
      'Start and stop the web server, PHP, databases and tools. Status updates automatically.',
    grupos: {
      web: 'Web',
      php: 'PHP',
      bd: 'Databases',
      correo: 'Mail',
      ia: 'AI',
      complementos: 'Add-ons',
    },
    gruposAyuda: {
      web: 'Server that handles the .test domains.',
      php: 'One install per version (8.3, 8.4…); each site uses its own.',
      bd: 'Listen on 127.0.0.1 only.',
      correo: 'Catches the emails your projects send, without them reaching the internet.',
      ia: 'Language models on your computer.',
      complementos: 'Programs that go with your services: FTP and database admin tools.',
    },
    puerto: 'Port',
    /** "Start all" with nothing to start. */
    sinParaEncenderTodo:
      'Nothing is pending: Nginx, PHP and your projects’ databases are already on or not installed. Any other service is started with its own “Start” button.',
    /** Strip shown when only external engines exist (D54a). */
    franjaExternos: {
      texto:
        'You have not installed the web server or PHP yet. External engines were detected automatically.',
      accion: 'Install Nginx and PHP',
    },
    externos: {
      titulo: 'Detected on your computer',
      ayuda: 'Another program manages them; WolfCore Dev only shows them.',
    },
    cambiarPuerto: 'Change port',
    cambiarPuertoDe: (nombre: string) => `Change the ${nombre} port`,
    versionesDe: (nombre: string) => `Versions of ${nombre}`,
    instancias: (n: number, encendidas: number) => `${n} instances, ${encendidas} running`,
    usarPuerto: (p: number) => `Use port ${p}`,
    puertoCambiado: (nombre: string, p: number) => `${nombre} now uses port ${p}`,
    conflicto: 'Port in use',
    autoIniciar: 'Start when WolfCore Dev starts',
    autoIniciarActivado: (nombre: string) => `${nombre} will start when WolfCore Dev starts`,
    autoIniciarDesactivado: (nombre: string) =>
      `${nombre} will no longer start when WolfCore Dev starts`,
    puertosWeb: {
      http: 'HTTP port',
      https: 'HTTPS port',
      resumen: 'HTTP {http} · HTTPS {https}',
      cambiar: 'Change ports',
      titulo: 'Ports of {nombre}',
      ayuda:
        'Always on 127.0.0.1: only this computer can see them. 80, 443 and 1024 to 65535 are accepted.',
      ayudaCambio:
        'Saving updates the sites (addresses and HTTPS). If {nombre} is on, it restarts.',
      ocupado:
        'Port {puerto} is being used by {proceso} (PID {pid}). WolfCore Dev does not close it: choose another one.',
      asignado: 'Port {puerto} is already used by {otro} in WolfCore Dev.',
      privilegios:
        'Ports below 1024 need administrator permissions on this system and WolfCore Dev does not ask for them.',
      rango: 'Use 80, 443 or a number between 1024 and 65535.',
      reservado: 'The system has reserved port {puerto}.',
      repetido: 'The HTTP and HTTPS ports cannot be the same.',
      usar: 'Use {puerto}',
      guardar: 'Save and apply',
      hechoNginx: 'Nginx now uses HTTP {http} and HTTPS {https}.',
      hechoApache: 'Apache now uses port {puerto}.',
      direcciones: 'Sites now open with the port, for example {ejemplo}.',
    },
    dialogoPuerto: {
      titulo: (nombre: string) => `${nombre} port`,
      etiqueta: 'New port',
      ayuda:
        'Between 1024 and 65535 and free. If the service is running, it restarts. Update the .env of your projects.',
      rango: 'Use a number between 1024 and 65535',
      igual: 'This is the current port',
      guardar: 'Change port',
    },
    borrarDatos: {
      opcion: 'Delete data',
      titulo: (nombre: string) => `Delete ${nombre} data`,
      copias: (n: number, tam: string) =>
        `${n === 1 ? 'One update copy' : `${n} update copies`} (${tam}) will also be deleted. To keep them, copy them from the data folder first.`,
      /** What is lost, per service. */
      que: {
        mysql: 'all MySQL databases and users',
        mariadb: 'all MariaDB databases and users',
        postgresql: 'all PostgreSQL databases and users',
        redis: 'all keys and data stored in Redis',
        mongodb: 'all MongoDB databases, collections and data',
        mailpit: 'all emails caught by Mailpit',
        smtp4dev: 'all emails caught by smtp4dev',
        inbucket: 'all emails caught by Inbucket',
        papercut: 'all emails caught by Papercut SMTP',
        ollama: 'all models downloaded by Ollama',
        meilisearch: 'all Meilisearch indexes',
      } as Record<string, string>,
      texto: (que: string) =>
        `This deletes ${que}. It cannot be undone. The program stays installed.`,
      generico: (nombre: string) => `all ${nombre} data`,
      pedir: (id: string) => `To confirm, type ${id}`,
      boton: 'Delete data',
      hecho: (nombre: string) => `${nombre} data deleted`,
    },
    ftp: {
      interruptor: 'FTP server',
      redLocal: 'Allow connections from the local network',
      redLocalAyuda:
        'When off, only this computer can connect (127.0.0.1). Each project enables its access in Projects.',
      avisoTitulo: 'Open FTP to the local network',
      avisoTexto:
        'FTP sends users, passwords and files unencrypted. Any computer on your network will be able to try to connect. Only use it on a trusted network.',
      avisoConfirmar: 'Allow',
      redLocalActivada: 'FTP accepts connections from the local network',
      redLocalDesactivada: 'FTP only accepts connections from this computer',
      compartir: {
        enlace: 'Share folder or file…',
        ayuda:
          'FTP is not shared through a tunnel: it is unencrypted and the tunnel only carries HTTP. To publish something on the internet use “Share folder or file” (HTTP, read-only); FTP stays on the local network.',
      },
    },
    composer: {
      nombre: 'Composer',
      detalle: 'PHP dependency manager',
      instalado: 'Installed',
      noInstalado: 'Not installed',
      uso: 'Usage',
      usoTexto: 'composer',
      ayuda: 'Use "Terminal" on a project, or add WolfCore Dev to the PATH in Settings.',
      instaladoOk: 'Composer installed',
      sinPhp: 'Install PHP first',
      actualizado: (v: string) => `Composer updated: ${v}`,
    },
    adminer: {
      nombre: 'Adminer',
      detalle: 'Web database manager',
      direccion: 'Address',
      disponible: 'Ready',
      noInstalado: 'Not installed',
      sinPhp: 'PHP missing',
      abrir: 'Open Adminer',
      instaladoOk: 'Adminer installed',
    },
    phpmyadmin: {
      nombre: 'phpMyAdmin',
      detalle: 'MySQL and MariaDB web manager',
      direccion: 'Address',
      disponible: 'Ready',
      noInstalado: 'Not installed',
      sinPhp: 'PHP missing',
      abrirDesdeProyecto: "Opens from each project's card, already signed in.",
      faltaExtension: (ext: string, rama: string) =>
        `PHP ${rama} does not have the ${ext} extension enabled. Restart PHP or enable it in its php.ini.`,
      phpFueraDeRango: (rama: string) =>
        `phpMyAdmin declares support up to PHP 8.3 and PHP ${rama} is in use: it may show errors. Turn on a PHP version from 7.2 to 8.3 if something fails.`,
      instalarPrimero: 'Install phpMyAdmin to use it.',
      encenderPhp: 'Turn PHP on to use phpMyAdmin.',
      instaladoOk: 'phpMyAdmin installed',
    },
    puertos: 'Ports',
    pid: 'PID',
    sinVersion: 'no version',
    datosConexion: 'Connection details',
    avisoPanel:
      'The panel stores in this browser the key you paste into it. Use it in a private window or clear the site data when you finish, and do not use it in a shared browser.',
    abrirPanel: 'Open web panel',
    sinPuertos: '—',
    terminado: 'Finished without errors',
    externo: 'Managed outside WolfCore Dev',
    verDetalle: 'View error details',
    vacioTitulo: 'No services yet',
    vacio:
      'No services installed yet. Start with Nginx and PHP for your sites, or with a database.',
    irAInstalar: 'Go to install',
  },
  bd: {
    descripcion:
      'Create, back up and restore your project databases. Servers listen on 127.0.0.1 only.',
    motores: {
      mysql: 'MySQL',
      mariadb: 'MariaDB',
      postgresql: 'PostgreSQL',
      mongodb: 'MongoDB',
    } as Record<string, string>,
    nueva: 'New database',
    restaurar: 'Restore into a new database…',
    importar: 'Import from another server',
    soloSql: 'Available for MySQL, MariaDB and PostgreSQL',
    enCursoAyuda: 'Wait for the current operation to finish',
    encenderPrimero: (motor: string) => `Start ${motor} first`,
    cargando: 'Loading databases…',
    recargar: 'Reload the list',
    vacioTitulo: 'No database server installed',
    vacio: 'Install MySQL, MariaDB, PostgreSQL or MongoDB from Services to manage your databases.',
    irAServicios: 'Go to Services',
    apagado: {
      titulo: (motor: string) => `${motor} is stopped`,
      texto: (motor: string) => `Start ${motor} to view and manage its databases.`,
      iniciando: (motor: string) => `${motor} is starting…`,
      error: (motor: string) => `${motor} failed to start`,
      encender: (motor: string) => `Start ${motor}`,
      verServicios: 'View in Services',
    },
    errorLista: 'Could not read the database list',
    sinBases: 'This server has no databases of its own yet.',
    total: (n: number) => plural(n, 'database', 'databases'),
    columnas: { nombre: 'Database', tamano: 'Size', acciones: 'Actions' },
    acciones: {
      respaldar: 'Back up',
      restaurarAqui: 'Restore over this database…',
      adminer: 'Open in Adminer',
      conexion: 'Connection details',
      vector: 'Enable vector',
      carpetaServidor: 'Open the server data folder…',
      borrar: 'Delete',
      de: (accion: string, base: string) => `${accion}: ${base}`,
    },
    carpetaDatos: {
      titulo: 'Server data folder',
      texto:
        'These are the database engine’s internal files. Do not edit or move them: the server could fail to start. To copy a database, use “Back up”.',
      boton: 'Open the folder',
    },
    adminerNoDisponible: 'Install Adminer and PHP in Services to open it',
    vectorSinInstalar: 'Install pgvector below to enable it on a database',
    vectorActivado: (base: string) => `Vector enabled on ${base}`,
    formatos: {
      sql: 'Plain SQL',
      pgdump: 'PostgreSQL backup (pg_dump, custom format)',
      gz: 'Compressed SQL (.gz)',
      zip: '.zip archive (extracted before restoring)',
      rar: '.rar archive (extraction attempted with Windows)',
      '7z': '.7z archive (extraction attempted with Windows)',
      desconocido: 'Unrecognized format',
    } as Record<string, string>,
    formatoDesconocido:
      'The format is not recognized. If it is a compressed archive, extract it and choose the .sql or .dump file inside.',
    formatoIncompatible: 'This file is a PostgreSQL backup: restore it in the PostgreSQL tab.',
    nombre: {
      etiqueta: 'Database name',
      vacio: 'Enter a name',
      largo: 'The name is too long',
      caracteres: {
        mysql: 'Use only letters, numbers and underscores',
        mariadb: 'Use only letters, numbers and underscores',
        postgresql: 'Use lowercase letters, numbers and underscores',
        mongodb: 'Use only letters, numbers, hyphens and underscores',
      } as Record<string, string>,
      inicio: 'In PostgreSQL the name cannot start with a number',
    },
    reemplazo: {
      titulo: (base: string) => `The ${base} database already has tables`,
      texto: (base: string) =>
        `If you continue, the current ${base} database will be COMPLETELY REPLACED. An automatic backup is saved first; then the database is dropped and recreated with the new content.`,
      donde: 'The backup is saved in',
      carpetaPorDefecto: 'Documentos\\WolfCore Dev\\Respaldos',
      otraBase:
        'If you do not want to replace it, go back and choose another name: a new database will be created.',
      pedir: (base: string) => `To confirm, type ${base}`,
      volver: 'Back',
      confirmar: 'Replace database',
    },
    resultado: {
      restaurada: (base: string) => `Database ${base} restored`,
      importada: (base: string) => `Database ${base} imported`,
      respaldada: (base: string) => `Backup of ${base} saved`,
      archivo: 'File',
      respaldoPrevio: 'Backup of the previous database',
      advertencias: (n: number) => plural(n, 'warning', 'warnings'),
      advertenciasAyuda:
        'The operation finished. Review these warnings; they are usually roles or permissions that do not exist on this computer.',
      fallo: {
        restaurar: 'Could not restore',
        importar: 'Could not import',
        respaldar: 'Could not back up',
      } as Record<string, string>,
      trasReemplazo: 'The original database was replaced and the restore did not finish',
      trasReemplazoAyuda:
        'Your previous data is in the backup shown. You can restore it with "Restore backup".',
    },
    progreso: {
      titulo: 'Log',
      corriendo: {
        restaurar: (base: string) => `Restoring ${base}…`,
        importar: (base: string) => `Importing ${base}…`,
        respaldar: (base: string) => `Backing up ${base}…`,
      } as Record<string, (base: string) => string>,
      vacio: 'Waiting for tool output…',
      limitado: (n: number) => `Showing the last ${n} lines.`,
      noCierre:
        'Do not close the program until it finishes. You can leave this screen and come back: you will see the result here.',
      otraEnCurso: 'An operation is already in progress; wait for it to finish.',
      ver: 'View details',
      descartar: 'Dismiss',
    },
    dialogoRestaurar: {
      titulo: (motor: string) => `Restore backup to ${motor}`,
      confianza: 'Only restore trusted backups: a backup can run actions on the server.',
      archivo: 'Backup file',
      elegir: 'Choose file…',
      cambiar: 'Change',
      sinArchivo: 'No file chosen',
      formato: 'Detected format',
      detectando: 'Detecting format…',
      destino: 'Target database',
      destinoAyuda:
        'If it does not exist, it is created. If it exists and is empty, it is used. If it has tables, you will be asked to confirm.',
      restaurar: 'Restore',
    },
    dialogoImportar: {
      titulo: (motor: string) => `Import into ${motor} from another server`,
      soloLectura:
        'The source server is only read: its database is copied to this computer and the source is not modified.',
      detectado: (puerto: number) =>
        `Another server was detected on port ${puerto} (for example, FlyEnv's).`,
      origen: 'Source server',
      host: 'Host',
      puerto: 'Port',
      usuario: 'User',
      clave: 'Password',
      claveAyuda: 'Used only for this copy and not saved.',
      baseOrigen: 'Source database',
      destino: 'Target database on this computer',
      destinoAyuda:
        'If it does not exist, it is created. If it has tables, you will be asked to confirm before replacing it.',
      faltaHost: 'Enter the host',
      faltaPuerto: 'Use a port between 1 and 65535',
      faltaUsuario: 'Enter the user',
      faltaBase: 'Enter the source database',
      importar: 'Import',
    },
    dialogoNueva: {
      titulo: (motor: string) => `New database in ${motor}`,
      codificacion: 'Encoding',
      codificacionValor: {
        mysql: 'utf8mb4 (supports emojis and all accents)',
        mariadb: 'utf8mb4 (supports emojis and all accents)',
        postgresql: 'UTF8',
        mongodb: 'UTF-8',
      } as Record<string, string>,
      usuarioPropio: 'Create a dedicated user for this database',
      usuarioPropioAyuda: 'Optional. Otherwise, your projects use the server admin user.',
      usuario: 'User',
      clave: 'Password',
      faltaClave: 'Enter a password',
      crear: 'Create database',
      creada: (base: string) => `Database ${base} created`,
      mongo: 'In MongoDB the database is created with an initial collection (_pel_init).',
      cambiarClave: 'Change the password',
      cambiarClaveTitulo: (u: string) => `User ${u} already exists with another password`,
      cambiarClaveTexto: (u: string) =>
        `If you change the password of ${u}, projects already using it will stop connecting until you update their .env. Normally you would use the current password. Change it anyway?`,
    },
    dialogoBorrar: {
      titulo: (base: string) => `Delete the ${base} database?`,
      texto: (base: string, motor: string) =>
        `This deletes the ${base} database from ${motor} and all its data. It cannot be undone. If you need it, back it up first.`,
      pedir: (base: string) => `To confirm, type ${base}`,
      boton: 'Delete database',
      hecho: (base: string) => `Database ${base} deleted`,
    },
    dialogoRespaldar: {
      titulo: (base: string) => `Back up ${base}`,
      destino: 'It will be saved in',
      porDefecto: 'Documentos\\WolfCore Dev\\Respaldos (default folder)',
      porDefectoEn: (carpeta: string) => `${carpeta} (default folder)`,
      cambiar: 'Choose another folder…',
      porDefectoVolver: 'Use the default folder',
      formato: {
        mysql: '.sql file (mysqldump with routines and triggers)',
        mariadb: '.sql file (mysqldump with routines and triggers)',
        postgresql: '.dump file (pg_dump, custom format)',
      } as Record<string, string>,
      boton: 'Back up',
    },
    dialogoConexion: {
      tituloServicio: 'Connection to Meilisearch',
      notaMeilisearch:
        'To use it in a project: Variables (.env) → Add a block → Meilisearch. A preview with the key masked is shown and confirmation is required. The key only belongs to this computer.',
      sitio: 'Project',
      sitioAyuda:
        "The site's .env is read to use the variables it already has (for example, CodeIgniter 4). Its content is not shown or copied.",
      generico: 'Generic (Laravel format)',
      titulo: (base: string) => `Connection to ${base}`,
      host: 'Host',
      puerto: 'Port',
      usuario: 'User',
      clave: 'Password',
      base: 'Database',
      sinClave: 'No password (listens on 127.0.0.1 only)',
      mostrar: 'Show password',
      ocultar: 'Hide password',
      copiarDato: (dato: string) => `Copy ${dato}`,
      env: 'Block for the .env file',
      envAyuda: "Paste it into your project's .env. WolfCore Dev does not write to your projects.",
      copiarEnv: 'Copy block',
      cargando: 'Reading connection details…',
    },
    pgvector: {
      ayuda:
        'pgvector lets you store and search "vectors" (lists of numbers that represent the meaning of a text or an image), which is useful for AI-powered search. In PostgreSQL it is enabled database by database because each database has its own extensions.',
      variasBoton: 'Enable on several databases',
      variasTitulo: 'Enable pgvector on several databases',
      variasTexto:
        'Choose the databases of this instance where the extension should be created. Databases that already have it stay as they are.',
      truncado: 'Only the first 200 databases are shown: there are more than fit in one operation.',
      variasVacio: 'This instance has no databases yet.',
      seleccionarTodas: 'Select all',
      quitarSeleccion: 'Clear selection',
      yaLaTiene: 'Already enabled',
      datosReales: 'Real data',
      variasConfirmarTitulo: 'Confirm activation',
      variasConfirmarTexto: (n: number) =>
        `The pgvector extension will be created in the selected databases (${n}). No data is deleted or changed.`,
      variasActivar: (n: number) => `Enable on the selected databases (${n})`,
      informeTitulo: 'Result per database',
      estados: {
        activada: 'Enabled',
        yaEstaba: 'Was already enabled',
        error: 'Error',
        quitada: 'Removed',
        requiereAviso: 'Not touched: real data',
      },
      motivos: {
        dependencias: 'Objects are using the extension',
        sistema: 'It is a system database',
        nombreNoValido:
          'Its name is not valid for WolfCore Dev (lowercase letters, numbers and underscore only)',
        sinPgvector: 'pgvector is not installed',
        noExiste: 'The database no longer exists',
        permiso: 'Permission denied',
        conexion: 'The connection to PostgreSQL was lost',
        enUso: 'The database is in use',
        otro: 'PostgreSQL rejected the operation',
      },
      realesTexto: (n: number) =>
        `${n} of the selected databases hold real data and were not touched. If you also want to enable pgvector on them, confirm it explicitly. The extension does not delete data, but a recent backup is advisable.`,
      realesBoton: 'Also enable on the databases with real data',
      cerrar: 'Close',
      plantilla: {
        titulo: 'New databases',
        explicacion:
          'Creates the extension in template1, the PostgreSQL template: databases created afterwards will have it; existing ones do not change.',
        estadoSi: 'Enabled: new databases will include pgvector',
        noSePudo: 'Could not be checked',
        estadoNo: 'Not enabled: new databases do not include pgvector',
        activar: 'Also enable on new databases',
        quitar: 'Remove from new databases',
        confirmarActivarTitulo: 'Enable pgvector on new databases',
        confirmarActivarTexto:
          'The extension will be created in template1. Databases you create from now on will have it; existing ones do not change. You can remove it at any time.',
        confirmarQuitarTitulo: 'Remove pgvector from new databases',
        confirmarQuitarTexto:
          'The extension will be removed from template1. New databases will no longer have it; databases already using it do not change.',
        activadaOk: 'pgvector enabled on new databases',
        quitadaOk: 'pgvector removed from new databases',
        yaEstaba: 'No changes: it was already like that',
      },
      errorBases: 'Could not read the state of the databases',
      titulo: 'pgvector',
      enCurso: 'A pgvector installation is already in progress.',
      descripcion:
        'Similarity search (embeddings) inside PostgreSQL. Built from the official source code.',
      instalado: (v: string | null) => (v ? `Installed (version ${v})` : 'Installed'),
      noInstalado: 'Not installed',
      herramientas: 'Build tools',
      herramientasSi: 'Ready',
      herramientasNo: 'Missing',
      instalar: 'Install pgvector',
      reinstalar: 'Rebuild',
      instalarHerramientas: 'Install build tools',
      dialogoHerramientasTitulo: 'Install build tools',
      dialogoHerramientas:
        'Building pgvector requires the Visual Studio Build Tools. About 6 GB will be downloaded and Windows will ask for administrator permission. It can take a while; keep WolfCore Dev open.',
      dialogoCompilarTitulo: 'Build and install pgvector',
      dialogoCompilar:
        'The official pgvector source code is downloaded, built and installed into your PostgreSQL. PostgreSQL stops for a few seconds while the extension is copied and then starts again.',
      continuar: 'Continue',
      instalando: 'Installing build tools…',
      compilando: 'Building pgvector…',
      herramientasOk: 'Build tools installed',
      instaladoOk: (v: string) => `pgvector ${v} installed`,
      sinWinget:
        'This computer does not have winget. Install "Build Tools for Visual Studio 2022" from visualstudio.microsoft.com with the "Desktop development with C++" workload and try again.',
      falloHerramientas: 'Could not install the build tools',
      activarAyuda: 'Then use "Enable vector" on each database that needs it.',
      errorEstado: 'Could not read the pgvector status',
    },
  },
  instalar: {
    catalogoFijo: 'Offline: list bundled with WolfCore Dev; newer versions may be missing.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Offline: list saved less than 1 h ago; newer versions may be missing.'
        : `Offline: list saved ${h} h ago; newer versions may be missing.`,
    titulo: 'Install',
    descripcion:
      'Download official versions. Each file is verified against its SHA-256 hash before use.',
    servicios: {
      apache: { nombre: 'Apache', detalle: 'Web server with .htaccess (apachelounge.com)' },
      nginx: { nombre: 'Nginx', detalle: 'Web server (nginx.org)' },
      php: { nombre: 'PHP', detalle: 'NTS x64 (windows.php.net)' },
      cloudflared: { nombre: 'cloudflared', detalle: 'Public tunnels (Cloudflare)' },
      ngrok: { nombre: 'ngrok', detalle: 'Public tunnels with your account (ngrok)' },
      mysql: { nombre: 'MySQL', detalle: 'Database, 8.4 LTS (dev.mysql.com)' },
      mariadb: { nombre: 'MariaDB', detalle: 'Database, 11.4 LTS (mariadb.org)' },
      postgresql: { nombre: 'PostgreSQL', detalle: 'Database (enterprisedb.com)' },
      redis: { nombre: 'Redis', detalle: 'In-memory cache and queues (redis-windows)' },
      mongodb: { nombre: 'MongoDB', detalle: 'Document database (mongodb.com)' },
      mongosh: { nombre: 'mongosh', detalle: 'MongoDB shell (mongodb.com)' },
      mailpit: { nombre: 'Mailpit', detalle: 'Test mail (github.com/axllent)' },
      smtp4dev: { nombre: 'smtp4dev', detalle: 'Test mail (github.com/smtp4dev)' },
      inbucket: { nombre: 'Inbucket', detalle: 'Test mail (github.com/inbucket)' },
      papercut: { nombre: 'Papercut SMTP', detalle: 'Test mail (github.com/ChangemakerStudios)' },
      ollama: { nombre: 'Ollama', detalle: 'Local AI (ollama.com)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Search for Laravel Scout (github.com/meilisearch)',
      },
      composer: { nombre: 'Composer', detalle: 'PHP dependencies (getcomposer.org)' },
      adminer: { nombre: 'Adminer', detalle: 'Web database manager' },
      phpmyadmin: { nombre: 'phpMyAdmin', detalle: 'MySQL web manager (phpmyadmin.net)' },
    },
    grupos: {
      web: 'Web and PHP',
      bd: 'Databases',
      otros: 'Mail, AI and tunnels',
    },
    instalados: 'Installed',
    ninguno: 'No version installed',
    elegir: 'Choose a version',
    buscando: 'Looking for versions…',
    sinVersiones: 'No versions found',
    rama: (rama: string) => rama,
    yaInstalada: 'already installed',
    ngrokCuenta: {
      titulo: 'Connect your ngrok account',
      intro: 'ngrok needs your account authtoken to open tunnels.',
      paso1: 'Sign in to the ngrok dashboard and copy your authtoken.',
      abrirPanel: 'Open the ngrok dashboard',
      paso2: 'Paste it into this field.',
      etiqueta: 'ngrok authtoken',
      marcador: 'Paste the authtoken here',
      paso3: 'Save it: it is stored encrypted on this computer.',
      guardar: 'Save the authtoken',
      borrar: 'Delete the authtoken',
      guardado: (f: string) => `Authtoken saved (ends in ${f}).`,
      sinGuardar: 'No authtoken saved yet.',
      nota: 'WolfCore Dev hands it to ngrok only through the NGROK_AUTHTOKEN environment variable of the tunnel process, together with a configuration of its own inside your data folder. It never writes to your user ngrok.yml and never uses the command line.',
    },
    fases: {
      descargando: 'Downloading',
      verificando: 'Verifying SHA-256',
      extrayendo: 'Extracting',
      compilando: 'Building',
      listo: 'Installed',
      error: 'Installation failed',
    },
    exito: (nombre: string, version: string) => `${nombre} ${version} installed`,
    respaldoVersion: (nombre: string, instalada: string, pedida: string) =>
      `Installed ${nombre} ${instalada}: ${pedida} isn't available to download yet`,
  },
  sitios: {
    titulo: 'Sites',
    descripcion: 'Each site is a folder served by Nginx on its own .test domain.',
    nuevo: 'New site',
    buscar: 'Search by name or domain',
    sinResultados: (q: string) => `No site matches "${q}".`,
    vacioTitulo: 'No sites yet',
    vacio:
      'Choose a project folder and WolfCore Dev detects whether it is Laravel, CodeIgniter or static.',
    agregar: 'Add site',
    total: (n: number) => plural(n, 'site', 'sites'),
    abrirSitio: (dominio: string) => `Open ${dominio} in the browser`,
    carpeta: 'Folder',
    abrirCarpeta: 'Open the project folder',
    alias: (n: number) => `+${plural(n, 'alias', 'aliases')}`,
    tipos: {
      laravel: 'Laravel',
      codeigniter3: 'CodeIgniter 3',
      estatico: 'Static',
      proxy: 'Proxy (local port)',
      personalizado: 'Custom',
      codeigniter4: 'CodeIgniter 4',
      wordpress: 'WordPress',
      fastapi: 'FastAPI (local port)',
      node: 'Node / Vite (local port)',
      rails: 'Rails (local port)',
      springboot: 'Spring Boot (local port)',
      aspnet: 'ASP.NET Core (local port)',
      go: 'Go (local port)',
      rust: 'Rust (local port)',
      bun: 'Bun (local port)',
      deno: 'Deno (local port)',
    } as Record<string, string>,
    tiposCortos: {
      laravel: 'Laravel',
      codeigniter3: 'CI3',
      estatico: 'Static',
      proxy: 'Proxy',
      personalizado: 'PHP',
      codeigniter4: 'CI4',
      wordpress: 'WP',
      fastapi: 'FastAPI',
      node: 'Node',
      rails: 'Rails',
      springboot: 'Spring Boot',
      aspnet: 'ASP.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
    } as Record<string, string>,
    php: (v: string) => `PHP ${v}`,
    puerto: (p: number) => `→ :${p}`,
    datosReales: 'Real data',
    datosRealesAyuda: 'Contains real customer data: be careful when publishing it.',
    faltaHosts: 'Missing from hosts',
    faltaHostsAyuda: (dominios: string) =>
      `${dominios} does not point to this computer yet. Fix the hosts file using the notice above.`,
    estado: {
      enLinea: 'Online',
      faltaHosts: 'Missing from hosts',
      iniciando: 'Nginx starting…',
      errorNginx: 'Nginx error',
      nginxExterno: 'External Nginx',
      nginxApagado: 'Nginx stopped',
    },
    borrar: {
      titulo: (nombre: string) => `Delete the site ${nombre}?`,
      texto: 'The project folder is not touched.',
      hecho: (nombre: string) => `Site ${nombre} deleted`,
      nginxFallo: 'The site was deleted, but Nginx did not accept the new configuration',
    },
  },
  formSitio: {
    tituloNuevo: 'New site',
    tituloEditar: 'Edit site',
    tituloDuplicar: 'Duplicate site',
    paso: 'Start with the project folder',
    pasoAyuda:
      'The project type, PHP version and a suggested domain are detected. You can change everything afterwards.',
    elegirCarpeta: 'Choose folder',
    cambiarCarpeta: 'Change',
    detectando: 'Analyzing the project…',
    detectado: (tipo: string) => `Detected: ${tipo}`,
    sinDeteccionAlEditar: 'Automatic detection only applies when creating; check the type and PHP.',
    nombre: 'Name',
    nombreAyuda: 'Only used to recognize it in the list.',
    nombreCopia: (nombre: string) => `${nombre} (copy)`,
    duplicarProxy:
      'The copy points to the same local port as the original and does not copy its processes: change the port or add its own process.',
    dominio: 'Domain',
    dominioPlaceholder: 'my-project',
    alias: 'Aliases',
    aliasAyuda: 'Other .test domains that open the same site. Type one and press Enter.',
    aliasAgregar: 'Add alias',
    carpeta: 'Project folder',
    tipo: 'Project type',
    php: 'PHP version',
    phpElegir: 'Choose a version',
    phpNinguno: 'No PHP version is installed.',
    phpInstalar: 'Install PHP',
    phpNoInstalada: (pedida: string, elegida: string) =>
      `The project requires PHP ${pedida}, which is not installed. PHP ${elegida} was selected.`,
    puertoProxy: 'Local port',
    puertoProxyAyuda:
      'Nginx will forward requests to http://127.0.0.1:<port> (for example, Vite or Node).',
    urlBaseVar: 'Base URL variable',
    urlBaseVarAyuda:
      'When a tunnel opens, the public link is written to this .env variable, and it is restored when the tunnel closes.',
    urlBaseVarNinguna: 'None (do not touch the .env)',
    datosReales: 'Has real customer data',
    datosRealesAyuda:
      'It is flagged in the list and confirmation is required before publishing it with a tunnel.',
    avanzado: 'Advanced',
    reglasExtra: 'Extra Nginx rules',
    reglasExtraAyuda:
      'Inserted inside the server block (security headers, custom deny rules…). Validated with nginx -t on save.',
    reglasExtraEjemplo: 'add_header X-Frame-Options "SAMEORIGIN";',
    nota: 'Note',
    notaPlaceholder: 'Something you want to remember about this site',
    guardar: 'Save site',
    guardado: (nombre: string) => `Site ${nombre} saved`,
    errorGuardar: 'Could not save the site',
    nginxFallo: 'The site was saved, but Nginx rejected the configuration',
    nginxFalloAyuda:
      'The previous Nginx configuration was restored. Check the extra rules and save again.',
    errores: {
      carpeta: 'Choose the project folder',
      sufijo: 'The domain must end in .test',
      caracteres: 'Use only letters, numbers, hyphens and dots',
      aliasIgualDominio: (d: string) => `The alias ${d} is the same as the site domain`,
      aliasRepetido: (d: string) => `The alias ${d} is repeated`,
      ocupado: (d: string) => `A site with the domain ${d} already exists`,
      puertoFalta: 'A proxy site needs a port',
      puertoRango: 'The port must be between 1 and 65535',
      php: 'Select a PHP version for this site',
      urlBaseVar: 'Use letters, numbers and underscores (for example, APP_URL)',
    },
  },
  tunel: {
    datosReales: 'Has customer data: never published',
    tokenCambiar: 'Change',
    tokenGuardadoOk: 'Token saved on this computer (encrypted).',
    guardarSinToken: 'The token is missing: paste it to be able to save.',
    guardarSinCuenta: 'Connect your Cloudflare account to be able to save.',
    sinAtar: 'Not tied',
    sinAtarAyuda:
      'This tunnel could not be tied to WolfCore Dev closing: if the app crashes, it may stay open. It is closed on its own the next time the app starts.',
    interruptor: (dominio: string) => `Public tunnel for ${dominio}`,
    etiqueta: 'Tunnel',
    apagadoAyuda: 'Share this site with a temporary public link.',
    abriendo: 'Opening tunnel…',
    cerrando: 'Closing tunnel…',
    error: 'The tunnel failed',
    sinNginx: 'Start Nginx first',
    sinCloudflared: 'Install cloudflared in Services',
    sinConfianza: p12En.confianza.tunel,
    abrirUrl: 'Open the public link',
    copiarUrl: 'Copy the public link',
    verQr: 'Show the QR code of the link',
    qrTitulo: 'Public link of this site',
    renovar: 'Renew (new link)',
    cerrar: 'Close tunnel',
    confirmarTitulo: 'Publish a site with real data',
    confirmarRealesTexto: (dominio: string, destino: string) =>
      `${dominio} has real customer data and would be published on the internet with ${destino}: anyone with the link can see it while it stays open. Publish?`,
    confirmarExposeTexto: (dominio: string) =>
      `${dominio} will be published on the internet with Expose: anyone with the link can get in while it stays open. Also, the Expose request inspector is visible to every device on your local network. Publish?`,
    compartir: 'Share',
    confirmar: 'Publish',
    confirmarPublicoTitulo: 'Publish the site on the internet',
    confirmarPublicoTexto: (dominio: string) =>
      `A public Cloudflare tunnel will be opened for ${dominio}: anyone with the link can access it while it stays open. Publish?`,
    opciones: 'Tunnel options',
    abrirAlIniciar: 'Open on startup',
    abrirAlIniciarAyuda:
      'Reopens this tunnel when WolfCore Dev starts, on the same domain, and retries it if it drops. Named tunnels only.',
    abrirAlIniciarConfirmTitulo: 'Open this tunnel on startup?',
    abrirAlIniciarConfirmTexto: (dominio: string) =>
      `${dominio} will be published to the internet every time you open WolfCore Dev, without asking again, until you turn this off here. Continue?`,
    abrirAlIniciarConfirmar: 'Yes, open on startup',
    abrirAlIniciarOk: 'It will open on startup.',
    abrirAlIniciarApagadoOk: 'It will no longer open on startup.',
    reintentoLento: 'Couldn’t reopen; retrying every 5 minutes.',
    reintentoRapido: 'Couldn’t reopen; retrying…',
    reintentarAhora: 'Retry now',
    opcionesDe: (dominio: string) => `Tunnel options for ${dominio}`,
    proveedor: 'Provider',
    proveedorRapido: 'Quick (no account)',
    proveedorRapidoAyuda: 'A trycloudflare.com link that changes every time it is opened.',
    proveedorNombre: 'Named (your domain)',
    proveedorNombreAyuda:
      'A fixed link on one of your Cloudflare domains. Needs a Cloudflare account.',
    cuentaConectada: 'Cloudflare account connected.',
    cuentaSinConectar: 'No Cloudflare account is connected yet.',
    conectar: 'Connect to Cloudflare',
    conectando: 'Waiting for authorization in your browser…',
    conectarAyuda:
      'Your browser opens so you can authorize WolfCore Dev on your account. The certificate stays only in your data folder.',
    autorizacion: 'Cloudflare authorization',
    abrirAutorizacion: 'Open the authorization page',
    copiarAutorizacion: 'Copy the authorization link',
    cancelarConexion: 'Cancel',
    recrear: 'Recreate the tunnel',
    olvidar: 'Forget the tunnel',
    recrearTitulo: 'Recreate the tunnel',
    recrearTexto: (n: string) =>
      `Tunnel “${n}” will be deleted in Cloudflare and a new one created with the same name. Sites using it are closed.`,
    olvidarTitulo: 'Forget the tunnel',
    olvidarTexto: (n: string) =>
      `Tunnel “${n}” will be deleted in Cloudflare along with its saved credential. Sites using it go back to the quick tunnel.`,
    olvidarAqui: 'Forget only here',
    olvidarAquiTitulo: 'Forget the tunnel on this computer only',
    olvidarAquiTexto: (n: string) =>
      `The saved credential of tunnel “${n}” will be deleted on this computer; the tunnel will keep existing in Cloudflare. Sites using it go back to the quick tunnel.`,
    desconectar: 'Disconnect',
    nombreTunel: 'Tunnel name',
    nombreTunelAyuda: 'Lowercase letters, numbers and hyphens.',
    dominioPublico: 'Public domain',
    dominioPublicoAyuda: 'A subdomain of one of your Cloudflare domains, e.g. demo.mydomain.com.',
    crear: 'Create and route',
    guardadoNombre: 'Named tunnel ready. You will be asked to confirm when opening it.',
    guardadoRapido: 'This site uses the quick tunnel again.',
    cambiarCierra: 'Changing the provider closes this site’s open tunnel.',
    usarRapido: 'Use the quick tunnel',
    nombreActual: (nombre: string, dominio: string) => `Tunnel “${nombre}” on ${dominio}`,
    confirmarPublicoNombreTexto: (dominio: string, publico: string) =>
      `${dominio} will be published at ${publico} through a Cloudflare tunnel: anyone with the link can access it while it stays open. Publish?`,
    proveedorNgrokAyuda:
      'With your ngrok account. Needs the ngrok program already installed on this computer.',
    proveedorExposeAyuda:
      'With your Expose account. Needs Expose already installed on this computer; on Windows it only works with expose.phar. Its inspector is visible on the local network, so it is not used with sites that have real data.',
    proveedorTailscaleAyuda:
      'Through your private Tailscale network. Needs Tailscale installed and signed in.',
    tokenGuardado: (f: string) => `Token saved (ends in ${f}).`,
    tokenSinGuardar: 'No token saved yet.',
    tokenNgrok: 'ngrok token',
    tokenExpose: 'Expose token',
    tokenAyuda:
      'It is stored encrypted on this computer and only handed to the program when the tunnel opens; it is never shown.',
    tokenPlaceholder: 'Paste the token here',
    guardarToken: 'Save the token',
    borrarToken: 'Delete the token',
    usarProveedor: 'Use this provider',
    guardadoProveedor: 'Provider saved. Opening the tunnel will ask for confirmation.',
    ngrokAyuda:
      'Install ngrok from Services (official download with its SHA-256 checksum verified) or use the one already on this computer. The authtoken is also saved there, under “Connect your ngrok account”. Its global configuration is not touched.',
    exposeAyudaInstalacion:
      'Expose must already be installed or have its expose.phar in the bin/expose folder of the WolfCore Dev data (on Windows it only works with the phar; there is no download with a checksum). Its request inspector is visible on the whole local network, so it is not used with sites that have real data. Its global configuration is not touched.',
    tailscaleAlcance: 'How far it reaches',
    tailscaleServe: 'Serve: your tailnet only',
    tailscaleServeAyuda:
      'Only the devices on your Tailscale network. It does not reach the internet.',
    tailscaleFunnel: 'Funnel: the whole internet',
    tailscaleFunnelAyuda:
      'Anyone with the link can get in, whether or not they are on your tailnet.',
    tailscaleFunnelAviso:
      'Funnel puts this site on the internet: anyone with the link can get in while it is open.',
    tailscaleAyudaInstalacion:
      'WolfCore Dev does not install Tailscale (it is a system service): it must be installed and signed in. Nothing you already publish with Tailscale is changed; the site uses HTTPS port 8443.',
    confirmarTailnetTitulo: 'Share with your tailnet',
    confirmarTailnetTexto: (dominio: string) =>
      `${dominio} will be shared with Tailscale Serve: only the devices on your tailnet can get in; it is not published on the internet. Share?`,
    confirmarTailnetRealesTexto: (dominio: string) =>
      `${dominio} has real customer data. With Tailscale Serve only the devices on your tailnet can see it (it is not published on the internet). Share?`,
    confirmarFunnelTexto: (dominio: string) =>
      `${dominio} will be published on the internet with Tailscale Funnel: anyone with the link can get in while it stays open. Publish?`,
    confirmarProveedorTexto: (dominio: string, proveedor: string) =>
      `${dominio} will be published on the internet with ${proveedor}: anyone with the link can get in while it stays open. Publish?`,
    tituloError: 'Could not open the tunnel',
  },
  tuneles: {
    compartido: {
      titulo: 'Folder or file shared right now',
      dejar: 'Stop sharing',
    },
    manuales: 'Manual tunnels: folder and FTP…',
    manualesAyuda: 'Step-by-step guide with cloudflared and ngrok, with the FTP and TCP warnings.',
    dominiosAyuda: 'An overview of the domains and subdomains across all your projects.',
    titulo: 'Tunnels',
    descripcion: 'Temporary public Cloudflare links to show a site outside your network.',
    explicacion:
      'Quick tunnels change address every time they are opened or renewed, and only work while this computer is on and their processes are alive (if you quit WolfCore Dev and leave them running, they stay active).',
    columnas: { sitio: 'Site', estado: 'Status', url: 'Link', acciones: 'Actions' },
    vacioTitulo: 'No tunnels open',
    vacio: "Turn on a site's tunnel switch to get a public link.",
    irAProyectos: 'Go to Projects',
    sinNombre: 'Deleted site',
    compartir: {
      enlace: 'Share folder or file…',
      ayuda: 'Publishes a folder or a single file (read-only), without needing a site.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        'On: WolfCore Dev is connected to Telegram. It only reaches out to Telegram and opens no ports.',
      activoAyudaSinConexion: 'On, but not connected to Telegram yet.',
      vinculoTitulo: 'Linked chat',
      vinculoAyuda:
        'Only one private chat can use the bot. From your Telegram account, send /start to the bot: it will appear here for you to approve. Until you approve one, the bot does nothing.',
      esperando: 'Waiting for someone to send /start to the bot…',
      pendientesTitulo: 'Chats that sent /start',
      sinUsuario: 'no @username',
      aprobar: 'Approve',
      descartar: 'Dismiss',
      aprobarTitulo: 'Link this chat?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) will be able to see the status of your services, turn them on and off (with confirmation) and ask Zen-Pas questions. Approve it only if it is you.',
      aprobarConfirmar: 'Yes, it is my chat',
      vinculado: 'Linked with {nombre} ({usuario}, id {id}).',
      desvincular: 'Unlink',
      desvincularTitulo: 'Unlink this chat?',
      desvincularTexto:
        'The bot will stop replying to it and sending it notifications. You can link another chat afterwards.',
      desvincularConfirmar: 'Unlink',
      avisosTitulo: 'Notifications sent to Telegram',
      avisosAyuda:
        'The same ones as the bell, only the ones you tick. At most one per minute of the same type and 20 per hour; the text never includes paths or keys.',
      iaTitulo: 'Questions to Zen-Pas',
      iaAyuda:
        'Free text you write in the chat is answered by Zen-Pas, with the same rules and secret guard.',
      iaModelo: 'Model used to answer',
      iaLocal: 'Local model (Ollama)',
      iaNube:
        'This model runs in the cloud: the text of your questions will leave your computer. The bot will warn you the first time and wait for your “Yes”.',
      iaNubeAceptada: 'You already accepted that notice for this model.',
      ignorados: 'Messages ignored from other chats: {n}',
      registroTitulo: 'Local log',
      registroAyuda:
        'What was received from and sent to the linked chat, without the token or keys. Stored only on this computer.',
      registroVacio: 'No activity yet.',
      registroBorrar: 'Clear log',
      sentidoRecibido: 'Received',
      sentidoEnviado: 'Sent',
      sentidoSistema: 'System',
      errorGuardar: 'Could not save the Telegram change',
      titulo: 'Telegram',
      descripcion:
        'Get WolfCore Dev notifications on your phone and control your services from a private chat. It opens no ports: the app only connects out to Telegram.',
      estadoConectado: 'Connected',
      estadoDesconectado: 'Disconnected',
      estadoError: 'Error',
      estadoSinConfigurar: 'Not set up',
      pasosTitulo: 'How to create your bot (just once)',
      paso1:
        '1. In Telegram, find @BotFather (it has the blue verified badge) and send it /newbot.',
      paso2:
        '2. Pick a name for the bot, then a username ending in “bot”, for example my_wolfcore_bot.',
      paso3:
        '3. @BotFather will reply with a token, a line like 123456789:AAH… Copy it. Whoever has that token controls the bot: do not share it.',
      paso4:
        '4. Paste it below and press “Save and test”. It is stored encrypted on this computer and never shown again.',
      tokenEtiqueta: 'Bot token',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato:
        'This does not look like a Telegram token: numbers, a colon and letters, no spaces.',
      guardarProbar: 'Save and test',
      cambiar: 'Change',
      probar: 'Test',
      quitar: 'Remove token',
      cancelar: 'Cancel',
      tokenGuardado: 'Token saved (encrypted)',
      botEs: 'Your bot is @{usuario}.',
      abrirBot: 'Open t.me/{usuario} in Telegram and send it /start.',
      probarOk: 'Telegram replied: the bot @{usuario} works.',
      quitarTitulo: 'Remove the Telegram token?',
      quitarTexto:
        'The encrypted token is deleted, the chat is unlinked and the bot stops working. To use it again you will have to paste the token again.',
      quitarConfirmar: 'Remove token',
      activo: 'Telegram turned on',
      activoAyuda: 'When off, WolfCore Dev does not connect to Telegram.',
    },
    indiceAria: 'Settings sections',
    titulo: 'Settings',
    descripcion: 'Environment preferences.',
    general: 'General',
    carpetaDatos: 'Data folder',
    carpetaDatosAyuda: 'Binaries, configuration and logs. It can be opened, not changed.',
    servicios: 'Services',
    puertoNginx: 'Nginx port',
    puertoNginxAyuda:
      'Usually 80. If it is not 80, local URLs will include the port. Open tunnels stay on the previous port: renew them.',
    trabajadores: 'PHP workers',
    trabajadoresAyuda:
      'php-cgi processes per version. More workers handle more requests at the same time.',
    nota: 'Saving regenerates the sites with the new port. If Nginx is running it restarts (or reloads if the port did not change), and running PHP versions restart if the worker count changes.',
    guardado: (reiniciados: string[]) =>
      reiniciados.length
        ? `Settings saved and applied. Restarted: ${reiniciados.join(', ')}.`
        : 'Settings saved and applied.',
    errorAplicar: 'Settings saved, but they could not be fully applied',
    errorSeccion: (detalle: string) => `Could not read this value: ${detalle}`,
    arranque: {
      titulo: 'Startup',
      descripcion:
        'Choose what starts when you open WolfCore Dev or turn on the computer. Everything runs in your session: no Windows services and no administrator permissions.',
      alEncender: 'Start WolfCore Dev when the computer starts',
      alEncenderAyuda:
        'It opens when you sign in and you can remove it whenever you like. It installs no service and asks for no administrator permissions.',
      simulado: 'This is a development build: the change is not saved in the system.',
      enBandeja: 'Open minimized in the tray',
      enBandejaAyuda:
        'When it opens with the computer it does not show the window: it stays next to the clock until you open it.',
      queSeEnciende: 'What starts when WolfCore Dev opens',
      orden:
        'It starts in this order: databases, PHP, Apache, Nginx, project processes and, last, the startup group.',
      datos: 'Databases and services',
      php: 'PHP',
      web: 'Web server',
      procesos: 'Project processes',
      procesosAyuda: 'They start after the services and only if the database they use responds.',
      grupo: 'Startup group',
      grupoAyuda: 'A group from the Home screen (for example “PHP work”) that starts last.',
      grupoNinguno: 'None',
      sinServicios: 'No services installed yet. Install them from Services.',
      sinProcesos: 'No project has processes yet.',
      sinGrupos: 'There are no startup groups yet. Create one in Home.',
      errorGuardar: 'The change could not be saved',
      procesoDe: '{proceso} · {proyecto}',
    },
    acerca: 'About',
    avisos: {
      titulo: 'Notices',
      descripcion:
        'Which notices are kept in the bell and whether Windows shows a notification when the window is not in view.',
      nativas: 'Windows notifications',
      nativasAyuda:
        'Only when WolfCore Dev is not in the foreground; at most one per type every 5 min.',
      tiposTitulo: 'Notice types',
      versionesTitulo: 'New versions per service',
      versionesAyuda:
        'Turn a service off to stop getting notices about its new versions (the Versions tab still marks updates).',
      versionesDe: (s: string) => `Notify about new versions of ${s}`,
      tipos: {
        'servicio-caido': 'A service stopped with an error',
        'puerto-ocupado': 'Port in use when starting a service',
        'certificado-por-vencer': 'Certificates about to expire',
        'tunel-caido': 'A tunnel went down',
        'proceso-error': 'A project process failed',
        'proceso-terminado': 'A project process finished',
        'receta-terminada': 'A project recipe finished',
        doctor: 'Diagnostics (Doctor)',
        'contenedor-detenido': 'A container stopped',
        'salud-disco': 'Disk health alerts',
        'copia-seguridad': 'Backup alerts',
        github: githubEn.tipoAviso,
        'version-nueva': 'A new version of an installed service',
      } as Record<string, string>,
      errorGuardar: 'The notice settings could not be saved',
    },
    versionPrograma: 'Program version',
    https: {
      titulo: 'HTTPS',
      autoridad: 'Local authority',
      autoridadAyuda:
        "WolfCore Dev signs the certificates for your .test sites with its own authority. It is installed in your Windows user's store, without administrator permissions.",
      instalada: 'Installed in Windows',
      noInstalada: 'Not installed',
      instalar: 'Install authority',
      reinstalar: 'Reinstall',
      quitar: 'Remove',
      aisladoNoDisponible: 'Not available in isolated mode',
      instaladaOk: 'HTTPS authority installed',
      quitadaOk: 'HTTPS authority removed',
      cancelado: 'The Windows confirmation was canceled. Nothing was changed.',
      fallo: 'Could not change the HTTPS authority',
      quitarTitulo: 'Remove the HTTPS authority?',
      quitarTexto:
        'Browsers will stop trusting the certificates for your .test sites until you install it again.',
      puerto: 'HTTPS port',
      puertoAyuda:
        'Usually 443. If another program uses it, choose one between 1024 and 65535; URLs will include the port.',
      puertoRango: 'Use 443 or a number between 1024 and 65535',
      puertoGuardado: (p: number) => `HTTPS now uses port ${p}`,
      puertoAplicarFallo: 'Port saved, but Nginx did not accept the new configuration',
      firefox:
        'Firefox uses its own certificate store. To make it trust the authority, open about:config and enable',
    },
    herramientas: {
      pathAbrirVariables: 'Open Environment Variables',
      titulo: 'Terminal and tools',
      phpPorDefecto: 'Default PHP',
      phpPorDefectoAyuda: `The php and composer version in the terminal and in WolfCore Dev shortcuts. "Terminal" uses each project's PHP.`,
      phpMasReciente: 'Latest installed',
      phpSinInstalar: 'Install PHP in Services to choose a version',
      phpGuardado: 'Default PHP updated',
      path: 'User PATH',
      pathAyuda:
        "Adds WolfCore Dev's php and composer to your user PATH so you can use them in any terminal.",
      pathActivo: 'Added to PATH',
      pathInactivo: 'Not in PATH',
      pathAgregar: 'Add to user PATH',
      pathQuitar: 'Remove from PATH',
      pathTitulo: 'PATH updated',
      pathAviso:
        'Open a new terminal to see the change: terminals that are already open do not see it.',
      pathQuitarTitulo: 'Remove WolfCore Dev from the PATH?',
      pathQuitarTexto:
        "WolfCore Dev's php and composer will no longer be available in new terminals. Open terminals do not change.",
      adminer: 'Adminer port',
      adminerAyuda: 'Adminer is served only on this computer, at this fixed address.',
      terminal: 'Default terminal',
      terminalSistema: "The system's (PowerShell)",
      terminalAyuda:
        'The one "Terminal" opens on projects. If the project needs its own variables (its PHP on the PATH, an agent key), choosing "Windows Terminal" opens PowerShell inside the Windows default terminal: an already open Windows Terminal would not receive those variables.',
      terminalGuardada: 'Default terminal updated',
      editor: 'Default editor',
      editorPrimero: 'The first one detected',
      editorAyuda:
        'The one "Editor" opens on projects, and "Open in editor" in searches and errors. VS Code, Cursor, Windsurf, PhpStorm, Sublime Text, Zed and Notepad++ are detected.',
      editorGuardado: 'Default editor updated',
      editorNinguno: 'No editor was detected.',
    },
  },
  /* ───────────── HTTPS, terminal and FTP on sites; Mail; Local AI ───────────── */
  sitioHttps: {
    etiqueta: 'HTTPS',
    candado: 'HTTPS active',
    candadoAyuda: 'This site also responds over HTTPS with a WolfCore Dev certificate.',
    redirige: 'Redirects http → https',
    abrirHttp: (dominio: string) => `Open http://${dominio} in the browser`,
    abrirHttps: (url: string) => `Open ${url} in the browser`,
    pendiente: (motivo: string) => `HTTPS pending: ${motivo}`,
    pendienteCorto: 'HTTPS pending',
    ocupado: (puerto: number, nombre: string, pid: number) =>
      `port ${puerto} is used by ${nombre} (PID ${pid}).`,
    sinAutoridad: 'the certificate authority is missing. Install it in Settings.',
    pendienteAyuda:
      'The site keeps working over HTTP. Close that program or choose another HTTPS port in Settings.',
    sinConfianza: 'Authority not installed',
    sinConfianzaAyuda:
      'The browser will show a security warning until you install the WolfCore Dev authority (Settings → HTTPS).',
  },
  formSitioHttps: {
    titulo: 'HTTPS',
    https: 'Also serve over HTTPS',
    httpsAyuda: 'With its own certificate for the domain and its aliases, signed by WolfCore Dev.',
    redirigir: 'Redirect to HTTPS',
    redirigirAyuda: 'Visits over http go to https. Public tunnels are not affected.',
    redirigirDeshabilitado: 'Enable HTTPS first',
    sinAutoridadTitulo: 'The HTTPS authority is not installed',
    sinAutoridadTexto:
      'Without it the browser will show a security warning. Windows will ask you to confirm the installation.',
    instalar: 'Install authority',
    instalada: 'HTTPS authority installed',
    cancelado: 'The Windows confirmation was canceled. Nothing was changed.',
    fallo: 'Could not install the HTTPS authority',
  },
  terminalSitio: {
    boton: 'Terminal',
    ayuda: "Opens a terminal in the project's folder, with its PHP and Composer in the PATH.",
    elegir: 'Choose terminal',
    predeterminada: 'default',
  },
  editorSitio: {
    ayuda: 'Opens the project folder in the default editor.',
    elegir: 'Open with…',
    predeterminada: 'default',
    sustituido: (pred: string, usado: string) =>
      '{pred} is not installed: opened with {usado}.'
        .replace('{pred}', pred)
        .replace('{usado}', usado),
    error: 'Could not open the editor',
  },
  dominiosSitio: {
    etiqueta: 'Domains',
    mostrar: 'View domains',
    ocultar: 'Hide',
    localTitulo: 'Local domain',
    localAyuda: (dominio: string) =>
      `${dominio} resolves to 127.0.0.1 on this computer (hosts file). HTTPS via the local authority; it never leaves this machine.`,
    copiar: 'Copy the domain',
    realesAviso: 'This project has customer data: it cannot be published to the internet.',
    irCertificados: 'HTTPS certificates',
    irTuneles: 'Share on the internet',
    guiaTitulo: 'How do domains work?',
    guiaLocal:
      'Local (.test): works only on this computer, with no setup, using HTTPS from the local authority.',
    guiaSubdominios:
      'Wildcard subdomains *.domain for APIs, dashboards or versions: set them up right here.',
    guiaPublico:
      'Your own public domain: to open it to the internet with real HTTPS, issue a Let’s Encrypt certificate from Certificates (DNS validation) and publish it with a named tunnel.',
  },
  subdominiosSitio: {
    etiqueta: 'Subdomains',
    desactivados: 'No subdomains',
    enHosts: (n: number) => (n === 1 ? '1 in hosts' : `${n} in hosts`),
    mostrar: 'Configure',
    ocultar: 'Hide',
    interruptor: (dominio: string) => `Accept subdomains *.${dominio}`,
    ayuda: (dominio: string) =>
      `Nginx will answer any subdomain of ${dominio} and, with HTTPS, the local CA certificate will include *.${dominio}.`,
    lista: 'Subdomains in the hosts file',
    hostsAyuda:
      'The Windows hosts file does not accept wildcards: list the subdomains you will use and they will be written to hosts (Windows will ask for administrator permission).',
    sinComodin: 'Turn on subdomains to list specific names.',
    nuevo: 'New subdomain',
    placeholder: 'api',
    agregar: 'Add',
    vacia: 'No subdomains in hosts yet.',
    etiquetaInvalida: (etiqueta: string) =>
      `“${etiqueta}” is not valid: use letters, numbers and hyphens, without dots or spaces.`,
    repetido: (dominio: string) => `${dominio} is already in the list.`,
    maximo: (n: number) => `At most ${n} subdomains.`,
    guardar: 'Save subdomains',
    guardados: 'Subdomains saved.',
    confirmarTitulo: 'Change the hosts file',
    confirmarTexto:
      'For these names to work on this computer, the WolfCore Dev block of the Windows hosts file will be changed. Windows will ask for administrator permission.',
    seAgregan: 'To be added',
    seQuitan: 'To be removed',
    nginx: 'Nginx',
    certificado: (nombres: string) => `HTTPS certificate: ${nombres}`,
    confirmar: 'Change hosts and save',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `Port ${puerto} is used by ${nombre} (PID ${pid}): Apache can't start until it is free.`,
    etiqueta: 'Web server',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (with .htaccess, behind Nginx)',
    mostrar: 'Configure',
    ocultar: 'Hide',
    elegir: "Site's web server",
    explicacionNginx: 'Nginx serves the site directly: the fastest and recommended option.',
    explicacionApache:
      "Apache reads the project's .htaccess files. Nginx stays in front: the domain, HTTPS, subdomains and ports don't change. Apache only listens on this computer (127.0.0.1).",
    noInstalado:
      "Apache is not installed. Install it in Services › Install (Apache Lounge, verified with its official SHA-256 checksum; it needs Microsoft's Visual C++ Redistributable).",
    irAServicios: 'Go to Services',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'running',
    apagado: 'stopped',
    verVista: 'View the Apache configuration',
    ocultarVista: 'Hide the configuration',
    vistaAyuda: (ruta: string) =>
      `It is written to ${ruta} only if “httpd -t” accepts it; the previous one is kept as a copy.`,
    copiar: 'Copy',
    copiado: 'Configuration copied',
    aplicar: 'Apply',
    confirmarTitulo: 'Change the web server',
    confirmarApache: (dominio: string) =>
      `${dominio} will be served by Apache and its .htaccess files will start to apply. If Nginx is running, Apache will be started too.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} will be served by Nginx alone again and its .htaccess files will no longer apply.`,
    confirmar: 'Change',
    cambiado: 'Web server changed.',
    falloApache: 'Apache rejected the configuration',
    errorCargar: "Couldn't read the site's web server",
  },
  pruebasSitio: {
    scripts: 'What runs (package.json)',
    codigoRepo: 'This runs code from the repository: the tests and whatever they load.',
    corepack: "The first time, corepack may download the project's package manager.",
    noConfiado: p12En.confianza.pruebas,
    etiqueta: 'Tests',
    sinEjecutar: 'Not run yet',
    sinPruebas: 'None found',
    enCurso: 'Running…',
    mostrar: 'Show',
    ocultar: 'Hide',
    ejecutor: 'Runner',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: 'Command',
    ayuda:
      "It runs in the project folder with the project's PHP, Node or Python. Nothing runs until you press the button.",
    vacio:
      'No tests found. WolfCore Dev looks for Pest and PHPUnit (vendor/bin), php artisan test, the “test” script in package.json and pytest.',
    ejecutar: 'Run tests',
    cancelar: 'Cancel',
    salida: 'Test output',
    sinSalida: 'No output yet.',
    enmascarado: 'Passwords and tokens are hidden in the output.',
    pasadas: (n: number) => `${n} passed`,
    fallidas: (n: number) => `${n} failed`,
    duracion: (d: string) => `Duration: ${d}`,
    ultimo: (fecha: string) => `Last run: ${fecha}`,
    estado: { ok: 'Passed', fallo: 'Failures', cancelada: 'Cancelled', error: "Couldn't run" },
    errorCargar: "Couldn't read the test status",
  },
  sandbox: {
    etiqueta: 'Test machine',
    resumen: 'Try the project in a disposable machine',
    noDisponible: 'Not available on this computer',
    mostrar: 'Options',
    ocultar: 'Hide',
    explicacion:
      'Opens a disposable Windows machine with the project folder read-only and none of your other folders. Closing it erases everything that happened inside.',
    avisoEnlaces:
      'If the project contains junctions or links to outside folders, they would also be visible inside: WolfCore Dev looks for them and shows them to you before opening.',
    configuracionExacta: 'Exact configuration that will be opened (.wsb):',
    externasTitulo: 'Folders outside the project.',
    externasTexto:
      'These project links lead to outside folders, which will also be visible inside the Sandbox (read-only):',
    externasConfirmar: 'I understand these outside folders will also be visible',
    destinoRoto: '(target not available)',
    arbolGrande: (entradas: number, segundos: number) =>
      `The whole project folder could not be checked (more than ${entradas} entries or ${segundos} s), so it is unknown whether it links to outside folders. For safety, it is not opened in Windows Sandbox.`,
    dondeEsta: 'Inside, the project is on the Desktop, in the “Proyecto” folder.',
    red: 'Allow network access',
    avisoRed:
      'With the network on, whatever you run inside can connect to the internet and your local network. Turn it on only if you need it.',
    verConfiguracion: 'View configuration (.wsb)',
    ocultarConfiguracion: 'Hide configuration',
    abrir: 'Open in the test machine',
    confirmarTitulo: 'Open in the test machine?',
    confirmarTexto: (proyecto: string) =>
      `Windows Sandbox will open with the folder of “${proyecto}” read-only.`,
    confirmarSinRed: 'No network access.',
    confirmarConRed:
      'WITH network access: whatever you run inside can connect to the internet and your local network.',
    abriendo: 'Opening the test machine…',
    motivos: {
      'edicion-home':
        'Windows Sandbox only exists in Windows Pro, Enterprise and Education. Your computer has Windows Home, where it is not available.',
      'no-activada':
        'Windows Sandbox is not enabled on this computer. It requires Windows Pro, Enterprise or Education, virtualization enabled and the “Windows Sandbox” feature turned on in Windows Features.',
      'no-windows': 'On Linux and macOS the test machine uses QEMU (or UTM on Mac).',
    },
  },
  bajoDemanda: {
    etiqueta: 'Start',
    aMano: 'Manual',
    alAbrirResumen: 'When opening the project',
    conApagado: (minutos: number) => `When opening · stops after ${minutos} min idle`,
    mostrar: 'Configure',
    ocultar: 'Hide',
    alAbrir: 'Start when opening the project',
    queConPhp: (rama: string) =>
      `Opening it from WolfCore Dev (Open, editor or terminal) starts its local database, PHP ${rama} and Nginx if they are stopped.`,
    queSinPhp:
      'Opening it from WolfCore Dev (Open, editor or terminal) starts its local database and Nginx if they are stopped.',
    apagarTras: 'Stop after',
    minutos: 'Idle minutes',
    minutosSinUso: 'idle minutes',
    ayudaApagar:
      'Only what was started this way is stopped, when no site using it gets requests during that time. What you start or stop by hand and external services are never touched.',
    guardar: 'Save start',
    guardado: 'Project start saved.',
    encendidos: (nombres: string) => `Started for the project: ${nombres}`,
    fallo: (nombre: string) => `Could not start ${nombre}`,
    notaBases:
      'A database is also stopped only if it has no open connections (a process or an SQL client keeps it running).',
    sinRegistro:
      'This site uses its own vhost or no access log: there is no way to know whether it gets requests, so Nginx and PHP start when it is opened but never stop on their own.',
  },
  phpSitio: {
    ramaXdebugTitulo: 'Version-wide Xdebug',
    ramaXdebugActivo: (rama: string) => `Xdebug is on in PHP ${rama} for all its sites.`,
    ramaXdebugApagado: (rama: string) => `Xdebug is off in PHP ${rama}.`,
    ramaXdebugGestionar: 'Open version Xdebug',
    ramaXdebugCopiar: 'Copy launch.json',
    etiqueta: 'PHP',
    compartido: (rama: string) => `Shared PHP ${rama}`,
    propio: (rama: string) => `PHP ${rama} of its own for this site`,
    conXdebug: 'Xdebug on',
    mostrar: 'PHP settings',
    ocultar: 'Hide PHP settings',
    cargando: 'Reading the PHP settings…',
    apagadoRama: (rama: string) => `PHP ${rama} is stopped: this site's own PHP starts with it.`,
    ajustesTitulo: 'Own php.ini',
    ajustesAyuda: (rama: string) =>
      `Added to the PHP ${rama} php.ini for this site only. With any of them (or with Xdebug), the site uses its own PHP with 1 or 2 processes; other sites do not change.`,
    clave: 'Directive',
    valor: 'Value',
    clavePlaceholder: 'memory_limit',
    valorPlaceholder: '512M',
    quitarAjuste: (clave: string) => `Remove ${clave || 'setting'}`,
    agregar: 'Add setting',
    guardarAjustes: 'Test and save',
    ajustesGuardados: 'Site PHP settings applied',
    sinAjustes: 'No settings of its own: it uses the shared php.ini as is.',
    xdebugTitulo: 'Xdebug',
    xdebugInterruptor: (dominio: string) => `Xdebug for ${dominio}`,
    xdebugAyuda:
      "Loaded only in this site's PHP, never in the shared PHP: other sites stay just as fast.",
    xdebugDescarga:
      'Xdebug is not installed for this PHP version: it will be downloaded from the catalog (xdebug.org, SHA-256 checked).',
    modo: 'Modes',
    modos: {
      debug: 'debug (breakpoints)',
      develop: 'develop (better errors)',
      coverage: 'coverage',
      profile: 'profile',
      trace: 'trace',
    },
    puerto: 'Editor port',
    inicio: 'When it connects',
    inicioTrigger: 'Only with XDEBUG_TRIGGER',
    inicioYes: 'On every request',
    inicioAyuda:
      'With "Only with XDEBUG_TRIGGER", debugging starts when the request carries the cookie, the GET/POST parameter or the browser extension (Xdebug Helper).',
    guardarXdebug: 'Save Xdebug',
    xdebugPuertoEnUso: (puerto: number) =>
      `Port ${puerto} is already used by a PHP or another WolfCore Dev service: your editor cannot listen on it. Choose another one (9003 is the usual one).`,
    xdebugGuardado: 'Site Xdebug applied',
    quitarXdebug: 'Remove Xdebug',
    quitarXdebugTitulo: 'Remove Xdebug from this site?',
    quitarXdebugTexto:
      'Its settings are deleted. If the site has no other settings, it goes back to the shared PHP. The project launch.json is not touched.',
    xdebugQuitado: 'Xdebug removed from the site',
    ide: 'Editor',
    generarLaunch: 'Generate launch.json',
    launchTitulo: 'Project .vscode/launch.json',
    launchNuevo:
      '.vscode/launch.json will be created with this configuration (VS Code PHP Debug, listening on 127.0.0.1 only).',
    launchFusion:
      'A launch.json already exists: only the WolfCore configuration is added (or updated); the others and their comments stay. A dated copy is saved first in the WolfCore Dev data folder.',
    launchSinCambios: 'The launch.json already has this configuration.',
    launchEscribir: 'Write launch.json',
    launchCreado: 'launch.json created in .vscode',
    launchActualizado: (respaldo: string) => `launch.json updated. Previous copy: ${respaldo}`,
    phpStorm: 'PhpStorm settings',
    copiarPhpStorm: 'Copy PhpStorm settings',
    errorNginx: (salida: string) =>
      `Nginx did not accept the change; the previous settings were restored. ${salida}`,
  },
  nginxEditor: {
    etiqueta: 'Nginx',
    generadoResumen: 'Generated vhost',
    conReglas: 'with custom rules',
    manualResumen: 'Hand-written vhost (not regenerated)',
    mostrar: 'Edit vhost',
    ocultar: 'Hide vhost',
    cargando: 'Reading the vhost…',
    reglasTitulo: 'Custom rules',
    reglasAyuda:
      'They go inside this site’s server block. Before applying, they are tested with nginx -t on a copy of the whole configuration; if anything fails, everything stays as it was.',
    reglasEtiqueta: 'Custom Nginx rules',
    reglasPlaceholder: '# For example: client_max_body_size 256m;',
    snippetsTitulo: 'Snippets',
    insertar: (titulo: string) => `Insert: ${titulo}`,
    snippets: {
      cors: 'CORS',
      'cache-estaticos': 'Static file caching',
      'limite-subida': 'Upload limit',
      spa: 'SPA (index.html)',
      'cabeceras-seguridad': 'Security headers',
      websocket: 'WebSocket proxy',
      gzip: 'Gzip compression',
      ocultos: 'Deny hidden files',
    },
    aplicar: 'Test and apply',
    descartar: 'Discard changes',
    aplicado: 'Vhost applied and Nginx reloaded',
    aplicadoApagado: 'Vhost saved; it will be used when Nginx starts',
    fallo: 'Nginx did not accept the change; the vhost is unchanged',
    salidaTitulo: 'nginx -t output',
    desactivado:
      'Nginx did not accept what you wrote for this site when applying the configuration, so it was left out of the vhost (it is still saved). Fix it and apply it again to use it.',
    avisoDestino: (destino: string, linea: number) =>
      `Line ${linea}: traffic is sent to another machine (${destino}). Make sure that is what you want.`,
    generadoTitulo: 'Generated vhost (read-only)',
    avanzadoTitulo: 'Advanced mode',
    avanzadoInterruptor: 'Write the whole vhost by hand',
    avanzadoAyuda:
      'Replaces the generated vhost. WolfCore Dev no longer regenerates it: if the domain, HTTPS, ports or folder change, you will have to adjust it yourself. Only this site’s domains and ports can be used.',
    avanzadoActivarTitulo: 'Write the vhost by hand?',
    avanzadoActivarTexto:
      'It starts from the current generated vhost. While it is on, site changes (domain, HTTPS, PHP…) are not reflected in the vhost: you will have to make them yourself.',
    avanzadoActivar: 'Write by hand',
    manualEtiqueta: 'Full site vhost',
    aplicarManual: 'Test and apply the vhost',
    volverGenerado: 'Back to the generated vhost',
    volverGeneradoTitulo: 'Go back to the generated vhost?',
    volverGeneradoTexto:
      'The hand-written vhost is kept in the history and WolfCore Dev generates the site’s vhost again (with its custom rules).',
    historial: 'History',
    historialTitulo: 'Previous vhost versions',
    historialVacio: 'There are no previous versions yet.',
    historialAyuda:
      'The last 10 versions are kept, before each change. Restoring goes through the same nginx -t test.',
    modoReglas: 'Generated with rules',
    modoManual: 'Hand-written',
    restaurar: 'Restore',
    restaurarTitulo: 'Restore this version?',
    restaurarTexto: (fecha: string) =>
      `The vhost goes back to how it was on ${fecha}. The current version stays in the history.`,
    restaurado: 'Version restored',
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'This project’s Reverb process does not have WolfCore Dev’s command (another host, program or port). Turning it on replaces it with the standard one, which only listens on 127.0.0.1.',
    ayuda: 'Laravel WebSockets, on 127.0.0.1 only.',
    puerto: (p: number) => 'Port {p}'.replace('{p}', String(p)),
    interruptor: (dominio: string) => 'Turn Reverb on or off for {d}'.replace('{d}', dominio),
    activarTitulo: 'Turn Reverb on?',
    activarTexto: (dominio: string) =>
      '“php artisan reverb:start” will run in {d}, listening only on 127.0.0.1 on a free port. The project’s code runs with its PHP.'.replace(
        '{d}',
        dominio,
      ),
    desactivarTitulo: 'Turn Reverb off?',
    desactivarTexto:
      'The process stops and is removed from the project. The REVERB_* variables in .env are not touched.',
    activar: 'Turn on',
    desactivar: 'Turn off',
    proponer: 'Suggest REVERB_* variables',
    tituloError: 'Reverb',
    estados: {
      apagado: 'Stopped',
      iniciando: 'Starting',
      encendido: 'Running',
      error: 'Failed',
    },
  },
  lan: {
    etiqueta: 'Local network',
    interruptor: (dominio: string) => `Share ${dominio} on the local network`,
    apagadoAyuda: 'Open this site from your phone or another device on the same network.',
    sinNginx: 'Start Nginx to share the site on the local network.',
    sinRed: 'No local network is connected (Wi-Fi or Ethernet).',
    activo: 'Visible on the local network',
    abriendo: 'Sharing…',
    cerrando: 'Stopping…',
    abrirUrl: 'Open on this computer',
    copiarUrl: 'Copy the address',
    verQr: 'Show the QR',
    qrTitulo: (dominio: string) => `${dominio} on the local network`,
    qrAviso: 'Scan the QR with a phone connected to the same network.',
    confirmarTitulo: 'Share on the local network',
    confirmarTexto: (dominio: string, ip: string) =>
      `${dominio} will be visible to any device connected to the same network as this computer (${ip}), with no password. Sharing stops when you turn the switch off, when WolfCore Dev closes and when it starts again.`,
    ipEtiqueta: 'Network (this computer’s IP)',
    https: 'Use HTTPS',
    httpsAyuda:
      'With HTTPS the phone must trust the WolfCore Dev CA (“Install the CA on the phone” button). Without it, the site is served over HTTP.',
    httpsObligatorio: 'This site redirects to HTTPS, so it is shared with HTTPS.',
    compartir: 'Share on the network',
    tituloError: 'Could not share on the local network',
    caBoton: 'Install the CA on the phone',
    firewallTitulo: 'Does not open on the phone?',
    datosRealesBloqueado: (dominio: string) =>
      `${dominio} has real data and is not shared on the local network, not even with confirmation.`,
    redPublica:
      'This network is marked as public in Windows: the firewall will block inbound traffic and the command only opens private networks. Mark it as private if it is your trusted network.',
    firewallTexto:
      'WolfCore Dev does not change the firewall. Do not accept the Windows prompt for the whole program: use the command for this port (local subnet only, private networks only) in PowerShell as administrator. It will not open on a public network, and an existing block rule takes priority over an allow rule.',
    copiarComando: 'Copy the command',
  },
  caMovil: {
    titulo: 'Install the CA on the phone',
    intro:
      'Scan the QR with a phone connected to the same network to download the WolfCore Dev authority certificate. Only that file is served and the link closes by itself.',
    abriendo: 'Opening the link…',
    expira: (minutos: number) => `The link closes by itself in ${minutos} min.`,
    expirado: 'The link was closed.',
    reabrir: 'Open again',
    android: 'Android',
    ios: 'iPhone or iPad',
    pasosAndroid: [
      'Scan the QR or open the address in the phone browser and download the file.',
      'Open Settings > Security & privacy > More security > Encryption & credentials > Install a certificate > CA certificate (names vary by brand).',
      'Before trusting it, compare the SHA-256 fingerprint the phone shows with the one in this dialog: if they differ, do not install it.',
      'Pick the downloaded file and accept the warning: it is normal, Android warns for every CA.',
    ],
    pasosIos: [
      'Open the address in Safari and allow the profile to download.',
      'Open Settings > Profile Downloaded and compare the SHA-1 fingerprint in its details with the one in this dialog: if they differ, do not install it. Then install it.',
      'Open Settings > General > About > Certificate Trust Settings and turn on full trust for the WolfCore Dev CA.',
    ],
    aviso:
      'An installed CA trusts everything it signs on that phone: install it only on your own devices and remove it when you are done.',
    firewallAviso: (puerto: number) =>
      'For the phone to reach the link, port ' +
      puerto +
      ' must be opened (local subnet and private networks only). Do not accept the Windows prompt for the whole program: run this command in PowerShell as administrator. It will not open on a public network, and an existing block rule takes priority.',
    huellas: 'Certificate fingerprints',
    tituloError: 'Could not open the CA link',
  },
  dialogoQr: {
    descargar: 'Download PNG',
    largo: 'The text is too long for a QR code.',
    generando: 'Generating the QR code…',
  },
  ftpSitio: {
    etiqueta: 'FTP',
    interruptor: (dominio: string) => `FTP access for ${dominio}`,
    apagadoAyuda: "Allow uploading files to this site's folder over FTP.",
    activoAyuda: 'Access enabled.',
    soloLecturaEtiqueta: 'read-only',
    mostrarDatos: 'Show FTP details',
    ocultarDatos: 'Hide FTP details',
    host: 'Host',
    puerto: 'Port',
    usuario: 'User',
    clave: 'Password',
    mostrarClave: 'Show password',
    ocultarClave: 'Hide password',
    copiarDato: (dato: string) => `Copy ${dato}`,
    cargando: 'Reading FTP details…',
    regenerar: 'Regenerate password',
    regenerarTitulo: 'Regenerate the FTP password?',
    regenerarTexto:
      "The current password stops working and this site's open connections are closed. You will need to update it in your FTP client.",
    regenerada: 'FTP password regenerated',
    soloLectura: 'Read-only',
    soloLecturaAyuda: 'Files can be downloaded, but not uploaded, changed or deleted.',
    soloLecturaActivado: "This site's FTP is now read-only",
    soloLecturaDesactivado: "This site's FTP now allows writing",
    activado: 'FTP access enabled',
    desactivarTitulo: "Remove this site's FTP access?",
    desactivarTexto:
      "The password is deleted and open connections are closed. The site's folder is not touched.",
    desactivar: 'Remove access',
    desactivado: 'FTP access removed',
    redLocalAviso:
      'FTP accepts connections from the local network and sends the password and files unencrypted. Only use it on a trusted network.',
    redLocalHost: "or this computer's IP on your network",
    servidorApagado: 'The FTP server is stopped: nobody can connect until you start it.',
    encender: 'Start FTP',
    urlEtiqueta: 'Address',
    urlAyuda:
      'The address does not include the password: it is asked for when connecting. If you prefer FileZilla or WinSCP, use the server, port, user and password above (FTP protocol).',
    abrirUrl: 'Open in File Explorer',
    copiarUrl: 'Copy the FTP address',
    verQr: 'Show the QR code of the address',
    qrTitulo: 'FTP address of this site',
    qrAviso: 'The code only carries the address, not the password.',
    compartirNota:
      'FTP is for the local network only: it is not shared through an internet tunnel because it sends the password and files unencrypted.',
    compartirIr: 'Share a folder or file with a temporary link',
  },
  correo: {
    descripcion:
      'Catchers capture the emails your projects send so you can review them without them reaching the internet. They listen only on this computer (127.0.0.1) and only one runs at a time.',
    seccionCaptadores: 'Local catchers',
    seccionProveedores: 'Remote SMTP providers',
    proveedores: {
      descripcion:
        'A real SMTP provider sends the email for real: use it to test your project’s sending before going live. The key is stored encrypted on this computer and is never shown.',
      agregar: 'Add provider',
      vacio:
        'You have not added any provider yet. Pick Mailtrap, Resend, Brevo, Mailgun, SendGrid, Postmark, Amazon SES, SMTP2GO or Gmail, or enter your own.',
      errorLista: 'The provider list could not be read',
      tarjeta: {
        servidor: 'Server',
        usuario: 'Username',
        clave: 'Key',
        sinClave: 'No key',
        claveIlegible: 'Saved (could not be read)',
        red: 'Network',
        redLocal: 'Server on this computer or the local network (confirmed)',
        editar: 'Edit',
        borrar: 'Delete',
        borrarTitulo: (n: string) => `Delete ${n}?`,
        borrarTexto:
          'The provider and its saved key are deleted. Projects that use it go back to the local catcher, but their .env files are not touched: they keep this provider’s MAIL_* variables (and its key, if you wrote it). Rewrite the mail block in each .env.',
        borrado: (n: string) => `${n} deleted`,
        usar: 'Use in a project',
        destino: 'Destination address for the test',
        destinoPlaceholder: 'your-address@example.com',
        probar: 'Test send',
        probando: 'Sending…',
        probarAyuda:
          'Sends one real email to that address over a verified encrypted connection. At most one every 15 s.',
        sinClaveParaProbar: 'Save the provider key to be able to test sending.',
        hostLocal: 'This server’s name resolves to this computer or the local network.',
        confirmarRed: 'Confirm local network',
        enviado: (para: string) => `Email sent to ${para}. Check your inbox.`,
        fallos: {
          'correo.auth': 'The provider rejected the username or the key.',
          'correo.conexion': 'Could not connect: check the host and port.',
          'correo.tls':
            'The encrypted connection is not valid (certificate, name or STARTTLS). Nothing was sent.',
          'correo.rechazado':
            'The server rejected the message or an address. Check the sender: many providers only accept a verified sender or domain.',
          'correo.plazo': 'The server did not answer in time (20 s).',
        },
      },
      dialogo: {
        nuevo: 'Add SMTP provider',
        editar: (n: string) => `Edit ${n}`,
        preset: 'Provider',
        presetOtro: 'Other (enter the details)',
        presetAyuda: 'Host and port come from each provider’s official documentation.',
        documentacion: 'View documentation',
        region: 'Region',
        nombre: 'Name',
        nombreObligatorio: 'Enter a name.',
        host: 'Server (host)',
        hostAyuda: 'Only the name or the IP, without smtp:// or a port.',
        hostObligatorio: 'Enter the server.',
        puerto: 'Port',
        seguridad: 'Encryption',
        seguridadAyuda:
          'An encrypted connection with a valid certificate is always required: it never falls back to plain text.',
        tls: 'Direct TLS (port 465)',
        starttls: 'STARTTLS (port 587)',
        usuario: 'Username',
        usuarioObligatorio: 'Enter the username.',
        usuarioFijoAyuda: 'This provider always uses this username; the key is your account’s.',
        clave: 'SMTP key',
        claveGuardada: (f: string) => `Saved: ••••${f}`,
        claveNueva: 'Type the key to save it',
        claveAyuda:
          'It is stored encrypted on this computer and never shown again. Leave it empty to keep it.',
        remitente: 'Sender of the test (optional)',
        remitenteAyuda:
          'Many providers only send from a verified sender or domain. If left empty, the sender is the destination address itself.',
        claveSinEspacios: 'Paste the key exactly as the provider gives it: inner spaces are kept.',
        borrarClave: 'Delete the key',
        borrarClaveTitulo: (n: string) => `Delete the key of ${n}?`,
        borrarClaveTexto: 'The saved key is deleted. The provider stays in the list.',
        claveBorrada: 'Key deleted',
        guardar: 'Save',
        guardado: (n: string) => `${n} saved`,
        redLocalTitulo: 'Server on this computer or the local network',
        redLocalTexto: (h: string) =>
          `${h} points to this computer or the local network. WolfCore Dev only connects there if you confirm it. Is it your own server?`,
        redLocalConfirmar: 'Yes, it is mine',
        cambiaTitulo: 'Send the key to another server',
        cambiaTexto: (h: string) =>
          `The provider has a saved key and you changed the server or the username. The key will be sent to ${h}. Continue?`,
        cambiaConfirmar: 'Yes, continue',
      },
      env: {
        titulo: (n: string) => `Use ${n} in a project`,
        proyecto: 'Project',
        sinProyectos: 'There are no projects yet.',
        yaUsaSmtp: 'This project already sends through an SMTP provider.',
        volverCaptador: 'Go back to the local catcher',
        volvio: (n: string) =>
          `${n} sends to the local catcher again, but its .env was not touched: it keeps the provider’s MAIL_* variables (and its key, if you wrote it). Rewrite its mail block.`,
        incluirClave: 'Also write the key to the .env',
        incluirClaveAyuda: 'Unchecked, the block has no MAIL_PASSWORD and you add it by hand.',
        sinClaveGuardada: 'The provider has no saved key.',
        vista: 'Changes to the .env (the key is masked)',
        textoPlano:
          'The key will be in plain text in the project’s .env. Anyone with access to that folder, or to its repository if you push it, will be able to read it.',
        claveTitulo: 'Write the key to the .env',
        claveTexto:
          'The key is saved in plain text in the project’s .env file. Use it only if the project is not pushed to a repository and the folder is only yours.',
        claveConfirmar: 'I understand, include the key',
        agregarGitignore: 'Add .env to .gitignore',
        gitignoreTitulo: 'Modify .gitignore',
        gitignoreTexto: 'The .env line is added to the project’s .gitignore (with a prior copy).',
        gitignoreConfirmar: 'Add',
        versionadoTitulo: 'Git already tracks the .env',
        versionadoTexto:
          'The next commit would upload its values. Remove it from the index with git rm --cached .env.',
        desconocidoTitulo: 'Git could not be checked',
        desconocidoTexto: 'It could not be determined whether git tracks this project’s .env.',
        aceptarVersionado: 'Write anyway',
        aceptarTitulo: 'Write to a tracked .env',
        aceptarTexto:
          'If git tracks the .env, these variables may end up in the repository. Write anyway?',
        aceptarConfirmar: 'Write anyway',
        confirmarTitulo: 'Write to the .env',
        confirmarTexto: (ruta: string) =>
          `A copy of ${ruta} will be saved and the MAIL_* variables will be added without the key.`,
        confirmarTextoClave: (ruta: string) =>
          `A copy of ${ruta} will be saved and the MAIL_* variables will be added, with the key in plain text.`,
        confirmar: 'Write',
        escribir: 'Write to the .env',
        escrito: (n: string) => `${n} now sends through this provider`,
      },
    },
    estado: 'Status',
    smtp: 'SMTP',
    buzon: 'Web inbox',
    abrirBuzon: 'Open inbox',
    noLeidos: 'Unread',
    noLeidosValor: (n: number) => plural(n, 'unread email', 'unread emails'),
    noLeidosError: 'Could not read the inbox',
    actualizar: 'Recount emails',
    actualizaSolo: 'Updates every 15 seconds while this screen is open.',
    env: 'Block for the Laravel .env',
    envAyuda: (captador: string) =>
      `Paste it into your project's .env. Mail stays in ${captador}, without encryption or a user.`,
    copiarEnv: 'Copy block',
    irAServicios: 'Go to Services',
    cargando: 'Reading the catchers…',
    errorLista: 'Could not read the list of catchers',
    captador: {
      opcional: 'Optional',
      elegido: "Receives your projects' mail",
      noInstalado: 'Not installed',
      instalar: 'Install',
      usar: 'Use this one',
      apagar: 'Stop',
      iniciando: 'Starting…',
      avisoMantenimiento: 'This catcher is barely maintained. Prefer Mailpit or smtp4dev.',
    },
    notaDescartados:
      'MailHog and MailDev are not offered: MailHog publishes no checksum to verify the download and MailDev exists only on npm. Nothing is downloaded without a verifiable checksum.',
    notaHost:
      'The web inboxes only answer on 127.0.0.1, but while a catcher is running a malicious web page could try to read your inbox (DNS rebinding). smtp4dev and Papercut reject foreign Host headers; Mailpit serves its inbox under a secret path unique to this computer (WolfCore Dev opens that address for you); Inbucket has no protection at all: stop it when you are not using it.',
  },
  ia: {
    plantillas: {
      abrirArchivo: 'Open a .json file…',
      oPegar: 'Or paste the text of an exported file:',
      guardadoArchivo: (n: number) => `Templates saved to the file (${n}), without keys.`,
      vistaPrevia: (n: number) =>
        n === 1
          ? '1 provider will be added, without a key:'
          : `${n} providers will be added, without keys:`,
      yaExiste: 'There is already a provider with this name: give it another one to import it.',
      nuevoNombre: (nombre: string) => `New name for "${nombre}"`,
      exportar: 'Export templates',
      importar: 'Import templates',
      exportado: (n: number) => `Templates copied (${n}), without keys.`,
      titulo: 'Import provider templates',
      pegar: 'Paste the text you exported here',
      revisar: 'Review',
      sinClaves:
        'Templates carry no keys: each provider will ask for its own. If the file contains anything odd (a key, an unsafe address), it is rejected as a whole.',
      importarN: (n: number) => `Import ${n}`,
      importado: (n: number) => `${n} imported (no keys: add each one’s key).`,
    },
    guia: {
      titulo: 'Quick guide: cloud AI',
      queEs:
        'A cloud provider is a company that runs AI models on its servers. You use them over the internet with your own account instead of installing the model on this computer.',
      apiKey:
        'The API key is a long password the provider gives you. WolfCore Dev stores it encrypted on this computer, never writes it to configuration files and never shows it again.',
      plantilla: 'Use this template',
      openrouter:
        'One account and one key for many models from different companies; some are free. Handy for trying several.',
      nvidia:
        'Catalog at build.nvidia.com with an OpenAI-compatible interface (https://integrate.api.nvidia.com/v1). The key is requested on that website.',
      omniroute:
        'A gateway that runs on your own computer (npm package “omniroute”, MIT license) and spreads your requests across several providers from a single local address: http://127.0.0.1:20128/v1.',
      comprobando: 'Checking OmniRoute…',
      instalado: 'Installed (version {version}).',
      instaladoSinVersion: 'Installed.',
      noInstalado: 'Not found installed. WolfCore Dev can install it for you with this command:',
      comprobar: 'Check again',
      anadir: 'Add OmniRoute as a provider',
      anadido: 'OmniRoute is already in your providers list.',
      anadidoOk:
        'OmniRoute added. Its access key is still missing: create it in the OmniRoute dashboard and paste it when editing the provider.',
      cuandoTitulo: 'Which one suits me?',
      cuandoOpcion: 'Option',
      cuandoSi: 'It suits you if…',
      cuandoLocalNombre: 'Local models',
      cuandoFilas: {
        gemini: 'you want to start free, with no card, using Google models (AI Studio).',
        groq: 'you want a free plan for open models such as gpt-oss-120b.',
        openrouter:
          'you want to try many models from different companies with one account and one key; the ones marked “:free” cost nothing.',
        mistral:
          'you want Mistral models and are willing to pay: its API no longer has free usage.',
        cerebras:
          'you want to try a large open model such as gpt-oss-120b with USD 5 in credits; it asks for a payment method.',
        huggingface:
          'you already use Hugging Face and want its models, paying per use or with the monthly credits of a PRO account.',
        cloudflare: 'you want a free daily quota (10,000 neurons a day) with no upfront payment.',
        nvidia:
          'you already have an NVIDIA account or want its models; access for testing is free.',
        omniroute:
          'you use several providers or free quotas and want a single local address for all.',
        local:
          'you do not want anything to leave your computer, or prefer not to depend on the internet or quotas: use Ollama or LM Studio, in the other tab.',
      },
      omni: {
        paso1: '1. Install',
        paso2: '2. Start',
        paso3: '3. Create a key in its dashboard',
        paso4: '4. Add it as a provider',
        iniciar: 'Start OmniRoute',
        iniciarAyuda:
          'WolfCore Dev starts it in the background on 127.0.0.1 only (not visible from other computers) and stops it when the app closes.',
        arrancando: 'Starting OmniRoute… The first time it can take up to a minute.',
        detener: 'Stop',
        gestionado: 'Running: started by WolfCore Dev on {host}:{puerto}.',
        ajeno:
          'Something responds on {host}:{puerto} and WolfCore Dev did not start it (it cannot be stopped from here). If it is your OmniRoute, continue with step 3.',
        terminal: 'Open a terminal with the command',
        comandoAyuda:
          'Or start it yourself in a terminal (the button already binds it to 127.0.0.1):',
        errorProceso: 'OmniRoute stopped while starting. Check the last lines of its log.',
        registro: 'OmniRoute log (last lines)',
        sinAtar: 'It could not be tied to WolfCore Dev closing: stop it before quitting.',
        panel: 'Open the OmniRoute dashboard',
        panelAyuda:
          'In the dashboard, go to “Endpoints”, create an API key and copy it. The first time it will ask you to create an access password.',
        clave: 'OmniRoute API key',
        claveAyuda:
          'Required: paste the key you created in the OmniRoute dashboard. It is stored encrypted on this computer, like the other keys, and is never shown again.',
        anadirProbar: 'Add and test the connection',
        guardarProbar: 'Save key and test',
        sigueSinResponder: 'Checked: still not responding on {host}:{puerto}.',
        responde: 'Checked: something is responding on {host}:{puerto}.',
        claveAuto:
          'Leave it empty to use the key WolfCore Dev generated, or paste another one created in the dashboard. It is stored encrypted and never shown again.',
        claveWolf:
          'WolfCore Dev started it with a required key: it generated its own key, stores it encrypted on this computer and sets it on the provider by itself. You do not need to create another one in the dashboard.',
        ajenoSinControl:
          'It is running outside WolfCore’s control; if it does not require a key, any program on your computer can use it.',
      },
      documentacion: 'Documentation',
    },
    descripcion:
      'Cloud AI providers. Keys are stored encrypted on this computer and are never shown.',
    nube: {
      titulo: 'Cloud AI',
      agregar: 'Add your own provider',
      agregarAyuda:
        'Registers a cloud AI service with your own key. The guides above open this same form prefilled; use this button for a service that is not in them.',
      vacio:
        'You have not added any provider yet. Add OpenAI, Anthropic, Gemini, Hermes (Nous) or an OpenAI-compatible one.',
      errorLista: 'Could not read the provider list',
    },
    local: { titulo: 'Local AI' },
    pestanas: {
      etiqueta: 'AI sections',
      agentes: 'Agents',
      nube: 'Cloud',
      local: 'Local models',
    },
    tipos: {
      ollama: 'Ollama',
      hermes: 'Hermes (Nous Research)',
      gemini: 'Google Gemini',
      openai: 'OpenAI',
      anthropic: 'Anthropic Claude',
      compatible: 'OpenAI-compatible',
    } as Record<string, string>,
    tarjeta: {
      clave: 'Key',
      sinClave: 'No key',
      claveIlegible: 'Saved (could not be read)',
      url: 'Base URL',
      modeloPorDefecto: 'Default model',
      ninguno: 'None',
      probarConexion: 'Test connection',
      probarConexionAyuda: 'Lists the provider models. Spends no tokens.',
      probando: 'Testing…',
      conectado: (ms: number, n: number) => `Connected · ${ms} ms · ${n} models`,
      verModelos: (n: number) => `Show the ${n} models`,
      soloGratuitos: 'Free only',
      fallo: 'Could not connect',
      probarMensaje: 'Test a message',
      probarMensajeAyuda:
        'Sends a short fixed message to check that the model answers. Spends a few tokens.',
      elegirModelo: 'Model for the message',
      sinModelo: 'Test the connection or set a default model to pick one.',
      enviando: 'Sending…',
      respuesta: (ms: number) => `Answer in ${ms} ms`,
      tokens: (entrada: number, salida: number) => `${entrada} input tokens, ${salida} output`,
      usar: 'Use in a project',
      editar: 'Edit',
      borrar: 'Delete',
      acciones: (nombre: string) => `${nombre} actions`,
    },
    costo: {
      titulo: 'Test a message',
      texto: (modelo: string, proveedor: string) =>
        `A short fixed message will be sent to the ${modelo} model of ${proveedor}. It spends tokens from your account: the answer is cut at 16 tokens and usually costs fractions of a cent.`,
      enviar: 'Send the message',
    },
    dialogo: {
      nombreObligatorio: 'Enter a name for the provider.',
      urlInvalida:
        'The address must start with https://. Only http://127.0.0.1 (your own computer) may go unencrypted, with no user, spaces or parameters.',
      claveLarga:
        'The key is too long (512 characters at most): check that you pasted only the key.',
      claveMalFormada: 'The key cannot contain spaces, line breaks or accented letters.',
      avanzado: 'Advanced',
      nuevo: 'Add AI provider',
      editar: (nombre: string) => `Edit ${nombre}`,
      tipo: 'Type',
      preset: 'Compatible provider',
      presetAyuda: 'Fills in the name and URL; you can change them.',
      presetOtro: 'Other',
      documentacion: 'View documentation',
      nombre: 'Name',
      urlBase: 'Service address (leave empty to use the official one)',
      urlAyuda:
        'Only https://, or http:// to your own computer (127.0.0.1). If left empty, the provider’s official address is used.',
      urlObligatoria: 'Enter the base URL of the compatible provider.',
      modelo: 'Model (optional)',
      modeloAyuda: 'If left empty, the provider’s default model is used.',
      clave: 'API key',
      claveNueva: 'Paste the key',
      claveGuardada: (final: string) =>
        `A key is saved (${final}). Type another one only if you want to replace it.`,
      claveAyuda:
        'It is stored encrypted on this computer and never shown again. Only the last 4 characters are visible.',
      claveOpcional: 'Optional for local servers (LM Studio).',
      borrarClave: 'Delete the key',
      guardar: 'Save',
      guardado: (nombre: string) => `${nombre} saved`,
      urlCambiaTitulo: 'The key will go to another URL',
      urlCambiaTexto: (url: string) =>
        `This provider has a saved key. From now on it will be sent to ${url}. Confirm only if you trust that server.`,
      urlCambiaConfirmar: 'Send the key to the new URL',
    },
    borrar: {
      claveTitulo: (nombre: string) => `Delete the ${nombre} key?`,
      claveTexto:
        'The key is deleted from this computer. The .env files where you wrote it are not touched: change it there too if you revoke it.',
      proveedorTitulo: (nombre: string) => `Delete ${nombre}?`,
      proveedorTexto:
        'The provider and its saved key are deleted. The .env files of your projects are not touched.',
      respaldos: (n: number) =>
        n === 1
          ? 'Also delete the .env copies of 1 project that hold this key in plain text'
          : `Also delete the .env copies of ${n} projects that hold this key in plain text`,
      respaldosAyuda:
        'WolfCore Dev keeps copies of the .env before writing it, outside the projects. Deleting them cannot be undone.',
      claveBorrada: 'Key deleted',
      proveedorBorrado: (nombre: string) => `${nombre} deleted`,
      respaldosBorrados: (n: number) => `The .env copies of ${n} project(s) were deleted`,
    },
    env: {
      titulo: (nombre: string) => `Use ${nombre} in a project`,
      proyecto: 'Project',
      sinProyectos: 'There are no mounted projects.',
      modelo: 'Model (AI_MODEL)',
      modeloAyuda: 'Optional. Pick one from the list or type it.',
      vista: 'Block that will be written to .env (the key is shown masked)',
      cargando: 'Preparing the preview…',
      textoPlano:
        'The key will be stored in plain text in the project .env. Anyone with access to that folder will be able to read it.',
      copiaPrevia:
        'The current .env is copied first, outside the project (in the WolfCore Dev data folder).',
      sinClave: 'This provider needs a key: save it before using it in a project.',
      gitignoreFalta: 'The project .gitignore does not ignore .env.',
      gitignoreNoExiste: 'The project has no .gitignore.',
      gitignoreOk: '.gitignore already ignores .env.',
      agregarGitignore: 'Add .env to .gitignore',
      gitignoreTitulo: 'Change .gitignore',
      gitignoreTexto:
        'The line .env will be added to the project .gitignore (or the file will be created), with a previous copy.',
      gitignoreConfirmar: 'Add to .gitignore',
      versionadoTitulo: 'Git already tracks the .env of this project',
      versionadoTexto:
        'Even if it is in .gitignore, the next commit would upload the key. Before writing it, remove it from the index and commit:',
      desconocidoTitulo: 'Could not check whether git tracks the .env',
      desconocidoTexto:
        'Git did not answer (it is not installed or the folder is not trusted). If the .env is already in the repository, the next commit would upload the key. Check it with:',
      aceptarVersionado: 'I understand the risk: write the key anyway',
      aceptarTitulo: 'Write even though git may upload the key',
      aceptarTexto:
        'If the .env is in the repository, the key will end up in the next commit and in the history. Do it only if you already ran git rm --cached .env or the repository is only yours.',
      aceptarConfirmar: 'I accept the risk',
      conflictoTitulo: 'The .env already defines these variables with another value',
      reemplazar: (claves: string) => `Replace ${claves}`,
      reemplazarTitulo: 'Replace .env variables',
      reemplazarTexto: (claves: string) =>
        `The ${claves} lines the .env already had will be removed and the WolfCore Dev block ones will stay. The previous .env is copied first.`,
      reemplazarConfirmar: 'Replace',
      escribir: 'Write to .env',
      confirmarTitulo: 'Write the key in plain text',
      confirmarTexto: (carpeta: string) =>
        `The key will be written unencrypted in ${carpeta}. Do not share that file or upload it to a repository.`,
      confirmar: 'Write the key',
      escrito: (proyecto: string) => `AI block written to the .env of ${proyecto}`,
      copiarComando: 'Copy command',
    },
  },
  iaProyecto: {
    hostPrivado:
      'The base URL points to a computer on your local network or a link-local address: your key would be sent to that computer. Confirm it is yours and trusted.',
    pestanas: {
      uso: 'Usage',
      combos: 'Combos',
      reglas: 'Rules',
    },
    reglas: {
      editarAyuda:
        'Here you can change the rest of the file. The WolfCore Dev block (between its marks) cannot be edited: it stays as it is. The changes are shown and a dated copy is saved before writing.',
      estadoExiste: (kb: string) => `Exists · ${kb}`,
      estadoNuevo: 'Does not exist: it will be created when saving',
      guardarCambios: 'Save changes',
      editorEtiqueta: 'File contents',
      titulo: 'AI rules for a project',
      proyecto: 'Project',
      archivo: 'File',
      vistaPrevia: 'Show preview',
      cambios: 'Changes',
      acciones: {
        borrar: 'The file will be deleted: it only had the WolfCore Dev rules.',
        crear: 'The file will be created with the block.',
        agregar: 'The block will be added at the end.',
        reemplazar: 'The existing block will be updated.',
        quitar: 'The block will be removed.',
        sin_cambios: 'There is nothing to change.',
      },
      copia: 'A dated copy of the current file is saved before writing.',
      escribir: 'Write to the project',
      quitar: 'Remove from the project',
      confirmarEscribir: (archivo: string) => `Write the rules to ${archivo}?`,
      confirmarQuitar: (archivo: string) => `Remove the WolfCore Dev block from ${archivo}?`,
      hecho: (archivo: string) => `${archivo} updated.`,
      hechoCopia: 'A copy of the previous file was saved.',
      sinProyectos: 'There are no projects yet.',
    },
    combos: {
      salud: {
        sinDatos: 'Not measured',
        sano: 'Responding well',
        lento: 'Slow',
        falla: 'Failing',
        medir: 'Measure',
        ayuda:
          'It is measured with the model list (it sends nothing of yours) and with the combo tests; valid only for this session.',
      },
      titulo: 'AI combos',
      intro:
        "A combo groups a provider, a model and an agent, with fallback providers in case the main one fails. It is applied to a project's .env in one step. Keys are not stored in the combo or written to the .env: they stay in the encrypted store.",
      nuevo: 'New combo',
      vacio: 'There are no combos yet.',
      sinProveedores: 'First add a provider in the Cloud tab.',
      sinModelo: 'provider model',
      sinAgente: 'no agent',
      proveedorBorrado: 'Provider removed',
      respaldosEtiqueta: 'Fallbacks',
      editar: 'Edit',
      borrar: 'Delete',
      aplicar: 'Apply to a project',
      probar: 'Test the chain',
      form: {
        estrategias: {
          prioridad: 'Priority',
          rapida: 'Fastest',
          rotacion: 'Rotation',
        },
        estrategia: 'Strategy',
        estrategiaAyuda:
          'Priority: in the given order. Fastest: starts with the one that answered quickest (measured with “Measure” and the tests). Rotation: starts with a different one each time.',
        plazo: 'Wait for each provider (seconds)',
        plazoAyuda:
          'If a provider hangs and does not answer in that time, the next one is tried (3 to 60).',
        tituloNuevo: 'New combo',
        tituloEditar: 'Edit combo',
        nombre: 'Name',
        proveedor: 'Provider',
        modelo: 'Model',
        modeloAyuda: 'Empty: the provider model is used.',
        agente: 'Agent',
        respaldos: 'Fallback providers',
        respaldosAyuda:
          'They are tried in order if the previous one fails because of quota, balance, timeout or error. One attempt per provider.',
      },
      borrarTitulo: (nombre: string) => `Delete the combo "${nombre}"?`,
      borrarTexto: 'Only the combo is deleted; providers and their keys do not change.',
      aplicarDialogo: {
        quitaClave:
          'The current AI block in the .env holds a key written with "Use in a project". Applying the combo removes it from the .env (it stays in the dated copy).',
        quitarClave: 'Remove the key from the .env',
        titulo: (nombre: string) => `Apply "${nombre}"`,
        proyecto: 'Project',
        bloque: 'Block that will be written to the .env',
        existeEnv: 'The .env already exists: a dated copy will be saved.',
        sinEnv: 'The .env will be created.',
        conflictos: (claves: string) =>
          `The .env already defines ${claves} with a different value.`,
        reemplazar: 'Replace those variables',
        avisoClave: (proveedor: string) =>
          `This block does not write the key of ${proveedor}. If your project needs it, use "Use in a project" in the Cloud tab, which asks for your confirmation.`,
        escribir: 'Write to the .env',
        hecho: '.env updated.',
        hechoCopia: 'A copy of the previous .env was saved.',
      },
      prueba: {
        titulo: 'Test message',
        texto:
          'A very short test message will be sent through the chain of providers and uses tokens from your account. Nothing from your project is sent.',
        enviar: 'Send',
        respondio: (nombre: string) => `${nombre} responded.`,
        respondioRespaldo: (nombre: string) => `A fallback provider responded: ${nombre}.`,
        fallo: 'No provider responded.',
        intentos: {
          ok: 'responded',
          limite: 'out of quota',
          sin_saldo: 'out of balance',
          plazo: 'did not respond in time',
          sin_red: 'no connection',
          error: 'server error',
          sin_clave: 'no key saved',
          sin_modelo: 'no model',
          tope: 'time limit reached',
        },
      },
    },
  },
  iaLocal: {
    descripcion:
      'Language models that run on your computer with Ollama. Use them from your projects without sending data to the internet.',
    sinInstalarTitulo: 'Ollama is not installed',
    sinInstalar: 'Install it from Services to download and use models on your computer.',
    irAServicios: 'Go to Services',
    externo:
      'This Ollama is managed by another program (it runs outside WolfCore Dev): its models are shown, tested and used here, but not downloaded or deleted. To have WolfCore Dev manage it, install Ollama from Services.',
    apagadoTitulo: 'Ollama is stopped',
    apagado: 'Start it to view, download and try models.',
    iniciando: 'Ollama is starting…',
    errorTitulo: 'Ollama failed to start',
    encender: 'Start Ollama',
    verServicios: 'View in Services',
    modelos: 'Installed models',
    sinModelos: 'No models yet. Download one below.',
    errorModelos: 'Could not read the model list',
    recargar: 'Reload the list',
    total: (n: number) => plural(n, 'model', 'models'),
    espacio: 'Space used',
    espacioAyuda: 'Space taken by all models in the data folder.',
    probarDe: (modelo: string) => `Try ${modelo}`,
    borrarDe: (modelo: string) => `Delete ${modelo}`,
    borrarTitulo: (modelo: string) => `Delete the model ${modelo}?`,
    borrarTexto: (tamano: string) =>
      `This frees ${tamano} of disk space. To use it again you will need to download it again.`,
    borrado: (modelo: string) => `Model ${modelo} deleted`,
    compat: {
      capacidades: {
        vision: 'Vision',
        herramientas: 'Tools',
        razonamiento: 'Reasoning',
        codigo: 'Code',
        embeddings: 'Embeddings',
        contextoLargo: 'Long context',
        aviso:
          'Capabilities come from a table of known models; a model that is not in it shows none.',
      },
      etiquetas: {
        recomendado: 'Recommended',
        liviano: 'Light',
        equilibrado: 'Balanced',
        pesado: 'Heavy',
        dificil: 'Hard on this computer',
      },
      sugerenciaVram:
        'For your computer: models up to ≈{b}B, which fit in the graphics card memory.',
      sugerenciaRam: 'For your computer: models up to ≈{b}B, which run in RAM.',
      sugerenciaPequena: 'For your computer: only very small models (under 1B).',
      sugerenciaDesconocida:
        "Your computer's hardware could not be read, so there is no recommendation.",
      aviso: 'This is only guidance: you can download any model.',
      comprobando: 'Checking your computer…',
      niveles: {
        recomendado: 'Recommended',
        lento: 'May be slow',
        'no-cabe': 'Does not fit',
        desconocido: 'No data',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Fits comfortably in the graphics card memory (needs ≈{necesario} of {disponible}).',
        'justo-vram':
          'Fits in the graphics card, but only just (needs ≈{necesario} of {disponible}).',
        'solo-ram':
          'Does not fit in the graphics card and will run in RAM (needs ≈{necesario} of {disponible} usable): slower.',
        'cabe-ram': 'Fits comfortably in RAM (needs ≈{necesario} of {disponible} usable).',
        'ram-justo':
          'Fits in RAM, but only just (needs ≈{necesario} of {disponible} usable): may be slow.',
        'cpu-limite':
          'Fits in RAM with room to spare (needs ≈{necesario} of {disponible} usable), but without a usable graphics card the CPU computes it slowly: may be slow.',
        'sin-memoria': 'Needs ≈{necesario} of memory and your computer has ≈{disponible}.',
        'sin-disco': 'There is not enough free disk space to download it ({disponible} left).',
        'tamano-desconocido':
          'The model size could not be checked (no connection to the Ollama registry).',
        'equipo-desconocido': "Your computer's memory could not be read.",
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Matching models',
      sinCoincidencias:
        'No known model matches: you can type the exact name from ollama.com/library.',
      titulo: 'Download a model',
      campo: 'Model name',
      placeholder: 'llama3.2, qwen2.5-coder:7b…',
      ayuda: 'Type the name Ollama uses (ollama.com/library) or choose a suggestion.',
      boton: 'Download',
      invalido: 'Use letters, numbers and . _ : / - (for example llama3.2)',
      yaInstalado: 'That model is already installed',
      enCurso: 'That model is already downloading',
      confirmarTitulo: (modelo: string) => `Download ${modelo}?`,
      confirmarTexto:
        'You can cancel the download at any time; what was already downloaded is discarded.',
      tamano: (t: string) => `Download size: ${t}.`,
      tamanoDesconocido:
        'The size could not be checked (no connection to the Ollama registry). Models usually take 1 to over 40 GB.',
      libre: (l: string) => `Free space on the models disk: ${l}.`,
      libreDesconocido: 'The free disk space could not be measured.',
      sinEspacio: (t: string, l: string) =>
        `Not enough space: the model takes ${t} and only ${l} is free. Free some space or choose a smaller model.`,
      confirmar: 'Download',
    },
    progreso: {
      quedan: (t: string) => `${t} left`,
      resumenTiempos: (
        total: string,
        manifiesto: string,
        descarga: string,
        verificacion: string,
        guardado: string,
      ) =>
        `Took ${total}: manifest ${manifiesto}, download ${descarga}, verification ${verificacion}, saving ${guardado}.`,
      fases: {
        preparando: 'Preparing…',
        descargando: 'Downloading',
        verificando: 'Verifying',
        guardando: 'Saving',
        listo: 'Done',
      } as Record<string, string>,
      de: (hecho: string, total: string) => `${hecho} of ${total}`,
      cancelarDe: (modelo: string) => `Cancel the ${modelo} download`,
      cancelando: 'Canceling…',
      listo: (modelo: string) => `${modelo} downloaded`,
      cancelado: (modelo: string) => `${modelo} download canceled`,
      error: (modelo: string) => `Could not download ${modelo}`,
      descartar: 'Dismiss',
      descartarDe: (modelo: string) => `Dismiss the ${modelo} notice`,
    },
    prueba: {
      titulo: 'Try a model',
      modelo: 'Model',
      elegir: 'Choose a model',
      prompt: 'Message',
      placeholder: 'Type a short question and press Enter',
      enviar: 'Send',
      respuesta: 'Response',
      pensando: 'The model is responding… the first time can take a while as it loads.',
      vacia: '(The model returned no text.)',
      sinModelos: 'Download a model to try it.',
    },
    conexion: {
      titulo: 'Connecting from your projects',
      base: 'Ollama base URL',
      openai: 'OpenAI-compatible endpoint',
      env: 'Block for the .env file',
      envAyuda:
        'Works for Laravel or for a FastAPI bot. WolfCore Dev does not write to your projects.',
      copiarEnv: 'Copy block',
      copiarDato: (dato: string) => `Copy ${dato}`,
    },
  },
  proyectos: {
    titulo: 'Projects',
    descripcion:
      'Each project is a folder with its .test site, its install recipe and its processes.',
    agregar: 'Use an existing folder or repository',
    vacioTitulo: 'No projects yet',
    vacio:
      'Create a project from scratch (Laravel, WordPress, a static site…) or use a folder or repository you already have. WolfCore Dev detects the type and sets it up step by step.',
    pasos: {
      porTipo: {
        'copiar-proyecto': 'Copy the source project code',
        'composer-install': 'Install PHP dependencies (composer install)',
        'env-crear': 'Create the .env file',
        'key-generate': 'Generate the application key',
        'bd-crear': 'Create the database',
        'bd-restaurar': 'Restore a backup',
        migrar: 'Migrate the database',
        'storage-link': 'Link storage (storage:link)',
        'npm-ci': 'Install Node dependencies (npm ci)',
        'npm-build': 'Build assets (npm run build)',
        'python-venv': 'Create the virtual environment (.venv)',
        'pip-install': 'Install Python dependencies (pip)',
        'pgvector-activar': 'Enable pgvector on the database',
        'sitio-crear': 'Create the site',
        comando: 'Project command',
      } as Record<string, string>,
      sitioCrear: (dominio: string) => (dominio ? `Create the site ${dominio}` : 'Create the site'),
      bdRestaurar: (archivo: string | null) =>
        archivo ? `Restore the backup ${archivo}` : 'Restore a backup',
      migrar: 'Migrate the database',
      migrarSemilla: 'Migrate the database and load test data (--seed)',
      comando: (linea: string) => (linea ? `Run: ${linea}` : 'Project command'),
    },
    estadoPaso: {
      pendiente: 'Pending',
      corriendo: 'Running',
      listo: 'Done',
      error: 'Error',
      omitido: 'Skipped',
    } as Record<string, string>,
    estadoReceta: {
      inactiva: 'Not set up',
      corriendo: 'Setting up…',
      lista: 'Set up',
      error: 'A step failed',
      cancelada: 'Setup canceled',
      incompleta: 'Setup incomplete',
    } as Record<string, string>,
    agregarDialogo: {
      titulo: 'Use an existing folder or repository',
      pestanas: { github: 'GitHub', url: 'Git URL', carpeta: 'Folder' },
      destino: 'Destination folder',
      destinoAyuda: (base: string) =>
        `It is cloned into ${base}. For another location, use "Choose folder…".`,
      nombreCarpeta: 'Folder name',
      nombrePlaceholder: 'my-project',
      elegirDestino: 'Choose folder…',
      destinoPorDefecto: 'Use the projects folder',
      clonar: 'Clone',
      clonando: 'Cloning…',
      clonado: 'Repository cloned',
      errorClonar: 'Could not clone the repository',
      sinCancelar:
        'The clone cannot be interrupted from here: wait for it to finish (it may take several minutes).',
      sinGit:
        'Git is not installed. Install it with the button (winget, only for your user): it is detected without closing this dialog.',
    },
    github: {
      comprobando: 'Checking the connection with GitHub…',
      estadoGh: (usuario?: string) =>
        usuario ? `Connected with GitHub CLI as ${usuario}` : 'Connected with GitHub CLI',
      estadoToken: 'Connected with a personal token',
      estadoNinguna: 'Not connected to GitHub',
      ayudaNinguna:
        'Sign in with GitHub CLI (recommended) or use a fine-grained personal token with read access to contents.',
      instalarGh: 'Install GitHub CLI',
      instalandoGh: 'Installing GitHub CLI…',
      ghInstalado: 'GitHub CLI installed. Now sign in.',
      iniciarSesion: 'Sign in',
      sesionAbierta: 'A sign-in window was opened. When you are done, press "Check again".',
      comprobar: 'Check again',
      usarToken: 'Use a token',
      token: 'GitHub personal token',
      tokenPlaceholder: 'github_pat_…',
      tokenAyuda:
        'It is stored encrypted on this computer and is never shown again or written to projects.',
      guardarToken: 'Save token',
      tokenGuardado: 'Token saved',
      quitarToken: 'Remove token',
      tokenQuitado: 'Token removed',
      buscar: 'Search repositories',
      cargando: 'Loading repositories…',
      sinRepos: 'No repositories found.',
      cargarMas: 'Load more',
      privado: 'Private',
      yaClonado: 'Already cloned',
      yaClonadoAyuda: 'A project already uses this repository or its destination folder.',
      actualizado: (fecha: string) => `Updated ${fecha}`,
      elegir: 'Choose',
      errorRepos: 'Could not read the repository list',
    },
    url: {
      etiqueta: 'Repository URL',
      placeholder: 'https://github.com/user/project.git',
      ayuda: 'https://…, git@host:path or user/project (GitHub). No user or password in the URL.',
      invalida: 'Use https://…, git@host:path or user/project',
    },
    carpeta: {
      titulo: 'Project already on this computer',
      texto: 'Choose the folder: the project type is detected and its recipe is suggested.',
      elegir: 'Choose folder',
      manual: 'Add without a recipe (manual setup)',
      yaEsProyecto: (nombre: string) => `That folder is already the project ${nombre}.`,
      vigilarTitulo: 'Your projects folder',
      vigilarTexto:
        'Choose the folder where you keep your projects, for example C:\\Projects. WolfCore Dev tells you when a new one appears and also clones repositories there.',
      vigilando: (carpeta: string) => `Watching ${carpeta}`,
      sinVigilar: 'No folder is being watched.',
      vigilar: 'Choose folder',
      cambiarVigilada: 'Change',
      dejarDeVigilar: 'Stop watching',
    },
    asistente: {
      titulo: (nombre: string) => `Set up ${nombre}`,
      cargando: 'Analyzing the project…',
      origenYml: "The recipe comes from the repository's wolfcore.yml.",
      origenDefecto: 'Recipe suggested for the project type.',
      deteccion: 'What was detected',
      deteccionAyuda: 'Correct it if anything does not match the project.',
      tipo: 'Type',
      php: 'PHP',
      phpNinguno: 'None installed',
      node: 'Node',
      python: 'Python',
      java: 'Java',
      dotnet: '.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
      zig: 'Zig',
      kotlin: 'Kotlin',
      dart: 'Dart',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
      versionAuto: 'Whichever is detected',
      servicios: 'Services',
      serviciosNinguno: 'None',
      nombresServicio: {
        mysql: 'MySQL',
        mariadb: 'MariaDB',
        postgresql: 'PostgreSQL',
        mongodb: 'MongoDB',
        redis: 'Redis',
        mailpit: 'Mailpit',
      } as Record<string, string>,
      detectado: (v: string) => `Detected: ${v}`,
      nodeInstalar: 'Node is not installed: install it in Services.',
      pythonInstalar: 'Python is not installed: install it in Services.',
      lenguajeInstalar: (nombre: string) => `${nombre} is not installed: install it in Services.`,
      dominio: 'Domain',
      puertoProxy: 'Local port',
      puertoPlaceholder: '8000',
      puertoAyuda:
        'The port your app listens on (e.g. your “npm run dev” or Vite port: 8000, 5173…); the site forwards requests to it.',
      receta: 'Steps',
      recetaAyuda:
        'They run in order. Turn off the ones you do not want; optional ones can be moved.',
      subir: 'Move up',
      bajar: 'Move down',
      fijo: 'This step is required',
      restaurar: 'Restore a backup…',
      cambiarRespaldo: 'Change backup',
      quitarRespaldo: 'Remove backup',
      sobrescribir: 'Overwrite the database if it already has tables',
      semilla: 'Load test data (--seed)',
      sinMotor: 'No database: choose an engine in Services to create one or restore a backup.',
      confio: p12En.confianza.casilla,
      confioAyuda:
        "The steps run the project's programs (composer, npm, pip, migrations) on your computer. Only check this if you know the code.",
      montar: 'Set up project',
      montando: 'Setting up project…',
      reintentar: 'Retry',
      omitir: 'Skip',
      cancelar: 'Cancel',
      cancelando: 'Canceling…',
      cerrar: 'Close',
      cerrarCorriendo: 'Hide (keeps running in the background)',
      abrirSitio: 'Open site',
      verRegistro: 'View log',
      ocultarRegistro: 'Hide log',
      listo: 'The project is ready.',
      fallo: (paso: string) => `Failed: ${paso}. Retry, skip it or cancel; nothing was undone.`,
      cancelada: "Setup was canceled. You can resume it from the project's card.",
      incompleta: 'Some steps have not run yet.',
      errorCrear: 'Could not create the project',
      errorReceta: 'Could not read the recipe',
      recetaCambio:
        "The project's recipe (wolfcore.yml) changed since you trusted it. Retry uses the recipe saved last time.",
      recargar: 'Review the new recipe',
      seguirGuardada: 'Continue with the saved one',
      soloLectura:
        "The type, PHP, domain, versions and port are the project's: change them with Edit.",
    },
    tarjeta: {
      receta: 'Setup',
      reinstalar: 'Reinstall dependencies',
      reinstalarTitulo: (nombre: string) => `Run the ${nombre} recipe?`,
      reinstalarTexto:
        'The steps of the last setup are repeated (the ones you reviewed in the wizard):',
      noRestaura: 'not restored again',
      recetaCambio:
        'The project\'s recipe (wolfcore.yml) changed since you trusted it. Reinstall repeats the saved one; use "Review recipe" to review the new one.',
      revisarReceta: 'Review recipe',
      preparar: 'Set up…',
      ejecutar: 'Run',
      verPreparacion: 'View setup',
      sinConfianza: p12En.confianza.asistente,
      runtimes: 'Version warnings',
      verRegistros: 'View logs',
      verEnBases: 'View in Databases',
      conectarRedis: 'Connect to Redis',
      redisYaConectado: (url: string) => `The .env already uses ${url}.`,
      redisDistintaTitulo: 'REDIS_URL already has another value',
      redisDistintaTexto: (url: string) =>
        `It will be replaced on its own line with ${url}. You will see the preview first, and a copy of the .env will be saved.`,
      redisDistintaConfirmar: 'Review the change',
      abrirAgente: 'Open an AI agent',
      vscode: 'Editor',
      vscodeAyuda: 'Open the project folder in the default editor',
      vscodeError: 'Could not open the editor',
      baseDatos: 'Database',
      baseDatosAyuda: (base: string) =>
        `Open the "${base}" database already signed in (Adminer or phpMyAdmin)`,
      baseDatosSinDetectar: "Open the project's database (Adminer or phpMyAdmin)",
      sinBase: "The project's .env does not declare a MySQL, MariaDB or PostgreSQL database.",
      adminerNoListo: 'Adminer is not ready',
      entradaAutomatica: 'Opens already signed in, without typing the password.',
      elegirBd: 'Choose Adminer or phpMyAdmin',
      opcionAdminer: 'Adminer',
      opcionPhpMyAdmin: 'phpMyAdmin',
      opcionPhpMyAdminSoloMysql: 'phpMyAdmin (MySQL and MariaDB only)',
      abrirBaseAdminer: (base: string) => `Open “${base}” in Adminer`,
      opcionPgAdmin: 'Open in pgAdmin',
      phpMyAdminNoListo: 'phpMyAdmin is not ready',
      entroComoAdmin: (usuario: string) =>
        `Signed in as ${usuario}, the server administrator, because this project does not use its own user. In the .env manager, “Use own user” creates one limited to its database.`,
      entroComoAdminSinClave: (usuario: string) =>
        `Signed in as ${usuario}, the server administrator: the password of this project's own user is not stored on this computer. In the .env manager, “Use own user” generates a new one.`,
      abrirSitio: 'Open the site in the browser',
      github: 'Repository',
      abrirRemoto: (url: string) => `Open ${url}`,
      confiado: 'Trusted',
      confiadoAyuda: 'Its install steps can be run.',
    },
    git: {
      rama: (rama: string) => rama,
      sinRama: 'Detached HEAD',
      cambios: (n: number) => plural(n, 'uncommitted change', 'uncommitted changes'),
      limpio: 'No changes',
      atras: (n: number) => `${n} to pull`,
      adelante: (n: number) => `${n} to push`,
      traer: 'Pull changes',
      traerAyuda:
        'git pull without merging: if there are local changes or diverged branches, nothing is touched.',
      alDia: 'Already up to date.',
      actualizado: 'Changes pulled',
      sugeridosTitulo: 'Changes pulled',
      sugeridosTexto: 'Based on what changed, it is a good idea to run these steps:',
      sugeridosNinguno: 'No steps need to run.',
      migracionesNuevas: (n: number) => plural(n, 'new migration', 'new migrations'),
      ejecutarSugeridos: 'Run steps',
      corridaTitulo: 'Steps after pulling changes',
      corridaAyuda: "Does not change the project's saved recipe.",
      ahoraNo: 'Not now',
      errorEstado: 'Could not read the Git status',
      commitIa: {
        boton: 'Suggest commit',
        ayuda:
          'Uses AI to propose a message for what is staged (git add) and commits if you accept it.',
        titulo: 'Commit with a suggested message',
        con: 'Write with',
        grupoProveedores: 'Providers',
        grupoLocales: 'Local models',
        grupoAsistentes: 'Subscription assistants',
        modelo: 'Model',
        sinProveedores:
          'There is nothing to suggest with yet. Set up an AI provider (AI screen), install a model in Ollama or LM Studio, or install Claude Code, Codex, Gemini CLI or Qwen Code.',
        privacidad:
          'The staged diff is sent to the provider, without .env, keys, certificates, credential files or binaries, and up to 20,000 characters. It uses few tokens.',
        privacidadLocal:
          'The model runs on this computer: the diff never leaves it. .env files, keys, certificates, credential files and binaries are left out, and at most 20,000 characters are sent.',
        privacidadAsistente:
          'The assistant sends the diff to its service with the account you are signed in to, and it counts against your plan. It goes without .env files, keys, certificates, credential files or binaries, and at most 20,000 characters.',
        sugerir: 'Suggest message',
        mensaje: 'Message (you can edit it)',
        commit: 'Commit',
        commitAyuda: 'Only what is staged (git add): it does not add files or push.',
        hecho: 'Committed what was staged.',
      },
    },
    procesos: {
      titulo: 'Processes',
      /** Mensaje del supervisor de un proceso sin reinicio que salió con código 0. */
      terminado: 'Finished without errors',
      ninguno: 'No processes. Add npm run dev, queue:work, uvicorn…',
      agregar: 'Add process',
      editar: 'Edit process',
      nuevo: 'New process',
      interruptor: (nombre: string) => `Start or stop ${nombre}`,
      proxy: 'Proxy',
      proxyAyuda: 'Nginx sends the site to this process.',
      puerto: (p: number) => `:${p}`,
      reinicios: (n: number) => plural(n, 'restart', 'restarts'),
      verLog: 'View log',
      ocultarLog: 'Hide log',
      logVacio: 'No output yet.',
      abrirCarpetaLog: 'Open log folder',
      quitar: 'Remove process',
      quitarTitulo: (nombre: string) => `Remove the process ${nombre}?`,
      quitarTexto: 'If it is running, it is stopped.',
      nombre: 'Name',
      nombrePlaceholder: 'Vite',
      comando: 'Command',
      comandoPlaceholder: 'npm run dev',
      comandoAyuda: 'Program and arguments, no shell. Use quotes for arguments with spaces.',
      cwd: 'Folder',
      cwdPlaceholder: 'raiz',
      cwdAyuda: 'raiz or a project subfolder (for example, frontend).',
      puertoCampo: 'Port',
      puertoNinguno: 'None',
      puertoAyuda: 'Informational only, unless the process is the proxy target.',
      autoIniciar: 'Start when WolfCore Dev starts',
      reiniciar: 'Restart if it crashes',
      esProxy: 'Nginx proxy target',
      requiereReinicio:
        'The process is running: command, folder or port changes apply when it restarts.',
      reinicieAhora: 'Saved. Stop and start the process to apply the changes.',
      resuelto: 'What was missing when it started is now installed: restart the process to use it.',
      reiniciarAhora: 'Restart',
      guardado: 'Process saved',
      errores: {
        comando: 'Enter the command',
        puerto: 'The port must be between 1 and 65535',
        proxySinPuerto: 'The proxy target needs a port',
        cwd: 'Use raiz or a subfolder inside the project',
        repetido: 'A process with that name already exists',
      },
      estados: {
        encendido: 'Running',
        apagado: 'Stopped',
        iniciando: 'Starting…',
        error: 'Error',
        externo: 'External',
      } as Record<string, string>,
    },
    registros: {
      titulo: (nombre: string) => `${nombre} logs`,
      fuente: 'Source',
      ninguna: 'This project has no logs yet.',
      vacio: 'The log is empty.',
      actualizar: 'Refresh',
      abrirCarpeta: 'Open folder',
    },
    sugerencias: {
      titulo: (n: number) =>
        n === 1
          ? 'There is a new folder that looks like a project'
          : `There are ${n} new folders that look like projects`,
      montar: 'Set up',
      ignorar: 'Ignore',
      tipo: (tipo: string) => tipo,
    },
  },
  inicioExtra: {
    correo: 'Unread emails',
    correoApagado: 'Mailpit stopped',
    correoSinInstalar: 'Mailpit not installed',
    modelos: 'AI models',
    iaApagada: 'Ollama stopped',
    iaSinInstalar: 'Ollama not installed',
    iaExterno: 'External Ollama',
    sinLeer: 'Could not read',
    sinDato: '—',
  },
  /* ───────────── Performance panel, log viewer and MCP (Task 13) ───────────── */
  unidades: {
    bytes: ['B', 'KB', 'MB', 'GB', 'TB'],
    porSegundo: '/s',
    porcentaje: '%',
    segundos: 's',
    minutos: 'min',
    horas: 'h',
    dias: 'd',
    trabajador: (n: string) => `#${n}`,
  },
  panel: {
    actividadDisco: {
      titulo: 'Disk',
      unidad: 'Disk drive',
      activo: 'Active',
      ayudaActivo: 'Active time: the share of time the drive was reading or writing.',
      lectura: 'Read',
      escritura: 'Write',
      tipo: 'Type',
      tipoAyuda:
        'Drive type and how it connects. Windows does not report the form factor (M.2 or 2.5"); an NVMe SSD is almost always M.2.',
      noDisponible: 'Disk activity is not available on this system.',
      graficaActivo: (unidad: string, valor: string) =>
        `Active time chart for disk ${unidad} over the last 5 minutes; now ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `Read and write chart for disk ${unidad} over the last 5 minutes; read ${lectura}, write ${escritura}`,
    },
    titulo: 'Performance',
    ventana: 'Last 5 minutes',
    pausado: 'Paused while the window is hidden',
    esperando: 'Waiting for the first sample…',
    errorMuestreo: (detalle: string) => `Could not request performance sampling: ${detalle}`,
    cpu: 'CPU',
    ram: 'Memory',
    disco: 'Data disk',
    red: 'Network',
    deTotal: (usado: string, total: string) => `${usado} of ${total}`,
    libre: (libre: string) => `${libre} free`,
    ipLocal: 'Local IP',
    ipLocalAyuda: (nombre: string) =>
      `This computer’s address on your local network, through the “${nombre}” connection.`,
    bajada: 'Download',
    subida: 'Upload',
    noDisponible: 'not available',
    velocidad: 'Speed',
    velocidadAyuda: 'Current processor speed, as in Task Manager.',
    nucleosHilos: 'Cores · threads',
    encendido: 'Up time',
    encendidoAyuda: 'Time since the computer was turned on or restarted.',
    enUso: 'In use',
    disponible: 'Available',
    disponibleAyuda: 'Memory that programs can use right now.',
    total: 'Total',
    graficaCpu: (valor: string) => `CPU chart for the last 5 minutes; now ${valor}`,
    graficaRam: (valor: string) => `Memory chart for the last 5 minutes; now ${valor}`,
    graficaRed: (bajada: string, subida: string) =>
      `Network chart for the last 5 minutes; download ${bajada}, upload ${subida}`,
    insignias: { memoriaAlta: 'High memory' },
    discos: {
      salud: 'Disk health',
      titulo: 'Disk space',
      leyendo: 'Reading the disks…',
      sistema: 'System',
      datos: 'WolfCore data',
      ambos: 'System and WolfCore data',
      libre: (unidad: string, libre: string, pct: number) =>
        `${unidad} ${libre} free (${Number.isFinite(pct) ? new Intl.NumberFormat('en', { style: 'percent', maximumFractionDigits: 0 }).format(pct / 100) : `${pct}%`})`,
      poco: 'Low free space',
      casiLleno: 'Almost out of space',
      liberar: 'Free up space',
      versiones: 'Clean up unused versions',
      temporales: 'Clean up WolfCore temporary files and caches',
      ocupaMas: 'See what takes the most space',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} is already running outside WolfCore Dev (${programa}). You can use it as it is, or close it so WolfCore Dev manages it.`,
      titulo: 'Alerts',
      conflicto: (servicio: string, puerto: number, programa: string, pid: number) =>
        `${servicio} port ${puerto} is used by another program: ${programa} (PID ${pid}).`,
      ramAlta: (porcentaje: number) =>
        `System memory is at ${porcentaje} %. Stop what you are not using so everything responds better.`,
      huerfanoSinOrigen: (pid: number, puertos: number[]) =>
        `A php-cgi (PID ${pid}) that is not from this session is listening on ${puertos.join(', ')}; its program could not be determined.`,
      huerfanoAnterior: (nombre: string, pid: number, puertos: number[]) =>
        `${nombre} (PID ${pid}) is from a previous WolfCore Dev session and is still listening on ${puertos.join(', ')}.`,
      huerfanoAdmin: (nombre: string, pid: number, puertos: number[]) =>
        `Process from a previous WolfCore Dev session, opened with administrator permissions: ${nombre} (PID ${pid}) is listening on ${puertos.join(', ')}.`,
      huerfanoOtraCuenta: (nombre: string, pid: number, puertos: number[]) =>
        `Process from a previous WolfCore Dev session, opened with another Windows account: ${nombre} (PID ${pid}) is listening on ${puertos.join(', ')}.`,
      huerfanoAjeno: (nombre: string, pid: number, puertos: number[]) =>
        `${nombre} (PID ${pid}) belongs to another program and is listening on ${puertos.join(', ')}.`,
      ocupado: (servicio: string, puerto: number) => `Port ${puerto} of ${servicio} is in use.`,
      denegadoTitulo: 'Access denied',
      denegadoTexto: (nombre: string, pid: number) =>
        `WolfCore Dev cannot end ${nombre} (PID ${pid}) with its normal permissions: it was opened with administrator permissions or with another Windows account.`,
      denegadoAdmin:
        'It is a WolfCore Dev server, so you can end it with administrator permissions: Windows will ask you to confirm, and only that process will be closed after checking again that it is the same one.',
      denegadoAlternativas:
        'You can also restart the computer, or open Task Manager as administrator, go to Details and end that PID.',
      finalizarAdmin: 'End with administrator permissions',
      finalizadoAdmin: (nombre: string) => `${nombre} ended with administrator permissions`,
      grupo: (n: number) => `Problems found (${n})`,
      verTodos: (n: number) => `Show all ${n}`,
      verMenos: 'Show less',
      masAcciones: 'More actions',
      finalizar: 'End process',
      finalizarTitulo: 'End this process?',
      finalizarTexto: (nombre: string, pid: number) =>
        `${nombre} (PID ${pid}) will be closed without saving anything it has open. Only use this if you know that program is not needed.`,
      finalizado: (nombre: string) => `${nombre} ended`,
      verPuertos: 'View ports',
      errorPuertos: 'Could not check which programs are using the ports.',
    },
    procesos: {
      titulo: 'Services and processes',
      vacio: 'No services or project processes are running.',
      nombre: 'Name',
      cpu: 'CPU',
      ram: 'RAM',
      pid: 'PID',
      puerto: 'Port',
      encendido: 'Running',
      acciones: 'Actions',
      resto: 'Other services',
      detener: 'Stop',
      registros: 'View logs',
      servicio: 'Service',
      proyecto: 'Project',
      procesoDe: (proyecto: string, proceso: string) => `${proyecto}: ${proceso}`,
    },
  },
  registros: {
    titulo: 'Logs',
    descripcion: 'Follow the Nginx, PHP, service, site, project process and tunnel logs live.',
    fuente: 'Source',
    elegirFuente: 'Choose a log',
    sinFuentes: 'No logs yet. They appear when a service, site or process writes the first one.',
    buscar: 'Filter by text',
    niveles: { error: 'Errors', warning: 'Warnings', info: 'Information' } as Record<
      string,
      string
    >,
    pausar: 'Pause',
    reanudar: 'Resume',
    pausadoNuevas: (n: number) => (n === 1 ? '1 new line paused' : `${n} new lines paused`),
    copiar: 'Copy visible',
    copiadas: (n: number) => (n === 1 ? '1 line copied' : `${n} lines copied`),
    limpiar: 'Clear',
    abrirCarpeta: 'Open folder',
    alFinal: 'Follow the end',
    mostrarMas: 'Show more',
    ocultas: (n: number) => (n === 1 ? '1 earlier line not shown' : `${n} earlier lines not shown`),
    vacio: 'No lines yet. New ones appear here as soon as they are written.',
    sinCoincidencias: 'No line matches the filter.',
    cuenta: (visibles: number, total: number) =>
      visibles === total ? `${total} lines` : `${visibles} of ${total} lines`,
    descartadas: (n: number) => `(the last 5000 are kept; ${n} older ones discarded)`,
    grupos: {
      nginx: 'Nginx',
      php: 'PHP',
      servicio: 'Services',
      sitio: 'Sites',
      laravel: 'Laravel',
      proyecto: 'Project processes',
      tunel: 'Tunnels',
      ci3: 'CodeIgniter 3',
    },
    fuentes: {
      nginxAcceso: 'Nginx (access)',
      nginxError: 'Nginx (errors)',
      php: (version: string) => `PHP ${version}`,
      servicio: (nombre: string) => nombre,
      sitioAcceso: (dominio: string) => `${dominio} (access)`,
      sitioError: (dominio: string) => `${dominio} (errors)`,
      tunel: (sitio: string) => `${sitio} tunnel`,
      tunelSalida: (sitio: string) => `${sitio} tunnel (output)`,
      laravel: (sitio: string) => `${sitio}: laravel.log`,
      ci3: (sitio: string) => `${sitio}: CodeIgniter`,
      proceso: (sitio: string, proceso: string) => `${sitio}: ${proceso}`,
    },
  },
  cli: {
    avisoTerminalNueva:
      'Open a new terminal to see the change: terminals that are already open do not see it.',
    enPathSinCliente: 'In the PATH, but the command is missing',
    reparar: 'Repair',
    repararTitulo: 'Repair the wolf command?',
    repararTexto:
      'wolf is in the PATH but its files are incomplete. They will be copied again to the data folder and the local server will start, as when adding it.',
    titulo: 'Terminal: wolf command',
    descripcion:
      'Manage WolfCore Dev from PowerShell, cmd or Git Bash: wolf status, wolf use php@8.4, wolf share, wolf logs. It only works while the app is open.',
    activo: 'Available in the PATH',
    enPathSinServidor: 'In the PATH, server off',
    inactivo: 'Not in the PATH',
    agregarBoton: 'Add wolf to the PATH',
    quitarBoton: 'Remove wolf from the PATH',
    agregarTitulo: 'Add wolf to the user PATH?',
    agregarTexto:
      'The wolf command will be copied to the WolfCore Dev data folder, that folder will be added to your user PATH (a copy of the original PATH is kept) and a local server will start on 127.0.0.1 that only answers wolf, with a key that changes on every start. Publishing a site on the internet or changing the PHP of all terminals is always confirmed in the app window as well. You can remove it at any time.',
    agregar: 'Add',
    quitarTitulo: 'Remove wolf from the PATH?',
    quitarTexto:
      'The wolf folder will be removed from your user PATH, the local server will stop and the copied command will be deleted. Terminals that are already open do not change.',
    quitar: 'Remove',
    listoTitulo: 'wolf command updated',
    ayuda: 'Open a new terminal after adding it. The server only listens on 127.0.0.1.',
    aislado: 'With a test data folder (WOLFCORE_DATOS) the PATH is not touched.',
    errorCargar: (detalle: string) => `Could not read the wolf status: ${detalle}`,
  },
  mcp: {
    titulo: 'MCP server',
    descripcion:
      'Lets Claude Code and other assistants manage your sites, services and databases from this computer. It only listens on 127.0.0.1 and requires a token.',
    estado: 'Status',
    activo: 'Active',
    inactivo: 'Stopped',
    activar: 'Enable',
    detener: 'Stop',
    activado: 'MCP server active',
    detenido: 'MCP server stopped',
    direccion: 'Address',
    puerto: 'Port',
    puertoAyuda: 'Between 1024 and 65535. If it is active, it restarts on the new port.',
    puertoRango: 'Use a number between 1024 and 65535',
    puertoGuardado: (p: number) => `The MCP server will use port ${p}`,
    copiarConfig: 'Copy configuration for Claude Code',
    copiarConfigAyuda:
      'Copies the configuration with the token to the clipboard. Paste it into Claude Code; the token is not shown here.',
    configCopiada: 'Configuration copied to clipboard',
    regenerar: 'Regenerate token',
    regenerarTitulo: 'Regenerate the MCP server token?',
    regenerarTexto:
      'The current token stops working immediately: connected assistants will need to use the new configuration.',
    regenerado: 'Token regenerated. Copy the configuration again.',
    errorCargar: (detalle: string) => `Could not read the MCP server status: ${detalle}`,
    confirmacion: {
      titulo: 'An assistant is asking for confirmation',
      herramienta: 'Tool',
      pendientes: (actual: number, total: number) => `${actual} of ${total}`,
      aprobar: 'Approve',
      rechazar: 'Reject',
      aprobada: 'Action approved',
      rechazada: 'Action rejected',
      vencida: 'The request was no longer pending.',
      descartadas: (n: number) =>
        n === 1
          ? 'and 1 more that did not fit (it will expire on its own)'
          : `and ${n} more that did not fit (they will expire on their own)`,
      falloRespuesta: (detalle: string) =>
        `Could not send the response; the request is still pending. ${detalle}`,
      si: 'Yes',
      no: 'No',
      campos: {
        motor: 'Engine',
        base: 'Database',
        archivo: 'File',
        sobrescribir: 'Overwrite',
        pid: 'PID',
        nombre: 'Process',
        proyecto: 'Project',
        pasos: 'Steps',
        cantidad: 'Dumps',
      } as Record<string, string>,
    },
  },
  captura: {
    copiarTexto: 'Copy the text in the capture (image to text, on this computer)',
    textoCopiado: (n: number) => `Text copied (${n} characters)`,
    textoSinMotor: 'Reading images is not available.',
    textoSinIdioma:
      'Install a language in Tools › Image to text to be able to read the text in the capture.',
    textoVacio: 'No text was found in the capture.',
    errorTexto: 'The text in the capture could not be read.',
    grabacion: {
      errores: {
        permiso:
          'The system did not allow recording. Grant the screen recording (or microphone) permission and try again.',
        sin_fuente: 'The chosen screen or window is gone. Refresh the list and choose another.',
        codec: 'This computer cannot encode WebM video.',
        escritura: 'The recording could not be written to disk. Check the free space.',
        otro: 'The recording stopped because of an error. What was recorded up to then was kept if possible.',
      },
      calidades: {
        baja: 'Low',
        media: 'Medium',
        alta: 'High',
      },
      ayuda:
        'Record the full screen, a window or an area into a WebM or MP4 video. Everything happens on this computer: nothing is uploaded to any service. Nothing is ever recorded unless you confirm it.',
      noDisponible: 'This computer does not allow recording the screen right now.',
      queGrabar: 'What to record',
      pantalla: 'Full screen',
      ventana: 'A window',
      area: 'An area',
      actualizarLista: 'Refresh the list',
      sinPantallas: 'No screen was found.',
      sinVentanas: 'There are no open windows to record.',
      elegirArea: 'Choose the area…',
      otraArea: 'Choose another area…',
      areaAyuda: 'Drag on the screen to mark the rectangle that will be recorded.',
      areaElegida: (ancho: number, alto: number) => `Chosen area: ${ancho}×${alto} px`,
      opciones: 'Options',
      audioSistema: 'System audio',
      audioSoloWindows: 'System audio can only be recorded on Windows.',
      microfono: 'Microphone',
      microfonoDispositivo: 'Microphone device',
      microfonoPredeterminado: 'System default',
      buscarMicrofonos: 'Find microphones',
      microfonoAyuda:
        'Finding microphones uses the microphone for an instant to read their names; nothing is recorded.',
      fps: 'Frames per second',
      calidad: 'Quality',
      cuentaAtras: '3-second countdown',
      excluirWolf: 'Hide WolfCore from the recording',
      excluirAyuda:
        'WolfCore windows (and the floating indicator) will not appear in the video. You still see them.',
      atajoDetener: 'Shortcut to stop',
      pulseAtajo: 'Press the keys…',
      cambiar: 'Change',
      atajoAyuda: 'The shortcut is only registered while recording; it is released when finished.',
      topeDuracion: 'Maximum duration',
      minutos: 'min',
      topeTamano: 'Maximum size',
      privacidad:
        'Everything that appears on the chosen screen will be recorded, including passwords, messages and notifications. Close anything you do not want to show before starting.',
      iniciar: 'Start recording…',
      formatoNota:
        'It is saved as WebM (VP9 or VP8 with Opus audio). Converting to MP4 needs ffmpeg, which is not in the WolfCore Dev catalog yet; that is why nothing is converted or downloaded.',
      alternativaTitulo: 'Alternative: your system’s recorder',
      confirmarTitulo: 'Start recording?',
      confirmarTexto:
        'Review what will be recorded. It only starts if you press “Start recording”.',
      si: 'Yes',
      no: 'No',
      confirmarDetener: 'How to stop',
      confirmarDetenerValor: (atajo: string) => `Stop button on the indicator or ${atajo}`,
      confirmarLimite: 'It stops on its own at',
      confirmarLimiteValor: (minutos: number, mb: number) => `${minutos} min or ${mb} MB`,
      empezar: 'Start recording',
      cancelar: 'Cancel',
      enCursoTitulo: 'Recording in progress',
      grabando: 'Recording',
      enPausa: 'Paused',
      guardando: 'Saving…',
      preparando: 'Preparing…',
      pausar: 'Pause',
      reanudar: 'Resume',
      detener: 'Stop',
      cercaDuracion: 'It is about to reach the duration limit: it will stop on its own.',
      cercaTamano: 'It is about to reach the size limit: it will stop on its own.',
      atajoEnCurso: (atajo: string) => `Shortcut to stop: ${atajo}`,
      atajoOcupado: 'Another program uses the shortcut; use the Stop button.',
      terminadaTitulo: 'Recording finished',
      recuperadaTitulo: 'Recording recovered from the previous session',
      guardadaEn: 'Saved to',
      sinGuardar: 'It is not saved yet: it is in a temporary folder.',
      verVista: 'Open the preview',
      guardar: 'Save as…',
      descartar: 'Discard',
      nueva: 'New recording',
    },
    guiaArea: 'Drag to choose the area that will be recorded. Esc cancels.',
    guiaTexto: 'Drag to choose the area whose text you want to read. Esc cancels.',
    errorArea: 'That area is too small. Choose another one.',
    realce: {
      titulo: 'Text highlight',
      ninguno: 'None',
      contorno: 'Outline',
      sombra: 'Shadow',
    },
    barra: 'Drawing tools',
    herramientas: {
      recuadro: 'Box',
      flecha: 'Arrow',
      linea: 'Line',
      resaltador: 'Highlighter',
      texto: 'Text',
      pixelar: 'Pixelate',
      pixelarAyuda: 'Pixelate (not safe for sensitive data: use Hide)',
      ocultar: 'Hide',
      ocultarAyuda: 'Hide with a solid fill (recommended for sensitive data)',
    },
    deshacer: 'Undo',
    rehacer: 'Redo',
    copiar: 'Copy',
    copiarAyuda:
      'Copy to the clipboard. The Windows clipboard may keep it in its history or sync it to other devices.',
    guardar: 'Save…',
    alConversor: 'Send to the image converter',
    cerrar: 'Cancel (Esc)',
    nuevaSeleccion: 'New selection',
    color: 'Color',
    grosor: 'Thickness',
    formato: 'Format',
    cargando: 'Preparing the capture…',
    guiaRegion: 'Drag to choose the area. Esc cancels.',
    guiaVentana: 'Choose the window you want to capture. Esc cancels.',
    sinVentanas: 'There are no windows that can be captured.',
    textoPlaceholder: 'Type and press Enter',
    copiada: 'Copied to the clipboard',
    guardada: (archivo: string) => `Saved to ${archivo}`,
    errorCargar: 'The capture could not be opened.',
    errorCopiar: 'The image could not be copied.',
    errorGuardar: 'The image could not be saved.',
    errorConversor: 'The image could not be sent to the converter.',
    errorVentana: 'That window could not be captured.',
    dimensiones: (ancho: number, alto: number) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `The WHOLE screen will be captured in ${segundos} s, with everything visible at that moment (other programs too).`,
      pestanas: 'Capture or recording',
      pestanaCaptura: 'Capture',
      pestanaGrabacion: 'Recording',
      ayuda:
        'Everything happens on this computer: the capture is not uploaded to any service and is not saved to disk until you save it. WolfCore Dev windows hide for a moment so they do not appear in the image.',
      region: 'Region',
      regionAyuda: 'Drag over the screen to choose the area.',
      ventana: 'Window',
      ventanaAyuda: 'Pick one of the open windows.',
      pantalla: 'Full screen',
      pantallaAyuda: 'The screen where the cursor is.',
      atajoActivo: (atajo: string) => `Global shortcut active: ${atajo} (region).`,
      atajoInactivo: 'There is no global shortcut. Turn it on in Settings.',
      noDisponible: 'Screen capture is not available on this computer.',
      permisoDenegado:
        'The screen recording permission is missing. Turn it on for WolfCore Dev in the system settings.',
      ocupada: 'A capture is already in progress.',
    },
    ajustes: {
      titulo: 'Screen capture',
      descripcion:
        'Region, window or full screen with a quick editor. It is 100% local: nothing is uploaded or saved until you decide.',
      activar: 'Global shortcut',
      activarAyuda:
        'Off by default. When turned on it is registered only if no other program uses it, and it is released when WolfCore Dev closes.',
      atajo: 'Combination',
      grabar: 'Change',
      grabando: 'Press the combination…',
      grabandoAyuda:
        'Use Ctrl or Super with another modifier (for example Ctrl+Alt+Shift) and a letter, a number or an F key. Avoid common shortcuts such as Ctrl+C.',
      formato: 'Format when saving',
      activado: (atajo: string) => `Shortcut ${atajo} turned on.`,
      desactivado: 'Shortcut turned off.',
      ocupado: (atajo: string) =>
        `The shortcut ${atajo} is already used by another program and nothing was changed. Try another combination.`,
      ocupadoInicio:
        'The saved shortcut is already used by another program and was not registered. Choose another combination.',
      sinPermiso:
        'On macOS the screen recording permission is required; you will be asked the first time you capture.',
      formatoGuardado: 'Format saved.',
    },
  },

  herramientas: {
    analizadorUrl: {
      copiarConClave: 'Copy (includes the password)',
      copiarSinClave: 'Copy without the password',
      avisoSinTls:
        'It uses an unencrypted scheme (http, ws or ftp): anything sent over the network can be read and altered.',
      avisoCredenciales:
        'The URL includes a user name or password. Do not share it or leave it where others can see it: anyone who sees it can use them.',
      avisoHomografo:
        'The name mixes alphabets or uses letters that imitate Latin ones ({etiquetas}): it could be a homograph imitating another site.',
      avisoRastreo: 'This looks like a tracking link: {claves}.',
      avisoEsquema: 'It had no scheme: https:// was assumed.',
      quitarRastreo: 'Remove tracking',
      resultado: 'Resulting URL',
      componente: 'Encode or decode a component',
      componenteAyuda:
        'Handy for a parameter value or a path segment (percent-encoding: space = %20).',
      codificar: 'Encode',
      decodificar: 'Decode',
      decodificarMal: 'Not a valid % sequence: it cannot be decoded.',
      ayuda:
        'Paste a URL to see its parts, edit its parameters and spot tracking or suspicious links. Everything happens on this computer: no network request is made.',
      entrada: 'URL to analyze',
      limpiar: 'Clear',
      invalida: 'That does not look like a valid URL.',
      larga: 'The URL is too long (maximum {maximo} characters).',
      esquema: 'Scheme',
      usuario: 'User',
      clave: 'Password',
      host: 'Host',
      hostUnicode: 'In Unicode',
      puerto: 'Port',
      puertoDefecto: '{puerto} (the scheme’s default)',
      ninguno: '(none)',
      ruta: 'Path',
      segmentos: 'Segments (decoded)',
      fragmento: 'Fragment',
      parametros: 'Query parameters',
      colClave: 'Key',
      colValor: 'Value',
      anadir: 'Add parameter',
      quitar: 'Remove parameter {clave}',
    },
    areaJuego: {
      abrirArchivo: 'Open file…',
      guardarArchivo: 'Save as…',
      guardado: 'Saved to {archivo}.',
      salida: 'Standard output',
      salidaError: 'Error output',
      sinSalida: '(empty)',
      truncada: 'Trimmed to {tope}: there is more output than shown.',
      codigoSalida: 'Exit code',
      tiempo: 'Time',
      finPlazo: 'Stopped after exceeding the {segundos} s time limit.',
      finDetenido: 'Stopped before it finished.',
      senal: 'Ended by signal {senal}.',
      vacio: 'Write some code to run.',
      editorAria: 'Snippet code',
      ayuda:
        'Write a snippet, pick the language and press Run. Handy for practicing and testing what you know, without creating a project.',
      aviso:
        'The code runs on YOUR computer with your permissions: it can read, change or delete your files and use the network. It is not an isolated environment (not a sandbox). Only run code you understand.',
      nota: 'Each run uses its own temporary folder, deleted when it ends, a minimal environment (no WolfCore Dev variables or keys), and only one snippet runs at a time.',
      lenguaje: 'Language',
      version: 'Version',
      predeterminada: '{version} (default)',
      sinRuntime: 'No version of {lenguaje} is installed.',
      irVersiones: 'Go to Versions',
      ejecutar: 'Run',
      ejecutando: 'Running…',
      detener: 'Stop',
      atajo: 'Ctrl+Enter to run',
      plazo: 'Time limit (seconds)',
      entrada: 'Standard input (optional)',
      entradaAyuda: 'Text the program receives on standard input.',
      ejemplo: 'Example',
      ejemploHola: 'Hello world',
      ejemploBucle: 'Loop',
      ejemploFuncion: 'Function',
      modos: 'Playground mode',
      modoEditor: 'Editor',
      modoRetos: 'Challenges',
      retos: {
        titulo: 'Learning challenges',
        intro:
          'Short questions to practise: pick the answer and read the explanation. Nothing runs and the Internet is not used.',
        lenguaje: 'Language',
        nivel: 'Level',
        niveles: {
          todos: 'All',
          facil: 'Easy',
          medio: 'Medium',
          dificil: 'Hard',
        },
        tipos: {
          imprime: 'What does it print?',
          completa: 'Fill in the blank (___)',
          error: 'Which line has the error?',
          orden: 'Pick the right command',
        },
        puntos: 'Points',
        racha: 'Streak',
        aciertos: 'Correct',
        record: 'Record',
        recordValor: (puntos, racha) => `${puntos} pts · streak ${racha}`,
        progreso: (n, total) => `Challenge ${n} of ${total}`,
        tabla: (nombre) => `Table ${nombre}`,
        debeImprimir: 'It must print:',
        linea: (numero) => `Line ${numero}`,
        sinFilas: '(no rows)',
        correcto: (puntos) => `Correct! +${puntos} points`,
        incorrecto: (respuesta) => `Not that one. The right answer is: ${respuesta}`,
        siguiente: 'Next challenge',
        terminado: (n, total, puntos) =>
          `Round finished: ${n} of ${total} correct and ${puntos} points.`,
        otraVez: 'Play again',
        nota: 'The record is stored on this computer only. Explanations are in Spanish and English.',
      },
    },
    vozATexto: {
      ayuda:
        'Transcribe an audio file or your own voice with whisper.cpp. Everything happens on this computer: the audio and the text never leave it.',
      avisoTiempo:
        'Without a compatible graphics card, transcription runs on the processor and can take several times the length of the audio, especially with the small model. The tiny model is much faster but makes more mistakes.',
      fuente: 'Audio to transcribe',
      zona: 'Drop or choose an audio file',
      formatos:
        'Supported formats: {formatos}. M4A, AAC and video would need converting first: this version does not include an audio converter.',
      elegir: 'Choose audio…',
      cambiar: 'Change…',
      indicador: '● RECORDING: the microphone is on',
      grabacionLista: 'Recording ready ({t}). Press “Transcribe”.',
      sinMicrofono:
        'The microphone could not be used. Check that Windows allows access in Settings › Privacy › Microphone and that one is connected.',
      muyCorta: 'The recording is too short: hold the button down while you speak.',
      modelo: 'Model',
      idioma: 'Audio language',
      automatico: 'Detect automatically',
      sinMotor: 'To transcribe, first install the program and at least one model.',
      transcribir: 'Transcribe',
      transcribiendo: 'Transcribing…',
      resultado: 'Transcribed text (you can correct it)',
      vacio: 'No speech was detected in the audio.',
      info: 'Took {segundos} s',
      detectado: 'Detected language: {idioma}',
      copiar: 'Copy',
      copiado: 'Text copied.',
      guardarTxt: 'Save as .txt…',
      guardarSrt: 'Save subtitles .srt…',
      guardado: 'Saved to {ruta}.',
      motorTitulo: 'whisper.cpp program',
      motorBloqueado:
        'This program has no official checksum that can be verified, so it is not installed.',
      modelosTitulo: 'Models: install at least one',
      modelosAyuda:
        'The tiny model is the fastest and makes the most mistakes; the small one is more accurate but larger and slower. Each model is downloaded only if you ask.',
      primeroPrograma: 'Install the whisper.cpp program first to use the models.',
      descripciones: {
        tiny: 'Minimum: the fastest, for short notes and modest computers.',
        base: 'Base: a balance of speed and accuracy for everyday use.',
        small: 'Small: more accurate, for long dictations and several languages.',
        'medium-q5_0': 'Medium: very accurate with less memory (compressed).',
        'large-v3-turbo-q5_0':
          'Compressed turbo: almost large-model accuracy; for computers with 16 GB of RAM or more.',
        'large-v3-turbo': 'Full turbo: the highest accuracy; heavy and needs more memory.',
      },
      niveles: {
        rapido: 'Fast',
        equilibrado: 'Balanced',
        preciso: 'Accurate',
        muyPreciso: 'Very accurate',
      },
      recomendado: 'Recommended for this computer',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'Tiny',
        base: 'Base',
        small: 'Small',
      },
      empezarGrabar: 'Click to record',
      detenerGrabar: 'Stop',
      tope: 'up to {m} min; Esc also stops',
      privacidad:
        'The microphone is only used from when you click “Click to record” until you click “Stop” (or press Esc). The recording stays in the window’s memory: it is not saved and does not leave your computer.',
    },
    textoAVoz: {
      ayuda:
        'Turn text into speech with neural voices (Kokoro and Piper, run by sherpa-onnx). Everything happens on this computer: the text never leaves it.',
      voz: 'Voice',
      sinVoz: 'Install a voice, below, to get started.',
      texto: 'Text',
      placeholder: 'Type or paste the text you want to hear…',
      contador: '{n} of {max} characters',
      velocidad: 'Speed: {v}×',
      escuchar: 'Listen',
      generando: 'Generating…',
      detener: 'Stop',
      guardarWav: 'Save as .wav…',
      guardado: 'Saved to {ruta}.',
      duracion: 'Audio of {segundos} s',
      noSuena: 'The audio could not be played in this window.',
      motorTitulo: 'Voice program (sherpa-onnx)',
      vocesTitulo: 'Voices: install at least one',
      vocesAyuda:
        'Kokoro sounds more natural; Piper voices are lighter. Each voice is downloaded only if you ask for it.',
      calidad: 'Quality: {q}',
      probar: 'Try voice',
      primeroPrograma: 'Install the voice program (sherpa-onnx) first to use the voices.',
      calidades: {
        x_low: 'very low',
        low: 'low',
        medium: 'medium',
        high: 'high',
      },
    },
    imagenATexto: {
      capturar: 'Capture an area of the screen',
      capturaPermiso: 'Permission to capture the screen is missing.',
      capturaOcupada: 'A capture is already open.',
      capturaNoDisponible: 'The screen capture could not be opened.',
      modo: 'What is in the image',
      modos: {
        texto: 'Text',
        codigo: 'Code or serial',
        tabla: 'Table or columns',
        linea: 'Single line',
      },
      modosAyuda: {
        texto: 'Paragraphs, documents and screenshots.',
        codigo:
          'Product keys, serial numbers and codes: no dictionary and only the allowed characters.',
        tabla: 'Keeps the columns aligned with spaces.',
        linea: 'A single line of text, such as a title or a field.',
      },
      listaBlanca: 'Allowed characters',
      listaBlancaAyuda:
        'Ranges such as A-Z or 0-9 and single characters; a hyphen at the end is a hyphen.',
      patron: 'What to expect',
      patrones: {
        alfanumerico: 'Letters and numbers',
        digitos: 'Numbers only',
        letras: 'Letters only',
      },
      corregir: 'Fix typical mix-ups (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'typical mix-ups fixed',
      preprocesar: 'Improve the image before reading',
      preprocesarAyuda:
        'Enlarges small text, straightens the image, removes noise and converts light text on a dark background.',
      verProcesada: 'Show processed image',
      ocultarProcesada: 'Hide processed image',
      preparando: 'Preparing the image…',
      procesado: {
        escala: 'enlarged ×{n}',
        sinEscala: 'original size',
        invertida: 'colors inverted',
        girada: 'straightened {grados}°',
        sinRuido: 'noise removed',
        noDisponible: 'This image cannot be improved (it is too large): it will be read as is.',
      },
      codigos: 'Also read QR codes and barcodes',
      copiarAuto: 'Copy the text to the clipboard when done',
      copiadoAuto: 'Text read and copied to the clipboard.',
      dudosas: 'Highlight uncertain words ({n})',
      resaltar: 'Text with uncertain words highlighted',
      confianzaPalabra: 'Confidence: {confianza}%',
      codigosTitulo: 'Codes read',
      enlacesTitulo: 'Links and contacts found',
      tipos: {
        url: 'Link',
        correo: 'Email',
        telefono: 'Phone',
      },
      abrir: 'Open',
      historial: 'Recent readings',
      historialAyuda:
        'Only in this session’s memory: nothing is saved to disk and it is cleared when the app closes.',
      borrarHistorial: 'Clear history',
      restaurar: 'View and copy',
      atajo: 'Global “capture and read” shortcut',
      atajoAyuda:
        'With {atajo} you choose an area of the screen from any program and its text is read here. It is only registered if you turn it on.',
      atajoOcupado: 'Another program already uses {atajo}: it was not turned on.',
      atajoActivado: 'Shortcut turned on.',
      atajoDesactivado: 'Shortcut turned off.',
      ayuda:
        'Read the text in an image or screenshot with Tesseract. Everything happens on this computer: the image never leaves it.',
      zona: 'Drop, choose or paste an image (Ctrl+V)',
      elegir: 'Choose image…',
      cambiar: 'Change…',
      pegar: 'Paste from clipboard',
      sinImagenPortapapeles: 'There is no image on the clipboard.',
      nombrePegada: 'Pasted image',
      nombreCaptura: 'Screenshot',
      idiomas: 'Languages of the text (up to three)',
      sinIdiomas: 'Install at least one language (in “Language data”, above) to be able to read.',
      leer: 'Read text',
      leyendo: 'Reading…',
      cancelar: 'Cancel',
      consejo:
        'Sharp, straight text with good contrast reads best; tilted or blurry photos fail more often.',
      resultado: 'Text read (you can correct it)',
      vacio: 'No text was found in the image.',
      info: 'Average confidence: {confianza}% · {segundos} s',
      copiar: 'Copy',
      copiado: 'Text copied.',
      guardar: 'Save as .txt…',
      guardado: 'Saved to {ruta}.',
      datosTitulo: 'Language data (install at least one)',
      datosAyuda:
        'Each language is a small, optional download, checked against the checksum its official source publishes. Nothing is downloaded unless you ask.',
    },
    motoresLocales: {
      instalar: 'Install',
      quitar: 'Remove',
      instalado: 'Installed',
      instaladoVersion: 'Installed (version {version})',
      bloqueado: 'Blocked: no official checksum',
      preparando: 'Preparing…',
      descargando: 'Downloading and verifying… {pct}%',
      cancelar: 'Cancel download',
      confirmarTitulo: 'Download {nombre}',
      confirmarTexto:
        '{tam} will be downloaded from the official source and checked against its checksum before installing. It is optional: nothing else is downloaded and nothing you do afterwards leaves your computer.',
      confirmarSi: 'Download',
      quitarTitulo: 'Remove {nombre}',
      quitarTexto:
        'It will be deleted from this computer. You can install it again whenever you like.',
      quitarSi: 'Remove',
      listo: '{nombre} installed.',
      quitado: '{nombre} removed.',
    },
    promptWsl: {
      titulo: 'In WSL (Linux inside Windows)',
      intro: p12En.wsl.intro,
      sinWsl: 'WSL is not ready on this computer yet: set it up first with the “WSL” tool.',
      sinDistros: 'WSL has no distribution installed yet.',
      distro: 'Distribution',
      programa: 'Program',
      usuario: 'Linux user',
      porDefecto: 'default',
      necesarios: 'Required programs',
      hay: 'Found',
      falta: 'Missing',
      faltan: (l: string) =>
        `Missing in the distribution: ${l}. Install them in a WSL terminal (they ask for your Linux password) and come back here:`,
      instalado: (n: string) => `${n} is installed for this user.`,
      noInstalado: (n: string) => `${n} is not installed for this user.`,
      comandoOficial: 'Official command that will run inside the distribution:',
      aplicar: 'Apply in WSL',
      confirmarTitulo: (n: string, d: string) => `Install ${n} in ${d}`,
      confirmarTexto:
        'The official installer shown above will run inside the distribution, without administrator rights. It downloads the program from GitHub and, if you already have a shell configuration file, the installer itself keeps a copy before creating the new one. It may take a couple of minutes.',
      confirmarSi: 'Yes, install',
      instalando: 'Installing… (this can take a few minutes)',
      instaladoOk: 'Installed. You can now pick a theme.',
      yaEstaba: 'It was already installed.',
      temas: 'Theme',
      sinTemas: 'Themes appear once the program is installed.',
      temaAyuda: 'Some themes (agnoster, for example) need a Nerd Font in the terminal.',
      elegirTema: 'Pick a theme',
      temaEnUso: (n: string) => `Theme in use: ${n}`,
      quitar: 'Remove the theme',
      abrirTerminal: 'Open a new terminal in this distribution',
      sinUsuarios: 'No user was found in /home of this distribution.',
    },
    fuenteTerm: {
      titulo: 'Use the font in your terminals',
      ayuda:
        'Terminals do not switch fonts on their own. Here you set it in Windows Terminal and VS Code by changing a single key of their settings; nothing else is touched.',
      fuente: 'Font to use',
      sinFuentes: 'Install a Nerd Font first from the list above.',
      sinArchivo: 'Its settings were not found (the program is not installed or was never opened).',
      noEditable:
        'That file cannot be edited safely (a broken comma or brace?). Nothing is written: check it by hand.',
      actual: (f: string) => `Current font: ${f}`,
      sinFuente: 'No font set',
      usar: (n: string) => `Use in ${n}`,
      propias: (n: number) => `Profiles with their own font: ${n}. Those will not take the change.`,
      yaUsa: 'It already uses this font.',
      notaVsCode: 'In VS Code the new font goes first and the ones it had stay as fallbacks.',
    },
    temasOmp: {
      titulo: 'Theme',
      ayuda:
        'Pick an official Oh My Posh theme. The preview is approximate: the real icons are drawn by your Nerd Font.',
      buscar: 'Search for a theme',
      porOmision: 'Default theme',
      enUso: (n: string) => `Theme in use in this profile: ${n}`,
      elegido: (n: string) => `Chosen theme: ${n}`,
      sinResultados: 'No theme matches.',
      faltan:
        'The official themes have not been downloaded yet (about 150 KB from the same official release, with its checksum verified).',
      descargar: 'Download the themes',
      descargando: 'Downloading…',
      alterados:
        'The downloaded themes changed since they were downloaded, so they are not used. Download them again.',
      descargados: 'Themes downloaded.',
      siguiente:
        'After choosing a theme, press “Profile preview” to see exactly what will be written.',
      lista: 'Available themes',
      aproximada: 'Approximate view',
      sinPrograma: 'Install Oh My Posh first to pick a theme.',
    },
    archivoAjeno: {
      vistaPrevia: 'Preview of the change',
      leyenda:
        'Lines marked − are removed and lines marked + are added; everything else stays the same.',
      sinCambios: 'It is already like this: nothing to change.',
      escribir: 'Write the change',
      deshacer: 'Undo',
      deshacerAviso: (c: string) =>
        `This returns the WHOLE file to its latest copy (${c}): anything changed afterwards is reverted too, as the preview shows.`,
      volverCopia: 'Go back to the copy',
      hecho: 'Done.',
      hechoCopia: (c: string) => `Done. Backup copy: ${c}`,
      hechoDeshacer: 'Done: the file went back to its latest copy.',
      nuevaTerminal:
        'Open a new terminal to see the change: terminals that are already open do not pick it up.',
      abrirNueva: 'Open a new terminal',
      archivo: 'File',
      diffEtiqueta: 'File differences',
    },
    descomprimir: {
      estados: {
        enlace: 'not created (link)',
        especial: 'not created (special)',
        cifrada: 'password-protected',
        metodo: 'unsupported method',
        ruta: 'dangerous path',
        duplicada: 'repeated name',
      },
      bloqueos: {
        ruta: 'The archive contains dangerous paths (absolute, with “..”, network paths, reserved Windows names or “:” streams). It has been tampered with: nothing will be extracted.',
        duplicada:
          'There are repeated names (ignoring case): a trick to overwrite files while extracting. Nothing will be extracted.',
        cifrada: 'It contains password-protected files, which this tool cannot open.',
        metodo: 'It uses a compression method this tool does not support.',
        entradas: 'It has more entries than the configured limit (Advanced).',
        bytes: 'Once extracted it would weigh more than the configured limit (Advanced).',
        proporcion:
          'The extracted/compressed ratio is suspicious: it looks like a compression bomb.',
      },
      ayuda:
        'Choose a compressed file (ZIP, 7z, RAR, tar.gz, tar.bz2 or tar.xz) or drop it here. Before extracting you see everything inside with sizes. Nothing is written outside the destination folder and nothing is overwritten without your confirmation.',
      zona: 'Drop the compressed file here',
      elegir: 'Choose file…',
      cambiar: 'Change…',
      destino: 'Destination',
      destinoNueva: 'New folder next to the file: {nombre}',
      elegirCarpeta: 'Choose another folder…',
      usarNueva: 'Use a new folder',
      contenido: 'Contents',
      resumen: '{archivos} files and {carpetas} folders',
      omitidos: 'Symbolic links or special files that will not be created: {n}.',
      colNombre: 'Name',
      colTam: 'Size',
      mas: 'And {n} more not shown.',
      pisaTitulo: '{n} files would be overwritten',
      pisaTexto:
        'These files already exist in the destination folder and the compressed file contains others with the same name.',
      pisaConfirmar: 'Yes, overwrite those {n} files',
      avanzado: 'Advanced: safety limits',
      limitesAyuda:
        'They protect against compression “bombs”: a small file that takes gigabytes once opened. Raise the values only if you trust the file.',
      limiteMb: 'Maximum total size (MB)',
      limiteEntradas: 'Maximum entries',
      limiteProporcion: 'Maximum ratio (extracted / compressed)',
      extraer: 'Extract',
      extrayendo: 'Extracting…',
      cancelar: 'Cancel',
      progreso: '{hechos} of {total} files · {bytes}',
      listo: 'Extracted to {ruta}: {archivos} files ({bytes}).',
      cancelado:
        'Cancelled. What was already extracted stays in {ruta} ({archivos} files, {bytes}).',
      formatos:
        'ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 and tar.xz can be opened. The app reads ZIP itself; the others are read by the “tar” program that comes with Windows (older Windows 10 versions may not read 7z or RAR: if so, you are told).',
      contrasena:
        'Password-protected files cannot be opened here. Remove the password with the program that created them.',
    },
    registroPasos: {
      titulo: 'What was run',
      ok: 'OK',
      fallo: 'Failed',
      noEjecutado: 'Not run',
      desconocido: 'Unknown',
    },
    promptTerminal: {
      intro:
        'A “prompt” is the line where you type your commands. With Oh My Posh, Oh My Zsh or Oh My Bash it shows colors, icons and Git details. Pick your system and follow the steps: the commands are the official ones and you paste them into your terminal. On Windows you can also do it from WolfCore Dev, with a preview and confirmation.',
      sistema: 'Your system',
      detectar: 'Detect my system',
      detectarAyuda:
        'Automatically picks the operating system of this computer, the one you are using now.',
      detectado: (n: string) => `Detected system: ${n}`,
      esteEquipo: 'This computer',
      notaWsl:
        'If you use WSL, choose “Linux” and follow the steps inside your distribution (for example, Ubuntu).',
      shell: 'Your shell',
      shellAyuda:
        'Not sure which one you use? Run “echo $SHELL” in your terminal: the answer ends in zsh or bash.',
      hacerloAqui: 'Do it from WolfCore Dev',
      hacerloMano: 'Step by step with commands',
      requisitosTitulo: '1. Check what you need',
      reqWin: 'You need winget, which comes with up-to-date Windows 10 and 11. To check it, run:',
      reqMac:
        'You need Zsh and Git. On macOS they are already included (Git comes with the Xcode command line tools). Check with:',
      reqZshLinux:
        'You need Zsh, Git, curl and unzip. Install them with the line for your distribution (apt: Debian and Ubuntu; dnf: Fedora):',
      reqBash:
        'You need Bash 4 or later, Git, curl and unzip. Check the version and, if something is missing, install it with the line for your distribution (apt: Debian and Ubuntu; dnf: Fedora):',
      instalarTitulo: '2. Install it',
      instWin: 'Install Oh My Posh with winget, the official Windows installer:',
      instZsh:
        'Run the official Oh My Zsh installer. It downloads and runs a script from the project and keeps a copy of your current .zshrc. If you prefer to review it first, read it on the official page.',
      instBash:
        'Run the official Oh My Bash installer. It downloads and runs a script from the project and keeps a copy of your current .bashrc. If you prefer to review it first, read it on the official page.',
      fuenteTitulo: '3. Install a Nerd Font',
      fuenteTexto:
        'The prompt icons need a Nerd Font, for example Meslo. Without one you will see boxes instead of icons. After installing it, choose it in your terminal settings.',
      fuenteWin: 'On Windows, with Oh My Posh already installed (no administrator needed):',
      fuenteMac: 'On macOS, with Homebrew:',
      fuenteLinux:
        'On Linux, download Meslo from the Nerd Fonts project, install it for your user only and refresh the font cache:',
      activarTitulo: '4. Turn it on and pick a theme',
      actWin:
        'Open your PowerShell profile, add this line at the end, save and open a new terminal:',
      actZsh:
        'Open “~/.zshrc”, change the ZSH_THEME line to the theme you prefer (the themes are on the official page) and open a new terminal:',
      actBash:
        'Open “~/.bashrc”, change the OSH_THEME line to the theme you prefer (the themes are on the official page) and open a new terminal:',
      volverTitulo: '5. How to go back',
      volWin:
        'Remove the oh-my-posh line from your profile (or use “Remove the block” in the panel above) and, if you want, uninstall it:',
      volZsh:
        'This command removes Oh My Zsh and restores your previous .zshrc. Open a new terminal afterwards:',
      volBash:
        'This command removes Oh My Bash and restores your previous .bashrc. Open a new terminal afterwards:',
      volShell: 'If the installer switched your shell to Zsh and you want Bash back:',
      oficial: 'Official websites',
      aviso:
        'The commands in the guide run in your terminal, not in WolfCore Dev: read them before pasting, because some download and run a script from the official project. WolfCore Dev’s buttons (Windows only) always write with a preview and your confirmation.',
      pasoFuente: '1. Font (Nerd Font)',
      pasoTema: '2. Oh My Posh theme',
      pasoApariencia: '3. Windows Terminal appearance',
    },
    fuentesNerd: {
      titulo: 'Choose a Nerd Font',
      ayuda:
        'It is downloaded from the official Nerd Fonts release, its SHA-256 fingerprint is verified and it is installed only for your user (no administrator). Then pick it in your terminal or editor settings.',
      vistaPrevia: 'Preview',
      sinVistaPrevia:
        'The real preview appears once it is installed; until then it is shown in the system monospace font.',
      instalada: 'Installed',
      delSistema: 'Installed system-wide',
      noInstalada: 'Not installed',
      instalar: 'Install',
      instalando: 'Downloading and installing…',
      quitar: 'Remove',
      quitarTitulo: (nombre: string) => `Remove ${nombre}?`,
      quitarTexto:
        "Only your user's copy is removed (its registry value and your fonts folder). Nothing system-wide is touched. If a terminal is using it, the change shows after restarting it.",
      instaladaOk: (nombre: string) => `${nombre} installed. Pick it in your terminal settings.`,
      quitadaOk: (nombre: string) => `${nombre} removed.`,
      soloUsuario: 'System-wide fonts cannot be removed from here.',
      buscar: 'Search a font…',
      filtro: 'Which fonts to show',
      todas: (n) => `All (${n})`,
      soloInstaladas: 'Installed',
      sinResultados: 'No font matches the search.',
      peso: 'Each font shows its download size.',
      quitarVariantes:
        'For this font, its Mono and Propo variants installed for your user are removed too.',
    },
    descripcion: 'Everyday utilities. They work offline and without external services.',
    buscar: 'Search tools…',
    sinResultados: 'No tool matches the search.',
    abrir: 'Open',
    procesar: 'Processing…',
    copiar: 'Copy',
    copiado: 'Copied to clipboard',
    limpiar: 'Clear',
    pendienteApi: 'Pending: the core does not expose this information to the UI yet.',
    chmod: {
      permisos: 'Permissions',
      propietario: 'Owner',
      grupo: 'Group',
      otros: 'Others',
      leer: 'Read (r)',
      escribir: 'Write (w)',
      ejecutar: 'Execute (x)',
      especiales: 'Special bits',
      setuid: "setuid: runs with the owner's permissions",
      setgid:
        "setgid: runs with the group's permissions; on a folder, anything newly created inside inherits the group",
      sticky: 'sticky: only the owner can delete inside the folder',
      habituales: 'Common values',
      octal: 'Octal',
      simbolico: 'Symbolic',
      octalInvalido: 'Enter 3 or 4 digits from 0 to 7 (for example 755).',
      simbolicoInvalido: 'Enter 9 characters such as rwxr-xr-x.',
      ejemplo: 'Example',
      archivo: 'File name',
      archivoPorDefecto: 'file',
      nota: 'Windows does not use this; it is for Linux and macOS servers.',
      avisoOtros: 'Any user on the server could modify it: avoid giving write access to "others".',
    },
    wsl: {
      comprobando: 'Checking…',
      noSePudoComprobar: 'Could not check',
      rebHora: 'Expected restart time:',
      dlgComando: 'Command that will run:',
      comprobar: 'Check again',
      rebTitulo: 'A restart is needed',
      rebTexto:
        'Windows needs to restart to finish turning on WSL. Save your work first. WolfCore Dev restarts nothing on its own.',
      rebMasTarde: 'Restart later',
      rebAhora: 'Restart now…',
      rebRecordatorio: 'Understood: restart when you can. WSL will not work until then.',
      rebDlgTitulo: 'Restart the computer',
      rebDlgTexto:
        'The computer will restart in 60 seconds and Windows will close applications without saving changes. Save and close your work now. Until then you can cancel it from here.',
      rebDlgBoton: 'Restart in 60 seconds',
      rebProgramado: 'Restart scheduled in 60 seconds.',
      rebCancelar: 'Cancel restart',
      rebCancelado: 'Restart cancelled.',
      listoTitulo: 'WSL ready',
      listoTexto: 'WSL is installed and working. You can open a terminal inside a distribution.',
      listoSinDistro:
        'WSL works, but it has no distribution. Pick one in step 2 and press “Install WSL…”.',
      listoPrimera:
        'If you just installed a distribution and it is not in the list, open it once from the Start menu (for example “Ubuntu”) to finish its setup with a user name and password.',
      paso2Intro:
        'Choose what to install. Only after you confirm, WolfCore Dev runs “wsl.exe --install” with administrator rights. You can also turn the features on yourself from Windows.',
      queInstalar: 'What to install',
      soloMotor: 'WSL only, no distribution (I will choose later)',
      abrirCaracteristicas: 'Open Windows Features',
      instalar: 'Install WSL…',
      dlgTitulo: 'Install WSL',
      dlgInstalara: 'To be installed:',
      dlgEfecto:
        'The Windows features WSL needs will be turned on and what you chose will be downloaded. It can take several minutes and needs an internet connection.',
      dlgUac:
        'Windows will ask for administrator rights (UAC). With them, only wsl.exe from the Windows System32 folder runs, with the “--install” argument.',
      dlgReinicio:
        'A restart will probably be needed afterwards. WolfCore Dev never restarts the computer on its own: you decide when.',
      dlgEntiendo:
        'I understand that administrator rights are requested and that a restart may be needed',
      dlgBoton: 'Install with administrator rights',
      resInstalado: 'Installation finished. If Windows needs it, restart to complete WSL.',
      resCancelado: 'The administrator prompt was cancelled: nothing was installed.',
      resTiempo: 'The wait timed out. It is not known how far it got; press “Check again”.',
      resFallo: 'The installation did not finish properly. Check the log below.',
      etapaNoInstalado: 'WSL is not installed yet',
      etapaVirtualizacionApagada: 'Virtualization still needs to be turned on',
      etapaReinicioPendiente: 'The computer still needs to restart',
      etapaSinDistribucion: 'WSL is installed, but with no distribution',
      etapaListo: 'WSL ready',
      paso1: '1. Check the requirements',
      paso2: '2. Install WSL',
      paso3: '3. Restart the computer',
      paso4: '4. Use WSL',
      reqArchivo: 'The wsl.exe program',
      reqMotor: 'WSL engine',
      reqMaquinaVirtual: 'Virtual Machine Platform',
      reqSubsistema: 'Windows Subsystem for Linux',
      reqVirtualizacion: 'Virtualization in the firmware (BIOS/UEFI)',
      reqReinicio: 'Restart pending in Windows',
      valEncontrado: 'Found',
      valNoEncontrado: 'Not found',
      valResponde: 'Responding',
      valNoResponde: 'Not responding',
      valActivada: 'Turned on',
      valDesactivada: 'Turned off',
      valSi: 'Yes',
      valNo: 'No',
      valDesconocido: 'Unknown',
      reqNota:
        'Anything shown as “Unknown” could not be read without administrator rights; it does not mean there is a problem.',
      virtApagada:
        'Virtualization is turned off in the firmware (BIOS/UEFI), and WSL cannot work like that. It cannot be changed from Windows: restart, enter the firmware setup (usually Del, F2 or F10 at power-on) and turn on “Intel Virtualization Technology” or “SVM Mode” (AMD).',
      intro:
        'WSL lets you use Linux inside Windows. This guide takes you step by step and changes nothing on your computer without your confirmation.',
      noDisponible: 'WSL is not available on this computer.',
      sinDistribuciones: 'WSL has no distributions installed.',
      distribucion: 'Distribution',
      estado: 'State',
      version: 'Version',
      porDefecto: 'Default',
      interna: 'Internal to Docker Desktop: not opened',
      abrirTerminal: 'Open terminal',
      puertos:
        "WSL publishes a distribution's ports on 127.0.0.1 by itself; WolfCore Dev does not open or forward ports.",
      abierta: 'Terminal opened.',
      windowsTitulo: 'Windows options',
      windowsTexto:
        'Always at hand, whatever the state of WSL: open the Windows Features window or install WSL with PowerShell as administrator (Windows will ask for permission; you confirm here first).',
      instalarPs: 'Install WSL with PowerShell (administrator)…',
      comandoPs: 'Equivalent command, to run yourself in PowerShell as administrator:',
      caracteristicasNo:
        'Windows Features could not be opened. Open them yourself: press Start, type “Windows features” and choose “Turn Windows features on or off”.',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Create a restore point',
      puntoDlgTexto:
        'Windows will ask for administrator rights (UAC) to create a restore point with Checkpoint-Computer. Nothing else changes; if System Protection is turned off, it is not created.',
      puntoDlgBoton: 'Create with administrator rights',
      dlgTitulo: 'Switch from Windows Home to Pro',
      dlgPasos: 'With a single administrator prompt (UAC), this will run, in this order:',
      dlgClave:
        'The key is Microsoft’s public generic key for edition upgrades; it is not a licence and does not activate Windows.',
      dlgReinicio:
        'The change ends with a restart done by Windows itself (changepk.exe), not by WolfCore Dev, and it can happen as soon as it finishes. Save your work BEFORE confirming.',
      dlgEntiendo: 'I understand that Windows will be left unactivated until I buy a licence',
      dlgBoton: 'Switch to Pro with administrator rights',
      resHecho:
        'The steps were run. Windows will restart the computer or ask you to restart to finish: save your work.',
      resCancelado: 'The administrator prompt was cancelled: nothing was changed.',
      resTiempo: 'The wait timed out. It is not known how far the change got; check the edition.',
      resFallo: 'The change did not finish properly. Check the log below.',
      aviso:
        'This changes the edition to Pro using Microsoft’s public generic key for edition upgrades (it is not a licence). Windows will be left on Pro NOT ACTIVATED until you buy and enter a genuine Windows Pro licence.',
      antesTitulo: 'Before you start',
      antesTexto:
        'Save and close your work: Windows restarts during the change. We recommend creating a restore point first.',
      puntoBoton: 'Create a restore point',
      puntoAyuda:
        'It asks for administrator rights. It only works if System Protection is turned on for the Windows drive.',
      puntoCreado: 'Restore point created.',
      puntoApagada:
        'It could not be created: System Protection seems to be turned off. You can turn it on in “System Protection”, or continue without a restore point at your own risk.',
      puntoCancelado: 'The administrator prompt was cancelled: no restore point was created.',
      puntoTiempo:
        'The wait timed out: it is not known whether it was created. Check in “System Protection”.',
      puntoFallo: 'The restore point could not be created.',
      cambiar: 'Switch to Windows Pro…',
      releer: 'Check the edition again',
      intro:
        'Shows this computer’s Windows edition and, if it is Home, guides you to switch to Pro. Reading the edition needs no administrator rights.',
      edicion: 'Edition',
      home: 'Windows Home',
      pro: 'Pro or higher',
      otra: 'Other edition',
      noLeida: 'The Windows edition could not be read.',
      guiaHome:
        'This computer has Windows Home. You can switch to Pro from here, but read what it means first.',
      pasos:
        'When it finishes and the computer restarts, Windows will be on Pro, not activated. To activate it, buy and enter a genuine Windows Pro licence in Settings › Activation.',
      abrir: 'Buy or enter a licence (Activation)',
      noAbrio: 'It could not be opened. Open Settings › System › Activation.',
      yaPro: 'This computer already has a Pro or higher edition.',
      sinClaves:
        'WolfCore Dev includes no activators or third-party tools and never asks for or stores product keys. It only uses Microsoft’s public generic key to change edition, which is not a licence.',
      version: 'Version',
      compilacion: (c: string) => `build ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language: switching to Pro often fails',
      soloIdiomaTexto:
        'This edition (Home Single Language) ships on many laptops. With the generic Windows Pro key, Windows usually rejects the change with an error, because this edition does not support upgrading with a generic key. Options, none of them required:',
      soloIdiomaOpciones: [
        'Try anyway: nothing is damaged if it fails, and on some versions it works.',
        'Buy a Windows Pro license and enter it in Settings › Activation: Windows upgrades using that license.',
        'Stay on Home if you do not need Pro features: WSL 2 and Docker Desktop work on Home.',
      ],
      proteccionTitulo: 'System Protection',
      proteccionQue:
        'System Protection is the Windows feature that keeps copies of the system state (restore points). If the edition change goes wrong, that copy lets you roll back.',
      proteccionPorque:
        'Turn it on before changing edition: without it no restore point can be created, and if something fails there is no copy to go back to.',
      proteccionEstado: 'Status',
      proteccionActiva: 'On',
      proteccionApagada: 'Off',
      proteccionDesconocida: 'Could not be checked',
      proteccionReleer: 'Check again',
      proteccionDirectiva:
        'A policy on this computer (from your organization or administrator) turns it off: it cannot be enabled from the Windows window.',
      proteccionPasosTitulo: 'How to turn it on',
      proteccionPasos: [
        'Press Win + R, type SystemPropertiesProtection and press Enter (or use the button below).',
        'Under “Protection Settings” choose drive C: (System).',
        'Click “Configure…”.',
        'Select “Turn on system protection”.',
        'Under “Max Usage” leave between 5% and 10% of the disk.',
        'Click “OK” and close the window. Then click “Check again”.',
      ],
      proteccionAbrir: 'Open System Protection',
      proteccionNoAbrio:
        'It could not be opened. Press Win + R, type SystemPropertiesProtection and press Enter.',
      puntoTitulo: 'Restore point',
      puntoNecesitaProteccion:
        'Turn on System Protection first (above): with it off no restore point can be created, and no permission is requested.',
      puntoReciente:
        'A recent restore point already exists; Windows only creates one every 24 hours. That point lets you roll back, so you can continue.',
    },
    ohMyPosh: {
      politicaRebaja:
        'Warning: your current policy is stricter than the factory one (AllSigned or set explicitly). Changing it to RemoteSigned LOWERS the security of your user: local scripts will no longer need a signature.',
      politica: 'PowerShell execution policy',
      politicaBloquea: (politica: string) =>
        `PowerShell does not let your profile run (current policy: ${politica}), so Oh My Posh does not appear.`,
      politicaDirectiva:
        'A policy from your organization sets this: WolfCore Dev cannot change it.',
      politicaCorregir: 'Allow my profile (RemoteSigned, my user only)',
      politicaExplica:
        'The policy will change to RemoteSigned for your user only (no administrator): your own scripts, such as the profile, will be able to run, and scripts downloaded from the internet will still require a signature. Nothing on the computer or for other users is touched.',
      politicaSi: 'Yes, change it for my user',
      politicaHecha: 'Done: PowerShell can now run your profile. Open a new terminal to check.',
      politicaSigue:
        'The policy still blocks the profile: another rule on the computer may set it. Try in a new terminal.',
      fuenteInstalar: 'Install Meslo font',
      fuenteInstalando: 'Installing font…',
      fuenteInstalada:
        'Font installed. Choose “MesloLGM Nerd Font” in your terminal settings and open a new terminal.',
      fuenteAviso:
        'The button downloads the Meslo font (Nerd Font) from GitHub, from the official Nerd Fonts project, using Oh My Posh itself, and installs it for your user only, without administrator. It needs internet.',
      fuenteSitio: 'Open nerdfonts.com',
      abrirTerminal: 'Open terminal',
      intro:
        'Oh My Posh shows a colorful prompt with Git info in PowerShell. WolfCore Dev downloads it from its official release (with a verified checksum) and only writes one marked block in your profile, with a preview and a backup.',
      programa: 'Program',
      instalado: (version: string) => `Installed (version ${version})`,
      noInstalado: 'Not installed',
      alterado:
        'The file changed since it was installed, so it will not be used. Install it again.',
      instalar: 'Install Oh My Posh',
      instalando: 'Installing…',
      perfil: 'PowerShell profile',
      perfilNoInstalado: 'not installed',
      vistaPrevia: 'Profile preview',
      sinCambios: 'No changes: the profile is already like this.',
      poner: 'Write to the profile',
      quitar: 'Remove the block',
      aplicado: 'Profile updated. Open a new terminal to see it.',
      copia: (ruta: string) => `Backup of the previous profile: ${ruta}`,
      fuente: 'Nerd Font',
      fuenteDetectada: 'A Nerd Font is installed on this computer.',
      fuenteNo: 'No Nerd Font was detected: without one, Oh My Posh icons show as boxes.',
      fuenteGuia:
        'If you prefer to do it by hand, run this command in PowerShell (no administrator) or download a font from nerdfonts.com. Then choose it in your terminal settings.',
      nota: 'WolfCore Dev never runs your profile: it only writes the block between the WolfCore Dev marks and leaves everything else as it was.',
      hayBloque: 'This profile already has the WolfCore Dev block.',
    },
    lista: {
      ...p8En.lista,
      terminalRemota: terminalRemotaEn.lista,
      grabadorTerminal: r21En.terminal.lista,
      grabadorVoz: r21En.voz.lista,
      agenda: agendaEn.lista.agenda,
      reloj: agendaEn.lista.reloj,
      editorPdf: editoresEn.lista,
      utilidadesTerminal: piezasTerminalEn.lista,
      github: r19En.githubFicha,
      editarIa: r19En.editarIaFicha,
      crearImagenes: r19En.crearImagenesFicha,
      revisarProyecto: r19En.revisarFicha,
      saludDiscos: {
        nombre: 'Disk health',
        descripcion: 'Status of each disk, its events and how the verdict is decided.',
      },
      analizadorUrl: {
        nombre: 'URL analyzer',
        descripcion:
          'Break a URL into parts, edit its parameters and spot tracking and suspicious links, without leaving this computer.',
      },
      areaJuego: {
        nombre: 'Code playground',
        descripcion: p11eEn.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Speech to text',
        descripcion:
          'Transcribe an audio file or your voice with whisper.cpp, without sending anything off this computer.',
      },
      textoAVoz: {
        nombre: 'Text to speech',
        descripcion:
          'Listen to a text with natural neural voices that run on this computer, using sherpa-onnx.',
      },
      imagenATexto: {
        nombre: 'Image to text (OCR)',
        descripcion:
          'Read the text in an image or screenshot with Tesseract, without sending anything off this computer.',
      },
      descomprimir: {
        nombre: 'Extract archives',
        descripcion:
          'Open a compressed file (ZIP, 7z, RAR, tar.gz…), see what is inside and extract it with protection against malicious archives.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Linux distributions and a terminal inside them.',
      },
      portapapeles: r21En.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Test machine',
        descripcion:
          'Try something in a disposable machine that is wiped when you close it. On Windows it uses Windows Sandbox; on Linux, QEMU; on macOS, UTM or QEMU.',
      },
      edicionWindows: {
        nombre: 'Home to Pro',
        descripcion: 'Windows edition and the official guide to move to Pro.',
      },
      ohMyPosh: {
        nombre: 'Customise terminal',
        descripcion:
          'Nerd Font, Oh My Posh theme and Windows Terminal appearance; guide for Linux and macOS.',
      },
      chmod: {
        nombre: 'chmod permissions',
        descripcion: 'Checkboxes, octal and symbolic, for Linux and macOS servers.',
      },
      qr: { nombre: 'QR generator', descripcion: 'From text or a tunnel link; PNG.' },
      json: { nombre: 'JSON', descripcion: 'Format, validate and minify, with a tree view.' },
      regex: {
        nombre: 'Regular expressions',
        descripcion: 'Tester with matches, groups and a reference.',
      },
      diff: {
        nombre: 'Compare text',
        descripcion: 'Side-by-side differences, including files.',
      },
      tiempo: { nombre: 'Time', descripcion: 'Timestamp ↔ date, with time zone.' },
      puertos: {
        nombre: 'Ports and processes',
        descripcion: 'What is listening on each port, and end the process.',
      },
      bom: { nombre: 'UTF-8 BOM cleanup', descripcion: 'Removes the BOM from files or folders.' },
      certificados: {
        nombre: 'Certificates',
        descripcion: 'Issue with the WolfCore Dev CA for any name.',
      },
      wireguard: r28En.ficha,
      optimizarWindows: r29En.ficha,
      inicioWindows: r29En.fichaInicio,
      appsWindows: r29En.fichaApps,
      servidoresDns: r29En.fichaServidoresDns,
      cripto: {
        nombre: 'Crypto',
        descripcion: 'Hash, base64, URL, UUID, passwords and JWT.',
      },
      markdown: { nombre: 'Markdown preview', descripcion: 'Write and see the result.' },
      entorno: { nombre: 'System environment', descripcion: 'PATH, versions and variables.' },
      buscar: {
        nombre: 'Search',
        descripcion: 'Text in names and contents of a project, folder or file.',
      },
      infoArchivo: {
        nombre: 'File info',
        descripcion: 'Size, type and hashes of a file.',
      },
      inspectorHttp: {
        nombre: 'Webhook inspector',
        descripcion: 'Receive and examine HTTP requests and webhooks at a local address.',
      },
      clienteHttp: {
        nombre: 'HTTP client',
        descripcion: 'Try APIs: requests, environments, collections and history.',
      },
      websocket: { nombre: 'WebSocket client', descripcion: 'Connect, send and view messages.' },
      contrasenas: {
        nombre: 'Passwords',
        descripcion:
          'Generate strong passwords and measure a password’s strength, without leaving your computer.',
      },
      qrWifi: {
        nombre: 'Wi-Fi QR',
        descripcion: 'QR code so others can join your network.',
      },
      imagenes: {
        nombre: 'Images',
        descripcion:
          'Convert between formats (PNG, JPEG, WebP, GIF, BMP, ICO…), compress, resize, vectorize to SVG and enhance with AI.',
      },
      comprimir: {
        nombre: 'ZIP and PDF',
        descripcion: 'Compress files and folders to ZIP and optimize PDFs.',
      },
      conversor: {
        nombre: 'Document converter',
        descripcion: 'Convert Word, Excel, PDF, CSV and Markdown without leaving this computer.',
      },
      captura: {
        nombre: 'Screen capture',
        descripcion:
          'Capture a region, window or the screen with a quick editor, or record it as video.',
      },
      guiaTuneles: {
        nombre: 'Tunnels guide',
        descripcion: 'Cloudflare and ngrok step by step, with commands to copy.',
      },
      guiaHttp: {
        nombre: 'HTTP guide',
        descripcion: 'Status codes and methods, with search and examples.',
      },
      guiaGit: {
        nombre: 'Git and GitHub guide',
        descripcion: 'Commands and workflows, with a lab to practise safely.',
      },
      limpiezaDisco: {
        nombre: 'Disk cleanup',
        descripcion:
          'Analyze and delete temp files and regenerable caches, with a preview and confirmation.',
      },
      editor: {
        nombre: 'Code editor',
        descripcion: 'Edit text files with highlighting, a backup copy and confirmed saving.',
      },
      compartir: {
        nombre: 'Share folder or file',
        descripcion: 'Publish a folder or a file on the internet with a temporary, read-only link.',
      },
      miRed: {
        nombre: 'My network',
        descripcion:
          'Folders this computer shares, devices on the local network and a speed test. No remote control.',
      },
      usoDisco: {
        nombre: 'Disk usage',
        descripcion:
          'What takes up space on a drive or folder: tree, largest files and folders, by extension.',
      },
      diffCarpetas: {
        nombre: 'Folder diff',
        descripcion:
          'Compares two folders: only in one, only in the other and different, with each file’s diff.',
      },
      nit: {
        nombre: 'NIT check digit',
        descripcion: 'Calculate the check digit of a Colombian NIT (DIAN) and copy the full NIT.',
      },
      listaComas: {
        nombre: 'List ↔ commas',
        descripcion:
          'Turn a list (one per line, like an Excel column) into comma-separated values for SQL, and back.',
      },
    },
    secciones: {
      codigo: 'Code',
      red: 'Network',
      seguridad: 'Security',
      archivos: 'Files and media',
      sistema: 'System',
    },
    tarjetas: {
      ...p8En.tarjetas,
      clienteHttp: {
        nombre: 'HTTP client',
        descripcion:
          'Test APIs and receive webhooks: requests, collections, history and inspector.',
      },
      comparar: {
        nombre: 'Compare',
        descripcion: 'Texts and folders: the differences side by side.',
      },
      qr: {
        nombre: 'QR',
        descripcion: 'From a text or link, or so others can join your Wi-Fi.',
      },
      guias: {
        nombre: 'Guides',
        descripcion: 'HTTP, tunnels and Git, with examples and commands to copy.',
      },
    },
    pestanas: {
      ...p8En.pestanas,
      diff: 'Texts',
      diffCarpetas: 'Folders',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: 'Client',
      inspectorHttp: 'Webhook inspector',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Tunnels',
      guiaGit: 'Git',
      optimizarWindows: 'Settings',
      inicioWindows: 'Startup programs',
      appsWindows: 'Windows apps',
      servidoresDns: 'DNS servers',
    },
    grabar: {
      ayuda:
        'WolfCore Dev has no recorder of its own: it opens the one your system already includes. The video is saved wherever that tool saves it.',
      abrir: 'Open the recorder',
      abierta: 'Snipping Tool opened. Pick the screen area and press Start.',
      noSePudo:
        'Snipping Tool could not be opened from here. Use one of the shortcuts in the guide.',
      guiaTitulo: 'How to record on your system',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Press Win + Shift + R to record with Snipping Tool.',
            'If your Snipping Tool is not up to date, press Win + Alt + R to record with the Xbox Game Bar.',
            'Stop the recording with the button on the bar that appears at the top.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Press Cmd + Shift + 5 to open the capture bar.',
            'Choose to record the entire screen or a selected portion.',
            'Press Record and, to finish, the stop button in the menu bar.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'Each desktop includes a recorder: in GNOME, Ctrl + Alt + Shift + R; in KDE, Spectacle.',
            'If you have none, install OBS Studio or SimpleScreenRecorder from your package manager.',
          ],
        },
      },
    },
    errores: {
      jsonVacio: 'Type or paste some JSON.',
      jsonInvalido: (linea: number, columna: number) =>
        `Invalid JSON: check line ${linea}, column ${columna}.`,
      banderas: 'Invalid flags: use only d, g, i, m, s, u, v or y, without repeats.',
      regex: (detalle: string | null) =>
        detalle ? `Invalid expression: ${detalle}` : 'Invalid expression.',
      regexDetalle: {
        corchete: 'a bracket “[” is not closed.',
        parentesis: 'a parenthesis “(” is not closed.',
        parentesisSobra: 'a closing parenthesis “)” has no opening one.',
        nadaQueRepetir: 'a quantifier (“*”, “+”, “?” or “{}”) has nothing to repeat.',
        barraAlFinal: 'the pattern cannot end with a backslash.',
        rangoInvertido: 'a range in a character class is reversed (for example “z-a”).',
        cuantificador: 'the “{}” quantifier is incomplete or its numbers are reversed.',
        grupo: 'the name or form of a group is not valid.',
        escape: 'a backslash escape sequence is not valid.',
      },
      trabajador: 'Could not run the operation in the background.',
      diffLento: 'The texts are too different to compare in time.',
      base64: 'Invalid Base64.',
      utf8: 'The decoded content is not UTF-8 text.',
      url: 'Invalid URL sequence.',
      coste: (max: number) => `The bcrypt cost must be between 4 and ${max}.`,
      jwtPartes: 'The JWT must have three parts separated by dots.',
      jwtCabecera: 'Could not read the JWT header.',
      jwtCarga: 'Could not read the JWT payload.',
      longitud: 'The length must be between 4 and 256.',
      sinConjuntos: 'Choose at least one character type.',
      sinDominios: 'Enter at least one name or IP.',
      muchosDominios: (max: number) => `At most ${max} names per certificate.`,
    },
    qr: {
      texto: 'Text or URL',
      textoAyuda: 'The QR is generated on this computer; nothing goes out to the network.',
      tunel: 'Project tunnel link',
      sinTuneles: 'No active tunnels',
      descargar: 'Download PNG',
      vacio: 'Type something to generate the code.',
      largo: 'The text is too long for a QR code.',
    },
    json: {
      entrada: 'JSON',
      formatear: 'Format',
      minificar: 'Minify',
      validar: 'Validate',
      valido: 'Valid JSON.',
      resultado: 'Result',
      arbol: 'Tree',
      mas: (n: number) => `… ${n} more`,
    },
    regex: {
      recortado: 'Only the first 200,000 characters of the text are tested.',
      patron: 'Pattern',
      banderas: 'Flags',
      texto: 'Test text',
      coincidencias: (n: number, truncado: boolean) =>
        `${n} ${n === 1 ? 'match' : 'matches'}${truncado ? ' (showing the first ones)' : ''}`,
      sinCoincidencias: 'No matches.',
      tiempo: 'The expression took too long and was stopped (possible catastrophic backtracking).',
      grupo: (n: number) => `Group ${n}`,
      referencia: 'Quick reference',
      tabla: [
        ['.', 'Any character (except line break without s)'],
        ['\\d \\w \\s', 'Digit, letter/number/_ and whitespace'],
        ['\\D \\W \\S', 'The opposite of the above'],
        ['[abc] [^abc]', 'One from the list / none from the list'],
        ['^ $', 'Start and end (of line with m)'],
        ['\\b', 'Word boundary'],
        ['* + ?', 'Zero or more, one or more, optional'],
        ['{n,m}', 'Between n and m repetitions'],
        ['*? +?', 'Lazy version'],
        ['(…) (?<name>…)', 'Capturing group and named group'],
        ['(?:…)', 'Non-capturing group'],
        ['(?=…) (?!…)', 'Followed by / not followed by'],
        ['a|b', 'Alternation'],
        ['g i m s u y', 'Global, case-insensitive, multiline, dotAll, Unicode, sticky'],
      ] as [string, string][],
    },
    diff: {
      vacio: 'Type or load some text to compare.',
      original: 'Original',
      modificado: 'Modified',
      cargarArchivo: 'Load file',
      comparar: 'Compare',
      resumen: (mas: number, menos: number) => `+${mas} · −${menos} lines`,
      iguales: 'The texts are identical.',
      soloFinal: 'They differ only in the final line break.',
      archivoGrande: 'The file exceeds 5 MB; choose a smaller one.',
      textoGrande: 'Each text can be at most 5 MB.',
      truncado: (mostradas: number, total: number) =>
        `Showing the first ${mostradas} of ${total} rows.`,
    },
    tiempo: {
      timestamp: 'Timestamp (seconds or milliseconds)',
      fecha: 'Date (YYYY-MM-DD HH:mm:ss)',
      zona: 'Time zone',
      ahora: 'Now',
      segundos: 'Seconds',
      milisegundos: 'Milliseconds',
      iso: 'ISO 8601 (UTC)',
      enZona: 'In the chosen zone',
      desplazamiento: 'Offset',
      relativo: 'Relative',
      detectado: (unidad: 's' | 'ms' | 'us' | 'ns'): string =>
        ({
          s: 'Read as seconds',
          ms: 'Read as milliseconds',
          us: 'Read as microseconds',
          ns: 'Read as nanoseconds',
        })[unidad],
      timestampInvalido: 'Enter digits only (a sign is allowed).',
      fechaInvalida: 'Use the YYYY-MM-DD HH:mm[:ss] format with a real date.',
      zonaInvalida: 'Unknown time zone.',
    },
    puertos: {
      filtro: 'Filter by port, PID or name',
      actualizar: 'Refresh',
      columnas: {
        puerto: 'Port',
        protocolo: 'Protocol',
        proceso: 'Process',
        pid: 'PID',
        direcciones: 'Addresses',
        acciones: 'Actions',
      },
      propio: 'WolfCore Dev',
      sistema: 'System',
      finalizar: 'End',
      noFinalizable: 'System and WolfCore Dev processes cannot be ended from here.',
      confirmarTitulo: 'End process',
      confirmarTexto: (nombre: string, pid: number) =>
        `"${nombre}" (PID ${pid}) will be closed without saving. To confirm, type the process name:`,
      finalizado: (nombre: string) => `${nombre} was ended.`,
      vacio: 'No ports in use, or they could not be read.',
    },
    bom: {
      ocupado: 'The file is read-only or open in another program. It was not changed.',
      explicacionResumen: 'Shows which files have a BOM and keeps a copy before cleaning',
      explicacion:
        'First it shows which files have a BOM; cleaning saves a .bak-bom copy of each one. node_modules, vendor, .git and binaries are skipped.',
      elegirArchivos: 'Choose files',
      elegirCarpeta: 'Choose folder',
      seleccion: (n: number) => `${n} ${n === 1 ? 'path selected' : 'paths selected'}`,
      analizar: 'Analyze',
      limpiar: 'Remove BOM',
      confirmar: (n: number) =>
        `The BOM will be removed from ${n} ${n === 1 ? 'file' : 'files'} (with a backup copy). Continue?`,
      conBom: (n: number) => `${n} ${n === 1 ? 'file with BOM' : 'files with BOM'}`,
      sinBom: 'No file has a BOM.',
      limpiados: (n: number) => `${n} ${n === 1 ? 'file' : 'files'} cleaned.`,
      copia: 'Copy',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `“${nombre}” is not a valid name or IP: use letters without accents, numbers and hyphens (no spaces or symbols).`,
      comodinInvalido: (nombre: string): string =>
        `“${nombre}” is not a valid wildcard: use *. at the start and a domain of two or more parts (for example *.mysite.test).`,
      ipInvalida: (nombre: string): string =>
        `“${nombre}” is not a valid IP: each number goes from 0 to 255.`,
      demasiadoLargo: (nombre: string): string =>
        `“${nombre}” is too long: at most 253 characters in total and 63 per part between dots.`,
      sinCa:
        'The WolfCore Dev certificate authority (CA) is missing: install it to be able to issue certificates.',
      instalarCa: 'Install the CA',
      explicacionResumen: 'Signs a certificate with the local WolfCore Dev CA',
      explicacion:
        'Signs a certificate with the WolfCore Dev local CA. The .crt is saved where you choose and the key (.key) next to it; the key never passes through the UI.',
      dominios: 'Names or IPs (separated by space, comma or line)',
      ejemplo: 'myapp.test, *.myapp.test, 127.0.0.1',
      emitir: 'Issue and save',
      guardado: 'Certificate saved',
      certificado: 'Certificate',
      clave: 'Key',
    },
    cripto: {
      texto: 'Text',
      hash: 'Hash',
      calcular: 'Calculate',
      bcrypt: 'bcrypt',
      bcryptCoste: 'bcrypt cost',
      bcryptTrunca: 'bcrypt only uses the first 72 bytes of the text.',
      bcryptVerificar: 'bcrypt hash to verify',
      verificar: 'Verify',
      coincide: 'The text matches the hash.',
      noCoincide: 'The text does not match the hash.',
      base64: 'Base64',
      base64Url: 'URL variant',
      codificar: 'Encode',
      decodificar: 'Decode',
      url: 'URL encode',
      decodificarUrl: 'URL decode',
      codificarBase64: 'Base64 encode',
      decodificarBase64: 'Base64 decode',
      pestanaCodificar: 'Base64 / URL',
      pestanaGenerar: 'UUID and passwords',
      uuid: 'UUID v4',
      generar: 'Generate',
      generarDiez: 'Generate 10',
      contrasena: 'Random password',
      longitud: 'Length',
      mayusculas: 'A-Z',
      minusculas: 'a-z',
      numeros: '0-9',
      simbolos: 'Symbols',
      jwt: 'Decode JWT',
      jwtVence: (fecha: string) => 'Expires: ' + fecha,
      jwtEmitido: (fecha: string) => 'Issued: ' + fecha,
      jwtToken: 'Token',
      cabecera: 'Header',
      carga: 'Payload',
      firmaNoVerificada:
        'Signature not verified: the content is shown as is and may have been tampered with.',
      vencido: 'The token has expired (exp).',
      vigente: 'The token has not expired (exp).',
      salida: 'Result',
    },
    markdown: {
      copiarHtml: 'Copy HTML',
      entrada: 'Markdown',
      vista: 'Preview',
      ejemplo:
        '# Title\n\nText with **bold**, _italic_ and a [link](https://example.com).\n\n- One\n- Two\n\n```\ncode\n```\n',
      seguro: 'Raw HTML is shown as text, dangerous links are discarded and images are not loaded.',
      imagenOmitida: (alt: string) => `[image${alt ? `: ${alt}` : ''}]`,
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'A program without administrator rights can modify this folder; adding it to the system PATH is risky.',
        abrirRespaldo: 'Open the backup as a proposal',
        respaldoAjeno:
          'That backup is from a previous session, so it is not applied with a single click. Open it as a proposal and save it the normal way (preview, "Yes" and administrator permission).',
        rutaRealDe: 'Real path: {ruta}',
        deshacerVista: 'This is what will be saved if you confirm:',
        razones: {
          vacia: 'empty',
          punto_y_coma: 'contains “;”',
          comillas: 'has quotes',
          control: 'has control characters',
          caracteres: 'has invalid characters (< > | ? *)',
          porcentaje: 'an unpaired “%”',
          larga: 'is too long',
        },
        ayuda:
          'Each row is a PATH folder. “Value” is what is stored (with %VARIABLES%) and “Real path” is the result once expanded. Changes are not saved until you press “Save”.',
        ambitoUsuario: 'User',
        ambitoSistema: 'System',
        sistemaAviso:
          'The system PATH affects every user of this computer. Here it is read-only: to change it you must press “Edit” and, when saving, confirm with “Yes” and accept the Windows administrator permission.',
        editarSistema: 'Edit',
        colValor: 'Value',
        colReal: 'Real path',
        colEstado: 'Status',
        noExiste: 'Does not exist',
        repetida: 'Duplicate',
        sinVariable: 'Undefined variable',
        red: 'Network path (not checked)',
        subir: 'Move up',
        bajar: 'Move down',
        editar: 'Edit',
        borrar: 'Remove',
        aceptar: 'OK',
        anadirCarpeta: 'Add folder…',
        anadirEscrita: 'Or type a path or %VARIABLE%\\folder',
        anadir: 'Add',
        quitarInexistentes: 'Remove missing ({n})',
        quitarRepetidas: 'Remove duplicates ({n})',
        recargar: 'Reload',
        abrirVariables: 'Open Environment Variables',
        resultado: 'Result',
        longitud: '{n} of {max} characters',
        longitudAviso: 'Over {n} characters: some older programs truncate it.',
        excede: 'It exceeds the maximum of {n} characters: it cannot be saved. Remove entries.',
        cambios: 'Changes',
        agregada: 'Added',
        quitada: 'Removed',
        movida: 'Moved',
        sinCambios: 'There are no unsaved changes.',
        invalida: 'Invalid entry: {razon}',
        guardar: 'Save',
        cancelar: 'Cancel',
        deshacer: 'Undo the last save',
        respaldoFecha: 'Last backup: {fecha}',
        guardado: 'Saved. A dated backup of the previous value was made.',
        terminales: 'Terminals that are already open do not see the change: open a new terminal.',
        sistemaTitulo: 'Change the SYSTEM PATH?',
        sistemaTexto:
          'It affects every user of this computer. Windows will ask for administrator permission. A dated copy of the current value is saved first and you can undo it from here.',
        sistemaSi: 'Yes, change the system PATH',
        deshacerTitulo: 'Undo the last save?',
        deshacerTexto:
          'The value from the backup of {fecha} will be restored. The current value is backed up too, so you can undo it again.',
        deshacerSi: 'Yes, undo',
        vacio: 'The PATH is empty.',
      },
      discos: {
        repuestoValor: '{n} % (manufacturer alarm: {u} %)',
        ficha: {
          estimadoWolf: 'WolfCore estimate',
          estados: {
            ok: 'OK',
            atencion: 'Warning',
            critico: 'Critical',
            sinDato: 'No data',
          },
          recomendacion: {
            excelente: 'Nothing needs to be done. Keep up your usual backups.',
            buena: 'Keep backing up what matters and check this screen from time to time.',
            regular: 'Make a backup soon and check this disk more often.',
            mala: 'Back up everything important now and plan to replace it.',
            noDisponible:
              'Without data nothing specific can be recommended; keep making backups as usual.',
          },
          explicacion: {
            excelente:
              'The disk is in very good shape: Windows sees no problems and there are no signs of wear.',
            buena: 'The disk works well. There is some normal wear from use, but nothing worrying.',
            regular:
              'The disk has warnings (wear, temperature or errors). It still works, but it should be watched.',
            mala: 'The disk shows serious signs of failure. It may stop working at any moment.',
            noDisponible:
              'Windows did not give enough data to assess this disk. You can try the administrator-permission reading.',
          },
          niveles: {
            excelente: 'Excellent',
            buena: 'Good',
            regular: 'Fair',
            mala: 'Poor',
            noDisponible: 'Not available',
          },
          salud: 'Health',
          rendimiento: 'Performance',
          estimado: 'Estimated',
          tiempoEncendido: 'Power-on time (days)',
          escrito: 'Total data written',
          escritoMotivo:
            'Windows does not provide this value without a full S.M.A.R.T. reader. This tool does not install anything or ask for more permissions to get it.',
          vidaRestante: 'Estimated remaining life (years)',
          vidaAgotada: 'Used up',
          vidaSinBase: 'It cannot be estimated yet: the measured wear is 0% or data is missing.',
          vidaHdd: 'Not applicable: a hard disk does not report wear.',
          vidaUsada: 'Life used',
          estimacion:
            'Health and performance are rough estimates calculated from what Windows provides (status, temperature, errors and wear). They are not a manufacturer figure or a speed test.',
          rendimientoSin:
            'Without a temperature or error reading there is nothing to base an estimate on.',
          atributos: 'Attributes Windows provides (S.M.A.R.T.-style)',
          colAtributo: 'Attribute',
          colValor: 'Value',
          colEstado: 'Status',
        },
        titulo: 'Disk health',
        intro:
          'The state of each disk as reported by Windows, with nothing to install. Read-only: nothing on the disks is changed.',
        actualizar: 'Refresh',
        leerAdmin: 'Read with administrator permissions',
        leerAdminAyuda:
          'Windows will ask for your permission (UAC) only when you press this button. It only reads data and never happens on its own.',
        sinDiscos: 'Windows did not report any physical disk.',
        numeroDisco: 'Disk {n}',
        unidades: 'Drives: {u}',
        sinUnidades: 'No drive letter',
        formato: {
          particion: 'Partition table',
          sistemaArchivos: 'File system',
          ayuda: {
            gpt: 'GPT is the modern format: it supports disks over 2 TB and many partitions, and it is what UEFI-boot computers use.',
            mbr: 'MBR is the older format: it only uses up to 2 TB and 4 primary partitions; computers with classic BIOS boot use it.',
            raw: 'RAW: the disk is not initialized (it has no partition table yet).',
          },
        },
        datosWolf: 'WolfCore Dev data',
        proyectos: 'Projects',
        tipoDesconocido: 'Type not reported',
        veredictos: {
          bien: 'Good',
          atencion: 'Attention',
          critico: 'Critical',
          no_disponible: 'Not available',
        },
        motivos: {
          repuesto_bajo:
            'The NVMe available spare dropped to {repuesto} % (the manufacturer alarm is at {umbralRepuesto} %).',
          errores_medio: 'The NVMe drive records {medio} media and data integrity errors.',
          aviso_nvme:
            'The NVMe drive raised its own critical warning (low spare, temperature, degraded reliability or read-only).',
          estado_warning: 'Windows reports the “Warning” state.',
          estado_unhealthy: 'Windows reports the “Unhealthy” state.',
          estado_operacional: 'The operational status indicates a failure ({estado}).',
          errores_sin_corregir:
            'There are uncorrected errors (read: {lectura}, write: {escritura}).',
          prediccion_fallo: 'The disk predicts a failure (SMART).',
          desgaste: 'Wear of {desgaste}% (threshold: {umbral}%).',
          temperatura: 'Temperature of {temperatura} °C (limit: {limite} °C).',
          errores_corregidos_suben:
            'Corrected read errors went up since the previous reading ({cantidad} in total).',
        },
        contadores: {
          repuesto: 'Available spare (NVMe)',
          usoVida: 'Life used (NVMe)',
          erroresMedio: 'Media and integrity errors (NVMe)',
          datosLeidos: 'Total data read (NVMe)',
          apagados: 'Unsafe shutdowns (NVMe)',
          temperatura: 'Temperature',
          desgaste: 'Wear',
          lecturaCorregidos: 'Corrected read errors',
          lecturaNoCorregidos: 'Uncorrected read errors',
          escrituraCorregidos: 'Corrected write errors',
          escrituraNoCorregidos: 'Uncorrected write errors',
          horas: 'Power-on hours',
          prediccion: 'Failure prediction',
        },
        noDisponible: 'Not available',
        noDisponibleMotivo: 'Not available ({motivo})',
        motivoSin: {
          admin: 'requires administrator permissions',
          bus: 'this kind of connection (USB or RAID) does not expose counters',
          no_soportado: 'the disk or its controller does not support them',
          no_leidos: 'Windows returned no values',
        },
        prediccionSin: {
          sin_acceso: 'requires administrator permissions',
          no_disponible: 'this computer does not offer it',
        },
        prediccionSinFallo: 'No failure expected',
        prediccionFallo: 'Failure expected',
        bienSoloEstado: 'Good (only the status reported by Windows)',
        noAplicaHdd: 'Not applicable (HDD)',
        ultimoDatoAdmin: 'Last data with administrator permissions: {fecha}',
        ultimoDatoContadores: 'Last counter data: {fecha}',
        horasValor: '{n} h',
        criterios: {
          titulo: 'How is the verdict decided?',
          critico:
            'Critical: Windows reports the Warning or Unhealthy state or an operational failure, there are uncorrected errors, or the disk predicts a failure.',
          atencion:
            'Attention: wear of {desgaste}% or more, a temperature above the manufacturer’s maximum (without it, {ssd} °C or more on SSD and NVMe, {hdd} °C or more on HDD), or corrected read errors that rise compared with the previous reading.',
          bien: 'Good: Healthy state and none of the above.',
          noDisponible: 'Not available: Windows gave too little data about that disk.',
        },
        sinAdmin: {
          titulo: 'Some data is only visible to an administrator',
          texto:
            'Windows gives temperature, power-on hours and read errors only to a program with administrator permissions. That is why “Performance” and other data show as “Not available”. It is not a disk fault.',
          conocido:
            'Without those permissions you can still see: model, type, connection, size, partitions and health status (above).',
        },
        leidoAdmin: 'Data read with administrator permissions.',
        requiereAdminAviso:
          'Some data requires administrator permissions. You can read it with the button above: Windows will ask for your permission only then.',
        nota: 'This reading is a guide, not a guarantee: a good sign does not prevent a failure. Keep backups of what matters.',
        privacidad: 'Serial numbers and unique identifiers are neither read nor shown.',
      },
      eventosDisco: {
        titulo: 'Disk events',
        intro: 'Windows System log entries about the disks over the last {dias} days. Read-only.',
        actualizar: 'Refresh events',
        copiar: 'Copy events',
        copiado: 'Events copied',
        vacio: 'There are no disk events in the last {dias} days.',
        sinDisco: 'Disk not indicated',
        disco: 'Disk {n}',
        unidad: 'Drive {u}',
        gravedad: {
          info: 'Informational',
          aviso: 'Warning',
          critico: 'Critical',
        },
        explicaciones: {
          disco_7: 'The disk has a bad block.',
          disco_11: 'The controller detected an error on the disk.',
          disco_51: 'An error occurred on the disk during a paging operation.',
          disco_52: 'The disk predicts that it is going to fail.',
          disco_55: 'Corruption was detected in the file system of a drive.',
          disco_129: 'Windows had to reset the disk controller because it was not responding.',
          disco_98: 'Windows checked the volume and it is healthy.',
          disco_140:
            'The system could not write data to the volume’s transaction log; corruption may occur.',
          disco_153: 'A disk operation failed and was retried.',
          disco_157: 'The disk was disconnected unexpectedly.',
        },
        tope: 'At most {n} events are shown.',
        cabeceraCopia: 'Disk events (last {dias} days)',
      },
      equipo: {
        titulo: 'My computer',
        copiarResumen: 'Copy summary',
        resumenCopiado: 'Summary copied',
        privacidad: 'The summary contains no serial numbers or unique identifiers.',
        desconocido: 'unknown',
        sinGpu: 'None detected',
        so: 'Operating system',
        cpu: 'Processor',
        ram: 'RAM',
        gpu: 'Graphics card',
        placa: 'Motherboard',
        disco: 'Disk {u}',
        compilacion: 'build {n}',
        nucleosHilos: '{n} cores, {h} threads',
        ramDetalle: '{total} total, {libre} free',
        vram: '{v} of VRAM',
        discoDetalle: '{libre} free of {total}',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'Computer summary · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Computer summary · WolfCore Dev',
      },
      aplicacion: 'WolfCore Dev version',
      navegador: 'UI engine',
      plataforma: 'Platform',
      idioma: 'Language',
      zona: 'Time zone',
      nucleos: 'Logical cores',
      actualizar: 'Refresh',
      path: 'PATH',
      pathVacio: 'The PATH is empty.',
      herramientas: 'WolfCore Dev tools',
      noInstalada: 'Not installed',
      sinRespuesta: 'Did not respond in time',
      variables: 'Environment variables',
      filtro: 'Filter variables',
      enmascarada: 'Value hidden: the name looks like a secret.',
    },
    busqueda: {
      explicacion:
        'Searches names and contents, without following links and without reading binaries. node_modules, vendor and .git are skipped by default.',
      origen: 'Where to search',
      proyecto: 'Project',
      elegirCarpeta: 'Choose folder',
      elegirArchivo: 'Choose file',
      sinOrigen: 'Choose a project, a folder or a file.',
      consulta: 'Text to search for',
      modoNombre: 'Names',
      modoContenido: 'Contents',
      modoAmbos: 'Both',
      regex: 'Regular expression',
      mayusculas: 'Match case',
      incluir: 'Only files (comma-separated, e.g. *.php)',
      excluir: 'Also skip (comma-separated)',
      buscar: 'Search',
      cancelar: 'Cancel',
      buscando: 'Searching…',
      sinResultados: 'No matches.',
      truncado: 'There are more results than shown: narrow the search.',
      cancelada: 'Search cancelled.',
      abrir: 'Open in editor',
      incluirPesadas: 'Include heavy folders (node_modules, vendor, .git…)',
      contexto: 'Context lines',
      grupoNombres: (n: number) => `By name (${n})`,
      grupoContenido: (n: number) => `By content (${n})`,
      carpeta: 'folder',
      listaAria: 'Search results',
      atajos: '↑ ↓ to move, Enter to open in the editor, Esc to cancel or go back to the text.',
      sensible: (n: number) => `Sensitive file: match on line ${n} (its content is not shown).`,
      mostrarMas: (n: number) => `Show ${n} more`,
      linea: (n: number) => `line ${n}`,
      sinGrupo: 'No results in this group.',
      topeBytes: 'The read limit was reached: narrow the search.',
      coincidencias: (n: number) => `${n} ${n === 1 ? 'match' : 'matches'}`,
      resumen: (archivos: number, examinados: number) =>
        `in ${archivos} ${archivos === 1 ? 'file' : 'files'} (${examinados} checked)`,
    },
    compartir: {
      instaladores:
        'Programs and installers (.exe, .msi) are also shared even above 8 MB, if they really are one by their content.',
      navegadorBloquea:
        "Chrome, Edge and SmartScreen may warn about or block downloading programs (.exe, .msi) from little-known addresses: this is a protection in the downloader's browser, not a fault. The downloader can choose “Keep”, or you can send the program inside a .zip.",
      clave: {
        pedir: 'Ask for a user name and password as well as the link',
        usuario: 'User name',
        clave: 'Password',
        generar: 'Generate another',
        copiar: 'Copy password',
        ayuda:
          'Whoever opens the link will see a browser box asking for these details. They travel encrypted through the tunnel (HTTPS) and WolfCore Dev never writes them to the log. Share them by another channel, not together with the link.',
      },
      explicacionResumen: 'Publishes a folder or file online, read-only and with a temporary link',
      explicacion:
        'Publishes a folder or a file from this computer on the internet with a temporary link. It is read-only: anyone with the link can view and download, not upload or change anything. The link carries a secret code, expires at the time you choose and closes when you quit WolfCore Dev. .env files, keys, the .git folder and sites with real data are never shared.',
      eleccion: 'What to share',
      elegirCarpeta: 'Choose folder…',
      elegirArchivo: 'Choose file…',
      elegido: 'Chosen',
      duracion: 'Stop sharing in',
      duraciones: { m15: '15 minutes', h1: '1 hour', h4: '4 hours', h24: '24 hours', d7: '7 days' },
      recibir: {
        subcarpeta:
          'It will be saved in a new, empty subfolder (“Recibidos” with the date and time) inside this one, never next to what it already contains.',
        neutralizado: 'Renamed to .txt',
        neutralizadoAyuda:
          'Windows would open or interpret it just by viewing the folder (shortcuts, desktop.ini…): .txt was added so it does nothing.',
        sinEspacio:
          'An upload was rejected because the disk does not have enough free space (1 GB or 5 % is always left free).',
        avisoTunel:
          'The tunnel may limit each upload: with quick Cloudflare, files over about 100 MB may fail even if the limit is higher.',
        resumen: 'Publish a folder or file with a temporary link, or receive files from others',
        explicacion:
          'With “Receive files” the link opens an upload page instead: anyone who has it can send files to the folder you choose, up to the limits you set. Names are sanitized, nothing is overwritten, every file is marked as coming from the internet (Windows treats it as cautiously as a download) and executable types are flagged. Receiving also expires and closes when you quit WolfCore Dev.',
        duracion: 'Stop receiving in',
        dejar: 'Stop receiving',
        cierreAyuda:
          'It closes by itself when it expires or the total limit fills up. If there is space left but the next file does not fit, it stays open until it expires or you close it.',
        sinMarca: 'No internet mark',
        activar: 'Receive files instead of sharing',
        aviso:
          'Anyone with the link will be able to upload files to the folder you choose, up to the limits you set. What arrives may carry malware: do not open anything you did not expect, especially files marked as executable.',
        destino: 'Destination folder',
        elegirDestino: 'Choose destination folder…',
        topeArchivo: 'Limit per file (MB)',
        topeTotal: 'Total limit (MB)',
        topesAyuda:
          'When the total limit or the expiry time is reached, receiving closes by itself. Names are sanitized and nothing is overwritten: if a name exists, (1), (2)… is added.',
        topeInvalido: 'The per-file limit cannot be larger than the total.',
        iniciar: 'Receive…',
        vacioTitulo: 'Not receiving files',
        vacioTexto:
          'Choose the folder where what you are sent will be saved. Nothing opens until you confirm.',
        confirmarTitulo: 'Receive files from the internet',
        confirmarPregunta: 'Open an upload page on the internet?',
        confirmarAviso: (dur: string, total: string) =>
          `For ${dur} from when the link is ready, anyone with the link will be able to upload up to ${total} to this folder.`,
        confirmarBoton: 'Open the upload page',
        activa: 'Receiving files',
        contador: (archivos: number, recibido: string, total: string) =>
          `Files: ${archivos} · ${recibido} of ${total}`,
        porArchivo: (max: string) => `up to ${max} per file`,
        abrirCarpeta: 'Open folder',
        recibidos: 'Received files',
        vacioRecibidos: 'Nothing has arrived yet.',
        ejecutable: 'Executable',
        ejecutableAyuda:
          'Files marked as executable can run code when opened: open them only if you expected them and trust the sender.',
        col: { hora: 'Time', nombre: 'Name', tamano: 'Size' },
        finTope: 'The limit was reached: the upload page and the tunnel were closed.',
        venceFecha: (cuando: string, restan: string) => `Expires on ${cuando} (${restan})`,
      },
      tunel: 'Tunnel',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (quick, no account)',
        ngrok: 'ngrok (with your token)',
      },
      ngrokSinToken: 'ngrok needs your token: save it in the tunnel options of a site.',
      compartir: 'Share…',
      modo: {
        enlace: 'Link (tunnel)',
        ftp: 'Local network via FTP',
        activo: 'Active',
        irFtp: 'Share on the local network via FTP',
      },
      ftp: {
        avisoTitulo: 'FTP is not encrypted',
        aviso:
          'The user name, password and files travel in clear text over the network: anyone on it could see them. Use it only on trusted networks (your home or office). For the internet or public networks, use the link with a tunnel.',
        explicacion:
          'Opens an FTP server only while you share, with a new user name and password for this time. Computers on your local network connect with an FTP client (FileZilla, WinSCP or File Explorer).',
        soloLectura:
          'By default it is read-only: files can be viewed and downloaded, but nothing can be changed or deleted.',
        permitirSubir: 'Allow uploading files',
        permitirSubirAyuda:
          'Uploads go to a new “Recibidos …” subfolder inside the shared folder: with safe names, never overwriting anything, marked as coming from another computer and within these limits. Nothing is deleted or renamed.',
        subirSoloCarpeta: 'To allow uploads, share a folder.',
        iniciar: 'Share via FTP…',
        abriendo: 'Opening FTP…',
        activa: 'Shared on the local network via FTP',
        direccion: 'Address',
        copiarDireccion: 'Copy the FTP address',
        usuario: 'User',
        clave: 'Password',
        mostrarClave: 'Show',
        ocultarClave: 'Hide',
        qr: 'QR code of the FTP address',
        qrAviso: 'It only contains the address: the password is typed when connecting.',
        ayudaCliente:
          'On the other computer, open the address in File Explorer or an FTP client (passive mode) and type the user name and password. If Windows asks about the firewall, allow private networks only.',
        subidaEn: (carpeta: string) => `Uploads are allowed to the “${carpeta}” folder.`,
        confirmarTitulo: 'Share on the local network via FTP?',
        confirmarPregunta:
          'Computers on your local network will be able to view and download this:',
        confirmarAviso: (duracion: string) =>
          `Anyone with the user name and password can connect for ${duracion}. FTP is not encrypted: use it only on a trusted network. You can stop sharing earlier.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Anyone with the user name and password can connect for ${duracion} and upload up to ${total}. FTP is not encrypted: use it only on a trusted network. You can stop sharing earlier.`,
        confirmarBoton: 'Share via FTP',
        fin: {
          vencio: 'FTP closed: the time ran out.',
          tope: 'FTP closed: the upload limit was reached.',
        },
        finRed:
          'The FTP was closed: this computer changed networks (a different local IP) and the address was no longer valid. Share again to get the new one.',
        entradaBloqueada: 'Address blocked for 15 min after too many attempts',
        intrusoPasv: 'Another computer tried to use the data channel (cut off)',
        posibleIncompleto:
          'FTP does not report the total size: if the other computer dropped mid-transfer, the file may be incomplete. Compare its size with the original.',
        registroAyuda:
          'Logins, downloads and uploads from computers on your network (never the password).',
        registroVacio: 'Nobody has connected yet.',
        entrada: 'Login',
        entradaFallida: 'Login rejected',
        vacio: {
          titulo: 'Nothing shared via FTP',
          texto: 'Choose a folder or a file to share it with computers on your local network.',
        },
      },
      sinFtp:
        'FTP is not shared through a tunnel: it is unencrypted and the tunnel only carries HTTP.',
      vacio: {
        titulo: 'Nothing is shared',
        texto:
          'Choose a folder or a file to get a temporary public link. Nothing is published until you confirm it.',
      },
      grandes:
        'Text files or files of an unknown type larger than 8 MB are not shared, because they cannot be fully checked; images, audio, video and packages (zip, 7z, gz, pdf) are. They show as marked in the listing.',
      comprimidos:
        'A compressed file (.zip, .7z, .gz) is shared as it is, without looking inside: if it holds a .env file or keys, they are published.',
      confirmar: {
        titulo: 'Share on the internet',
        pregunta: 'Publish this on the internet?',
        rutaReal: 'Real path (links resolved)',
        ruta: 'Exact path',
        aviso: (dur: string) =>
          `It will be public on the internet for ${dur} from the moment the link is ready. Anyone with the link will be able to view and download what is shared.`,
        boton: 'Share on the internet',
      },
      abriendo: 'Opening the tunnel…',
      activa: 'Sharing',
      enlace: 'Public link',
      copiar: 'Copy link',
      qr: 'QR code of the link',
      vence: (hasta: string, restan: string) => `Expires at ${hasta} (${restan})`,
      restan: (min: number) => (min <= 1 ? 'less than 1 minute' : `${min} min`),
      dejar: 'Stop sharing',
      fin: {
        vencio: 'Time is up: the server and the tunnel were closed.',
        tunel: 'The tunnel closed and sharing stopped.',
      },
      registro: {
        titulo: 'Accesses',
        ayuda: 'The latest 200, in memory only. They never show the secret code of the link.',
        vacioTitulo: 'No accesses yet',
        vacioTexto: 'Each time someone opens the link it will appear here.',
        col: { hora: 'Time', ip: 'IP', ruta: 'Path', codigo: 'Code' },
        sinPermiso: '(without the right code)',
      },
    },
    miRed: {
      conexion: {
        titulo: 'Your connection',
        ayuda:
          'How this computer reaches the network. Read from this computer without sending anything to the network.',
        leyendo: 'Reading the connection…',
        sinConexion: 'No connection: no adapter can reach the network.',
        tipos: {
          wifi: 'Wi-Fi',
          ethernet: 'Ethernet',
          vpn: 'VPN or tunnel',
          otro: 'Other connection',
        },
        enUso: 'In use',
        copiarIp: 'Copy IP',
        velocidad: 'Link speed',
        redWifi: 'Wi-Fi network',
        red: 'Network',
        mascara: 'Subnet mask',
        ipv6Local: 'Link-local IPv6',
        puerta: 'Default gateway',
        dns: 'DNS servers',
        asignacion: 'Assignment',
        dhcp: 'Automatic (DHCP)',
        fija: 'Static (manual)',
        vence: (fecha: string) => `lease until ${fecha}`,
        perfil: 'Network profile',
        masDetalles: 'More details',
        adaptador: 'Adapter',
        mac: 'MAC address',
        servidorDhcp: 'DHCP server',
        obtenida: 'Lease obtained',
        otras: (cantidad: number) => `Other active connections (${cantidad})`,
        sinSalida: 'No route to the network through this adapter',
        ipPublica: 'Public IP',
        verIpPublica: 'Show public IP',
        ayudaIpPublica:
          'When you click, an external service (api.ipify.org) is asked which IP you appear with on the internet. It is not saved.',
      },
      explicacionResumen:
        'See your network without controlling any computer: it only reads and queries',
      explicacion:
        'See your network without controlling any device: the folders this computer shares, the devices on the local network and a speed test. It only reads and queries: there is no remote control, remote desktop or execution on other devices.',
      carpetas: {
        titulo: 'Folders shared by this computer',
        ayuda:
          'What other devices on the network can open on this computer. The Windows administrative shares (C$, ADMIN$, IPC$) are hidden and cannot be removed from here.',
        mostrarAdministrativas: 'Show administrative shares',
        administrativa: 'Administrative',
        col: {
          nombre: 'Name',
          ruta: 'Folder',
          descripcion: 'Description',
          usuarios: 'Connections',
          acciones: 'Actions',
        },
        dejar: 'Stop sharing',
        vacioTitulo: 'No folders shared',
        vacioTexto: 'No folder on this computer is shared on the network.',
        confirmar: {
          titulo: 'Stop sharing a folder',
          pregunta: (nombre: string) => `Stop sharing “${nombre}”?`,
          efecto:
            'Other devices will no longer see this folder. Its files are not deleted or moved.',
          uac: 'This requires administrator permissions: Windows will show a User Account Control (UAC) prompt that you must accept. If you cancel it or do not answer in time, nothing is changed.',
          entiendo:
            'I understand that administrator permissions will be requested and that the folder will stop being shared.',
          boton: 'Continue',
        },
        resultado: {
          quitada: (nombre: string) => `“${nombre}” is no longer shared.`,
          cancelado: 'The Windows prompt was cancelled: nothing was changed.',
          tiempo: 'Time ran out to accept the Windows prompt: nothing was changed.',
        },
      },
      equipos: {
        copiarIp: 'Copy IP',
        origen: {
          dns: 'Name from reverse DNS',
          netbios: 'Name from NetBIOS',
          mdns: 'Name from mDNS',
          este_equipo: 'Name of this computer',
        },
        estado: {
          enLinea: 'Online',
          soloArp: 'Seen in the ARP table',
          esteEquipo: 'This computer',
          puerta: 'Gateway',
          desconocido: 'Unknown',
          suyo: 'Yours',
          ayudaSoloArp:
            'This computer talked to it recently, but it did not answer the ping: it may be off or not reply.',
        },
        titulo: 'Devices on the local network',
        ayuda:
          'Reading uses this computer’s ARP table (the devices it has already talked to): it is immediate and sends nothing to the network.',
        leer: 'Read the network',
        redActiva: 'Active network',
        perfil: {
          privado: 'private network',
          publico: 'public network',
          dominio: 'domain network',
          desconocido: 'unknown profile',
        },
        publica:
          'Other devices are not explored on public networks. To switch the network to Private in Windows: Settings › Network & internet › Properties › Network profile.',
        tunel: 'The active network is a VPN or a tunnel, so other devices are not explored.',
        ipEsteEquipo: 'This device’s IP',
        perfilDesconocido:
          'Could not check whether the network is private or public, so other devices are not explored.',
        sinRed: 'There is no active private network to explore.',
        escanear: 'Find devices',
        progreso: (hechos: number, total: number) => `Checked ${hechos} of ${total} addresses…`,
        escaneoListo: (cantidad: number, red: string) =>
          `Search finished on ${red}: ${cantidad} devices in the list.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `Search cancelled after checking ${hechos} of ${total} addresses.`,
        vacioTitulo: 'No devices to show',
        vacioTexto:
          'Press “Read the network” to see the devices this computer already knows, without sending anything to the network. If you have already read it, try “Find devices”.',
        col: {
          estado: 'Status',
          ip: 'IP address',
          nombre: 'Name',
          mac: 'MAC',
          fabricante: 'Manufacturer',
        },
        ping: 'Ping',
        verCarpetas: 'View folders',
        ayudaDesconocido:
          'You haven’t marked it as yours: it could be an intruder on your network.',
        esMio: 'It’s mine',
        quitarConocido: 'Remove from my devices',
        alias: 'Alias',
        aliasTitulo: 'Give this device a name',
        aliasAyuda:
          'A name to recognize it in the list (e.g. “Ana’s phone” or “Living-room TV”). Only you see it, on this computer.',
        bloquear: 'Block on my router',
        guiaBloqueo: {
          titulo: 'Block this device on your router',
          intro:
            'The reliable way to remove an intruder is from your router’s panel, which is yours: that keeps it out for good, not only while your computer is on. WolfCore Dev does not cut off other devices (that would be an attack); the real block is done by the router.',
          pasos: [
            'Copy the device’s MAC address with the button below.',
            'Open your router’s panel. It usually asks for a username and password, found on a sticker on the router itself.',
            'Look for “Access control”, “MAC filtering” or the list of connected devices.',
            'Add that MAC to the block list, or change the Wi-Fi password (WPA2/WPA3) so unknown devices stop getting in.',
          ],
          abrir: 'Open the router',
          copiarMac: 'Copy the MAC',
          sinRouter: 'This network’s router isn’t in the list. Read the network again.',
          cerrar: 'Got it',
        },
        confirmar: {
          nombres:
            'To find the names, a name lookup (DNS, NetBIOS and mDNS) is sent only to the computers found. It goes 16 at a time and at most 40 addresses per second.',
          titulo: 'Find devices on your network',
          texto: (red: string, cantidad: number) =>
            `A ping will be sent to each of the ${cantidad} addresses of ${red}, one after another and at a limited rate, to find devices.`,
          adaptador: (nombre: string) => `Network adapter: ${nombre}.`,
          limites:
            'Only your active private network is explored (at most 254 addresses). No ports are tested and no device is accessed. You can cancel at any time.',
          boton: 'Find devices',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${recibidos} of ${enviados} replies · average ${media} ms`,
        sinRespuesta: (enviados: number) => `0 of ${enviados} · no reply`,
      },
      recursos: {
        titulo: (ip: string) => `Folders shared by ${ip}`,
        vacio: 'This device does not share any visible folders.',
        ayuda:
          'They open in File Explorer. If the device asks for a user name and password, Windows asks for them, not this application.',
        abrir: 'Open',
        fallo: {
          denegado: 'The device does not let you see its folders without credentials.',
          inaccesible: 'Could not connect to the device.',
          error: 'Could not query that device’s folders.',
        },
      },
      velocidad: {
        titulo: 'Speed test',
        ayuda: (mb: number) =>
          `Measures the latency, download and upload speed of your internet connection. It uses about ${mb} MB of data.`,
        nota: 'This test measures the real speed of your connection right now, against Cloudflare. It can be lower than the plan you pay your provider for (50, 100 or 200 Mb): Wi-Fi, the time of day and other connected devices all affect it. To compare, connect this computer with a cable.',
        medir: 'Measure speed',
        fases: {
          latencia: 'Measuring latency…',
          bajada: 'Measuring download…',
          subida: 'Measuring upload…',
        },
        latencia: 'Latency',
        bajada: 'Download',
        subida: 'Upload',
        cancelada: 'Measurement cancelled: what was measured so far is shown.',
        incompleta: 'One of the measurements reached its time limit: that value is approximate.',
        confirmar: {
          titulo: 'Measure the speed',
          texto: (bajada: number, subida: number, total: number) =>
            `About ${bajada} MB will be downloaded and about ${subida} MB uploaded to Cloudflare (speed.cloudflare.com): about ${total} MB of data in total. If your connection has a data cap, keep this usage in mind.`,
          privacidad:
            'None of your data is sent: what is uploaded is zeros. You can cancel at any time.',
          boton: 'Measure',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Each block is a folder or a file and its area is proportional to the space it takes. Click a folder to go into it and use “Go up one level” or the path above to come back. Colors show the file type.',
        subir: 'Go up one level',
        entrar: 'Open this folder',
        camino: 'Where you are',
        sinBloques:
          'There is nothing to draw here: the folder is empty or everything in it is very small.',
        tipos: 'Colors by file type',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (${delActual} of the current folder, ${deTotal} of the total)`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen: 'What takes up space: it only reads names and sizes and changes nothing',
      explicacion:
        'Shows what takes up space on a drive or in a folder. It only reads names and sizes (never contents), does not follow links or junctions and works in a separate process. It does not delete, move or change anything.',
      unidades: 'Drives',
      unidad: (ruta: string, etiqueta: string) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre: string, total: string) => `${libre} free of ${total}`,
      sinUnidades: 'The list of drives could not be read. You can choose a folder.',
      elegirCarpeta: 'Choose folder…',
      analizando: 'Analyzing…',
      leyendo: 'Reading',
      progreso: (archivos: string, carpetas: string, bytes: string) =>
        `${archivos} files · ${carpetas} folders · ${bytes}`,
      cancelar: 'Cancel',
      cancelado: 'Analysis cancelled.',
      resumen: (total: string, archivos: string, carpetas: string) =>
        `${total} in ${archivos} files and ${carpetas} folders`,
      duracion: (segundos: string) => `It took ${segundos} s.`,
      vistas: {
        mapa: 'Map',
        arbol: 'Tree',
        carpetas: 'Folders',
        archivos: 'Files',
        extensiones: 'Extensions',
        barras: 'Bars',
      },
      arbolAyuda:
        'Sorted by size. Only folders and files that weigh at least 0.5% of the total are shown; the rest is summed up in “Others”.',
      carpetasAyuda:
        'The 50 folders with the most weight of their own: what the files they hold directly weigh, not counting their subfolders.',
      archivosAyuda: 'The 50 largest files.',
      extensionesAyuda:
        'The 20 extensions that take up the most; the rest go to “Other extensions”.',
      col: {
        tipo: 'Type',
        uso: 'Space used',
        nombre: 'Name',
        tamano: 'Size',
        porcentaje: 'Of total',
        archivos: 'Files',
        ruta: 'Path',
        extension: 'Extension',
      },
      otros: (n: string) => `Others (${n} small files)`,
      sinExtension: '(no extension)',
      otrasExtensiones: 'Other extensions',
      expandir: (nombre: string) => `Expand ${nombre}`,
      contraer: (nombre: string) => `Collapse ${nombre}`,
      abrir: 'Open in Explorer',
      copiar: 'Copy path',
      denegada: 'Could not be read',
      avisos: {
        enlaces: (n: number) =>
          `${n} ${n === 1 ? 'link or junction was' : 'links or junctions were'} not followed and ${n === 1 ? 'counts' : 'count'} as 0.`,
        denegados: (n: number) =>
          `${n} ${n === 1 ? 'item' : 'items'} could not be read (no permission, or changed during the analysis). Without administrator rights some system folders cannot be read: this tool does not ask for them.`,
        enlacesDuros: (n: number) =>
          `${n} ${n === 1 ? 'extra name' : 'extra names'} of hard-linked files were not counted twice.`,
        enlacesDurosIncompleto:
          'There were so many hard links that the registry filled up: the total may count some file twice.',
        truncado: 'The maximum depth was reached: some folders were not counted.',
        tamanoLogico:
          'Sizes are logical (what each file reports), not the space used on disk: online-only OneDrive files, compressed files and sparse files may differ.',
        verEnlaces: 'Show the links that were not followed',
      },
      limpieza: {
        titulo: 'Free up space',
        texto:
          'This tool only measures. To delete temporary files and regenerable caches, or unused service versions, use what already exists:',
        temporales: 'Disk cleanup',
        versiones: 'Unused versions (Services)',
      },
      vacio: {
        titulo: 'No analysis yet',
        texto: 'Choose a drive or a folder to see what takes up space. Nothing is changed.',
      },
      sinContenido: {
        titulo: 'Nothing to count',
        texto: 'That folder has no files that can be read.',
      },
      barras: {
        ayuda:
          'Each row is a folder or file inside the current folder, largest first, with its percentage and size. Click a folder (marked ›) to open it and use “Up one level” or the path above to go back. The donut only summarises the split.',
        resto: (n: string, total: string) => `And ${n} smaller items (${total} in total)`,
      },
    },
    diffCarpetas: {
      explicacionResumen: 'Compares two folders without changing anything in them',
      explicacion:
        'Compares two folders without changing anything in them: what is only in one, only in the other and what differs. It does not follow links and works in a separate process.',
      carpetaA: 'Folder A',
      carpetaB: 'Folder B',
      elegir: 'Choose folder',
      sinElegir: 'Not chosen',
      comparar: 'Compare',
      comparando: 'Comparing…',
      cancelar: 'Cancel',
      cancelada: 'Comparison cancelled.',
      iguales: 'The two folders are the same.',
      grupoSoloA: 'Only in A',
      grupoSoloB: 'Only in B',
      grupoDistintos: 'Different',
      grupo: (nombre: string, n: number) => `${nombre} (${n})`,
      vacio: 'None',
      resumen: (a: number, b: number, iguales: number) =>
        `A: ${a} files · B: ${b} files · ${iguales} identical`,
      truncado: 'A limit was reached (files, depth or size): the list is not complete.',
      recortado: (mostrados: number, total: number) =>
        `There are more files than shown (${mostrados} of ${total}).`,
      sinComparar: (n: number) =>
        `${n} large files with the same size were not compared by content.`,
      omitidos: (n: number) => `${n} links, junctions or special items were skipped.`,
      motivoTamano: 'different size',
      motivoContenido: 'same size, different content',
      tamano: (a: string, b: string) => `A: ${a} · B: ${b}`,
      elegirArchivo: 'Choose a “different” file from the list to see its difference.',
      soloEnUno: (lado: string) => `This file only exists in ${lado}.`,
      cargando: 'Reading the files…',
      binario: 'The files are different, but they are not text: the diff is not shown.',
      sensible:
        'Sensitive file (.env, keys or real data): it is different, but its content is not shown. You can open it in the editor, which asks for a reinforced confirmation.',
      tope: (kb: number) =>
        `The files are different, but they are over ${kb} KB: the text diff is not shown.`,
      demasiadoDistinto: 'The files are so different that the line-by-line diff is not shown.',
      saltos: {
        lf: 'LF',
        crlf: 'CRLF',
        mixto: 'mixed line endings',
        ninguno: 'no line endings',
      },
      saltosDistintos: (a: string, b: string) => `Line endings: A uses ${a} and B uses ${b}.`,
      soloSaltos:
        'The text of the lines is the same: only the line endings (including the one at the end of the file) or the BOM change.',
      resumenArchivo: (agregadas: number, quitadas: number) =>
        `${agregadas} lines added, ${quitadas} removed`,
      truncadoArchivo: 'Only the first rows are shown.',
      lineasIguales: (n: number) => `… ${n} identical lines …`,
      abrirA: 'Open A in the editor',
      abrirB: 'Open B in the editor',
      atajos: '↑ ↓ to move, Enter to see the difference, Esc to cancel.',
      listaAria: (grupo: string) => `Files: ${grupo}`,
      detalleAria: 'File differences',
    },
    infoArchivo: {
      tipos: {
        excel: 'Spreadsheet',
        word: 'Word document',
        powerpoint: 'Presentation',
        pdf: 'PDF document',
        imagen: 'Image',
        audio: 'Audio',
        video: 'Video',
        comprimido: 'Compressed file',
        codigo: 'Code',
        texto: 'Text',
        ejecutable: 'Program or script',
        basedatos: 'Database',
        carpeta: 'Folder',
        otro: 'File',
      },
      cambiar: 'Change file',
      sueltaOtro: 'Or drop another file or folder here.',
      elegir: 'Choose file',
      ayuda: 'Read on this computer to calculate the hashes (200 MB maximum).',
      nombre: 'Name',
      tamano: 'Size',
      tipo: 'Type',
      modificado: 'Modified',
      sinTipo: 'Unknown',
      grande: 'The file exceeds 200 MB: details are shown without hashes.',
      calculando: 'Calculating hashes…',
      zona: 'Drop a file or a folder here to see its information. It is only read: nothing is changed.',
      soltarEnVentana: 'Drop to see its information',
      ruta: 'Path',
      mime: 'MIME type',
      creado: 'Created',
      accedido: 'Last accessed',
      atributos: 'Attributes',
      soloLectura: 'Read-only',
      oculto: 'Hidden',
      ninguno: 'None',
      dimensiones: 'Dimensions',
      sensible: 'Sensitive file: its details are shown, never its contents.',
      esArchivo: 'File',
      esCarpeta: 'Folder',
      tamanoTotal: 'Total size',
      archivos: 'Files',
      carpetas: 'Subfolders',
      analizando: 'Analyzing the folder…',
      cancelar: 'Cancel',
      cancelado: 'Analysis cancelled.',
      abrirDisco: 'Open in Disk usage',
      incompleto:
        'Some items were not counted: links, denied access or folders that are too large.',
      raizUnidadTitulo: 'Analyze the whole drive?',
      raizUnidadTexto:
        'You are about to analyze {ruta}, an entire drive. It can take a long time and reads through all of its contents. Continue?',
      raizUnidadAnalizar: 'Analyze',
    },
    clienteHttp: {
      mas: 'More',
      pestanas: {
        etiqueta: 'HTTP client sections',
        peticion: 'Request',
        coleccion: 'Collection',
        historial: 'History',
        entornos: 'Environments',
      },
      entorno: 'Environment',
      sinEntorno: 'No environment',
      metodo: 'Method',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/path or {{base}}/path',
      enviar: 'Send',
      enviarAtajo: 'Send (Ctrl+Enter)',
      cancelar: 'Cancel',
      nueva: 'New',
      guardar: 'Save to collection',
      nombre: 'Name',
      nombrePlaceholder: 'Request name',
      guardada: 'Request saved',
      ayudaVariables: 'Use {{variable}} to take values from the selected environment.',
      secciones: {
        params: 'Parameters',
        cabeceras: 'Headers',
        cuerpo: 'Body',
        auth: 'Authentication',
        opciones: 'Options',
      },
      par: {
        clave: 'Name',
        valor: 'Value',
        agregar: 'Add row',
        quitar: 'Remove row',
        activa: 'Row enabled',
        falta: 'The secret is missing: type it to be able to send.',
      },
      cuerpo: {
        tipo: 'Body type',
        ninguno: 'None',
        json: 'JSON',
        form: 'Form (urlencoded)',
        multipart: 'Multipart (text only)',
        raw: 'Raw text',
        tipoContenido: 'Content-Type',
        texto: 'Content',
        multipartAyuda: 'Text fields only: no files from the disk are sent.',
      },
      auth: {
        tipo: 'Type',
        ninguna: 'None',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API key',
        token: 'Token',
        usuario: 'User',
        clave: 'Password',
        nombre: 'Header or parameter name',
        en: 'Send in',
        cabecera: 'Header',
        query: 'Query string',
        ayuda:
          'The value is stored encrypted by the system; the collection, the history and the environments only keep a reference.',
      },
      secreto: {
        guardado: 'Stored (encrypted). Type to replace it.',
        mostrar: 'Show',
        ocultar: 'Hide',
        quitar: 'Remove',
        valor: 'Stored value',
        porNombre: 'It will be stored encrypted because the name looks like a secret.',
      },
      opciones: {
        plazo: 'Timeout (seconds)',
        plazoAyuda: 'From 1 to 120 seconds.',
        ignorarCert: 'Ignore certificate errors for this request',
        ignorarAviso:
          'Dangerous: the connection is no longer verified. It only applies to this request and its host. WolfCore .test sites are already verified with its own CA.',
        limites:
          'Response of up to 10 MB and at most 10 redirects. No stored cookies and no system proxy.',
      },
      respuesta: {
        enviando: 'Sending…',
        estado: 'Status',
        tiempo: 'Time',
        tamano: 'Size',
        cuerpo: 'Body',
        cabeceras: 'Headers',
        redirecciones: 'Redirects',
        vacioTitulo: 'No response yet',
        vacioTexto: 'Type a URL and press Send. The request goes out from WolfCore Dev.',
        binario: (bytes: number, tipo: string) =>
          `Binary of ${bytes} bytes, type ${tipo || 'unknown'}.`,
        sinCuerpo: 'The response has no body.',
        truncada: 'The response exceeded 10 MB: it was cut and is incomplete.',
        parcial: (mostrados: number) => `Showing the first ${mostrados} characters.`,
        sinRedirecciones: 'There were no redirects.',
        salto: (n: number) => `Hop ${n}`,
        urlFinal: 'Final URL',
        certIgnorado: 'Certificate errors were ignored for this request.',
        caWolf: 'Verified with the WolfCore Dev CA.',
        copiar: 'Copy the body',
        copiado: 'Body copied',
        formato: 'Formatted JSON',
        crudo: 'Original text',
      },
      curl: {
        copiar: 'Copy as curl',
        incluir: 'Include credentials',
        incluirAyuda:
          'Unchecked, secret values come out as <secreto>. Checked, the command carries the real credentials.',
        copiado: 'curl command copied',
        importar: 'Import curl',
        importarTitulo: 'Import a curl command',
        importarAyuda:
          'Paste a curl command. It is only read as text: nothing is run. Credentials go to the encrypted store.',
        importarPlaceholder:
          "curl -X POST https://api.example.test/path -H 'Accept: application/json'",
        importarBoton: 'Import',
        importada: 'Request imported into the collection',
        avisos: {
          opcion_ignorada: (d: string) => `Option ignored: ${d}`,
          archivo_ignorado: (d: string) => `Files on the disk are not read: ${d}`,
          inseguro_ignorado:
            '-k/--insecure was ignored. If you need it, turn on “Ignore certificate errors” by hand.',
          comando_cortado: 'Whatever follows a shell operator (|, ;, &, >) was ignored.',
          sin_evaluar:
            'The text had $(…), backticks or shell variables: they are not evaluated and stay as text.',
          url_sin_esquema: 'The URL had no scheme: http:// was used.',
          varias_urls: (d: string) => `An extra argument was ignored: ${d}`,
          cabecera_invalida: (d: string) => `An invalid header was ignored: ${d}`,
          secretos_guardados:
            'The imported credentials were stored encrypted; the collection only keeps their reference.',
        },
      },
      coleccion: {
        vacioTitulo: 'The collection is empty',
        vacioTexto: 'Save a request or import a curl command to keep it at hand.',
        abrir: 'Open',
        borrar: 'Delete',
        borrada: 'Request deleted',
      },
      historial: {
        vacioTitulo: 'No history',
        vacioTexto:
          'The last 100 requests stay here, without credentials: sensitive headers show as ***.',
        abrir: 'Open',
        limpiar: 'Clear history',
        sinRespuesta: 'No response',
      },
      entornos: {
        vacioTitulo: 'No environments',
        vacioTexto:
          'An environment defines variables such as {{base}} or {{token}}. Those marked as secret are stored encrypted.',
        nuevo: 'New environment',
        nombre: 'Environment name',
        variable: 'Variable',
        valor: 'Value',
        secreta: 'Secret',
        agregar: 'Add variable',
        quitar: 'Remove variable',
        guardar: 'Save environment',
        guardado: 'Environment saved',
        borrar: 'Delete environment',
        borrado: 'Environment deleted',
        usar: 'Use this environment',
        activo: 'Active',
        sinNombre: 'Type a name for the environment.',
      },
    },
    websocket: {
      url: 'URL (ws:// or wss://)',
      conectar: 'Connect',
      desconectar: 'Disconnect',
      mensaje: 'Message',
      enviar: 'Send',
      urlInvalida: 'Enter a URL that starts with ws:// or wss://.',
      conectando: 'Connecting…',
      conectado: 'Connected',
      desconectado: 'Disconnected',
      error: 'Connection error',
      cerrado: (codigo: number, motivo: string) =>
        `Closed (${codigo}${motivo ? `: ${motivo}` : ''})`,
      enviado: 'Sent',
      recibido: 'Received',
      binario: (n: number) => `[binary, ${n} bytes]`,
      vacio: 'No messages yet.',
      tope: 'The last 500 messages are kept; each one is shown up to 10 KB.',
    },
    qrWifi: {
      ssid: 'Network name (SSID)',
      clave: 'Password',
      seguridad: 'Security',
      segWpa: 'WPA / WPA2 / WPA3',
      segWep: 'WEP',
      segNinguna: 'No password',
      oculta: 'Hidden network',
      mostrar: 'Show',
      ocultar: 'Hide',
      aviso:
        'The QR code contains the password as is: anyone who sees or photographs it can join your network. It is generated here, never saved, and cleared when you close this panel.',
      avisoPng:
        'The PNG you download also carries the password inside the code: keep it where only you can see it.',
      escribala:
        'You type the password: WolfCore Dev never reads the Wi-Fi passwords stored in the system.',
      errorSsid: 'Type the network name (up to 32 characters).',
      errorClave: 'Type the password.',
      errorClaveWpa: 'A WPA password has between 8 and 63 characters.',
      vacio: 'Fill in the details to see the code.',
      alt: 'QR code to join the Wi-Fi network',
      descargar: 'Download PNG',
      largo: 'The data is too long for a QR code.',
    },
    imagenes: {
      accionRedimensionar: 'Resize',
      accionVectorizar: 'Vectorize to SVG',
      accionMejorar: 'Enhance with AI',
      redimModo: 'How to change the size',
      porPixeles: 'By pixels',
      porPorcentaje: 'By percentage',
      porDpi: 'By DPI',
      anchoPx: 'Width (px)',
      altoPx: 'Height (px)',
      mantener: 'Keep the aspect ratio',
      porcentajeEtiqueta: 'Percentage',
      dpiOrigen: 'Source DPI',
      dpiDestino: 'Target DPI',
      sufijoEtiqueta: 'Copy suffix',
      copiaAviso: (s) =>
        `A copy is saved next to the original with the suffix “${s}”. The original is never modified or overwritten; if the name already exists, (1) is added.`,
      tamanoResultado: (a, b) => `Result: ${a}×${b} px`,
      redimensionar: 'Resize',
      redimensionando: 'Resizing…',
      elegirLote: 'Choose several images…',
      loteElegidas: (n) => (n === 1 ? '1 image chosen' : `${n} images chosen`),
      loteProgreso: (h, total) => `Image ${h} of ${total}`,
      loteResumen: (ok, mal) => {
        const c = ok === 1 ? 'Done: 1 copy created' : `Done: ${ok} copies created`;
        return mal === 0 ? `${c}.` : `${c} and ${mal} failed.`;
      },
      detener: 'Stop',
      copiaCreada: (archivo) => `Copy created: ${archivo}`,
      midiendo: 'Measuring the speed of this computer…',
      tiempoEstimado: (d) => `Estimated time: ${d}`,
      colores: 'Colors',
      detalle: 'Detail',
      detalleBajo: 'Low',
      detalleMedio: 'Medium',
      detalleAlto: 'High',
      vectorizar: 'Vectorize',
      vectorizando: 'Tracing…',
      vectorAviso:
        'The image is reduced to 1200 px on its longest side before tracing. It works well with logos, drawings and screenshots with few colors; a photograph comes out unfaithful and the file can be large.',
      trazados: (n) => (n === 1 ? '1 path' : `${n} paths`),
      guardarSvg: 'Save SVG',
      errorVectorizar: 'This image could not be vectorized (it may have too much detail).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Factor',
      mejoraTipo: 'Image type',
      tipoFoto: 'Photo',
      tipoDibujo: 'Drawing',
      mejoraConIa: (gpu) =>
        `AI will run on your graphics card (${gpu}). Nothing leaves this computer.`,
      avisoNoInstalada:
        'The AI enhancement program is not installed. Meanwhile the classic method (Lanczos) is used: it enlarges the image, but it is NOT AI and does not invent new detail.',
      avisoSinGpu:
        'No Vulkan-compatible graphics card was found. The classic method (Lanczos) is used: it enlarges the image, but it is NOT AI and does not invent new detail.',
      avisoAlterada:
        'The enhancement program changed after it was installed and is not used. The classic method (Lanczos) is used: it enlarges the image, but it is NOT AI.',
      mejoraDescarga:
        'Optional download of the official program (the project’s GitHub release), verified with its SHA-256 fingerprint. It is a few MB and your images never leave the computer.',
      instalarMejora: 'Install the enhancement program',
      instalandoMejora: 'Installing…',
      mejoraHonesta:
        'AI adds plausible detail; it does not recover what the image did not have. On small text or faces it can invent features: check the result.',
      mejorar: 'Enhance',
      mejorando: 'Enhancing…',
      cancelarMejora: 'Cancel',
      mejoraCancelada: 'Enhancement cancelled.',
      resultadoIa: (s) => `Enhanced with AI in ${s} s.`,
      resultadoClasico: 'Enlarged with the classic method (Lanczos). It is not AI.',
      sufijoMejorada: '-enhanced',
      elegir: 'Choose image',
      ayuda:
        'Processed on this computer (up to 30 MB and 12000 px per side). The original is not modified: the result is a new file.',
      original: 'Original',
      accion: 'What to do',
      aIco: 'Convert to ICO',
      convertir: {
        accion: 'Convert format',
        ayuda:
          'Change the format of one or more images (PNG, JPEG, GIF, WebP, BMP, AVIF, ICO or SVG). A copy with the new extension is created; the original is not touched and nothing leaves this computer.',
        formato: 'Output format',
        sinPerdida: 'Lossless (larger, identical to the original)',
        bmp32: '32-bit BMP (keeps transparency)',
        fondo: 'Background for transparent areas',
        ladoSvg: 'SVG size when rasterizing (longest side, px)',
        destino: 'Save',
        junto: 'Next to the original',
        otraCarpeta: 'In another folder…',
        nombre: (nombre: string) => `Copy name: ${nombre} (if it already exists, “(1)” is added).`,
        boton: 'Convert',
        convirtiendo: 'Converting…',
        archivo: 'File created',
        notas: 'Notes',
        avisos: {
          vectorial: 'The SVG becomes a pixel image of the chosen size.',
          animacion: 'Only the first frame of an animated GIF is converted.',
          transparencia:
            'This format has no transparency: transparent areas are filled with the background color.',
          calidad: 'Lossy compression: lower quality means a smaller file and less detail.',
          paleta: 'GIF supports at most 256 colors and all-or-nothing transparency.',
        },
        avisosCortos: {
          vectorial: 'rasterized',
          animacion: 'first frame only',
          transparencia: 'transparency on background',
          calidad: 'lossy',
          paleta: '256 colors',
        },
      },
      comprimir: 'Compress',
      tamanos: 'ICO sizes',
      formato: 'Format',
      calidad: 'Quality',
      ladoMax: 'Maximum side in px (empty = original)',
      procesar: 'Process',
      procesando: 'Processing…',
      guardar: 'Save as…',
      antes: 'Before',
      despues: 'After',
      sinMejora: 'The result is not smaller than the original: try another quality or format.',
      errorAbrir: 'The image could not be opened on this computer.',
      errorProcesar: 'The image could not be processed.',
      sufijoComprimida: '-compressed',
      nombreCaptura: 'screenshot',
      dimensiones: (ancho: number, alto: number) => `${ancho}×${alto} px`,
      ahorro: (porcentaje: number) =>
        porcentaje > 0
          ? `${porcentaje}% smaller`
          : porcentaje < 0
            ? `${-porcentaje}% larger`
            : 'no change',
      guardado: (archivo: string) => `Saved to ${archivo}`,
    },
    comprimir: {
      zip: 'Compress to ZIP',
      zipAyuda:
        'Choose files or folders. Links are not followed and the ZIP is a new file: an existing one is never overwritten.',
      agregarArchivos: 'Add files',
      agregarCarpeta: 'Add folder',
      quitar: 'Remove',
      vacio: 'Nothing chosen yet.',
      crearZip: 'Create ZIP…',
      creando: 'Creating…',
      pdf: 'Optimize PDF',
      pdfAyuda:
        'It is saved again with object streams, in a separate thread. The file is only created if it is smaller; password-protected PDFs are not opened. The original is not touched. Note: saving again loses digital signatures and PDF/A conformance.',
      elegirPdf: 'Choose PDF',
      optimizar: 'Optimize…',
      optimizando: 'Optimizing…',
      antes: 'Before',
      despues: 'After',
      sinMejora: 'The PDF would not get smaller: no file was created.',
      sufijoOptimizado: '-optimized',
      omitidos: (n: number) =>
        `${n} ${n === 1 ? 'link, unreadable folder or special file was not included' : 'links, unreadable folders or special files were not included'}.`,
      archivos: (n: number) => `${n} ${n === 1 ? 'file' : 'files'}`,
      ahorro: (porcentaje: number) =>
        porcentaje > 0
          ? `${porcentaje}% smaller`
          : porcentaje < 0
            ? `${-porcentaje}% larger`
            : 'no change',
      guardado: (archivo: string) => `Saved to ${archivo}`,
    },
    conversor: {
      motorAyudaResumen: 'What WolfCore Dev converts alone and what LibreOffice adds',
      necesitaMotor: 'Needs LibreOffice',
      aproximada: 'Layout may change',
      variasPaginas: 'A multi-page PDF is saved as a .zip with one image per page.',
      avisoMotor:
        'This conversion needs LibreOffice. Download it below (optional engine) or pick another conversion.',
      cancelar: 'Cancel conversion',
      pdfTitulo: 'PDF tools',
      pdfAyuda:
        'Everything happens on this computer and a new file is always created: originals are never touched.',
      unir: 'Merge PDF',
      unirAyuda: 'Joins several PDFs into one, in list order.',
      dividir: 'Split PDF',
      dividirAyuda: 'Splits a PDF by pages or ranges; several parts come in a .zip.',
      comprimir: 'Compress PDF',
      comprimirAyuda: 'Saves it again but lighter; if it would not weigh less, nothing is created.',
      rotar: 'Rotate PDF',
      rotarAyuda: 'Rotates all pages or only the ones you list.',
      agregarPdf: 'Add PDFs',
      subir: 'Move up',
      bajar: 'Move down',
      paginas: 'Pages (optional)',
      paginasAyuda: 'For example 1-3, 5. Empty: all pages (in Split, one part per page).',
      grados: 'Rotation',
      unirBoton: 'Merge and save…',
      dividirBoton: 'Split and save…',
      rotarBoton: 'Rotate and save…',
      motorTitulo: 'LibreOffice engine (optional)',
      motorSistema: 'Using the LibreOffice installed on this computer.',
      motorPropio: (v: string) => `Using the LibreOffice WolfCore Dev downloaded (${v}).`,
      motorNinguno:
        'There is no LibreOffice engine: only the conversions WolfCore Dev does by itself are available.',
      motorAyuda:
        'Without the engine, WolfCore Dev converts on its own: Word to HTML, Markdown and text; Excel and CSV to each other; Markdown and HTML to PDF; PDF to text, JPG and PNG; and images between themselves. LibreOffice adds Word to PDF and ODT, Excel to PDF, ODS and HTML, PowerPoint to PDF, ODS to Excel, PDF and CSV, and PDF to Word (layout may change).',
      motorOficial:
        'The official MSI from The Document Foundation is downloaded, its SHA-256 fingerprint is verified and it is extracted without installing it (no administrator).',
      motorDescargar: (mb: number) => `Download LibreOffice (${mb} MB)`,
      motorDescargando: 'Downloading and preparing… this can take several minutes.',
      motorQuitar: 'Remove the downloaded engine',
      motorListo: 'LibreOffice is ready to convert.',
      motorQuitado: 'Engine removed.',
      cuadriculaGrados90: '90° clockwise',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° counterclockwise',
      avisoLibreOfficeResumen: 'This conversion uses the LibreOffice already installed',
      ayuda:
        'Conversion happens on this computer: the document is not uploaded anywhere. The original is not modified; the result is a new file and an existing one is never overwritten.',
      elegir: 'Choose document',
      tipoNoSoportado:
        'There are no conversions for that file type. docx, xlsx, csv, md, html and pdf are supported (and odt, pptx and doc with LibreOffice).',
      convertirA: 'Convert to',
      convertir: 'Convert…',
      convirtiendo: 'Converting…',
      avisoLibreOffice:
        'This conversion uses LibreOffice, which is already installed on this computer. WolfCore Dev does not install or download it: it opens it without a window and with a temporary profile.',
      sinLibreOffice:
        'If you install LibreOffice you can also convert odt, pptx and doc (WolfCore Dev does not install it).',
      limites:
        'There are safety limits: up to 50 MB (10 MB for md and html), 120 s, 200,000 rows, 1,000 columns and 5 million cells; files that look like a ZIP bomb or carry XML entities are rejected.',
      guardado: (archivo: string) => `Saved to ${archivo}`,
    },
    contrasenas: {
      pestanaFortaleza: 'Strength',
      fortaleza: {
        etiqueta: 'Password to measure',
        marcador: 'Type a password',
        privacidad: 'Measured right here: nothing leaves your computer or is saved.',
        mostrar: 'Show',
        ocultar: 'Hide',
        niveles: ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'],
        sinAvisos: 'No remarks.',
        estimacion: 'This is an estimate, not a guarantee.',
        avisos: {
          straightRow: 'A straight row of keys is easy to guess.',
          keyPattern: 'Short keyboard patterns are easy to guess.',
          simpleRepeat: 'Repeating a character or a group barely helps.',
          extendedRepeat: 'Repeated groups are easy to guess.',
          sequences: 'Sequences like abc or 6543 are easy to guess.',
          recentYears: 'Avoid recent years and dates tied to you.',
          dates: 'Avoid dates: they are easy to guess.',
          topTen: 'It is among the ten most used passwords.',
          topHundred: 'It is among the hundred most used passwords.',
          common: 'It is a very common password.',
          similarToCommon: 'It looks like a very common password.',
          wordByItself: 'A single word is easy to guess.',
          namesByThemselves: 'A single name or surname is easy to guess.',
          commonNames: 'Common names and surnames are easy to guess.',
          userInputs: 'Do not use details others know about you.',
          l33t: 'Swapping letters for predictable symbols (@ for a) helps little.',
          reverseWords: 'Writing words backwards helps little.',
          allUppercase: 'All capitals helps little.',
          capitalization: 'Capitalizing the first letter helps little.',
          associatedYears: 'Avoid years associated with you.',
          repeated: 'Avoid repeated words and characters.',
          longerKeyboardPattern: 'Use a longer keyboard pattern and change direction.',
          anotherWord: 'Add one or two more words; uncommon ones help.',
          useWords: 'Several random words make a good password.',
          noNeed: 'You can be secure without symbols or numbers: length is what counts.',
        },
      },
      pestanaGenerar: 'Generate',
    },
    nit: {
      explicacionResumen: 'How the check digit is calculated',
      explicacion:
        'DIAN multiplies each digit of the NIT, from right to left, by 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 and 71, adds the products and divides by 11. If the remainder is 0 or 1, that is the digit; otherwise the digit is 11 minus the remainder. It is calculated right here: the RUT is not looked up.',
      etiqueta: 'NIT (without the check digit)',
      marcador: 'E.g. 800.197.268',
      formatos:
        'You can type it with dots, commas or spaces. If you add a hyphen and a digit (800197268-4), that digit is checked.',
      dv: 'Check digit',
      completo: 'Full NIT',
      copiar: 'Copy NIT',
      copiarSinPuntos: (nit) => `Copy ${nit}`,
      dvCorrecto: (dv) => `The digit you typed (${dv}) is correct.`,
      dvIncorrecto: (escrito, correcto) =>
        `The digit you typed (${escrito}) does not match: the correct one is ${correcto}.`,
      errores: {
        caracteres:
          'Type digits only (dots, commas, spaces and a hyphen before the check digit are allowed).',
        largo: 'A NIT has at most 15 digits.',
        dv: 'Only one digit goes after the hyphen.',
      },
      calculoTitulo: 'Show the calculation',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}. ${suma} divided by 11 leaves a remainder of ${residuo}, so the digit is ${dv}.`,
      cedulaTitulo: 'The Colombian ID card has no check digit.',
      cedula:
        'The check digit only exists for the NIT. Even when an individual uses their ID card number as their NIT, the digit belongs to the NIT (it appears on the RUT), not to the ID card.',
      privacidad: 'Nothing you type leaves your computer or is stored.',
    },
    listaComas: {
      explicacionResumen: 'What it is for',
      explicacion:
        'Paste an Excel column (one per line) and you get the values separated by commas, ready for an SQL query (WHERE id IN (…)) or a cell. If you paste text separated by commas, semicolons or tabs, it turns it into a list, one per line. The direction is detected automatically and everything is converted right here, offline.',
      ejemplo:
        'Example: a column with 101, 102 and 103 becomes “101,102,103”; with “Wrap in IN ( … )”, it becomes “IN (101,102,103)”, ready to paste into a WHERE.',
      probarEjemplo: 'Try an example',
      entrada: 'Input text',
      marcador: 'Paste an Excel column or comma-separated text here',
      salida: 'Result',
      formas: {
        lineas: 'one per line',
        tabulador: 'tab-separated',
        puntoComa: 'semicolon-separated',
        punto: 'separated by periods',
        coma: 'comma-separated',
        uno: 'a single item',
        vacio: 'empty',
      },
      direcciones: {
        aComas: 'list → comma-separated',
        aLista: 'separated → list (one per line)',
      },
      estado: (forma: string, direccion: string) => `Input: ${forma}. Conversion: ${direccion}.`,
      forzada: '(chosen manually)',
      invertir: 'Reverse direction',
      automatica: 'Automatic direction',
      intercambiar: 'Swap',
      opciones: {
        separador: 'Separator',
        comillas: 'Quotes',
        escapar: "Escape inner quotes (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Remove duplicates',
        quitarVacios: 'Remove empty items',
        recortar: 'Trim spaces',
        ordenar: 'Sort',
        envolverIn: 'Wrap in IN ( … ) for SQL',
      },
      separadores: {
        coma: 'Comma (,)',
        comaEspacio: 'Comma and space (, )',
        puntoComa: 'Semicolon (;)',
        punto: 'Period (.)',
        tabulador: 'Tab',
        saltoLinea: 'Line break',
      },
      comillasOpciones: {
        auto: 'Automatic',
        ninguna: 'None',
        simples: "Single ('SQL')",
        dobles: 'Double (")',
      },
      numeros:
        'All items are numbers: with “Automatic” and in SQL mode they go without quotes. Choose “Single” if the column is text.',
      elementos: (n: number) => (n === 1 ? '1 item' : `${n} items`),
      duplicados: (n: number) => `Duplicates removed: ${n}`,
      vacios: (n: number) => `Empty items removed: ${n}`,
      copiar: 'Copy result',
      sinResultado: 'Type or paste some text above.',
      privacidad: 'Everything is converted on this computer: nothing leaves it or is saved.',
    },
    aparienciaTerm: {
      titulo: 'Acrylic effect and opacity',
      ayuda:
        'It is changed in the defaults of all Windows Terminal profiles (useAcrylic and opacity). You see the change before it is written, a dated copy is kept and only those two keys are touched.',
      sinTerminal:
        'Windows Terminal settings were not found: install it from the Microsoft Store and open it once.',
      acrilico: 'Acrylic effect (translucent, blurred background)',
      opacidad: (n) => `Opacity: ${n}%`,
      muestraNota:
        'Approximate preview: the real terminal depends on Windows and your desktop background.',
      actual: (acrilico, opacidad) => `Now: acrylic ${acrilico}, opacity ${opacidad}%`,
      si: 'yes',
      no: 'no',
      sinArchivo: 'Not installed or never opened.',
      noEditable: 'Its settings.json cannot be edited safely: it is not changed.',
      aplicar: (nombre) => `Apply to ${nombre}`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `Checking for ${s} s. The firewall and antivirus checks can take up to 15 seconds.`,
    perfilesFirewall: {
      Private: 'private',
      Public: 'public',
      Domain: 'domain',
      Any: 'any',
    },
    descripcion:
      'Looks for common problems (busy ports, certificates, the hosts file, antivirus…) and suggests how to fix them.',
    revisarAhora: 'Check now',
    revisando: 'Checking…',
    sinRevision: 'There is no check yet. Click “Check now”.',
    sinHallazgos: 'All good: no problems were found.',
    gravedades: { error: 'Errors', aviso: 'Warnings', info: 'Information' },
    evidencia: 'What was seen',
    evidencias: {
      proceso_aislado: 'Package: {paquete}',
      copia_aislada: 'Isolated copy: {ruta}',
      texto: '{texto}',
      puerto_dueno: 'Port {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'Port {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Reserved range {desde}-{hasta} (includes {puerto})',
      ca_vencida: 'The CA expired {dias} days ago',
      ca_por_vencer: 'The CA expires in {dias} days',
      certificado_vencido: 'The certificate for {dominio} expired {dias} days ago',
      certificado_por_vencer: 'The certificate for {dominio} expires in {dias} days',
      firefox_perfiles: 'Firefox profiles without trust:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (open)',
      firefox_perfil_fuera: '{perfil} (outside the Firefox folder)',
      hosts_ilegible: '{ruta}: could not be read ({motivo})',
      hosts_codificacion: '{ruta}: {codificacion} encoding',
      hosts_bloques: '{ruta}: {bloques} WolfCore Dev blocks',
      hosts_sin_cierre: '{ruta}: a WolfCore Dev block has no closing marker',
      hosts_faltan: 'Missing from hosts: {dominios}',
      hosts_solo_lectura: '{ruta}: read-only attribute',
      path_repetidas: 'Repeated: {entradas}',
      path_delante: '{entrada} comes before the WolfCore Dev tools and also has {programa}',
      antivirus_sin_leer:
        'The antivirus is active; its exclusions could not be read (administrator needed).',
      antivirus_sin_exclusion:
        'The antivirus is active and the WolfCore Dev data folder is not excluded.',
      enlazador_ausente: 'The C++ tools of Visual Studio Build Tools were not found.',
      disco_modelo: '{modelo} (disk {numero})',
      disco_estado: 'Windows reports the {estado} state.',
      disco_operacional: 'Operational status: {estado}.',
      disco_errores: 'Uncorrected errors: {lectura} read and {escritura} write.',
      disco_prediccion: 'The disk predicts a failure (SMART).',
      disco_desgaste: 'Wear of {desgaste}% (threshold: {umbral}%).',
      disco_temperatura: 'Temperature of {temperatura} °C (limit: {limite} °C).',
      disco_corregidos: 'Corrected read errors went up ({cantidad} in total).',
      disco_repuesto:
        'The NVMe available spare dropped to {repuesto} % (the manufacturer alarm is at {umbralRepuesto} %).',
      disco_medio: 'The NVMe drive records {medio} media and data integrity errors.',
      disco_nvme:
        'The NVMe drive raised its own critical warning (low spare, temperature, degraded reliability or read-only).',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022 (x64) is not installed.',
      firewall_no_comprobado: 'The firewall rules could not be read (administrator may be needed).',
      firewall_reglas: 'WolfCore Dev: {propias} · Leftovers from WolfCore tests: {pruebas}',
      firewall_acotadas: 'Rules limited to the local network:',
      firewall_ajenas: 'Rules from other programs:',
      firewall_quitadas: 'Removed rules that can be restored:',
    },
    requiereAdmin: 'Asks for administrator permission',
    comandoManual: 'Command for an administrator console (it does not run by itself):',
    copiar: 'Copy command',
    copiado: 'Command copied.',
    reparar: 'Fix',
    ver: 'View',
    verPuertos: 'View ports',
    detalle: {
      encontrado: 'What was found',
      significa: 'What it means',
      arreglo: 'How to fix it',
      sinDetalle: 'The check kept no more detail than the notice above.',
      accesos: 'Shortcuts',
    },
    guia: {
      puertoOcupado: {
        significa:
          'Another program is already listening on the port this WolfCore Dev service uses, so the service cannot use that port.',
        arreglo:
          'Close that program if you do not need it or, if you do, move the WolfCore Dev port to a free one with this notice’s repair (the other program is not touched).',
      },
      proyecto: {
        significa:
          "The project asks for a version that isn't installed, or one of its processes stopped with an error, so it doesn't open in the browser.",
        arreglo:
          'Use the repair: WolfCore Dev installs the version with its official checksum, starts what the project needs, starts its processes and checks that it opens. If something still fails, the link to the project takes you to its card.',
      },
      puertoHuerfano: {
        significa:
          'A WolfCore Dev process (from its own data folder) stayed open after an abrupt shutdown and holds the port, so the service cannot use it.',
        arreglo:
          'Click Repair: WolfCore Dev closes that leftover process and starts the service again.',
      },
      puertoMismo: {
        significa:
          'The service is already running outside WolfCore Dev (you or another tool started it): it works, but WolfCore Dev does not manage it. This is not a fault.',
        arreglo: 'You can use it as it is or close it so WolfCore Dev manages it.',
      },
      puertoReservado: {
        significa:
          'Windows reserved a range of ports (Hyper-V, WSL or Docker) and this service’s port falls inside it: no program can use it while the reservation lasts.',
        arreglo:
          'Move the WolfCore Dev port out of the range with this notice’s repair; freeing the range is your decision, using the command shown.',
      },
      ca: {
        significa:
          'The WolfCore Dev certificate authority signs the HTTPS certificates of your local sites: if it expires, browsers stop trusting them.',
        arreglo:
          'Use the repair to create a new authority, trust it in Windows and reissue the certificates (a copy is saved first).',
      },
      certificado: {
        significa:
          'A local site’s HTTPS certificate is about to expire or has expired: the browser will show a security warning when opening it.',
        arreglo: 'Use the repair to reissue the sites’ certificates and reload Nginx.',
      },
      hosts: {
        significa:
          'WolfCore Dev registers your sites’ domains in the Windows hosts file so the browser can find them: if the block is missing, damaged or cannot be written, those domains stop opening.',
        arreglo:
          'Use the repair, if shown: it rewrites only the WolfCore Dev block, with a prior copy, and leaves other lines untouched.',
      },
      firefox: {
        significa:
          'Firefox uses its own certificate store and does not trust the WolfCore Dev authority, so it will show a warning on HTTPS sites.',
        arreglo:
          'Turn on trust in the Firefox profiles with this notice’s repair; close Firefox first, because open profiles are skipped.',
      },
      pathDuplicados: {
        significa:
          'The user PATH repeats WolfCore Dev entries: nothing breaks, but it gets cluttered.',
        arreglo:
          'Use the repair: it removes only the repeated WolfCore Dev entries, with a copy of the previous value; other programs’ entries are not touched.',
      },
      pathAjeno: {
        significa:
          'Another folder with the same program comes before WolfCore Dev’s in the PATH, so terminals use that version instead of WolfCore Dev’s.',
        arreglo:
          'WolfCore Dev does not change this by itself: if you prefer its version, move or remove that entry in the Windows environment variables.',
      },
      disco: {
        significa:
          'Windows or the disk itself report signs of failure or wear (status, uncorrected errors, failure prediction, wear or temperature). WolfCore Dev only reports: it never touches the disk.',
        arreglo:
          'Back up what matters as soon as possible, especially if the status is critical, and review each signal in the disk health tool. WolfCore Dev does not repair disks.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev is running inside an isolated copy (MSIX package), for example launched from another app’s terminal: its data is saved in that copy, not in the real folder.',
        arreglo: 'Close it and open it from the Windows Start menu.',
      },
      copiaAislada: {
        significa:
          'An isolated copy of WolfCore Dev data was left behind from a time it ran inside an MSIX package: it is not the real folder and may hold old data.',
        arreglo:
          'Review the folder shown above and delete it by hand if you do not need it; WolfCore Dev does not delete it on its own.',
      },
      vcredist: {
        significa:
          'Microsoft Visual C++ 2015-2022 (x64) is missing; PHP and other services need it to start.',
        arreglo:
          'Use the repair to install it with winget (Microsoft’s installer asks for its own permission) or install it by hand from Microsoft’s page.',
      },
      enlazador: {
        significa:
          'Rust is installed, but the C++ tools of Visual Studio Build Tools (MSVC linker) are missing: cargo will not be able to link the programs it builds.',
        arreglo:
          'Install the Build Tools with the C++ tools using the command shown; they weigh several GB and ask for administrator permission, so the decision is yours.',
      },
      antivirus: {
        significa:
          'The antivirus scans every file PHP and the services read in the WolfCore Dev data folder, so they may start slower.',
        arreglo:
          'Add the data folder to the antivirus exclusions with the command shown; WolfCore Dev does not do it on its own.',
      },
      fwReglas: {
        significa:
          'Windows created rules that let WolfCore Dev programs (nginx, PHP or databases) receive connections from the network when its firewall prompt was accepted: those programs are open to other computers.',
        arreglo:
          'Use the repair to remove the rules you tick, one by one; a protected copy is saved so they can be recreated, and other programs’ rules are never touched. It asks for administrator permission.',
      },
      fwNoComprobado: {
        significa:
          'The Windows firewall rules could not be read, so it is not known whether any WolfCore Dev program is open to the network.',
        arreglo:
          'Check again; if nothing changes, administrator permission may be needed to read them. Meanwhile, you can see them in Windows Firewall with Advanced Security.',
      },
      fwAjenas: {
        significa:
          'There are inbound rules from other programs (FlyEnv, Laragon, XAMPP or others) for nginx, PHP or databases: they do not belong to WolfCore Dev.',
        arreglo:
          'They are only shown: WolfCore Dev never removes them. If you do not need them, remove them yourself from Windows Firewall with Advanced Security.',
      },
      fwAcotadas: {
        significa:
          'These WolfCore Dev rules are limited to the local network (private profile, local subnet and specific ports), like the ones the app recommends for sharing a site.',
        arreglo:
          'Nothing needs to be done: they are only shown. To stop sharing, use the sharing tool.',
      },
      fwQuitadas: {
        significa:
          'WolfCore Dev removed firewall rules earlier and saved a protected copy: if a program stopped receiving connections from the network, that may be why.',
        arreglo:
          'Use the repair to recreate only the rules you tick, with the same data shown; if everything works, nothing needs to be done.',
      },
      servicio: {
        significa: 'The service stopped with an error and is not serving your projects.',
        arreglo:
          'Use the repair to start it again; if it fails again, the end of its log (above and on the logs screen) says why, for example a busy port.',
      },
    },
    alternativa: 'Move the WolfCore Dev port',
    soloInforma: 'WolfCore Dev does not change this on its own: follow the instructions.',
    dialogo: {
      titulo: 'Confirm the fix',
      queHara: 'This is what will be done:',
      admin: 'Windows will ask for administrator permission.',
      reglas: 'Affected rules: untick the ones you do not want to touch.',
      sinSeleccion: 'Tick at least one rule to continue.',
      reglasNota:
        'Nothing changes without your confirmation and the administrator permission. If a rule changed after it was shown, it is skipped.',
      puerto: (p: string | number) => `The new port will be ${p}.`,
      aplicar: 'Apply',
      cancelar: 'Cancel',
    },
    estados: {
      aplicando: 'Applying…',
      hecha: 'Fix applied.',
      fallida: 'It could not be fixed.',
    },
    revisiones: {
      virtualizacion: 'Isolated environment',
      puertos: 'Ports',
      'rangos-reservados': 'Reserved ranges',
      ca: 'Certificate authority',
      certificados: 'Certificates',
      confianza: 'CA trust',
      hosts: 'Hosts file',
      path: 'User PATH',
      vcredist: 'Visual C++',
      discos: 'Disk health',
      proyectos: 'Projects',
      'enlazador-msvc': 'C++ linker',
      antivirus: 'Antivirus',
      firewall: 'Firewall',
      servicios: 'Services',
    },
    reparaciones: {
      cerrar_huerfano:
        'Close that leftover WolfCore Dev process and start the service again. No other program is touched.',
      cambiar_puerto:
        'Change the WolfCore Dev port to a free one. The other program is not touched.',
      puerto_manual:
        'Move the WolfCore Dev port out of the reserved range. Freeing the range is up to you, with the command shown.',
      detener_iis:
        'Stop the IIS service (W3SVC) to free the port. It is not disabled: it starts again when Windows restarts.',
      regenerar_ca:
        'Create a new certificate authority, trust it in Windows (it will ask you), issue the certificates again and remove the old one. A copy is saved first.',
      regenerar_certificados: 'Issue the site certificates again and reload Nginx.',
      hosts_reescribir:
        'Rewrite the WolfCore Dev block of the hosts file in UTF-8, with a copy first. Other lines are not touched.',
      hosts_solo_lectura: 'Remove the read-only attribute from the hosts file.',
      path_duplicados:
        'Remove repeated WolfCore Dev entries from the user PATH, with a copy of the previous value. Other entries are not touched.',
      path_ajeno:
        'Another tool comes first in PATH. WolfCore Dev does not remove it: move it if you need to.',
      instalar_vcredist:
        'Install Visual C++ 2015+ x64 with winget. The Microsoft installer asks for its own permission.',
      instalar_build_tools_auto:
        'Install the Visual Studio Build Tools with the C++ tools (using winget): they take several GB and Windows will ask for administrator permission.',
      instalar_build_tools:
        'Install the Visual Studio Build Tools (with the C++ tools) using the command shown: they take several GB and ask for administrator permission, so it is up to you.',
      antivirus:
        'Adding the data folder to the antivirus exclusions is up to you, with the command shown.',
      firewall:
        'Remove those inbound firewall rules, one by one and by their exact name. A copy is saved first in the protected registry key HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos so they can be recreated. Rules of other programs are never touched.',
      firewall_restaurar:
        'Recreate the rules you tick, with the same program, profile, protocol, ports and addresses that are shown, from the protected copy (not from the file in etc/). Those programs will be able to accept network connections again.',
      reparar_proyecto:
        "Repair the project: install what's missing, start what it needs and check that it opens.",
      reintentar_servicio: 'Start the service again.',
      firefox_confianza:
        'Add to the user.js of each Firefox profile the preference that trusts the Windows authority, with a copy first. prefs.js is not touched and open profiles are skipped.',
    },
    confianza: {
      titulo: 'CA trust',
      texto:
        'Windows already trusts the WolfCore Dev authority; Node, Python and Firefox use their own store.',
      sinCa:
        'There is no WolfCore Dev root certificate for HTTPS yet. Create it in Settings › HTTPS to use this section.',
      node: {
        titulo: 'Node',
        proyectos: 'Project processes and the Terminal get NODE_EXTRA_CA_CERTS with the authority.',
        ajena: 'You already have your own NODE_EXTRA_CA_CERTS: WolfCore Dev does not replace it.',
        global: 'Also as a user variable (for other terminals and programs)',
        confirmarActivar:
          'NODE_EXTRA_CA_CERTS will be set as a variable of your user. It affects programs you open afterwards; it is removed when you turn this off.',
        confirmarDesactivar:
          'The NODE_EXTRA_CA_CERTS variable set by WolfCore Dev will be removed.',
      },
      python: {
        titulo: 'Python',
        texto:
          'Projects with a .venv get REQUESTS_CA_BUNDLE and SSL_CERT_FILE with the certifi roots (or the Windows ones) plus the authority. Never the authority alone.',
      },
      firefox: {
        titulo: 'Firefox',
        sinPerfiles: 'No Firefox profiles were found.',
        activo: 'Trusts',
        inactivo: 'Does not trust',
        abierto: 'Open',
        fuera: 'Outside the Firefox folder',
        avisoFuera: (lista: string) =>
          `These profiles are outside the Firefox folder and are not touched unless you check this: ${lista}.`,
        incluirFuera: 'Also change the profiles outside the Firefox folder',
        resultadoFuera: (n: number) =>
          `${plural(n, 'profile outside the Firefox folder was', 'profiles outside the Firefox folder were')} not touched.`,
        activar: 'Turn on in Firefox',
        quitar: 'Remove from Firefox',
        confirmarActivar:
          'security.enterprise_roots.enabled will be added to the user.js of each profile, between WolfCore Dev markers and with a copy first in etc/respaldos. prefs.js is not touched. Profiles with Firefox open are skipped: close it first.',
        confirmarQuitar:
          'The WolfCore Dev block will be removed from the user.js of each profile (with a copy first). Your other preferences stay the same.',
        resultadoOk: (n: number) => `Done in ${plural(n, 'profile', 'profiles')}.`,
        resultadoAbiertos: (n: number) =>
          `${plural(n, 'profile was', 'profiles were')} skipped because Firefox is open. Close it and try again.`,
        resultadoError: (n: number) => `${plural(n, 'profile', 'profiles')} could not be changed.`,
      },
      confirmar: 'Trust',
      cancelar: 'Cancel',
    },
  },
  php: {
    descripcion:
      'php.ini and extensions for each installed PHP version. Before saving you see the diff, it is tested with php -v and a dated copy is kept; if PHP does not start again, the previous file is restored.',
    rama: 'PHP version',
    sinPhp: 'There is no PHP yet. Install it in the Versions tab.',
    pestanas: { ini: 'php.ini', extensiones: 'Extensions', xdebug: 'Xdebug' },
    xdebugRama: {
      ayuda:
        'Turns Xdebug on in this version’s php.ini: every site on this PHP without its own PHP uses it. Changing it tests the php.ini, keeps a dated copy and restarts its php-cgi processes.',
      cargando: 'Reading Xdebug…',
      titulo: (rama: string) => `Xdebug on PHP ${rama}`,
      interruptor: (rama: string) => `Turn on Xdebug on PHP ${rama}`,
      activo: 'On: the sites on this version can be debugged.',
      apagado: 'Off.',
      aMano: 'Written by hand in php.ini',
      rendimientoTitulo: 'PHP is slower with Xdebug',
      expuestosTitulo: 'Sites of this version visible to others',
      expuestos: (lista: string) =>
        `${lista} has an open tunnel or is shared on the local network: with Xdebug on, any visitor can open a debugging session in your editor. Turn Xdebug off or stop sharing while you debug.`,
      expuestosYes: 'With “On every request”, visiting any page is enough.',
      rendimiento: (rama: string) =>
        `With Xdebug on, every PHP ${rama} request takes longer (especially with “develop”, “profile” or “trace”). Turn it off when you finish debugging.`,
      sinHuellaTitulo: 'No verifiable official DLL',
      sinHuella: (rama: string) =>
        `xdebug.org publishes no DLL with a SHA-256 checksum for this PHP ${rama} build, so WolfCore Dev does not download it. If you copy php_xdebug.dll into this version’s ext folder yourself, the switch will work.`,
      descarga: (version: string) =>
        `Turning it on downloads Xdebug ${version} from xdebug.org and checks its published SHA-256 checksum.`,
      descargaDesconocida: 'Turning it on checks how PHP was built to choose the official DLL.',
      apagadaRama: (rama: string) => `PHP ${rama} is stopped: the change applies when it starts.`,
      ajustesTitulo: 'Settings',
      modo: 'Modes (xdebug.mode)',
      inicio: 'Start debugging',
      puerto: 'Editor port (xdebug.client_port)',
      ajustesAyuda:
        'Xdebug only connects to 127.0.0.1. With XDEBUG_TRIGGER, start debugging with the browser extension or with ?XDEBUG_TRIGGER=1.',
      aplicarAjustes: 'Apply settings',
      ajustesAplicados: 'Xdebug settings applied.',
      activado: (rama: string) => `Xdebug turned on in PHP ${rama}.`,
      desactivado: (rama: string) => `Xdebug turned off in PHP ${rama}.`,
      copiarLaunch: 'Copy VS Code launch.json',
      launchCopiado: 'launch.json copied to the clipboard.',
      launchAyuda:
        'Paste it into the project’s .vscode/launch.json (requires the PHP Debug extension).',
    },
    rapidosTitulo: 'Quick values',
    rapidosAyuda:
      'They are applied to the text below; nothing is saved until you confirm the diff.',
    aplicarRapidos: 'Apply to text',
    sinValor: 'not set',
    rapidos: {
      memory_limit: 'Memory per script (memory_limit)',
      upload_max_filesize: 'Max upload size (upload_max_filesize)',
      post_max_size: 'Max POST size (post_max_size)',
      max_execution_time: 'Max execution time in seconds (max_execution_time)',
      display_errors: 'Display errors (display_errors)',
      error_reporting: 'Error level (error_reporting)',
      'date.timezone': 'Time zone (date.timezone)',
      'opcache.enable': 'OPcache (opcache.enable)',
    },
    editorTitulo: 'php.ini',
    editorAyuda: 'Lines starting with ; are comments.',
    sinCambios: 'No changes compared to the saved file.',
    descartar: 'Discard changes',
    revisar: 'Review and save',
    diffTitulo: (rama: string) => `Changes to the PHP ${rama} php.ini`,
    diffAyuda:
      'A dated copy will be kept, it will be tested with php -v and, if PHP is running, it will be restarted.',
    guardar: 'Save and apply',
    cancelar: 'Cancel',
    guardado: (respaldo: string) => `php.ini saved. Previous copy: ${respaldo}`,
    respaldosTitulo: 'Dated copies',
    sinRespaldos: 'No copies yet.',
    restaurar: 'Restore',
    confirmarRestaurar: (nombre: string) =>
      `Restore ${nombre}? The current php.ini is saved first as another copy.`,
    restaurado: 'Copy restored.',
    recargar: 'Reload',
    extensiones: {
      ayuda:
        'Only extensions shipped in this build ext/ folder can be enabled. Third-party ones are installed from the catalog (variant of this build, SHA-256 verified).',
      activa: 'Enabled',
      inactiva: 'Disabled',
      falta: 'File missing',
      catalogo: 'Catalog',
      instalar: 'Install',
      instalada: (nombre: string) => `${nombre} installed and enabled.`,
      cambiada: (nombre: string, activa: boolean) =>
        activa ? `${nombre} enabled.` : `${nombre} disabled.`,
      buscar: 'Search extension',
      vacio: 'No extensions match.',
    },
  },
  asistentes: {
    soloConfiguracion: 'Configuration found; program not detected',
    conectadoPuente: 'Connected through the wolf mcp bridge: it works while WolfCore Dev is open',
    motivoSinCli:
      'It needs the wolf command: add it to the PATH from Settings (the wolf command section) and detect again.',
    notaPuente:
      'It connects through the "wolf mcp" bridge: the file only holds the command that starts it, never the token, and it works even if you open the program on its own. WolfCore Dev must be open, with the MCP server turned on.',
    pestana: 'Connect assistants',
    explicacion:
      'Connecting lets your AI assistant (Claude, Codex…) see and manage your WolfCore Dev services; anything sensitive always asks for your confirmation.',
    alcance:
      'WolfCore Dev only adds or removes its own “wolfcore” entry in each program’s settings, saves a dated copy first and never writes your token in those files.',
    notaVariable:
      'For it to work, open the assistant from WolfCore Dev (AI › Agents › “Open in a project”).',
    recargar: 'Detect again',
    conectado: 'Connected: open it from WolfCore Dev (AI › Agents)',
    conectadoAppGrafica: 'Open it from WolfCore Dev (AI › Agents) so it can connect',
    noSePudoLeer: 'Could not be read',
    instalado: 'Installed, not connected',
    noInstalado: 'Not installed',
    noCompatible: 'Not supported yet',
    motivoLocales:
      'It would require saving the token in plain text; it will arrive with a secure bridge.',
    motivoAppGrafica:
      'It is a graphical app and AI › Agents cannot yet open it with the token: “Connect” stays disabled until it can.',
    motivoIlegible: {
      invalido:
        'Its configuration is not valid; WolfCore Dev will not touch it. Fix it or restore it from a copy.',
      demasiado_grande:
        'The file is over 5 MB and does not look like a configuration; WolfCore Dev will not touch it.',
      sin_acceso: 'The file could not be opened (permissions, or it is not a regular file).',
    },
    conectar: 'Connect',
    quitar: 'Disconnect',
    copiar: 'Copy configuration',
    carpeta: 'Open settings folder',
    archivo: 'Settings file',
    cambios: 'This is what will change in the file:',
    omitidas: (n: number) => `… ${n} unchanged lines …`,
    titulo: (n: string) => `Connect ${n}`,
    tituloQuitar: (n: string) => `Remove the connection from ${n}`,
    aceptarConectar: 'Connect',
    aceptarQuitar: 'Remove connection',
    preparando: 'Preparing the preview…',
    archivoNuevo: 'The file does not exist yet: it will be created.',
    sinCambios: 'Nothing to change: it is already like this.',
    copiaPrevia: 'Before writing, a dated copy is saved next to the file (the latest 5 are kept).',
    comentarios:
      'Careful: comments inside the “wolfcore” entry will be lost. The rest of the file does not change.',
    finalesMezclados:
      'Note: the file mixes line endings (CRLF and LF) and, since it is rewritten as a whole, they will be unified.',
    hConectado: (n: string) => `${n} connected.`,
    hQuitado: (n: string) => `Connection removed from ${n}.`,
    hSinCambios: 'Nothing changed.',
    hCopia: (n: string) => `Copy saved: ${n}`,
    hTokenEscrito:
      'The file had the token written in plain text: the copy hides it and the file no longer has it.',
    hTokenSigue: (donde: string) =>
      `The token is still written in plain text elsewhere in the file (“${donde}”) and was not touched: please delete it by hand. The previous copy stores it masked (***).`,
    hCopiada: 'Configuration copied (without the token).',
  },
  agentes: {
    conectado: 'Connected',
    desconectar: 'Disconnect',
    descripcion:
      'Claude Code, Codex CLI, Hermes Agent, Opencode, Gemini CLI, Qwen Code, GitHub Copilot CLI and Antigravity CLI: detect or install them and open them in a project. Those that allow it connect to the WolfCore Dev MCP. None of them opens on its own.',
    recargar: 'Detect again',
    notaMcp:
      'The registered MCP only authenticates when the agent is opened from WolfCore Dev (“Open in a project”): the token travels in the WOLFCORE_MCP_TOKEN variable of that terminal and is never written to the agent configuration. Opened elsewhere, the agent sees the “wolfcore” entry but cannot connect.',
    sitioElegido: (nombre: string) => `Choose an agent to open it in ${nombre}.`,
    instalado: 'Installed',
    noInstalado: 'Not installed',
    version: (v: string) => `v${v}`,
    versionDesconocida: 'Unknown version',
    verVersion: 'Check version',
    verVersionAyuda: 'Runs the program with --version (never done just by opening this screen).',
    origen: {
      propio: 'Installed by WolfCore Dev',
      'npm-usuario': 'User global npm',
      ejecutable: 'System program',
    },
    mcpRegistrado: 'MCP registered',
    mcpSinRegistrar: 'MCP not registered',
    conectadoSinPrograma: 'MCP registered, but the program is not installed on this computer',
    mcpNoSoportado:
      'Its documentation does not allow reading the token from an environment variable: WolfCore Dev does not register the MCP in it (the token is never written to files).',
    instalar: 'Install',
    instalando: 'Installing…',
    guia: 'Installation guide',
    soloGuia:
      'WolfCore Dev does not install it (its installer has no pinned hash): follow the official guide.',
    abrir: 'Open in a project',
    conectarEn: 'Connect to MCP',
    confirmarInstalar: {
      titulo: (nombre: string) => `Install ${nombre}?`,
      texto: (paquete: string) =>
        `The latest published version of ${paquete} is installed from registry.npmjs.org, with the WolfCore Dev Node and inside its data folder.`,
      aislado:
        'It does not use your npm configuration nor touch your global npm. It may take several minutes.',
      aceptar: 'Install',
      hecho: (nombre: string) => `${nombre} is installed.`,
    },
    dialogoAbrir: {
      titulo: (nombre: string) => `Open ${nombre}`,
      proyecto: 'Project',
      sinProyectos: 'There are no projects yet.',
      proveedor: 'AI provider',
      proveedorPropio: 'Whatever the agent has configured',
      proveedorAyuda:
        'With a provider, its key goes only into the environment of that terminal: it is never written to files or to the command line.',
      aceptar: 'Open terminal',
      hecho: (nombre: string) => `${nombre} opened in a new terminal.`,
    },
    costo: {
      titulo: 'Before opening an agent',
      texto:
        'An AI agent works with your provider account: every request consumes tokens and may cost money. It can also read and change the project files and run commands.',
      nunca:
        'WolfCore Dev never opens an agent on its own: you always ask for it. This notice is shown only once.',
      aceptar: 'Got it, open',
    },
    notaMcpTitulo: 'How agents authenticate with the MCP',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `Choose PHP for ${dominio} →`,
    descripcion:
      'See the dump(), dd() and wd() calls of your PHP sites and the wolfdump calls of your Python processes, with file and line. The page stays responsive.',
    receptor: 'Dump capture',
    escuchando: (direccion: string, puerto: number) => `Listening on ${direccion}:${puerto}`,
    apagado: 'Off',
    memoria:
      'Dumps are kept in memory only (the last 500) and are lost when closing. They may contain sensitive data: known keys are masked when copying.',
    sitios: 'Sites',
    sinSitios: 'There are no PHP or FastAPI sites.',
    sinPhp: 'Choose a PHP version for the site first.',
    php: 'PHP',
    python: 'Python',
    reiniciarProcesos: 'Restart the site processes so they pick up wolfdump.',
    confirmarTitulo: (sitio: string) => `Enable capture on ${sitio}`,
    confirmarPhp:
      'Before each request, the PHP of this site will load a WolfCore Dev file (auto_prepend_file, only on this site) that defines dump(), dd() and wd() if the project does not define them. If your files declare their own dump() or dd() function without checking function_exists, PHP will show an error: disable capture in that case. The site switches to its own PHP.',
    usoPhp:
      'Laravel and Symfony: dump($x) and dd($x) as usual. CodeIgniter 3 and others: wd($x) sends without showing anything on the page.',
    confirmarPython:
      'The processes of this site will have the wolfdump module on their PYTHONPATH (nothing is written to the project). It applies from the next start of its processes.',
    usoPython: 'from wolfdump import dump  →  dump(value)',
    activar: 'Enable capture',
    cancelar: 'Cancel',
    filtroSitio: 'All sites',
    filtroOrigen: 'Any origin',
    buscar: 'Search text, file or URL',
    limpiar: 'Clear',
    confirmarLimpiar: 'Delete all dumps from memory?',
    vacio: 'No dump has arrived yet.',
    vacioApagado: 'Turn capture on and enable a site to start.',
    elegir: 'Pick a dump from the list.',
    copiar: 'Copy',
    copiado: 'Copied (with keys masked)',
    sinSitio: 'no site',
    total: (n: number) => `${n} in memory`,
    archivo: 'File',
    url: 'URL',
    pestanaVolcados: 'Dumps',
    pestanaErrores: 'Errors',
    erroresDescripcion:
      'Errors from the PHP, Nginx, laravel.log, CodeIgniter 3 and Python logs, grouped: the same error repeated shows up once with its count.',
    erroresVacio: 'No errors in the logs. They show up here as soon as they are written.',
    erroresElegir: 'Pick an error from the list.',
    actualizar: 'Refresh',
    abrirEditor: 'Open in editor',
    abrirEditorSinSitio: 'Only files inside a site folder can be opened.',
    veces: (n: number) => (n === 1 ? 'once' : `${n} times`),
    primera: 'First seen',
    ultima: 'Last seen',
    fuente: 'Log',
    traza: 'Trace (last time)',
    sinTraza: 'No trace.',
  },
  contenedores: {
    errorDetectar: 'Could not check for Docker or Podman',
    compose: {
      avisoMontajeFuera:
        'The file mounts a folder of your computer that is outside the project folder: the container will be able to read and change those files.',
      avisoCapAdd:
        'The file adds system capabilities (cap_add): the container will have extra permissions over your computer.',
      avisoDispositivos: 'The file gives access to devices of your computer (devices).',
      avisoSecurityOpt:
        'The file turns off container protections (security_opt: unconfined, AppArmor or seccomp).',
      avisoIpcHost: 'The file shares the inter-process memory of your computer (ipc: host).',
      avisoUsernsHost:
        'The file uses the users of your computer (userns_mode: host): the container is not isolated from them.',
      avisoBuildSsh: 'The build uses your SSH agent (build.ssh): it could use your keys.',
      avisoBuildFuera:
        'The build uses files from outside the project folder (build.context or additional contexts).',
      avisoArchivoFuera:
        'The file reads env_file, secrets or configs that are outside the project folder.',
      bloqueadoProveedor:
        'This file declares a provider: Compose would run a program from the project folder on your computer. For safety it cannot be started or stopped from here.',
      explicacion:
        "Docker Compose starts several containers at once from the compose.yaml or docker-compose.yml file in a project's folder. “Down” stops and removes those containers, but it never deletes the volumes (their data).",
      vacioTitulo: 'No project uses Compose',
      vacioTexto:
        'Projects from WolfCore Dev that have a compose.yaml or docker-compose.yml file in their folder appear here.',
      servicios: 'Services',
      estadoCorriendo: 'Running',
      estadoDetenido: 'Stopped',
      estadoSinCrear: 'Not created',
      resumen: (en: number, total: number) => `${en} of ${total} running`,
      levantar: 'Start up',
      bajar: 'Take down',
      registros: 'Logs',
      archivo: (a: string) => `File: ${a}`,
      sinCompose: (m: string) =>
        `${m} has no Compose available. Install the engine's Compose plugin (Docker Desktop already includes it).`,
      errorArchivo: 'Compose could not read the file:',
      confirmarLevantarTitulo: 'Start the project?',
      confirmarLevantar: (n: string, a: string) =>
        `“docker compose up -d” will run with the file ${a} of the project “${n}”. It will do whatever that file says: it may download images from the Internet and create containers. Review the file if you did not write it.`,
      confirmarBajarTitulo: 'Take the project down?',
      confirmarBajar: (n: string) =>
        `The containers of the project “${n}” will be stopped and removed (“docker compose down”). Volumes and images are not deleted: the data is kept.`,
      avisoSocket:
        'The file mounts the Docker or Podman socket: that container will be able to control all the others.',
      avisoPrivilegiado:
        'The file asks for a privileged container: it will have almost the same permissions as your computer.',
      avisoRedHost:
        "The file uses your computer's network (network_mode: host): the container is not isolated from the network.",
      avisoPidHost:
        "The file shares your computer's processes (pid: host): the container can see the other processes.",
      hechoLevantar: (n: string) => `Project “${n}” started.`,
      hechoBajar: (n: string) => `Project “${n}” taken down.`,
    },
    volumenes: {
      aviso:
        "Volumes keep the containers' data (for example, a database). They are only listed here: WolfCore Dev never deletes them, so you cannot lose data by accident.",
      vacio: 'No volumes.',
      columnaNombre: 'Name',
      columnaDriver: 'Driver',
    },
    imagenes: {
      vacioTitulo: 'No images',
      vacioTexto:
        'Images are the templates containers are created from. They appear here when Docker or Podman downloads or builds one.',
      columnaNombre: 'Name',
      columnaEtiqueta: 'Tag',
      columnaTamano: 'Size',
      columnaEstado: 'Usage',
      enUso: 'In use',
      sinUso: 'Unused',
      sinNombre: '(no name)',
      quitar: 'Remove',
      quitarEnUso: 'A container uses it: it cannot be removed',
      confirmarTitulo: 'Remove the image?',
      confirmar: (n: string) =>
        `The image “${n}” will be removed from this computer. If you need it again, it will have to be downloaded again. Containers and volumes are not touched.`,
      hecho: (n: string) => `Image “${n}” removed.`,
    },
    queSon:
      'A container is a packaged application that runs isolated on your computer (a database, a test server…). To use them you need Docker or Podman.',
    pestanaContenedores: 'Containers',
    pestanaImagenes: 'Images',
    pestanaVolumenes: 'Volumes',
    pestanaCompose: 'Compose',
    abrir: 'Open',
    abrirEn: (u: string) => `Open ${u} in the browser`,
    columnaUso: 'CPU and memory',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: 'Delete',
    borrarSoloDetenido: 'Only a stopped container can be deleted',
    confirmarBorrarTitulo: 'Delete the container?',
    confirmarBorrar: (n: string) =>
      `The container “${n}” will be deleted. Volumes (the saved data) are not touched. This cannot be undone.`,
    hechoBorrado: (n: string) => `“${n}” deleted.`,
    registroPausar: 'Pause',
    registroSeguir: 'Follow',
    registroCopiar: 'Copy',
    registroCopiado: 'Log copied.',
    registroPausado: (n: number) => `Paused: ${n} new lines waiting.`,
    registroTope: (n: number) => `At most the last ${n} lines are shown.`,
    descripcion:
      "See and control this computer's Docker or Podman containers, their images and the projects that use Compose. WolfCore Dev does not create loose containers or delete volumes, and never installs Docker or Podman on its own.",
    motor: 'Engine',
    refrescar: 'Refresh',
    detectando: 'Looking for Docker and Podman…',
    sinMotorTitulo: 'No Docker or Podman',
    sinMotor:
      'Neither Docker nor Podman was found on this computer. WolfCore Dev does not install them: if you need one, install it from its official page and press Refresh.',
    instalarDocker: 'Install Docker',
    instalarPodman: 'Install Podman',
    apagadoTitulo: (m: string) => `${m} is not responding`,
    apagado: (m: string) =>
      `${m} is installed, but its engine is not responding. Open Docker Desktop (or start the Podman machine with "podman machine start") and press Refresh.`,
    remoto:
      'A remote connection was ignored (DOCKER_HOST, CONTAINER_HOST, a context or a default connection): WolfCore Dev only uses the engine on this computer.',
    desdePath: 'Found on the PATH, not in the usual install folder.',
    version: (v: string) => `Version ${v}`,
    vacio: 'There are no containers.',
    columnas: {
      nombre: 'Name',
      imagen: 'Image',
      estado: 'State',
      puertos: 'Ports',
      compose: 'Compose',
      acciones: 'Actions',
    },
    estados: {
      corriendo: 'Running',
      detenido: 'Stopped',
      pausado: 'Paused',
      otro: 'Other',
    },
    codigoSalida: (n: number) => `code ${n}`,
    iniciar: 'Start',
    detener: 'Stop',
    reiniciar: 'Restart',
    registros: 'Logs',
    confirmarDetenerTitulo: 'Stop the container?',
    confirmarDetener: (n: string) =>
      `"${n}" will be stopped. Whatever runs inside is cut off (the engine waits a few seconds for it to finish). Nothing is removed.`,
    confirmarReiniciarTitulo: 'Restart the container?',
    confirmarReiniciar: (n: string) =>
      `"${n}" will be restarted. Whatever runs inside is cut off and starts again. Nothing is removed.`,
    confirmar: 'Confirm',
    cancelar: 'Cancel',
    hecho: {
      iniciar: (n: string) => `"${n}" started.`,
      detener: (n: string) => `"${n}" stopped.`,
      reiniciar: (n: string) => `"${n}" restarted.`,
    },
    registroTitulo: (n: string) => `Logs of "${n}"`,
    registroEsperando: 'Waiting for lines…',
    registroFin: 'The log ended (the container stopped or the engine closed it).',
    cerrar: 'Close',
  },
  versiones: {
    soloUltima: 'Composer is always installed at its latest version.',
    pestana: 'Versions',
    avisoMaven:
      'WolfCore Dev launches Maven directly with the JDK and, for security, does not read .mvn/jvm.config or the MAVEN_OPTS variable. If your project needs them, run Maven from a terminal.',
    avisoRuby:
      'Ruby is installed without the Devkit (MSYS2) and without touching your PATH or the Windows registry: there is no installer. Gems with native extensions that have no precompiled binary need the Devkit. This is a manual step: open a terminal from the project and run "ridk install" (it installs MSYS2 on your computer and downloads from the Internet).',
    avisoJdk:
      'Maven and Gradle run with a WolfCore Dev JDK, and none is installed yet. Install Java (Temurin) from the services list.',
    avisoMeilisearch:
      'Each Meilisearch minor version has its own data. If you switch to another minor version (for example, from 1.58 to 1.59), its indexes and the MEILISEARCH_KEY will be new: you will need to reindex and update your projects’ .env.',
    pestanaServicios: 'Services',
    elegirServicio: 'Service',
    servicios: {
      php: 'PHP',
      nginx: 'Nginx',
      mysql: 'MySQL',
      mariadb: 'MariaDB',
      postgresql: 'PostgreSQL',
      redis: 'Redis',
      mongodb: 'MongoDB',
      node: 'Node.js',
      python: 'Python',
      composer: 'Composer',
      mailpit: 'Mailpit',
      smtp4dev: 'smtp4dev',
      inbucket: 'Inbucket',
      papercut: 'Papercut SMTP',
      ollama: 'Ollama',
      meilisearch: 'Meilisearch',
      cloudflared: 'cloudflared',
      ngrok: 'ngrok',
      java: 'Java',
      dotnet: '.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
      zig: 'Zig',
      kotlin: 'Kotlin',
      dart: 'Dart',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    ayuda: {
      instancias:
        'Each major version (8.4, 17…) has its own instance, with its data folder and port: you can run several at once. The star marks the one new projects use.',
      pool: 'Each running PHP version has its own PHP; the star marks the one for new projects.',
      unica:
        'You can install several versions, but only one runs: starting another one switches the active one.',
      ninguno:
        'There is nothing to start: projects use the version they ask for or the default one (star).',
    },
    filtroRama: 'Version',
    todasRamas: 'All versions',
    rama: (r: string) => r,
    cabecera: (servicio: string, r: string) => `${servicio} ${r}`,
    mostrarTodas: 'Show all',
    anteriores: (n: number) => `Earlier patches (${n})`,
    origen: {
      vivo: 'Online',
      cache: (h: number) => (h < 1 ? 'Cached less than 1 h ago' : `Cached ${h} h ago`),
      fija: 'Offline list',
    },
    actualizarLista: 'Refresh list',
    errorCarga: 'Could not read the list of versions',
    vacio: 'There are no versions to show.',
    soporte: { lts: 'LTS', actual: 'Current', fin: 'Unsupported', preview: 'Preview' },
    finSoporte: (f: string) => `Supported until ${f}`,
    finSoportePasado: (f: string) => `Unsupported since ${f}`,
    marcas: {
      instalada: 'Installed',
      encendida: 'Running',
      actualizacion: (v: string) => `Update: ${v}`,
      bloqueada: 'Blocked',
      sinHuella: 'No published checksum',
      huellaDebil: 'MD5 checksum only',
      firmada: 'PGP-signed',
    },
    ayudaFirmada:
      'The official source signs this download with PGP: WolfCore Dev checks the signature against the keys pinned in the app before installing.',
    ayudaSinHuella:
      'The official source does not publish a strong checksum (SHA-256 or SHA-512): the download cannot be verified.',
    instalar: 'Install',
    desinstalar: 'Uninstall',
    encender: 'Start',
    apagar: 'Stop',
    actualizar: 'Update',
    usarEsta: 'Use this version',
    usarEstaAyuda: (id: string) =>
      `${id} uses another version of this service: it switches with a backup of its data first.`,
    predeterminada: 'Default for new projects',
    hacerPredeterminada: 'Use for new projects',
    predeterminadaHecha: (v: string) => `${v} is now the default.`,
    puerto: 'Port',
    puertoDe: (id: string) => `Port of ${id}`,
    cambiarPuerto: 'Change',
    puertoCambiado: (p: number) => `Port changed to ${p}.`,
    puertoProyectosTitulo: 'Projects with the previous port',
    puertoProyectos: (viejo: number, nuevo: number, lista: string) =>
      `These projects still use port ${viejo} in their .env (they were not changed): ${lista}. Change it to ${nuevo}.`,
    resolver: 'Resolve',
    instalada: (v: string) => `${v} installed.`,
    selector: { etiqueta: 'Instance', predeterminada: 'default', apagada: 'stopped' },
    dialogoSinHuella: {
      titulo: (v: string) => `Install ${v} without a checksum`,
      riesgo:
        'This version has no checksum published by its official source: WolfCore Dev cannot check that the downloaded file is the original one.',
      explicacion:
        'The download still uses HTTPS from the official site, but if that site or the connection were compromised, it would go unnoticed. Install it only if you need it.',
      alternativa: (v: string) => `There is a verified version of the same service: ${v}.`,
      casilla: 'I understand the risk and want to install it unverified',
      instalarVerificada: (v: string) => `Install ${v} (verified)`,
      instalarIgual: 'Install unverified',
    },
    parchePhp: {
      noBorrada: (version: string) =>
        `The ${version} copy could not be deleted (perhaps a file is in use): it still takes up space in the patches folder.`,
      titulo: (rama: string, nueva: string) => `Update PHP ${rama} to ${nueva}`,
      tituloVolver: (rama: string) => `PHP ${rama}: go back to the previous version`,
      cargando: 'Checking the patch…',
      fallaPlan: 'Could not check the PHP patch',
      versiones: (actual: string, nueva: string) =>
        `Current version ${actual}; available ${nueva}.`,
      preparaTexto:
        'It is downloaded with its fingerprint verified and kept alongside. Nothing changes yet.',
      preparar: 'Prepare',
      prepararFallo: 'Could not prepare the patch',
      preparado: (actual: string) =>
        `Patch prepared alongside. Your sites keep using PHP ${actual} until you confirm the switch.`,
      copiaHecha:
        'A copy of your php.ini and your extensions was made before preparing the update.',
      extensionesCopiadas: (lista: string) =>
        `Third-party extensions moved to the patch: ${lista}.`,
      avisosTitulo: 'Extensions that may not load',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} was built for ${api} and this PHP is ${apiPhp}: it may not load. Nothing is enabled or disabled on its own.`,
      sitiosAfectados: (rama: string, n: number) =>
        `These sites use PHP ${rama} and will restart: ${n}`,
      sitiosMas: (n: number) => `and ${n} more`,
      sinSitios: (rama: string) => `No site uses PHP ${rama}.`,
      enUso: 'PHP in use: it will be stopped and started again.',
      noEnUso: 'PHP is off: there is nothing to restart.',
      comprobacion:
        'Before switching, it checks that no php.exe or php-cgi.exe of this version is still running, not even from a project; if any is, nothing is changed.',
      unaAnterior: (version: string) =>
        `Only one previous version is kept: switching deletes the ${version} copy.`,
      cambiar: (nueva: string) => `Switch to ${nueva}`,
      confirmarCambio: 'Confirm the switch',
      deshacer:
        'If anything fails halfway, everything is undone and the current version keeps working.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} is now ${nueva}.`,
      volver: (anterior: string) => `Go back to the previous version (${anterior})`,
      confirmarVolver: 'Confirm going back',
      cambioFallo: 'Could not switch PHP',
      seccionTitulo: 'Go back to the previous PHP version',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (current ${actual})`,
    },
    dialogoActualizar: {
      titulo: (n: string) => `Update ${n}`,
      tituloRama: (v: string) => `New version: ${v}`,
      ninguna: 'none',
      instancia: (id: string) => `Instance ${id} is updated. Before anything changes:`,
      pasoInstalar: (v: string) =>
        `${v} is installed next to the current version (which is not removed);`,
      pasoVolcados: 'every database is dumped with the current version;',
      pasoCopia: 'it is stopped and the whole data folder is copied (cold copy);',
      pasoArrancar: 'it starts with the new version and is checked to respond;',
      pasoVuelta:
        'if it does not start, it goes back to the previous version with its data and the copy is kept.',
      datos: 'Data:',
      respaldo: 'Copy at:',
      espacio: 'Space:',
      espacioLibre: (libres: string, necesarios: string) => `${libres} free; ${necesarios} needed`,
      datosQuedan:
        'Previous data is never deleted: the copy and the dumps stay in Update backups until you delete them.',
      sinEspacio: 'There is not enough space for the copy: free some space and try again.',
      alLado: (v: string) =>
        `${v} is installed. Other installed versions are untouched; projects that pin another version keep using it.`,
      ramaExplicacion:
        'A new major version does not replace the old one: a new instance is created with its own data folder and port. The current instance stays as it is.',
      copiarDesdeTitulo: 'Data of the new instance',
      copiarDesde: (id: string) =>
        `Copy data from ${id} (dumped and restored; the original is untouched)`,
      vacia: 'Start empty',
      ramaNota:
        'Database users are not copied; projects must point to the port of the new instance.',
      crearInstancia: 'Create new instance',
      confirmar: 'Update with backup',
      hecho: (v: string) => `${v} updated.`,
      fallo: 'Could not update',
      ramaCreada: (id: string) => `Instance ${id} created.`,
      copiadas: (l: string) => `Copied: ${l}.`,
      noCopiada: (b: string, m: string) => `${b} was not copied: ${m}`,
    },
    limpieza: {
      boton: 'Clean up unused versions…',
      titulo: 'Clean up unused versions',
      intro:
        'Only the programs of versions nothing uses are removed (the bin folder). Database data, instances and your projects are never touched.',
      cargando: 'Looking for versions…',
      vacia: 'No versions are installed.',
      sinLibres: 'Every installed version is in use: there is nothing to clean up.',
      fallo: 'Could not clean up',
      fallaLista: 'Could not read the list of versions',
      bloqueada: 'Cannot be selected',
      marcadas: (n: number, tam: string) => `${n} ${n === 1 ? 'version' : 'versions'} · ${tam}`,
      destinoTitulo: 'What to do with them',
      papelera: 'Move to the recycle bin: kept for 7 days and still using disk space until then',
      definitivo: 'Delete permanently: frees the space now and cannot be undone',
      avisoDefinitivo:
        'Permanent deletion: to have these versions again you will have to download them again.',
      instantanea:
        'With permanent deletion, a copy of the environment configuration is saved first; versions in the recycle bin can be recovered.',
      entiendo: 'I understand this cannot be undone',
      confirmar: (n: number) => `Remove ${n} ${n === 1 ? 'version' : 'versions'}`,
      motivos: {
        predeterminada: 'It is the default',
        encendida: 'It is running',
        sitio: 'A project uses it',
        instancia: 'An instance uses it (even if stopped)',
        plantilla: 'A template uses it',
        workspace: 'A workspace uses it',
        runtime: 'A project uses it',
        tarea: 'A project with scheduled tasks uses it',
        duda: 'Could not be checked: left alone',
        datos: 'It has data that only this version can open',
        herramienta: 'phpMyAdmin or Adminer uses it',
      },
      resultadoTitulo: 'Result',
      liberadas: (tam: string) => `${tam} freed.`,
      enPapelera: (tam: string) => `${tam} are in the recycle bin (purged after 7 days).`,
      saltada: (v: string, motivo: string) => `${v}: ${motivo}`,
      pendientes: (n: number) =>
        `${n} ${n === 1 ? 'version is already out of bin but leftovers remain' : 'versions are already out of bin but leftovers remain'} and will be retried when the app opens.`,
      instantaneaGuardada: 'Environment copy saved before deleting.',
      ajeno: (lista: string) =>
        `It contains what you installed inside: ${lista}. Removing it loses that.`,
      incluirAjeno: 'Remove it even if that is lost',
      sinCatalogo:
        'It is no longer in the catalog: if you remove it, you will not be able to download it again.',
      papeleraTitulo: 'In the recycle bin',
      recuperar: 'Recover',
      recuperada: (v: string) => `${v} recovered.`,
      borradaEl: (f: string) => `Deleted on ${f}`,
      fallaRecuperar: 'Could not recover',
    },
    dialogoDesinstalar: {
      titulo: (v: string) => `Uninstall ${v}`,
      binario: 'Only the programs of this version are removed.',
      instancia: (id: string) =>
        `Instance ${id} uses it: it is stopped and removed from the list of instances.`,
      datosQuedan:
        'Its data stays on disk: if you install this version again, the instance opens it again.',
      borrarDatos: 'Also delete the data',
      borrarAviso: (id: string) =>
        `The data folder of ${id} will be deleted with all its databases. This cannot be undone. Type "${id}" to confirm.`,
      escriba: (id: string) => `Type ${id} to confirm`,
      desinstalar: 'Uninstall',
      desinstalarYBorrar: 'Uninstall and delete data',
      unica:
        'This is the active version: if it is the only one installed it can be removed with the service stopped (it ends up uninstalled); if there are others, make another one active first (star).',
      predeterminada: (id: string) =>
        `${id} is the default instance: Databases, the .env block and the tools that use the engine will switch to another instance (with another port).`,
      hecho: (v: string) => `${v} uninstalled.`,
    },
    dialogoDesbloquear: {
      titulo: (id: string) => `Resolve ${id}`,
      explicacion:
        'An update failed and the data of this instance could not be restored, so it will not start until you choose what to do. Nothing is deleted.',
      fallida: 'Touched data:',
      respaldo: 'Backup:',
      opciones: 'What to do',
      devolver: (sello: string, tam: string) =>
        `Restore backup ${sello} (${tam}); the current folder is moved aside, not deleted`,
      usarActual: 'Use the current data folder as it is',
      notaActual: 'Only if the current folder has complete data; if it does not, choose a backup.',
      notaDevolver: 'The backup is copied, checked and only then put in place.',
      escriba: (id: string) => `Type ${id} to confirm`,
      elegirVersion:
        'The block marker could not be read: choose which version will open the data (the one before the update).',
      version: 'Version',
      confirmar: 'Resolve',
      hecho: (id: string) => `${id} unblocked. You can start it now.`,
    },
    respaldos: {
      titulo: 'Update backups',
      descripcion:
        'Copies left by updates and new versions. The data folder each instance uses never shows up here.',
      vacio: 'There are no copies.',
      tipos: {
        respaldo: 'Cold copy',
        volcados: 'Database dumps',
        fallida: 'Data of a failed version',
        restaurando: 'Half-done restore',
        copia: 'Dumps for a new version',
      },
      archivos: (n: number) => (n === 1 ? '1 file' : `${n} files`),
      borrar: 'Delete',
      borrarDe: (n: string) => `Delete ${n}`,
      confirmarTitulo: 'Delete copy',
      confirmar: (n: string, tam: string) =>
        `${n} (${tam}) will be deleted. This cannot be undone. The data the instances use is untouched.`,
      borrado: 'Copy deleted.',
    },
  },
  navGrupos: {
    trabajo: 'Work',
    entorno: 'Environment',
    utilidades: 'Utilities',
  },
  avisos: {
    verSaludDiscos: 'View disk health',
    hacerRespaldo: 'Back up now',
    campana: 'Notices',
    campanaConNuevos: (n: number) => `Notices: ${n} unread`,
    titulo: 'Notice center',
    vacio:
      'No notices. Service outages, ports in use and certificates about to expire will show up here.',
    marcarTodos: 'Mark all as read',
    limpiar: 'Clear history',
    limpiarConfirmar:
      'Clear the notifications in the list? This cannot be undone; new notifications will keep arriving.',
    ver: 'View',
    actualizar: 'Update',
    verVersiones: 'View versions',
    cerrar: 'Close',
    niveles: { info: 'Information', aviso: 'Warning', error: 'Error' },
    sinLeer: 'Unread',
  },
  memoria: {
    subtitulos: {
      liviano: 'Only WolfCore Dev and its services',
      moderado: 'Also open programs that are not critical',
      profundo: 'Plus the Windows file cache',
    },
    etiqueta: 'Free up memory',
    tituloEtiqueta: 'Free up RAM',
    liberando: 'Freeing up…',
    niveles: {
      liviano: 'Light',
      moderado: 'Moderate',
      profundo: 'Deep',
    },
    queHace: {
      liviano:
        'Trims the working memory of WolfCore Dev and its services; Windows reloads it when needed.',
      moderado:
        'The above, plus that of open, non-critical programs; Windows reloads it when needed. It does not close any of them.',
      profundo: 'The above, plus it empties the Windows file cache and standby list.',
    },
    requiereAdmin: 'Asks for administrator permission',
    calculando: 'Calculating…',
    noDisponible: 'Not available',
    sugerencia: 'Hover over or focus a level to see what it does and how much it would free up.',
    liberaria: (cantidad: string) => `Would free up ≈ ${cantidad}`,
    liberariaHasta: (cantidad: string) => `Would free up to ≈ ${cantidad}`,
    procesosCifra: (cantidad: string) => `≈ ${cantidad} from processes`,
    procesosCifraHasta: (cantidad: string) => `Up to ≈ ${cantidad} from processes`,
    listaEsperaCifra: (cantidad: string) => `The standby list (${cantidad}) becomes free memory`,
    avisoPantallaTitulo: 'Full screen detected',
    avisoPantalla:
      'A game or an application is running full screen: freeing up memory may cause stutters.',
    notaEstimacion:
      'This is an estimate based on the memory right now: the real figure may differ. No program is closed and nothing is lost.',
    notaProfundo:
      'Programs may take a moment longer the next time they are used, while they reload what they need.',
    profundoTitulo: 'Free up memory in Deep mode',
    profundoTexto:
      'The memory of the processes, the standby list and the Windows file cache will be emptied. No program is closed and nothing is lost.',
    confirmarUac:
      'Windows will show an administrator permission window (UAC) that you must accept to continue. If you cancel it, only the processes will be emptied.',
    continuar: 'Continue',
    cancelar: 'Cancel',
    aumentoTitulo: 'Increase measured right now',
    nivelAplicado: (nivel: string) => `Level applied: ${nivel}.`,
    antes: 'Available memory before',
    despues: 'Available memory after',
    aumentoDisponible: 'Increase in available memory',
    aumentoLibre: 'Increase in free memory',
    procesos: (vaciados: number, omitidos: number) =>
      `Processes emptied: ${vaciados}. Skipped: ${omitidos}.`,
    purga: {
      hecha: 'The standby list and the file cache were emptied.',
      cancelada: 'The administrator permission was cancelled: only the processes were emptied.',
      tiempo:
        'There was no response to the administrator permission in time: only the processes were emptied.',
      sinCache: 'The standby list was emptied, but Windows could not empty the file cache.',
      error: 'The standby list could not be emptied: only the processes were emptied.',
    },
    notaResultado:
      '“Available” is free memory plus the Windows standby list. This is what was measured right now: Windows reuses that memory straight away, so it may drop again as soon as another program asks for it.',
    cerrar: 'Close',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'Anyone with the link will see everything in the folder. Do not share anything with passwords, keys or .env files. For something safe and with an expiry use Tools › Share.',
      ftpTitulo: 'Exposing an FTP server (TCP)',
      ftpTcp:
        'FTP is not web: it uses TCP. The free cloudflared tunnel (trycloudflare.com) only forwards HTTP, so it does NOT work for FTP. With ngrok you need an account with TCP enabled (it may ask for a verification card). With cloudflared you would need a tunnel on your own domain and, at the other end, cloudflared access tcp.',
      ftpClaro:
        'FTP is not encrypted: the username and password travel in the clear over the Internet. Use a test account you delete afterwards, never the one for your real server.',
      ftpPasivo:
        'Also, FTP opens separate data ports (passive mode): a single port through the tunnel is almost never enough. If you can, use SFTP or share the folder over the web.',
      ftpEjemplo: 'Example with ngrok (port 2121 of your test FTP):',
      titulo: 'Manual tunnels: commands per tool',
      intro:
        'For whatever WolfCore Dev does not open for you, pick the tool and copy the command for your case. Each command publishes something from your computer on the Internet: use it only as long as needed and close it when done. WolfCore Dev runs none of them.',
      datos: 'Command values',
      puerto: 'Local port',
      sitio: 'Site (.test)',
      carpeta: 'Folder',
      herramienta: 'Tunnel tool',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare): free and without an account for a quick tunnel; the address changes every time.',
        ngrok:
          'ngrok 3: needs a free account and its token; includes a request inspector and a file server.',
        expose: 'Expose (Beyond Code): made for PHP and Laravel .test sites; needs an account.',
        tailscale:
          'Tailscale: “serve” shares only with devices on your private network; “funnel” publishes on the Internet.',
      },
      casos: {
        puerto: {
          titulo: 'Share a local port',
          texto: 'An app already listening on 127.0.0.1 (Vite, Laravel with artisan serve, Node…).',
        },
        sitio: {
          titulo: 'Share a .test site',
          texto:
            'An Apache or Nginx site with its .test domain: the server needs the Host header with that name.',
        },
        carpeta: {
          titulo: 'Share a folder or a file',
          texto:
            'To let people download files. For something read-only that expires, use Tools › Share.',
        },
        clave: {
          titulo: 'With a password',
          texto: 'Whoever opens the link has to identify first.',
        },
        prueba: {
          titulo: 'Open a quick test port',
          texto: 'A minimal server to check the tunnel works, and its tunnel.',
        },
        estado: {
          titulo: 'See the status or the inspector',
          texto: 'Which tunnels are open and which requests arrive.',
        },
        cerrar: {
          titulo: 'Close',
          texto: 'When you finish, close the tunnel so it is no longer reachable.',
        },
      },
      notas: {
        cfUrl: 'Prints a *.trycloudflare.com address that changes on every start.',
        cfHost: '--http-host-header rewrites the Host header so Apache or Nginx serve that site.',
        servidorLocal:
          '1. Serve the folder on a local port (127.0.0.1 only; needs Node.js). 2. Open the tunnel to that port:',
        cfCorreo:
          'cloudflared has no basic password: --allowed-mail asks the visitor for a code sent to that email.',
        claveServidor:
          'Or put the password on the local server itself: the browser will ask for it.',
        servidorPrueba: 'Minimal server with Python (serves the current folder on that port):',
        cfHola: 'Or the test server built into cloudflared:',
        cfMetricas: 'Metrics at http://127.0.0.1:20241/metrics while the tunnel is open.',
        cfNombre: 'For named tunnels (the ones in your Cloudflare account):',
        ctrlC: 'Press in the console where it runs:',
        ngrokToken: 'Once: save your ngrok token (shown at dashboard.ngrok.com).',
        ngrokArchivoPolitica: 'Save this in a .yml file (ngrok traffic policy):',
        ngrokPolitica:
          'And open the tunnel with that policy (ngrok 3 marks --host-header and --basic-auth as deprecated):',
        ngrokArchivos: 'ngrok has a file server: absolute path with two slashes after “file:”.',
        ngrokInspector:
          'Opens the ngrok web inspector: each request with its response, and “Replay” to repeat it.',
        exposeInstalar: 'Once: log in with your Expose account.',
        exposeSitio: 'Expose shares the .test site by its name.',
        exposeClave: 'Expose basic password (user:password):',
        exposePanel:
          'Opens the Expose dashboard with the requests (it uses port 4040, the same as ngrok).',
        tsFunnel:
          'Public at https://<machine>.<tailnet>.ts.net (Funnel only uses ports 443, 8443 and 10000).',
        tsServe: 'Only for the devices on your Tailscale network:',
        tsHost:
          'Tailscale does not rewrite the Host header: add the *.ts.net name as an alias of the site in Apache or Nginx, or use a separate port for that site.',
        tsArchivos:
          'In an administrator console and with an absolute path; a folder shows its listing.',
        tsSinClave:
          'Funnel is public and has no password: share only inside your network with serve…',
        tsEstado: 'What is being published:',
        tsCerrar:
          'With --bg it stays on after a restart: turn it off with reset (or by repeating the command with off).',
      },
      probar: (url) => `Try ${url} in the HTTP client`,
      nota: 'Commands checked against the official cloudflared, ngrok, Expose and Tailscale documentation in December 2026. If something does not work, check their documentation: they may change.',
      avisoPuerto:
        'The port must be a whole number from 1 to 65535: the commands use 8080 until you fix it.',
      avisoSitio:
        'The site may only contain letters, digits, dots and hyphens (for example, miapp.test): the commands use miapp.test until you fix it.',
      avisoCarpeta:
        'The folder must be a path like C:\\ruta\\carpeta, without quotes or the characters $ ` % ! & | ; < > ^: the commands use the example path until you fix it.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Warning: while the tunnel is open, that port is reachable from the internet. Close it as soon as you finish.',
        httpTitulo: 'Web page (HTTP)',
        http: 'This is what WolfCore Dev does for you: open your site and use “Share”. Any provider works; Cloudflare quick is the simplest.',
        tcpTitulo: 'Any port (TCP)',
        tcp: 'For your own non-web service. Only providers with TCP tunnels offer it (ngrok with a verified account, depending on the plan; Tailscale on your private network). Replace 8080 with your port.',
        ftpTitulo: 'Test FTP',
        ftp: 'FTP uses a second channel for data: through a TCP tunnel it only works in passive mode with a fixed data port, and the password travels unencrypted. For tests, use an empty site; if you can, prefer SFTP (SSH).',
        bdTitulo: 'Database',
        bd: 'Useful to show data to someone you trust for a while. A database open to the internet gets login attempts almost at once: use a strong password, a read-only user and close the tunnel when done. Even better, a private network.',
        sshTitulo: 'SSH',
        ssh: 'It lets someone log in to this computer from outside. Use it only with keys or strong passwords and close the tunnel when finished. On Cloudflare, whoever connects needs cloudflared; on ngrok, TCP requires a verified account.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare quick: HTTP/HTTPS only and no account. The address changes every time and there is no availability guarantee. It does not work for TCP, FTP, databases or SSH.',
        cloudflareNombre:
          'Cloudflare named: needs an account and a domain on Cloudflare. It publishes HTTP; for SSH or TCP, whoever connects must use cloudflared (or WARP) with Cloudflare Access: it is not a public port any client can open.',
        ngrok:
          'ngrok: HTTP works with the free account. TCP tunnels (SSH, database, FTP) require a verified account and their limits depend on the plan. The address and port may change.',
        expose:
          'Expose: HTTP works with your account. TCP tunnels depend on the plan: check its documentation before relying on them.',
        tailscale:
          'Tailscale: Serve shares only with the devices on your private network (works for SSH, databases and FTP if the other device also has Tailscale). Funnel publishes to the internet and is mainly meant for HTTPS.',
      },
      valores: {
        si: 'Yes',
        no: 'No',
        cond: 'With conditions',
      },
      titulo: 'Sharing something that is not a web page',
      ahora:
        'Today WolfCore Dev opens HTTP tunnels for your sites. For TCP, FTP, databases and SSH, this guide gives you the command you run in your terminal: WolfCore Dev does not run it or open any port for you.',
      matrizTitulo: 'What does each provider allow?',
      colProveedor: 'Provider',
      colBd: 'Database',
      leyenda:
        'With conditions: it depends on your plan or account, or on whoever connects also running a program or being on your private network. Read each provider’s note.',
      comandoNota: 'Run it yourself in your terminal; WolfCore Dev does not launch it.',
      seguridad:
        'Do not share a database, SSH or FTP over the internet without strong passwords or leave it open: close it when you finish. If you can, use a private network such as Tailscale.',
    },
    tuneles: { titulo: 'Tunnels guide', copiar: 'Copy the command' },
    http: {
      buscar: 'Search by number, name or text',
      familia: 'Family',
      todas: 'All',
      verMetodos: 'Methods',
      verCodigos: 'Status codes',
      resultados: (n: number) => `${n} ${n === 1 ? 'result' : 'results'}`,
      vacio: 'Nothing matches the search.',
      seguro: 'Safe',
      noSeguro: 'Not safe',
      idempotente: 'Idempotent',
      noIdempotente: 'Not idempotent',
      noEstandar: 'Non-standard',
      broma: 'Joke code (RFC 2324)',
      causas: 'Common causes',
      solucion: 'How to fix it',
      ejemplo: 'Example',
      copiarEjemplo: 'Copy the example',
      probar: 'Try it',
      probarTitulo: 'Try this example in the HTTP client (nothing is sent until you press Send)',
      servidorActivo: (puerto: number) =>
        `Example server running at 127.0.0.1:${puerto} while you use the guide or the HTTP client. It is reachable from this computer only and stops when you leave or after 10 min unused.`,
      sinTraduccion: 'Not translated into this language: shown in English.',
      familias: {
        '1xx': '1xx Informational',
        '2xx': '2xx Success',
        '3xx': '3xx Redirection',
        '4xx': '4xx Client error',
        '5xx': '5xx Server error',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'Create an empty repository.',
          primerCommit:
            'Make your first commit: create a file, stage it with git add and save it with git commit -m.',
          rama: 'Create a new branch and switch to it.',
          commitEnRama:
            'Make a commit on the new branch (create another file, stage it and commit it).',
          fusionar: 'Go back to main and merge the new branch with git merge.',
          deshacer:
            'Undo the last commit on main while keeping its changes (git reset --soft HEAD~1).',
        },
        intro:
          'Practice git with no risk: this simulator lives only in memory and touches no repository or file on your computer. Type a command and watch the diagram change.',
        prompt: 'Type a command, for example: git init',
        ejecutar: 'Run',
        reiniciar: 'Start over',
        terminal: 'Practice terminal',
        salidaVacia: 'What git would print will appear here. Try git init.',
        ayudaTitulo: 'Commands it understands',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status and reset; plus touch, echo text > file, cat, ls and rm to have files to work with. Type help to see the list.',
        diagrama: 'Commit and branch diagram',
        diagramaVacio:
          'There are no commits yet. Create a file, stage it with git add and make your first commit.',
        diagramaAyuda:
          'Each circle is a commit; the labels show the branches and where HEAD is (the point you are working at).',
        retosTitulo: 'Guided challenges',
        retoNumero: 'Challenge {n} of {total}',
        retoHecho: 'Challenge completed!',
        todosHechos:
          'You have completed all the challenges! Keep experimenting on your own or start over.',
        verPista: 'Show the hint',
        ocultarPista: 'Hide the hint',
        saltar: 'Skip this challenge',
      },
      verSimulador: 'Simulator',
      buscar: 'Search for a topic or command',
      verGuia: 'Guide',
      verLaboratorio: 'Lab',
      todos: 'All',
      grupos: {
        basico: 'The basics',
        ramas: 'Branches',
        deshacer: 'Undoing',
        remotos: 'Remotes and tags',
        github: 'GitHub',
      },
      resultados: (n: number) => `${n} ${n === 1 ? 'topic' : 'topics'}`,
      vacio: 'Nothing matches the search.',
      ejemplo: 'Example',
      errores: 'Common mistakes',
      copiarEjemplo: 'Copy the example',
      peligroso: 'Dangerous',
      sinTraduccion: 'Not translated into this language: shown in English.',
      avisoGithub:
        'This part is explanation only: WolfCore Dev does not create accounts, sign in to GitHub or use tokens from this guide. The names and values in the examples are made up.',
      irLaboratorio: 'Practise in the lab',
      lab: {
        intro:
          'A practice repository and a local “remote”, in a folder that belongs to WolfCore Dev. It does not use the internet or GitHub, and it does not touch your projects or your git settings.',
        sinGit: {
          titulo: 'Git is not installed',
          texto:
            'The lab uses your system’s git. Install it with the button (winget, only for your user) and it will be detected without restarting WolfCore Dev.',
        },
        cargando: 'Preparing the lab…',
        reiniciar: 'Reset lab',
        reiniciarAyuda: 'Deletes only the practice folder and leaves it as new.',
        reiniciado: 'Lab reset.',
        version: (v: string) => `git ${v}`,
        ordenes: 'Commands',
        mensaje: 'Commit message',
        mensajePorDefecto: 'Practice change',
        rama: 'Branch',
        etiqueta: 'Tag',
        archivo: 'File',
        descripciones: {
          init: 'creates the repository',
          status: 'shows what changed',
          add: 'stages that file for the commit',
          addTodo: 'stages all changes',
          commit: 'saves what is staged with its message',
          log: 'shows the history as a tree',
          diff: 'shows changes not staged yet',
          diffStaged: 'shows the changes already staged',
          branch: 'lists the branches',
          branchN: 'creates a branch without switching to it',
          switch: 'switches to that branch',
          switchC: 'creates the branch and switches to it',
          merge: 'merges that branch into the current one',
          mergeAbort: 'cancels the merge in progress',
          stash: 'sets changes aside without committing',
          stashList: 'lists what was set aside',
          stashPop: 'brings back the last thing set aside',
          restore: 'discards the changes in that file',
          restoreStaged: 'unstages the file',
          resetSoft: 'undoes the last commit and keeps the changes',
          revert: 'creates a commit that cancels the last one',
          remoteAdd: 'connects the local remote “origin”',
          remoteV: 'shows the configured remotes',
          fetch: 'downloads news without merging them',
          pull: 'downloads and merges the news',
          push: 'uploads the branch to the remote',
          pushTags: 'uploads the tags to the remote',
          tag: 'lists the tags',
          tagN: 'marks the current commit with that tag',
        },
        grupos: {
          basico: 'The basics',
          ramas: 'Branches',
          guardar: 'Save and undo',
          remoto: 'Local remote',
        },
        archivos: {
          titulo: 'Practice files',
          ayuda: 'Only these files can be edited, with text of up to 2000 characters.',
          guardar: 'Save file',
          guardado: 'File saved.',
          areaTexto: (n: string) => `Contents of ${n}`,
        },
        salida: 'Output',
        salidaVacia: 'Press a command to see git’s answer here.',
        codigo: (n: number) => (n === 0 ? 'Finished fine' : `Finished with code ${n}`),
        truncada: 'The output was cut short.',
        historial: 'History',
        historialVacio: 'There are no commits yet: run git init, git add and git commit.',
        conflicto: {
          titulo: 'Guided exercise: a conflict',
          intro:
            'Two branches change the same line. You will see how the conflict appears and how to resolve it.',
          paso: (n: number, total: number) => `Step ${n} of ${total}`,
          ejecutar: 'Run this step',
          hecho: 'Done',
          reempezar: 'Start over',
          esperado: 'Git reported the conflict: that is expected at this step.',
          elegir: {
            mia: 'Keep the one from main (green)',
            otra: 'Keep the one from rama-a (red)',
            ambas: 'Keep both',
          },
          final: 'Done: you resolved a conflict. Look at the history.',
          pasos: [
            {
              titulo: 'Prepare the lab',
              texto:
                'The lab is reset and the first commit is made with colores.txt (“color: azul”).',
            },
            {
              titulo: 'Change the line on rama-a',
              texto:
                'The rama-a branch is created, the line becomes “color: rojo” and it is committed.',
            },
            {
              titulo: 'Change the same line on main',
              texto: 'It goes back to main, the line becomes “color: verde” and it is committed.',
            },
            {
              titulo: 'Try the merge',
              texto:
                'rama-a is merged into main. Git cannot tell which line to keep and leaves a conflict.',
            },
            {
              titulo: 'Choose a version',
              texto:
                'Choose which version of the line to keep. colores.txt now has the conflict markers.',
            },
            {
              titulo: 'Confirm the resolution',
              texto: 'colores.txt is staged (add) and the commit that closes the merge is made.',
            },
          ],
          progreso: (n, total) => `${n} of ${total} steps done`,
          queHace: 'What it does',
          porQueTitulo: 'Why',
          porQue: [
            'To practise you need a repository with at least one commit: it is the common starting point of both branches.',
            'A branch is a separate line of work: what you change here does not touch main until it is merged.',
            'Meanwhile main also moves on and changes the SAME line: that sets up the clash.',
            'git merge tries to join both histories. Since both changed the same line, it cannot decide on its own and stops.',
            'Resolving a conflict means editing the file and leaving the final text: removing the <<<<<<<, ======= and >>>>>>> markers.',
            'git add marks the conflict as resolved and the commit finishes the merge: the history shows both branches joined.',
          ],
          ordenes: 'Commands in this step',
          escribe: (archivo, texto) => `Writes to ${archivo}: “${texto}”`,
          reinicia: 'Resets the lab (only deletes the practice folder)',
          eligeAntes: 'First pick a version of the line.',
          resultado: 'What git answered',
          sinResultado:
            'Click “Run this step” and you will see here, next to the step, what git answers.',
          fallo: 'A command failed unexpectedly: read the output and try “Start over”.',
          anterior: 'Previous',
          siguiente: 'Next',
        },
        modos: 'Lab mode',
        modoGuiado: 'Guided exercise',
        modoLibre: 'Free practice',
      },
    },
    exportar: {
      boton: 'Export',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'Preparing the document…',
      hecho: 'Guide exported',
      tituloHttp: 'HTTP status codes and methods guide',
      tituloGit: 'Git and GitHub guide',
    },
  },
  editorCodigo: {
    intro: (mb: number) =>
      `A light editor with highlighting for text files up to ${mb} MB. Choose the file in the system dialog; saving always asks for confirmation and first leaves a copy in the WolfCore Dev data folder.`,
    abrir: 'Open file…',
    abriendo: 'Opening…',
    guardar: 'Save',
    guardando: 'Saving…',
    recargar: 'Reload from disk',
    vacio: 'Open a file to start editing.',
    sinCambios: 'No changes',
    conCambios: 'Unsaved changes',
    posicion: (linea: number, columna: number) => `Line ${linea}, column ${columna}`,
    areaTexto: (nombre: string) => `Code editor: ${nombre}`,
    salirTeclado: 'To leave the editor with the keyboard, press Esc and then Tab.',
    guardado: 'File saved.',
    copiaPrevia: (ruta: string) => `Backup copy: ${ruta}`,
    cancelar: 'Cancel',
    enlaceDuro:
      'This file has more than one name on disk (a hard link). Saving it breaks that link: the other names keep the old content.',
    saltosMixtos: {
      aviso: 'This file mixes line endings. Saving normalizes them all to LF.',
      aceptar: 'I accept normalizing the line endings',
    },
    envGestor: {
      aviso:
        '.env files are edited in the project variables, with their secrets flow. The button opens the .env in the project root, which may not be the file you tried to open.',
      boton: 'Open the .env in the project root',
    },
    huellaPerdida: 'Saved, but the new fingerprint could not be read: the file was reloaded.',
    confirmarGuardar: {
      titulo: 'Save changes',
      texto: (nombre: string) =>
        `${nombre} is about to be written. First, a copy of what is on disk now is saved in the WolfCore Dev data folder.`,
      boton: 'Save with a backup copy',
    },
    refuerzo: {
      abrirTitulo: 'Sensitive file',
      guardarTitulo: 'Save a sensitive file',
      secreto:
        'This file looks like it contains secrets (private keys, tokens or credentials). Its content will be shown on screen.',
      datosReales:
        'This file belongs to a site marked as holding real data. A wrong change can affect real information.',
      instruccion: (nombre: string) => `To continue, type the file name: ${nombre}`,
      etiqueta: 'File name',
      abrirBoton: 'Open anyway',
      guardarBoton: 'Save anyway',
    },
    cambioExterno: {
      titulo: 'The file changed outside the editor',
      texto:
        'Another program modified it since you opened it, so nothing was saved. You can reload it (your changes are lost) or overwrite it with what you have here.',
      recargar: 'Reload and discard my changes',
      sobrescribir: 'Overwrite…',
      sobrescribirTitulo: 'Overwrite the file',
      sobrescribirTexto:
        'The changes made by the other program will be lost. Its current content will stay in the backup copy.',
      sobrescribirBoton: 'Yes, overwrite',
      volver: 'Go back',
    },
    descartar: {
      titulo: 'Unsaved changes',
      texto: 'There are unsaved changes in the editor. If you continue, they are lost.',
      confirmar: 'Discard changes',
      seguir: 'Keep editing',
    },
    cm: {
      'Control character': 'Control character',
      'Selection deleted': 'Selection deleted',
      'Go to line': 'Go to line',
      go: 'go',
      Find: 'Find',
      Replace: 'Replace',
      next: 'next',
      previous: 'previous',
      all: 'all',
      'match case': 'match case',
      regexp: 'regexp',
      'by word': 'by word',
      replace: 'replace',
      'replace all': 'replace all',
      close: 'close',
      'current match': 'current match',
      'on line': 'on line',
      'replaced match on line $': 'replaced match on line $',
      'replaced $ matches': 'replaced $ matches',
      'folded code': 'folded code',
      unfold: 'unfold',
      to: 'to',
    },
  },
  limpiezaDisco: {
    analizandoLargo: 'Scanning the disk: this can take half a minute. You can cancel at any time.',
    nadaQueLiberar: 'What is selected would free no space (0 B): there is nothing to clean there.',
    intro:
      'First it analyzes and shows how much each item takes. Nothing is deleted until you confirm, and it never runs on its own or in the background.',
    analizar: 'Analyze',
    analizando: 'Analyzing…',
    cancelarAnalisis: 'Cancel',
    analisisCancelado: 'Analysis cancelled: only the categories that finished are shown.',
    ilegibles: (n: number) =>
      n === 1
        ? '1 item could not be read (no permission or in use) and was skipped.'
        : `${n} items could not be read (no permission or in use) and were skipped.`,
    vacio: 'There is nothing to clean.',
    categorias: {
      temp: {
        nombre: 'Temporary files',
        ayuda:
          'Files in your TEMP folder older than 24 hours. Deleted permanently; they regenerate on their own.',
      },
      'cache-chrome': {
        nombre: 'Google Chrome cache',
        ayuda: 'Only the cache folders of each profile; never cookies, passwords or history.',
      },
      'cache-edge': {
        nombre: 'Microsoft Edge cache',
        ayuda: 'Only the cache folders of each profile; never cookies, passwords or history.',
      },
      'cache-brave': {
        nombre: 'Brave cache',
        ayuda: 'Only the cache folders of each profile; never cookies, passwords or history.',
      },
      'cache-firefox': {
        nombre: 'Firefox cache',
        ayuda: 'Only the cache2 folder of each profile; never cookies, passwords or history.',
      },
      'wolfcore-descargas': {
        nombre: 'WolfCore Dev cached downloads',
        ayuda: 'Loose archives that are no longer used. Sent to the recycle bin.',
      },
      'wolfcore-registros': {
        nombre: 'WolfCore Dev logs',
        ayuda: 'Logs older than 30 days. Sent to the recycle bin.',
      },
      prefetch: {
        nombre: 'Windows Prefetch',
        ayuda:
          'Optional. Windows regenerates it, but it needs WolfCore Dev to run as administrator.',
      },
      papelera: {
        nombre: 'Recycle Bin',
        ayuda: 'Empties the Recycle Bin on all drives. This cannot be undone.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'Browser open or running in the background: close it completely to clean its cache (in Edge, also turn off startup boost and background extensions)',
      'requiere-admin': 'Requires running WolfCore Dev as administrator',
      'ruta-vetada': 'Protected path: not cleaned',
      'temp-no-seguro':
        'The TEMP variable points to a folder that is not the user temporary folder (Documents, a whole drive, a network path…): not cleaned',
    },
    borradoDefinitivo: 'Deleted permanently (they regenerate on their own)',
    borradoPapeleraVaciar: 'Deleted permanently: cannot be recovered',
    borradoPapelera: 'Sent to the system recycle bin',
    archivos: (n: number) => (n === 1 ? '1 file' : `${n} files`),
    carpetas: 'By folder',
    truncado:
      'The analysis stopped at a limit (files, folders scanned or time) so it would not take too long: there is more than shown.',
    marcadas: (n: number, t: number) => `${n} of ${t} categories selected`,
    total: (b: string) => `About ${b} would be freed`,
    limpiando: 'Cleaning…',
    progresoArchivos: (a: number, b: number) => `${a} of ${b} files processed`,
    progresoBytes: (a: string, b: string) => `${a} freed out of about ${b}`,
    limpiar: 'Clean selected',
    confirmarTitulo: 'Clean these categories?',
    confirmarTexto: (n: number) => `${n} categories will be cleaned.`,
    vaciarPapeleraAviso: 'Emptying the Recycle Bin cannot be undone.',
    confirmarDefinitivo: 'TEMP and caches are deleted permanently (they regenerate on their own).',
    confirmarPapelera: 'WolfCore Dev logs and downloads go to the recycle bin.',
    confirmarPrefetch:
      'Prefetch: Windows regenerates it, but the first launches of programs may be a bit slower.',
    confirmar: 'Yes, clean',
    cancelar: 'Cancel',
    detener: 'Stop cleaning',
    resultadoTitulo: 'Result',
    liberado: (b: string) => `Freed: ${b}`,
    enPapelera: (b: string) =>
      `Of that, ${b} is in the recycle bin (the space returns when you empty it).`,
    saltados: (n: number) => `Files skipped: ${n}`,
    cancelado: 'Cleanup cancelled: what was already deleted stays deleted.',
    topeEjecucion:
      'A limit for this run was reached (files or time): analyze and clean again to continue.',
    registroFallido:
      'The cleanup log could no longer be written, so the cleanup stopped: what was deleted is logged up to that point.',
    motivos: {
      'en-uso': 'In use',
      enlace: 'Link or reparse point (not followed)',
      protegido: 'Protected (.env, FlyEnv or similar)',
      cambio: 'Changed since the analysis',
      'sin-papelera': 'No recycle bin available',
      ilegible: 'Could not be read',
      error: 'Error while deleting',
    },
    verRegistros: 'View the logs',
    registroEn: (r: string) => `Log of this cleanup: ${r}`,
    otraVez: 'Start over',
    protegidas:
      'Never touched: data, backups, projects, databases or .env files. Links are not followed and nothing outside the paths in this list is touched.',
    analizandoProgreso: (hechas: number, total: number) =>
      `Categories analysed: ${hechas} of ${total}. Each one appears below as soon as it finishes.`,
  },
  barra: {
    contraerBuscador: 'Collapse the search to a magnifier',
    expandirBuscador: 'Show the full search',
    plegarMenu: 'Collapse menu',
    desplegarMenu: 'Expand menu',
    memoriaAyuda: 'Choose how much: light, moderate or deep',
    discoEtiqueta: 'Free up disk space',
    discoAyuda:
      'Finds temporary files and caches that can be deleted and shows you the list before deleting anything',
    atras: 'Back (Alt+←)',
    adelante: 'Forward (Alt+→)',
    volverA: (pantalla: string) => `Back to ${pantalla}`,
    paleta: 'Search or run a command',
    atajoPaleta: 'Ctrl+K',
    tema: 'Change theme',
    idioma: 'Change language',
  },
  temasUi: {
    modo: 'How the theme is chosen',
    modoFijo: 'Pick a theme',
    modoSistema: 'Follow the system',
    modoSistemaAyuda:
      'The theme changes with your system’s light or dark mode. Click a light theme for light mode and a dark theme for dark mode.',
    paraClaro: 'Light mode',
    paraOscuro: 'Dark mode',
    buscar: 'Search themes',
    sinResultados: 'No theme matches the search.',
    grupos: { claro: 'Light', oscuro: 'Dark', degradado: 'Gradient' },
    grupoDegradadoAyuda:
      'A soft gradient in the background with solid cards on top, so text stays crisp.',
    nombres: {
      claro: 'WolfCore Light',
      oscuro: 'WolfCore Dark',
      aurora: 'Aurora',
      atardecer: 'Sunset',
      oceano: 'Ocean',
      bosque: 'Forest',
      lavanda: 'Lavender',
      medianoche: 'Midnight',
    },
    elegir: (nombre: string) => `Use the ${nombre} theme`,
    activo: 'In use',
    origen: (nombre: string, licencia: string) => `${nombre} palette · ${licencia}`,
    propio: 'WolfCore theme',
    acentoDelTema: 'From the theme',
    cristalSoloWolfcore: 'Only available in the WolfCore Light and Dark themes.',
    masTemas: 'More themes…',
    personalizar: 'Customize list',
    personalizarAyuda:
      'Check the themes you want to see. Hidden ones disappear from the gallery and the menus; you can show them again any time.',
    listo: 'Done',
    conteo: (visibles: number, total: number) => `${visibles} of ${total} visible`,
    mostrarTodos: 'Show all',
    enLista: (nombre: string) => `Show the ${nombre} theme in the list`,
    oculto: 'Hidden',
    fijo: 'Fixed',
    fijoBase: 'The WolfCore base themes are always shown.',
    fijoActivo: 'This theme is in use: it cannot be hidden.',
    fijoSistema: 'It is used with “Follow the system”: it cannot be hidden.',
  },
  grabacionExtra: {
    resolucion: 'Output resolution',
    resoluciones: {
      original: 'Original',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'Bottom right',
      'inf-izq': 'Bottom left',
      'sup-der': 'Top right',
      'sup-izq': 'Top left',
    },
    tamanos: { pequena: 'Small', mediana: 'Medium', grande: 'Large' },
    agrandar: 'Upscale if the source is smaller',
    agrandarAyuda:
      'Without this, a source smaller than the chosen resolution is recorded at its own size (upscaling adds no detail).',
    estimacionSinOrigen: 'Choose what to record to see the estimated size per minute.',
    formato: 'Format',
    mp4NoDisponible: 'MP4 isn’t available on this computer: recording in WebM.',
    formatoAyuda:
      'WebM (VP9 with Opus) always works. MP4 (H.264 with AAC) is encoded by the app itself, with no external programs, and plays in almost any player.',
    camara: 'Webcam overlay',
    camaraAyuda:
      'Uses the default camera; the system may ask for permission. It is only on while recording.',
    camaraEsquina: 'Camera corner',
    camaraTamano: 'Camera size',
    soloWindows: 'Windows only',
    windowsMac: 'Windows and macOS',
    clicsNota:
      'Highlighting clicks and showing keystrokes isn’t available: outside the app the system doesn’t let them be read reliably without a separate program.',
    formatoNota:
      'Saved as WebM or, if your computer supports it, MP4. In the preview you can trim the start and end and export a short GIF. Everything happens on this computer: nothing is uploaded.',
    alternativaNota: 'If you prefer, your system also has its own recorder:',
    editar: 'Trim and export',
    inicio: 'Start (s)',
    fin: 'End (s)',
    marcarInicio: 'Start here',
    marcarFin: 'End here',
    rangoInvalido: 'Choose a start before the end, at least half a second apart.',
    recortar: 'Trim',
    recortarAyuda:
      'The chosen part is recorded again (it takes as long as it lasts) and replaces the unsaved recording.',
    recortada: 'Done: the recording was trimmed.',
    cancelar: 'Cancel',
    gif: 'GIF',
    gifFps: 'Frames per second',
    gifAncho: 'Width',
    gifExportar: 'Export GIF…',
    gifGuardado: 'GIF saved to',
    errorEdicion: 'Couldn’t finish. Try a shorter part.',
    vistaFormatoNota: 'WebM opens in browsers and VLC; MP4 in almost any player.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `Output: ${ancho}×${alto} at ${fps} fps, about ${tamano} per minute.`,
    recortando: (pct: number) => `Trimming… ${pct}%`,
    gifAyuda: (max: number) => `From the chosen part, at most ${max} s, without sound.`,
    gifProgreso: (n: number, total: number) => `Frame ${n} of ${total}…`,
    gifRecortado: (max: number) =>
      `The part is longer than ${max} s: the GIF uses only the first ${max} s.`,
  },
  preferencias: {
    efectoCristal: 'Glass effect',
    efectoCristalAyuda:
      'A soft gradient background and slightly translucent surfaces, with no blur so text stays sharp. It turns itself off if your computer asks for less transparency.',
    titulo: 'Appearance and language',
    descripcion: 'Changes apply right away and are saved on this computer.',
    tema: 'Theme',
    temas: { sistema: 'System', claro: 'Light', oscuro: 'Dark' },
    idioma: 'Language',
    idiomas: {
      es: 'Español',
      en: 'English',
      pt: 'Português',
      fr: 'Français',
      de: 'Deutsch',
      it: 'Italiano',
      ru: 'Русский',
      zh: '简体中文',
      ja: '日本語',
      ko: '한국어',
      hi: 'हिन्दी',
      tr: 'Türkçe',
      id: 'Bahasa Indonesia',
      pl: 'Polski',
      nl: 'Nederlands',
      uk: 'Українська',
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    /** Aviso junto a los idiomas que no son es, en, pt ni fr (la traducción es automática y revisada). */
    traduccionParcial: 'Partial translation',
    acento: 'Accent color',
    acentos: {
      indigo: 'Indigo',
      azul: 'Blue',
      verde: 'Green',
      violeta: 'Violet',
      naranja: 'Orange',
      rosa: 'Pink',
    },
    acentoPropio: (color: string) => `Custom (${color})`,
    errorGuardar: 'Could not save the preference',
    asistente: 'Welcome tour',
    asistenteAyuda:
      'Watch the tour of the main screens again: services, projects, databases, tools and Doctor.',
    asistenteAbrir: 'Watch the tour',
    avanzadas: 'Show advanced sections',
    avanzadasAyuda:
      'Adds the rarely used screens to the sidebar, such as Containers. They are also reachable with Ctrl+K.',
    animacionInicio: 'Startup animation',
    animacionInicioAyuda:
      'Draws the logo with a glowing stroke when the app opens. Click it to skip it. If Windows asks for reduced motion, only a short fade is shown.',
  },
  paleta: {
    titulo: 'Command palette',
    placeholder: 'Search for a screen, a service, a project or a tool…',
    sinResultados: 'No command matches the search.',
    ayuda: '↑ ↓ to move · Enter to run · Esc to close',
    grupos: {
      navegacion: 'Go to',
      servicios: 'Services',
      proyectos: 'Projects',
      herramientas: 'Tools',
      github: 'GitHub',
      general: 'General',
    },
    irA: (pantalla: string) => `Go to ${pantalla}`,
    encender: (servicio: string) => `Start ${servicio}`,
    apagar: (servicio: string) => `Stop ${servicio}`,
    iniciarTodo: 'Start all services',
    detenerTodo: 'Stop all services',
    iniciarWorkspace: (n: string) => `Start the ${n} workspace`,
    detenerWorkspace: (n: string) => `Stop the ${n} workspace`,
    abrirSitio: (nombre: string) => `Open ${nombre} in the browser`,
    traerCambios: (nombre: string) => `Pull changes in ${nombre}`,
    irAServicio: (nombre: string) => `Go to the ${nombre} service`,
    irAProyecto: (nombre: string) => `Go to the ${nombre} project`,
    versionesDe: (nombre: string) => `${nombre} versions`,
    abrirHerramienta: (nombre: string) => `Open ${nombre}`,
    clonar: 'Clone a repository from GitHub',
    agregarProyecto: 'Add a project',
    nuevoProyecto: 'Create a new project',
    tema: (tema: string) => `Theme: ${tema}`,
    idioma: (idioma: string) => `Language: ${idioma}`,
    asistente: 'Watch the welcome tour',
  },
  nuevoProyecto: {
    requisitos: {
      titulo: 'What this project needs',
      comprobando: 'Checking what is needed…',
      instalado: (v: string): string => (v ? `Installed (${v})` : 'Installed'),
      seInstalara: (v: string, tam: string | null): string =>
        `Missing: version ${v} will be installed${tam ? ` (${tam})` : ''}`,
      sinVersion:
        'Missing, and the version catalog could not be reached (no Internet connection?).',
      manual: 'Missing: install it from Services › Versions.',
      instalarFalta: 'Install what is missing',
      explicacion:
        'It is downloaded from the official source and its checksum is verified before installing.',
      reintentar: 'Retry',
      volverAComprobar: 'Check again',
      todoListo: 'All set: you can create the project now.',
      faltanAntes: 'Install what is missing before creating the project.',
      seInstalaraEnResumen: (n: string): string =>
        `${n} is not installed: in the summary you can install it in one step, before creating the project.`,
      errorComprobar: 'Could not check what is needed.',
    },
    final: {
      listoEn: (url: string): string => `Project ready at ${url}`,
      abrirCarpeta: 'Open folder',
    },
    terminal: {
      abrir: 'Open a terminal in the folder when done',
      cual: 'Terminal',
    },
    faltaRuntime: (n: string) =>
      `${n} is missing: install it from Services before creating the project.`,
    categorias: {
      frontend: 'Frontend',
      backend: 'Backend',
      estatico: 'Static',
    },
    titulo: 'New project',
    boton: 'Create new project',
    descripcion:
      'Create a project from scratch: the folder, the HTTPS site, the database and its connection.',
    pasos: { tipo: 'Type', datos: 'Details', resumen: 'Summary', crear: 'Creating' },
    tipos: {
      php: { nombre: 'PHP page', descripcion: 'A ready index.php, no downloads.' },
      node: { nombre: 'Minimal Node.js', descripcion: 'A server.js with no packages to download.' },
      rails: {
        nombre: 'Ruby on Rails',
        descripcion: 'Ruby · rails new',
      },
      dotnet: {
        nombre: '.NET',
        descripcion: '.NET · dotnet new web',
      },
      go: {
        nombre: 'Go',
        descripcion: 'Go · net/http',
      },
      rust: {
        nombre: 'Rust',
        descripcion: 'Rust · Axum 0.8',
      },
      flask: {
        nombre: 'Flask',
        descripcion: 'Python · pip install flask',
      },
      django: {
        nombre: 'Django',
        descripcion: 'Python · django-admin startproject',
      },
      nest: {
        nombre: 'NestJS',
        descripcion: 'Node · nest new',
      },
      express: {
        nombre: 'Express',
        descripcion: 'Node · Express 5',
      },
      nuxt: {
        nombre: 'Nuxt',
        descripcion: 'Node · nuxi init',
      },
      next: {
        nombre: 'Next.js',
        descripcion: 'Node · Next.js 16',
      },
      astro: {
        nombre: 'Astro',
        descripcion: 'Node · create-astro',
      },
      angular: {
        nombre: 'Angular',
        descripcion: 'Node · ng new',
      },
      svelte: {
        nombre: 'Svelte',
        descripcion: 'Node · sv create',
      },
      vue: {
        nombre: 'Vue',
        descripcion: 'Node · create-vue',
      },
      react: {
        nombre: 'React',
        descripcion: 'Node · create-vite',
      },
      laravel: {
        nombre: 'Laravel',
        descripcion: 'Via Composer; app key, database and migrations.',
      },
      codeigniter4: { nombre: 'CodeIgniter 4', descripcion: 'Official appstarter with its .env.' },
      codeigniter3: {
        nombre: 'CodeIgniter 3',
        descripcion: 'Classic framework with database.php configured.',
      },
      symfony: {
        nombre: 'Symfony',
        descripcion: 'Official skeleton (or webapp) with its .env.local.',
      },
      fastapi: {
        nombre: 'FastAPI',
        descripcion: 'Virtual environment, requirements.txt and a uvicorn process.',
      },
      wordpress: {
        nombre: 'WordPress',
        descripcion: 'Official download with wp-config.php ready.',
      },
      estatico: {
        nombre: 'Static site',
        descripcion: 'HTML and CSS served by Nginx, no database.',
      },
    },
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `It will be created as “${nombre}” (no accents, lowercase, with hyphens).`,
      irAVersiones: 'Go to Versions',
      nombre: 'Project name',
      nombrePlaceholder: 'mi-tienda',
      nombreAyuda: (dominio: string) =>
        `It will be ${dominio}: lowercase letters, numbers and hyphens.`,
      carpeta: 'Parent folder',
      elegirCarpeta: 'Choose folder…',
      cambiarCarpeta: 'Change folder…',
      carpetaAyuda:
        'The project is created in a new folder with its name inside this one. It must be empty or not exist.',
      php: 'PHP version',
      python: 'Python version',
      sinInstalada: 'None installed: install one from Services.',
      conBase: 'Create a database for the project',
      sinBase: 'No database',
      instancia: 'Database server',
      apagada: 'off',
      apagadaAyuda: 'That server is off: turn it on in Services before creating the project.',
      sinMotores: 'No database server is installed for this type of project.',
      nombreBase: 'Database name',
      starterKit: 'Starter kit',
      starterKits: { ninguno: 'None', react: 'React', vue: 'Vue', livewire: 'Livewire' },
      symfonyWebapp: 'Include the web packages (webapp)',
      pgvector: 'Enable pgvector (vector search)',
    },
    huella: {
      titulo: 'WordPress only publishes a weak checksum',
      riesgo:
        'The published checksum is SHA-1, an algorithm no longer considered secure, and it comes from the same site as the file.',
      explicacion:
        'If that site or the connection were compromised, a tampered download would pass the check. The download is still over HTTPS from wordpress.org. Continue only if you trust that source.',
      leyendo: 'Reading the published checksum…',
      noDisponible:
        'The checksum could not be read now (offline or the source did not answer); it will be read again when creating.',
      fuente: 'Source: wordpress.org',
      casilla: 'I understand the checksum is weak and I want to create the project anyway',
    },
    resumen: {
      titulo: 'This will be created',
      intro: 'Review before starting.',
      tipo: 'Type',
      carpeta: 'Folder',
      sitio: 'Site',
      dominio: 'Domain',
      https: 'HTTPS address',
      php: 'PHP',
      python: 'Python',
      base: 'Database',
      env: 'Connection written to',
      nota: 'If a step fails nothing is deleted: you will see what was created and can retry.',
    },
    errores: {
      nombreVacio: 'Enter a project name.',
      nombreInvalido:
        'The name can only have lowercase letters, numbers and hyphens (up to 40), and cannot start or end with a hyphen.',
      sinCarpeta: 'Choose the parent folder of the project.',
      sinPhp: 'Choose a PHP version (install one from Services if there is none).',
      sinPython: 'Choose a Python version (install one from Services if there is none).',
      sinInstancia: 'Choose the server where the database is created, or untick the database.',
      baseInvalida: 'The database name is not valid for this engine.',
      motorNoVale: 'WordPress needs MySQL or MariaDB.',
      pgvectorMotor: 'pgvector needs PostgreSQL.',
      huellaDebil: 'Confirm that you understand the WordPress checksum is weak.',
    },
    acciones: {
      requisitos: 'Install what is missing',
      cambiarCarpeta: 'Choose another folder',
      cambiarBase: 'Change the database name',
      cambiarNombre: 'Change the name',
      reintentarPaso: 'Retry the step',
      servicios: 'Go to Services',
      confirmarHuella: 'Review the confirmation',
    },
    botones: {
      siguiente: 'Next',
      atras: 'Back',
      crear: 'Create project',
      creando: 'Creating…',
      cerrar: 'Close',
      abrirEditor: 'Open in editor',
      verSitio: 'View the site',
      verProyecto: 'View in Projects',
    },
    progreso: {
      titulo: 'Creating the project',
      listo: 'Project created.',
      fallo: (paso: string) =>
        `Step “${paso}” failed. Nothing was deleted: retry the step or fix the problem and try again.`,
      quedo: (partes: string) => `This was created: ${partes}.`,
      quedoCarpeta: 'the folder',
      quedoBase: (nombre: string) => `database ${nombre}`,
      quedoSitio: 'the project',
      avisos: 'Warnings',
      sinUsuarioPropio:
        'System encryption is not available: the project uses the database administrator connection. Once it is available, use "Use own user" in the .env manager.',
      editorFallo: 'The editor could not be opened.',
    },
  },
  importar: {
    boton: 'Import from another tool',
    titulo: 'Import from other programs',
    intro:
      'Sites are linked where they are: no folder is moved, copied or modified. If you want, their databases are copied too. WolfCore Dev only reads the other programs’ installations.',
    buscando: 'Looking for installations…',
    nada: 'Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay and EnvKit were not found in the usual folders.',
    errorVista: 'Could not look for what can be imported',
    programas: {
      laragon: 'Laragon',
      xampp: 'XAMPP',
      herd: 'Herd',
      flyenv: 'FlyEnv',
      wampserver: 'WampServer',
      servbay: 'ServBay',
      envkit: 'EnvKit',
    },
    sitios: {
      titulo: 'Sites',
      todos: 'Select all',
      ninguno: 'Clear all',
      dominio: (d: string) => `Domain ${d}`,
      dominioPropuesto: (d: string) => `Domain ${d} (suggested)`,
      php: (v: string) => `PHP ${v}`,
      phpSe: (de: string, a: string) => `PHP ${de} → ${a}`,
      sinPhp: 'PHP not determined',
      base: (nombre: string, motor: string) => `Database ${nombre} (${motor})`,
      yaVinculado: 'Already a WolfCore Dev site',
      dominioEnUso: 'Another site already uses that domain',
    },
    avisos: {
      sin_dominio: 'It has no domain in the other program: one is suggested.',
      dominio_invalido: 'Its domain is not valid: one is suggested.',
      sin_vhost: 'It has no virtual host of its own: a domain is suggested.',
      php_desconocido: 'It is not known which PHP version it uses: an installed one is chosen.',
      base_no_local: 'Its database is on another server: it is not imported.',
      base_nombre_invalido: 'Its database name is not valid: it is not imported.',
      motor_no_soportado: 'Its database is not MySQL or MariaDB: it is not imported.',
    },
    problemas: {
      titulo: (n: number) =>
        `${n} ${n === 1 ? 'thing was' : 'things were'} discarded or could not be read`,
    },
    bases: {
      titulo: 'Databases',
      importarBases: 'Also import the databases',
      ayuda:
        'Start the other program’s database server before continuing: WolfCore Dev does not start or stop other programs. The password is only used for this import and is not saved.',
      destino: 'Destination server',
      apagada: 'stopped',
      sinMotores:
        'MySQL and MariaDB are not installed: install them from Services to import databases.',
      puerto: 'Source server port',
      usuario: 'User',
      clave: 'Password',
      claveAyuda: 'Leave it empty if the user has no password (like root in Laragon or XAMPP).',
      existe: 'already exists at the destination',
      reemplazar: 'Replace (a backup is made first)',
      noSeToca: 'It is left alone unless you tick it.',
    },
    pasos: { elegir: 'Choose', confirmar: 'Confirm' },
    continuar: 'Continue',
    volver: 'Back',
    cancelar: 'Cancel',
    importar: 'Import',
    cerrar: 'Close',
    sinSeleccion: 'Choose at least one site.',
    origenIncompleto: 'Enter the port and user of the source server.',
    confirmar: {
      titulo: 'Confirm the import',
      sitios: (n: number) =>
        `${n} ${n === 1 ? 'site' : 'sites'} will be linked in their current folder. No file is moved, copied or modified.`,
      sinConfianza: p12En.confianza.importados,
      hosts:
        'Nginx and the hosts file will be updated (Windows may ask for administrator permission).',
      basesNuevas: (nombres: string) => `These databases will be copied: ${nombres}.`,
      basesReemplazo: (nombres: string) =>
        `These databases already exist and will be replaced: ${nombres}. A backup of each is made first.`,
      basesSinTocar: (nombres: string) =>
        `These databases already exist and will not be touched: ${nombres}.`,
      origen: (puerto: number, usuario: string) =>
        `They will be dumped from the other program’s server (127.0.0.1:${puerto}, user ${usuario}). It is only read, never modified.`,
      sinBases: 'No database will be imported.',
      proteccion:
        'Each database structure is checked first and the data goes in with a limited user: if anything fails, the database is left as it was.',
    },
    resultado: {
      titulo: 'Import result',
      importando: 'Importing…',
      cancelar: 'Cancel import',
      restaurada:
        'The original database was put back automatically from its backup: it is as it was.',
      sitioOk: 'Imported',
      sitioFallo: 'Not imported',
      baseOk: (n: string) => `Database ${n} imported`,
      baseFallo: (n: string) => `Database ${n} not imported`,
      copiaPrevia: (ruta: string) => `Backup of the previous database: ${ruta}`,
      phpDistinto: (v: string) => `PHP ${v} was used (the original version is not installed).`,
      sinAplicar:
        'Nginx or the hosts file were not brought up to date: check the notice in Projects and try again.',
      resumen: (s: number, b: number) =>
        `${s} ${s === 1 ? 'site' : 'sites'} imported, ${b} ${b === 1 ? 'database' : 'databases'} imported.`,
      errorImportar: 'Could not import',
    },
  },
  plantillas: {
    renombrar: {
      titulo: 'Rename the template',
      hecha: (nombre: string) => `Template renamed to “${nombre}”.`,
      error: 'Could not rename the template',
    },
    carpeta: {
      titulo: 'Template from a folder',
      intro:
        'Choose a project folder: a copy of its files is saved as a template for starting new projects. .env, vendor, node_modules, .git, keys and files that look like they hold a secret are never included.',
      elegir: 'Choose folder',
      cambiar: 'Change folder',
      sinElegir: "You haven't chosen a folder yet.",
    },
    guardarComo: 'Save as template…',
    dialogo: {
      titulo: (nombre: string) => `Save “${nombre}” as a template`,
      intro:
        'The template stores the recipe, the PHP and Nginx settings, the extensions and the database schema (structure only, no rows). It never stores passwords, keys or database data.',
      nombre: 'Template name',
      nombrePlaceholder: 'My base project',
      conArchivos: 'Also include the project files',
      conArchivosAyuda: 'Without this only the recipe, the settings and the schema are saved.',
      siempre: 'Always left out',
      siempreLista:
        '.env and .env.*, vendor, node_modules, .git, .venv, logs, dumps and file databases (*.sql, *.dump, *.sqlite), keys and certificates (*.pem, *.key, *.crt…), wp-config.php and wolfcore.yml. A file that contains a key or a password is also left out.',
      extra: 'Also exclude (one per line)',
      extraAyuda: 'Names or paths relative to the project, for example uploads or public/build.',
      vista: 'What will be saved',
      calculando: 'Calculating…',
      resumen: (archivos: number, tamano: string) => `${archivos} files · ${tamano}`,
      fuera: (n: number) => `${n} left out`,
      sinArchivos: 'Only the recipe, the settings and the schema will be saved; no files.',
      baseVolcado: (nombre: string, servidor: string) =>
        `Only the structure of database ${nombre} (server ${servidor}) will be saved, with no rows.`,
      sinBase: 'The project does not declare a database: no schema will be saved.',
      avisoMongodb: 'This project uses MongoDB: its schema (collections and indexes) is not saved.',
      incluirDeTodosModos: 'Include anyway',
      avisoIncluir: 'If that file holds a real key, it will end up inside the template.',
      guardar: 'Save template',
      guardada: (nombre: string) => `Template “${nombre}” saved.`,
      errorGuardar: 'The template could not be saved',
      errorVista: 'The preview could not be calculated',
      cancelar: 'Cancel',
    },
    lista: {
      desdeCarpeta: 'Create from a folder',
      editarEtiqueta: (nombre: string) => `Rename the template ${nombre}`,
      titulo: 'My templates',
      ayuda:
        'Start a new project with the recipe, the settings and the schema (no data) of one you already have.',
      vacia:
        'There are no templates yet. Create one from a folder or save a project from its card menu.',
      conArchivosEtiqueta: 'with files',
      soloEsquema: 'recipe and schema',
      conBase: (motor: string) => `${motor} database, no data`,
      borrarEtiqueta: (nombre: string) => `Delete template ${nombre}`,
      borrarTitulo: (nombre: string) => `Delete template ${nombre}?`,
      borrarTexto:
        'Only the template is deleted. Projects created from it and the original project are not touched.',
      borrada: 'Template deleted.',
      errorBorrar: 'The template could not be deleted',
      errorLista: 'The templates could not be read',
      desde: (nombre: string) => `Template: ${nombre}`,
      avisoSinBase: 'This template has no database.',
      importadaEtiqueta: 'imported',
      avisoImportada:
        'This template comes from a third party: the project is created untrusted and without starting its processes, and opening the site runs its code. Review its files first.',
      generadoresTitulo: 'Projects from scratch',
    },
  },
  env: {
    accion: '.env variables…',
    titulo: (nombre: string) => `.env of ${nombre}`,
    intro:
      'Secret values are shown masked. A full value only appears if you press “Show” on that variable, and it is hidden again after 30 seconds. Before saving, a dated copy of the current .env is made.',
    noExiste: 'This project does not have a .env file yet: it will be created when you save.',
    tablaEtiqueta: '.env variables',
    sinVariables: 'The .env has no variables.',
    secretaEtiqueta: 'secret',
    duplicadaEtiqueta: 'repeated',
    duplicadaAyuda:
      'This variable appears more than once in the .env: the last one is shown and changed.',
    soloLecturaEtiqueta: 'multi-line',
    soloLecturaAyuda: 'It spans several lines: edit it by hand in the file.',
    seQuitara: 'It will be removed when you save',
    valorNuevo: 'New value',
    valorNuevoDe: (clave: string) => `New value for ${clave}`,
    valorDe: (clave: string) => `Value of ${clave}`,
    vacio: '(empty)',
    mostrar: 'Show',
    ocultar: 'Hide',
    mostrarEtiqueta: (clave: string) => `Show the value of ${clave}`,
    ocultarEtiqueta: (clave: string) => `Hide the value of ${clave}`,
    cambiar: 'Change',
    deshacer: 'Undo',
    deshacerEtiqueta: (clave: string) => `Undo the change to ${clave}`,
    quitar: 'Remove',
    quitarEtiqueta: (clave: string) => `Remove the variable ${clave}`,
    errorRevelar: 'Could not show the value',
    agregarTitulo: 'Add a variable',
    agregarNombre: 'NAME',
    agregarValor: 'value',
    agregar: 'Add',
    nombreInvalido:
      'Use letters, numbers, underscore and dot, not starting with a number, and not already in the file.',
    comparar: {
      titulo: 'Compare with the example file',
      sinEjemplo: 'The project has no .env.example to compare with.',
      alDia: 'The .env has the same variables as the example.',
      faltan: (n: number) => `${n} missing:`,
      sobran: (n: number) => `${n} extra (not in the example):`,
      distintas: (n: number) => `${n} with a value different from the example:`,
      agregarFaltantes: 'Add the missing ones',
    },
    bloques: {
      titulo: 'Add a block of variables',
      ayuda:
        'Adds only that topic’s variables that the .env is missing (existing ones are left untouched), without passwords or keys; fill them in later in the table.',
      bd: 'Database',
      correo: 'Mail',
      ia: 'AI',
      redis: 'Redis',
      meilisearch: 'Meilisearch (with its key)',
    },
    usuarioPropio: {
      titulo: 'Use own user',
      ayuda:
        'Creates a database user just for this project (with permissions only on its database, never an administrator) and writes it to the .env. For now it works with WolfCore Dev’s MySQL and MariaDB.',
      confirmarTitulo: 'Use an own user for the database?',
      confirmarTexto:
        'A new user is created with a random password, with permissions only on this project’s database, and the connection user and password in the .env are changed. A copy of the current .env is saved first; the new password stays in the project’s .env and encrypted in WolfCore Dev.',
      confirmar: 'Create and use',
      hecho: (usuario: string) => `The project now uses the user ${usuario}.`,
      compartirTitulo: 'Share another project’s user?',
      compartirTexto: (base: string, proyecto: string) =>
        `Database ${base} is also used by ${proyecto}. Share its user? This project will use the same user and password; the password does not change, so ${proyecto} stays connected.`,
      compartir: 'Share the user',
      error: 'Could not change the database user',
    },
    copias: {
      titulo: 'Go back to a copy',
      ninguna: 'There are no copies of this .env yet.',
      volver: 'Go back to this copy',
      confirmarTitulo: 'Go back to a copy of the .env?',
      confirmarTexto: (fecha: string) =>
        `The current .env is replaced by the copy from ${fecha}. Another copy of the current one is saved first, so this can be undone too.`,
      hecho: 'Went back to the copy.',
      error: 'Could not go back to the copy',
    },
    cambiosPendientes: (n: number) => `${n} unsaved changes`,
    descartar: 'Discard changes',
    guardar: 'Review and save…',
    cerrar: 'Close',
    cerrarTitulo: 'Close without saving?',
    cerrarTexto: (n: number) => `There are ${n} unsaved changes. If you close, they are lost.`,
    cerrarDescartar: 'Close and discard',
    seguirEditando: 'Keep editing',
    confirmar: {
      titulo: 'Save the .env changes',
      texto:
        'This is what will change. Secret values are shown masked. A dated copy of the current .env is saved and the file is written in one go.',
      sinCambios: 'There are no changes to save.',
      agregarGitignore: 'Add .env to the project’s .gitignore',
      aceptarVersionado: 'I understand the risk and want to save anyway',
      guardar: 'Save changes',
      versionado:
        'Git already tracks this project’s .env: the next commit would upload its values even if it is in .gitignore. Remove it from the index with git rm --cached .env.',
      versionadoDesconocido:
        'Could not check whether git tracks this project’s .env; confirm separately to save.',
    },
    errorVistaPrevia: 'Could not prepare the preview',
    errorGuardar: 'Could not save the .env',
    guardado: 'The .env was saved.',
    guardadoConCopia: 'The .env was saved; the previous version was kept as a copy.',
  },
  /** Estados vacíos que guían: qué es, por qué está vacío y la acción principal (D38b). */
  estadosVacios: {
    basesSinMotor: {
      titulo: 'No database engine yet',
      texto:
        'Install MySQL, MariaDB, PostgreSQL or MongoDB from Services to create and manage your projects’ databases.',
      accion: 'Go to Services',
      externos: (n: string) =>
        `This computer already has ${n} from another program, but WolfCore Dev does not manage external engines. Install its own engine from Services to create, back up and restore databases here.`,
    },
    serviciosVacio: {
      titulo: 'No services installed yet',
      texto:
        'Services (Nginx, PHP, databases…) are what make your sites run. Start with Nginx and PHP, or with a database.',
      accion: 'Install a service',
    },
    registrosSinFuentes: {
      titulo: 'No logs yet',
      texto:
        'Logs appear as soon as a service, a site or a process writes its first line. Turn on a service and come back.',
      accion: 'Go to Services',
    },
    registrosElegir: {
      titulo: 'Pick a log',
      texto: 'Choose a source in the selector above to follow its lines live.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'No dumps have arrived yet',
      texto:
        'When a site runs dump(), dd() or wd(), the dump shows up here instantly. Open your site and run that code.',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'Capture is off',
      texto:
        'With capture on, your sites’ dump() and dd() calls arrive here without touching the browser. Turn it on and start a site.',
      accion: 'Turn on capture',
    },
    depuracionElegir: {
      titulo: 'Pick a dump',
      texto: 'Select a dump from the list to see its content, file and source URL.',
      accion: '',
    },
    erroresVacio: {
      titulo: 'No errors in the logs',
      texto:
        'PHP, Nginx and project errors show up here, grouped, as soon as they are written. An empty list is good news.',
      accion: '',
    },
    erroresElegir: {
      titulo: 'Pick an error',
      texto: 'Select an error from the list to see its trace and open the file in the editor.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'No check has run yet',
      texto:
        'Doctor checks ports, hosts, certificates and versions, and tells you how to fix what fails. Run the first check.',
      accion: 'Check now',
    },
    doctorSinHallazgos: {
      titulo: 'All good',
      texto: 'The last check found no problems. Check again if something stops responding.',
      accion: 'Check again',
    },
    contenedoresVacio: {
      titulo: 'No containers',
      texto:
        'The Docker or Podman containers on this computer appear here. Create one with docker run or docker compose and press Refresh.',
      accion: 'Refresh',
    },
    avisos: {
      titulo: 'No notices',
      texto: 'Service outages, busy ports and expiring certificates will show up here.',
      accion: '',
    },
    instantaneas: {
      titulo: 'No snapshots yet',
      texto:
        'A snapshot saves this database’s state so you can go back if something goes wrong. Take the first one with the button above.',
      accion: '',
    },
    basesSinBases: {
      titulo: 'This server has no databases of its own',
      texto: 'Create a database for your project or import an existing dump.',
      accion: 'Create database',
    },
    iaNube: {
      titulo: 'No AI providers yet',
      texto:
        'A provider (OpenAI, Anthropic, OpenRouter and others) lets your agents use cloud models. The key is stored encrypted on this computer.',
      accion: 'Add your own provider',
    },
    iaSinModelos: {
      titulo: 'No local models yet',
      texto: 'Download a model from the list below to use it offline.',
      accion: '',
    },
    versiones: {
      titulo: 'No versions to show',
      texto:
        'The list is downloaded from the official catalog. Check your connection and refresh the list.',
      accion: 'Refresh list',
    },
    buscar: {
      titulo: 'No matches',
      texto:
        'Nothing in the folder matches your search. Try other words, uncheck “Match case” or review the file filters.',
      accion: '',
    },
  },
  primerosPasos: {
    titulo: 'First steps assistant',
    pasoDe: (n: number, total: number) => `Step ${n} of ${total}`,
    etiquetas: {
      bienvenida: 'Welcome',
      empezar: 'Start',
      servidor: 'Web server',
      stack: 'Technology',
      https: 'HTTPS',
      sitio: 'First site',
    },
    hecho: 'Done',
    atras: 'Back',
    omitir: 'Skip this step',
    luego: "I'll do it later",
    continuar: 'Continue',
    cerrar: 'Close the assistant',
    recomendado: 'Recommended',
    tardaMas: 'Takes longer',
    yaHecho: 'Already done',
    salir: {
      titulo: 'Leave the assistant?',
      texto: 'Whatever is installed stays. You can open it again from Settings › General.',
      seguir: 'Stay here',
      salir: 'Leave',
    },
    bienvenida: {
      titulo: 'Welcome to WolfCore Dev',
      texto:
        'In a few minutes you will have a web server, your language and, if you want, a database, with your first site at https://my-site.test. You can skip any step.',
      idioma: 'Language',
      tema: 'Theme',
      nota: 'Nothing is installed or changed until you press the button of each step.',
      empezar: 'Start',
    },
    empezar: {
      titulo: 'How do you want to start?',
      texto:
        'Choose how to get your first project going: from scratch, by importing from another program, or by restoring a profile.',
      cero: 'Start from scratch',
      ceroTexto: 'We install only what you choose.',
      importar: 'Bring my projects',
      importarTexto:
        'From Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay or EnvKit. You will see the list before importing.',
      encontrado: (programa: string, n: number) =>
        `Found: ${programa} · ${n} ${n === 1 ? 'project' : 'projects'}`,
      ninguno:
        'We did not find Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay or EnvKit on this computer.',
      abrirImportador: 'Open the importer',
      perfil: 'Restore a profile',
      perfilTexto: 'A .wolfperfil file exported on another computer.',
      abrirPerfil: 'Choose the profile',
      otraPila: (programa: string) =>
        `${programa} may use ports 80 and 3306. WolfCore Dev will not stop it: close it yourself or use another port in the next step.`,
    },
    servidor: {
      titulo: 'Web server',
      texto: 'It serves your .test sites. It only listens on this computer (127.0.0.1).',
      nginx: 'Fast and light. Serves most projects.',
      apache: 'For sites with .htaccess. Runs behind Nginx.',
      puertoOcupado: (puerto: number, programa: string) =>
        `Port ${puerto} is used by ${programa}. WolfCore Dev will not stop it.`,
      usarOtroPuerto: 'Use another port',
      sinArreglo: 'There is no automatic fix: close that program or check it in Doctor.',
      puertoCambiado: 'Done: WolfCore Dev will use another port.',
      carpeta: 'Projects folder',
      cambiar: 'Change…',
      vigilar: 'Add new projects in this folder automatically',
      instalar: (nombre: string) => `Install ${nombre}`,
    },
    stack: {
      titulo: 'Choose your technology',
      texto: 'A profile ticks the usual choices. You can change any box.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Custom',
      },
      lenguajes: 'Languages and tools',
      base: 'Database',
      ninguna: 'None',
      componentes: {
        php: 'Laravel, WordPress and PHP',
        composer: 'PHP packages',
        node: 'JavaScript and TypeScript',
        python: 'Scripts, Django and FastAPI',
        go: 'Servers and tools in Go',
        rust: 'Fast, safe servers in Rust',
        mailpit: 'Test email',
        redis: 'Cache and queues',
      },
      bases: {
        mysql: 'The most compatible (8.4 LTS)',
        mariadb: 'Compatible with MySQL',
        postgresql: 'For complex data',
      },
      sinVersion: 'No version with an official checksum: not offered.',
      total: (tamano: string) =>
        `About ${tamano} will be downloaded from the official sources. Each file is verified with its SHA-256 checksum.`,
      totalSinTamano:
        'Downloaded from the official sources. Each file is verified with its SHA-256 checksum.',
      nada: 'Everything ticked is already installed.',
      instalar: (n: number) => `Install (${n})`,
    },
    plan: {
      listo: 'Ready',
      seInstalara: 'Will be installed',
      cargando: 'Reading the catalog…',
    },
    progreso: {
      fases: {
        esperando: 'Waiting',
        descargando: 'Downloading',
        verificando: 'Verifying the checksum',
        extrayendo: 'Extracting',
        compilando: 'Compiling',
        listo: 'Ready',
        error: 'Error',
        cancelado: 'Cancelled',
      },
      cancelar: 'Cancel',
      reintentar: 'Retry',
      reintentarFallidos: 'Retry what failed',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: '.test domains and HTTPS',
      texto:
        'WolfCore Dev creates a certificate authority for this computer only, limited to .test names.',
      instalada: 'Trusted on this computer',
      noInstalada: 'Not trusted yet',
      instalar: 'Install local authority',
      confirmarTitulo: 'Install the local authority',
      confirmarTexto:
        'Windows will show you a security warning: confirm that you trust “WolfCore Dev”. It only works for .test names.',
      firefox: 'Also in Firefox (close it first)',
      node: 'Also in Node.js (every terminal)',
      hosts:
        'Each site adds the line “127.0.0.1 name.test” to the hosts file. Windows asks for administrator permission when it changes.',
      omitido:
        'Without it, sites open with a browser warning. You can do it later in Settings › HTTPS.',
    },
    sitio: {
      titulo: 'Your first site',
      texto: 'We create it now and open it in your browser.',
      opciones: {
        php: {
          titulo: 'PHP starter page',
          texto: 'An index.php that shows the PHP version.',
          coste: 'No downloads · seconds',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'A new Laravel application.',
          coste: 'Downloads packages · a few minutes',
        },
        node: {
          titulo: 'Node.js',
          texto: 'A tiny server in server.js.',
          coste: 'No downloads · seconds',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'A React project with Vite.',
          coste: 'Downloads packages · a few minutes',
        },
      },
      existente: 'I already have a project',
      existenteTexto: 'Choose its folder in Projects: it is served where it is, nothing is copied.',
      elegirCarpeta: 'Choose my folder',
      nombre: 'Name',
      url: (url: string) => `It will open at ${url}`,
      nombreInvalido: 'Use lowercase letters, numbers and hyphens (up to 40).',
      nombreUsado: 'There is already a site with that name.',
      antes: 'Before creating',
      sinCarpeta: 'First choose the projects folder in the Web server step.',
      crear: (dominio: string) => `Create ${dominio}`,
      creando: 'Creating the site…',
      fallo: 'The site could not be created.',
      deshacer: 'Undo what was created',
      deshacerTitulo: 'Undo what was created',
      deshacerTexto:
        'The site and its line in the hosts file will be removed. If the folder only has what the assistant created, it goes to the Recycle Bin.',
      deshecho: 'The site was removed.',
      deshechoCarpeta: 'The site was removed and its folder is in the Recycle Bin.',
    },
    final: {
      titulo: 'All set',
      comprobando: 'Checking the site…',
      ok: (url: string) => `${url} is responding.`,
      abrir: 'Open in the browser',
      irProyectos: 'Go to Projects',
      bloqueado: 'Something keeps the site from opening:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} is off.`,
        puerto: (puerto: number, programa: string) => `Port ${puerto} is used by ${programa}.`,
        ca: 'The browser does not trust the local authority yet.',
        noResponde: (puerto: number) => `Nothing responds on port ${puerto}.`,
      },
      encender: 'Turn on',
      encenderTitulo: (nombre: string) => `Turn on ${nombre}`,
      encenderTexto: 'It only runs on this computer (127.0.0.1).',
      comprobar: 'Check again',
      sinSitio: 'You did not create a site: you can do it any time from Projects.',
      cambios: 'This is what changed on your computer',
      sinCambios: 'Nothing changed on your computer.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, in the WolfCore Dev data folder`,
        phpDefecto: (rama: string) => `PHP ${rama} is the terminal's PHP`,
        carpeta: (ruta: string) => `Projects folder: ${ruta}`,
        ca: "Local authority in your user's certificates",
        firefox: 'Firefox trusts the local authority',
        node: "Your user's NODE_EXTRA_CA_CERTS variable",
        sitio: (dominio: string) => `Site ${dominio} and its line in the hosts file`,
        puerto: 'A WolfCore Dev port changed to avoid another program',
      },
      recorrido: 'Shall we show you where everything is?',
      verRecorrido: 'See the tour (1 min)',
      terminar: 'Finish',
    },
    reabrir: {
      ajustes: 'First steps assistant',
      ajustesAyuda:
        'Sets up a web server, languages, HTTPS and a first site. Marks what is already done.',
      abrir: 'Open',
      paleta: 'Open the first steps assistant',
      vacio: 'First time? Set up your environment in a few minutes.',
      vacioBoton: 'Set up my environment',
    },
  },
  asistenteInicio: {
    animacionNota:
      'If you prefer no logo animation when the app opens, turn it off in Settings › Appearance.',
    titulo: 'Welcome tour',
    paso: (n: number, total: number) => `Step ${n} of ${total}`,
    anterior: 'Back',
    siguiente: 'Next',
    saltar: 'Skip',
    terminar: 'Get started',
    cerrar: 'Close the tour',
    reabrir: 'Press Esc to leave. You can watch it again from Settings › Appearance.',
    ir: (destino: string) => `Go to ${destino}`,
    pasos: {
      bienvenida: {
        titulo: 'Welcome to WolfCore Dev',
        texto:
          'Your local development environment in a single window: services, .test sites with HTTPS, databases, mail and tools. This tour takes a minute and changes nothing on your computer.',
      },
      servicios: {
        titulo: 'Services',
        texto:
          'Turn on Nginx, PHP and the databases here with a switch. If they are not installed yet, the Versions tab downloads them with a verified checksum.',
      },
      proyectos: {
        titulo: 'Projects',
        texto:
          'Create a new project or import a folder or a repository. Each site gets its own .test address with HTTPS.',
      },
      bases: {
        titulo: 'Databases',
        texto:
          'Create databases, import and export dumps, and back up and restore without leaving the app.',
      },
      herramientas: {
        titulo: 'Tools and Ctrl+K',
        texto:
          'Editor, search, compare, passwords, images and more, grouped by section. Press Ctrl+K on any screen to jump to what you need.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'It checks ports, hosts, certificates and versions, and suggests how to fix what fails. Open it when something does not respond.',
      },
      listo: {
        titulo: 'All set',
        texto:
          'Start by turning on a service or creating your first project. You can watch this tour again from Settings › Appearance.',
      },
    },
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'Open in Chat',
    abrirEnChatAyuda:
      'Zen-Pas only answers about WolfCore Dev. You can ask this in the Chat, which cannot see the program or your projects.',
    fijas: {
      saludo:
        "Hello! I'm Zen-Pas, the WolfCore Dev assistant. I can explain how to use the app, what an error or warning means, and suggest improvements. How can I help?",
      gracias: "My pleasure! If you need anything else about WolfCore Dev, I'm here.",
      despedida: 'See you soon! When you need me, open me from the wolf icon.',
      ayuda:
        "I'm Zen-Pas, the WolfCore Dev assistant. You can talk to me about anything: the app, programming or any question you have. I have no tools: I don't change or run anything on my own, I just explain how to do it.",
      sinModelo:
        'To answer I need an AI model, and none is available right now. Option 1 (local and private): turn on Ollama in Services and install a model in AI › Local models (for example, llama3.2). Option 2: choose a cloud provider in the selector below.',
    },
    titulo: 'Zen-Pas Assistant',
    abrir: 'Open Zen-Pas, the assistant',
    cerrar: 'Close Zen-Pas',
    ayudaMover: 'Drag it or use the arrow keys to move it; Esc closes the panel',
    soloLectura:
      'Read-only: Zen-Pas looks at the manual and the app status, but never changes or runs anything.',
    conversacion: 'Conversation with Zen-Pas',
    vacio:
      'Ask me anything: how to use WolfCore Dev, what an error means, a programming question or anything else.',
    rechazo: 'I can only help with WolfCore Dev. Try a question about the app.',
    irA: (pantalla: string) => `Go to ${pantalla}`,
    fuentes: 'Manual sources',
    viaLocal: (modelo: string) => `${modelo} answered on this computer`,
    viaNube: (nombre: string) => `${nombre} answered (your question left this computer)`,
    nuevaConversacion: 'New conversation',
    ocultar: {
      boton: 'Hide the assistant',
      ayuda: 'Hide Zen-Pas. It comes back when you press “Ask Zen-Pas for help” or from Settings.',
      mostrar: 'Show the Zen-Pas assistant',
      descripcion:
        'The floating wolf that explains the app and its errors. If you would rather not see it, you can hide it; it returns when you ask Zen-Pas for help or turn it on here.',
    },
    pensando: 'Thinking…',
    dondeSeProcesa: 'Where it is processed',
    local: 'On this computer (Ollama)',
    saleDelEquipo: 'leaves this computer',
    sinModeloLocal:
      'Ollama has no model installed: install one in AI › Local models or choose a cloud provider.',
    avisoNube: (nombre: string) =>
      `Your question, a few manual excerpts and a status summary without names will leave this computer for ${nombre}. Zen-Pas never sends keys or .env files.`,
    aceptoNube: 'I understand my question leaves this computer',
    pregunta: 'Your question',
    ejemplo: 'For example: how do I create a database?',
    cancelar: 'Cancel',
    preguntar: 'Ask',
    enmascarado: 'Part of the answer was hidden because it looked like a secret.',
  },
  copias: {
    titulo: 'Backups',
    integra:
      'Backup intact: every file matches its SHA-256 fingerprint. It is not encrypted, so its origin cannot be checked.',
    sinCifrarTitulo: 'Unencrypted backup',
    sinCifrarTexto:
      'Not encrypted: its origin cannot be checked. Anyone who can write to the destination could have left it there. Open it only if you know it is yours.',
    sinCifrarAbrir: 'Open anyway',
    soloNube: (n: number) =>
      n === 1
        ? '1 cloud-only file was not backed up (it is in OneDrive but not downloaded).'
        : `${n} cloud-only files were not backed up (they are in OneDrive but not downloaded).`,
    configuracion: 'Settings',
    descripcion:
      'Backups of your projects, of the WolfCore Dev databases and of your settings in a synced folder (OneDrive, Google Drive, Dropbox) or in S3-compatible storage. They never include .env, keys or node_modules.',
    sinConfigurar:
      'No backups are set up yet. Choose where to store them, what to include and when to make them.',
    configurar: 'Set up backups',
    estados: {
      ok: 'Up to date',
      error: 'Last one failed',
      sin: 'Not set up',
      curso: 'Backing up…',
      nunca: 'No backups yet',
    },
    estado: 'Status',
    ultima: 'Last backup',
    proxima: 'Next backup',
    nunca: 'None yet',
    soloManual: 'Only when you ask for one',
    correcta: 'Successful',
    fallida: (motivo: string) => `Failed: ${motivo}`,
    hacerAhora: 'Back up now',
    copiando: 'Making the backup…',
    hecha: (n: number) =>
      n === 1 ? 'Backup saved. 1 backup is kept.' : `Backup saved. ${n} backups are kept.`,
    omitidos: (n: number) =>
      n === 1
        ? '1 item was left out (for example, a database whose service is stopped).'
        : `${n} items were left out (for example, a database whose service is stopped).`,
    destino: 'Destination',
    incluir: 'What to include',
    cuando: 'When',
    cifrado: 'Encryption',
    cambiar: 'Change',
    probar: 'Test connection',
    probarOk: 'Connection OK: the destination is writable.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Other folder',
      s3: 'S3-compatible',
    },
    opciones: {
      proyectos: 'Projects',
      git: 'Each project’s .git folder',
      bases: 'WolfCore Dev databases',
      config: 'WolfCore Dev settings',
    },
    ayudas: {
      proyectos: 'Without node_modules or vendor. Never .env or key files.',
      git: 'Each project’s Git history (takes more space).',
      bases:
        'Dumps from the running WolfCore Dev instances. A MySQL or PostgreSQL from another program is never touched.',
      config: 'Sites, versions and settings, without keys or secrets.',
    },
    nadaIncluido: 'Nothing selected',
    frecuencias: { manual: 'Manual', diaria: 'Every day', semanal: 'Every week' },
    frecuencia: 'Frequency',
    hora: 'Time',
    dia: 'Day',
    dias: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    conservar: 'Backups to keep',
    conservarAyuda: 'The oldest ones from this computer are deleted automatically (1 to 100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} at ${hora} · ${conservar} kept`,
    resumenManual: (conservar: number) => `Manual · ${conservar} kept`,
    programaAyuda:
      'The backup runs while WolfCore Dev is open; if it was closed at that time, it runs when you open it.',
    cifrar: 'Encrypt with a password',
    cifrarAyuda:
      'AES-256-GCM with a key derived from your password. Without the password nothing can be restored: keep it somewhere safe.',
    sinCifrar: 'Not encrypted',
    cifradaRecordada: 'Encrypted · password remembered on this computer',
    cifradaSinRecordar: 'Encrypted · the password is asked for each backup',
    contrasena: 'Password',
    contrasenaRepetir: 'Repeat the password',
    recordar: 'Remember on this computer (encrypted by the system)',
    recordarAyuda: 'Scheduled backups can only run with a remembered password.',
    contrasenaGuardada: 'Password remembered ✓',
    olvidar: 'Forget',
    problemaCorta: (n: number) => `The password must have at least ${n} characters.`,
    problemaDistinta: 'The two passwords don’t match.',
    pedirTitulo: 'Backup password',
    pedirTexto: 'Type the password used to encrypt the backups. It is only used this time.',
    continuar: 'Continue',
    lista: 'Saved backups',
    listaVacia: 'There are no backups in this destination yet.',
    actualizar: 'Refresh',
    alcances: { completa: 'Full', proyecto: 'Project', base: 'Database' },
    cifradaEtiqueta: 'Encrypted',
    deOtroEquipo: 'From another computer',
    restaurar: 'Restore…',
    asistente: {
      titulo: 'Set up backups',
      pasos: ['Destination', 'What to include', 'When and encryption'],
      atras: 'Back',
      siguiente: 'Next',
      guardar: 'Save',
      destinoAyuda:
        'WolfCore Dev writes one file per backup to the destination; in a synced folder, the cloud app uploads it.',
      detectadas: 'Synced folders on this computer',
      otraCarpeta: 'Other folder…',
      carpetaElegida: 'Chosen folder',
      s3: 'S3-compatible storage',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… HTTPS only.',
      endpoint: 'Endpoint',
      region: 'Region',
      bucket: 'Bucket',
      prefijo: 'Prefix (optional)',
      estiloRuta: 'Path-style addresses',
      estiloRutaAyuda:
        'Keep it on for MinIO and most compatible services; turn it off if your provider requires bucket.domain.',
      clave: 'Access key',
      secreta: 'Secret key',
      guardada: 'Saved ✓',
      clavesAyuda: 'They are stored encrypted by the system and are never shown again.',
      ...r21En.nube.asistente,
      elegirDestino: 'Choose a destination to continue.',
      faltanClaves: 'Type the access key and the secret key.',
      incluirAyuda:
        'Never included: .env, private keys, tool credentials, node_modules and vendor.',
      guardado: 'Backups set up.',
    },
    restaurarTitulo: (fecha: string) => `Restore the backup from ${fecha}`,
    abrir: 'Open the backup',
    abriendo: 'Downloading and verifying the backup…',
    contrasenaCopia: 'This backup is encrypted: type its password.',
    verificada: 'Backup verified: every file matches its SHA-256 fingerprint.',
    proyectos: 'Projects',
    archivos: (n: number, tamano: string) =>
      n === 1 ? `1 file · ${tamano}` : `${n} files · ${tamano}`,
    bases: 'Databases',
    baseReemplaza: 'Already exists: it is replaced (a snapshot is saved first).',
    baseNueva: 'It is created in its WolfCore Dev instance.',
    baseApagada: 'Start its WolfCore Dev instance to restore it.',
    config: 'WolfCore Dev settings',
    configAyuda:
      'Saved as a .wolfperfil profile: import it from Profiles to see what changes before applying it.',
    carpeta: 'Folder to restore to',
    elegirCarpeta: 'Choose folder…',
    sinCarpeta: 'No folder chosen',
    carpetaAyuda: 'Each project goes to a new subfolder: nothing is ever overwritten.',
    nadaElegido: 'Choose what to restore.',
    confirmarTitulo: 'Restore now?',
    confirmarProyectos: (n: number) =>
      n === 1 ? '1 project will go to a new folder.' : `${n} projects will go to new folders.`,
    confirmarBases: (n: number) =>
      n === 1
        ? '1 database is restored in its WolfCore Dev instance; if it already exists, a snapshot is saved first.'
        : `${n} databases are restored in their WolfCore Dev instances; existing ones get a snapshot first.`,
    confirmarConfig: 'The settings are saved as a profile to import later.',
    confirmar: 'Restore',
    restaurado: 'Restore finished.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `Database ${base} restored.`,
    restauradoConfig: (archivo: string) => `Settings profile: ${archivo}`,
    inicio: {
      ok: (hace: string) => `Backups: last one ${hace}`,
      error: (hace: string) => `Backups: the last one failed (${hace})`,
      nunca: 'Backups: none yet',
      curso: 'Backups: making a backup…',
      sin: 'Backups not set up',
    },
    menuProyecto: 'Back up to the cloud now',
    menuSinConfigurar: 'First set up backups in Settings.',
    menuHecha: (nombre: string) => `Backup of ${nombre} saved to the cloud.`,
    respaldarNube: 'Also save to the cloud',
    respaldarNubeAyuda: (destino: string) => `Also a backup of this database in: ${destino}`,
    respaldarNubeHecha: 'Cloud backup saved.',
    respaldarNubeFallo: 'The local backup is done, but the cloud backup failed.',
  },
  respaldoNube: {
    titulo: 'Encrypted cloud backup',
    descripcion:
      'WolfCore Dev saves an encrypted file in a folder that Google Drive, OneDrive or Dropbox syncs. It does not sign in to any cloud and does not store your passphrase: without it, nobody can open the backup.',
    aviso: 'Keep the passphrase somewhere safe. If you lose it, the backup cannot be recovered.',
    carpeta: 'Synced folder',
    sinCarpeta: 'You have not chosen a folder yet.',
    elegir: 'Choose folder…',
    sugeridas: 'Detected folders',
    copias: 'Copies to keep',
    incluirBases: 'Include the databases',
    incluirCa: 'Include the CA and the certificates',
    frase: 'Encryption passphrase',
    fraseRepetida: 'Repeat the passphrase',
    problemas: {
      frase_corta: (min: number) => `The passphrase must be at least ${min} characters long.`,
      distinta: 'The two passphrases do not match.',
    },
    respaldar: 'Back up now',
    hecho: (copias: number) => `Backup saved and verified. Copies in the folder: ${copias}.`,
    listaTitulo: 'Backups in the folder',
    vacia: 'There are no backups in this folder.',
    verificar: 'Verify',
    restaurar: 'Restore…',
    verificado: 'The backup opens with that passphrase and is intact.',
    pideFrase: 'Type the passphrase to verify or restore.',
  },
  /** Resultado de importar o exportar un perfil (D26). */
  perfiles: {
    pantalla: {
      titulo: 'Backup and profiles',
      descripcion:
        'A profile takes your environment to another computer: sites, versions, instances, templates and settings. It never carries keys, tokens or passwords.',
      aislado: {
        titulo: 'Test folder',
        texto: (ruta: string) =>
          `WolfCore Dev is using a test data folder (${ruta}). Nothing you do here touches your real folder or your computer: the hosts file is not written and no certificates are installed.`,
      },
      exportar: {
        titulo: 'Export the environment',
        texto:
          'Saves a .wolfperfil file with your sites, versions, instances, templates and settings.',
        bases: 'Include the databases',
        basesAyuda: 'Full dumps (with your customers’ data) travel encrypted with the passphrase.',
        ca: 'Include the certificate authority (CA)',
        caAyuda: 'It is encrypted with the passphrase. Import it only on a computer of yours.',
        certificados: 'Include the sites’ certificates',
        certificadosAyuda: 'They only travel together with the CA, encrypted with it.',
        frase: 'Passphrase',
        fraseRepetir: 'Repeat the passphrase',
        fraseAyuda: (minimo: number) =>
          `At least ${minimo} characters. Without it the databases and the CA cannot be recovered, and it is not stored anywhere.`,
        problemas: {
          frase_corta: (minimo: number) => `The passphrase must be at least ${minimo} characters.`,
          frase_distinta: 'The two passphrases do not match.',
          certificados_sin_ca: 'Certificates only travel together with the CA.',
        },
        exportar: 'Export profile…',
        nota: 'A profile never carries keys, tokens or passwords, nor snapshots, the trash, backups or the data folder.',
        listo: 'Profile exported',
        guardado: (archivo: string, tamano: string) => `Saved to ${archivo} (${tamano}).`,
      },
      importar: {
        titulo: 'Import a profile',
        texto:
          'Choose a .wolfperfil file. Before anything changes you will see everything that is replaced, removed or left pending, and a copy of what is replaced is saved.',
        boton: 'Import profile…',
      },
      instantaneas: {
        titulo: 'Environment snapshots',
        texto:
          'Before updating PHP or Nginx and before importing a profile, WolfCore Dev saves a copy of your configuration, Nginx and the php.ini files, without keys or data and only for you. The 10 latest are kept.',
        compartidas:
          'The 10 are shared among all reasons: taking a new one replaces the oldest, manual ones included.',
        tomar: 'Take one now',
        tomada: 'Snapshot saved.',
        sinNada: 'There is nothing to copy yet.',
        vacia: 'There are no snapshots yet.',
        motivos: {
          actualizar: 'Before updating',
          'importar-perfil': 'Before importing a profile',
          'limpiar-versiones': 'Before cleaning up versions',
          manual: 'Manual',
        },
      },
    },
    reasignar: {
      titulo: 'Site folders',
      texto:
        'These folders come from the other computer. Find where they are on this one, or import the site as pending: it stays without a folder until you choose one.',
      sitio: 'Site',
      origen: 'Folder in the profile',
      destino: 'Folder on this computer',
      existe: 'Exists',
      noExiste: 'Does not exist on this computer',
      buscar: 'Find folder…',
      cambiar: 'Change',
      comoPendiente: 'Import anyway as pending',
      prefijo: (viejo: string, nuevo: string) =>
        `Use the same change for the others (${viejo} → ${nuevo})`,
      omitido: 'It will not be imported',
    },
    asistente: {
      titulo: 'Import a profile',
      pasos: {
        archivo: 'File',
        revisar: 'Review',
        confirmar: 'Confirm',
        resultado: 'Result',
      },
      archivo: {
        texto:
          'Choose the .wolfperfil file. Nothing changes yet: first you will see what is going to be replaced, removed or left pending.',
        elegir: 'Choose file…',
        cambiar: 'Choose another',
        ninguno: 'No file chosen',
        leyendo: 'Reading the profile…',
        error: 'The profile could not be read',
      },
      origen: (fecha: string, sistema: string) => `Created on ${fecha} on ${sistema}.`,
      ignoradas: (n: number) =>
        `${n} entries in the file are not part of a profile and are ignored.`,
      reemplaza: {
        titulo: 'What is replaced',
        ninguno: 'There is no data in this folder: the import goes onto a clean installation.',
        copia:
          'Before replacing, it is copied to respaldos/pre-perfil-… and an environment snapshot is taken; every database that is replaced has its own snapshot. The data folder is never deleted.',
        config: 'The configuration (config.json)',
        sitio: (id: string) => `The site ${id}`,
        base: (instancia: string, base: string) => `The database ${base} (${instancia})`,
        plantilla: (id: string) => `The template ${id}`,
        ca: 'The certificate authority (CA) of this computer',
      },
      versiones: {
        titulo: 'Versions',
        ninguna: 'The profile has no versions.',
        instalada: 'Already installed',
        descargar: 'Will be downloaded with its fingerprint verified',
        pendienteDebil: 'Pending: no strong fingerprint, install it by hand',
        sustituida: (v: string) =>
          `It is no longer in the catalog: ${v} will be installed instead.`,
        pendienteFuera: 'Pending: it is no longer in the catalog',
        huellas: {
          fuerte: 'SHA-256 or SHA-512 fingerprint',
          firmada: 'Signed',
          debil: 'Weak fingerprint',
          ninguna: 'No fingerprint',
        },
        descargas: (n: number) =>
          `${n} versions will be downloaded from official sites, each with its fingerprint or signature verified.`,
      },
      instancias: {
        titulo: 'Database instances',
        existente: 'Already exists: kept with its port and version',
        nueva: (puerto: number) => `Created with new credentials on port ${puerto}`,
        reasignada: (de: number, a: number) => `Port ${de} is busy: it will use ${a}`,
      },
      bases: {
        titulo: 'Databases',
        ninguna: 'The profile has no databases.',
        texto:
          'They are restored with a user limited to each database and only with allowed statements. Existing ones are backed up first.',
        omitir: 'Import without the databases',
      },
      plantillas: {
        titulo: 'Templates',
        existe: 'Already exists: replaced',
        nueva: 'New',
      },
      workspaces: {
        titulo: 'Workspaces',
        texto:
          'They only carry references to databases and services (project processes do not travel). They are checked against what exists here and never start on their own.',
        existe: 'You already have one with that id: yours is kept',
        nuevo: 'New',
        elementos: (n: number) => (n === 1 ? '1 item' : `${n} items`),
        invalidos: (n: number) => `${n} in the profile are not valid and will not be imported.`,
      },
      quitado: {
        titulo: 'What is not taken from the configuration',
        texto:
          'This data folder is clean: anything in the profile that points outside this computer is not taken.',
      },
      puertos: {
        titulo: 'Busy ports',
        texto: (lista: string) =>
          `These ports from the profile are already used by another program on this computer: ${lista}. Change them from Services after importing.`,
      },
      ca: {
        titulo: 'Certificate authority (CA)',
        texto:
          'The profile carries an encrypted CA. Import it only if it is yours: this computer would accept the certificates it signs.',
        huella: 'SHA-256 fingerprint of the profile’s CA',
        comparar: 'Compare it with the one on your original computer before accepting it.',
        importar: 'Import the profile’s CA',
        noImportar:
          'If you do not import it, this computer uses its current CA or creates a new one.',
        ajena: 'This CA has name constraints that are not WolfCore Dev’s: it cannot be imported.',
        sinRestricciones:
          'This CA has no name constraints: it can sign certificates for any website, banks and email included. Import it only if it is yours and the fingerprint matches.',
        aceptarSin: 'I understand the risk: it is my CA and the fingerprint matches',
        reemplazaLocal:
          'This computer already has a CA. Importing the profile’s replaces it (a copy stays in the previous backup).',
        reemplazar: 'Replace this computer’s CA',
        noSeInstala: 'The CA is not installed by itself in the system certificate store.',
      },
      frase: {
        titulo: 'Profile passphrase',
        texto:
          'The profile carries encrypted databases or CA. Type the passphrase you chose when exporting it.',
        campo: 'Passphrase',
        omitirBases: 'Import without the databases',
        nota: 'The passphrase is only used in this window: it is not stored and it is erased when finished or closed.',
      },
      env: {
        titulo: 'Project connection',
        texto:
          'Mark the projects whose .env should point to a new user of its own for their database (with a prior copy of the .env). The others are not touched and are reported.',
      },
      confirmar: {
        titulo: 'Confirm the import',
        resumen: (sitios: number, versiones: number, bases: number) =>
          `${sitios} sites, ${versiones} versions and ${bases} databases will be imported.`,
        importar: 'Import',
        revisar: 'Review',
        volver: 'Back',
        bloqueos: {
          sitios_sin_carpeta:
            'Choose the folder of each site or mark it to be imported as pending.',
          frase_requerida: 'Type the profile passphrase or import without the databases.',
          ca_ajena: 'The profile’s CA cannot be imported.',
          ca_sin_restricciones:
            'Confirm separately that you want to import a CA without restrictions.',
          reemplazar_ca: 'Confirm separately that you want to replace this computer’s CA.',
        },
      },
      progreso:
        'Importing the profile… Do not close the window: with databases or downloads it can take a while.',
      fases: {
        copia: 'Copying what is replaced',
        versiones: 'Installing versions',
        configuracion: 'Saving the configuration and sites',
        plantillas: 'Copying templates',
        ca: 'Preparing the CA and certificates',
        bases: 'Restoring databases',
        env: 'Rewriting the .env files',
      },
      avance: (paso: number, de: number) => `Step ${paso} of ${de}`,
      resultado: {
        titulo: 'Import result',
        resumen: (importados: number, pendientes: number, omitidos: number, errores: number) =>
          `${importados} imported, ${pendientes} pending, ${omitidos} skipped and ${errores} with errors.`,
        respaldo: (ruta: string) => `Copy of what was replaced: ${ruta}`,
        pendientes: 'What was left pending can be completed by hand.',
        error: 'The profile could not be imported',
        secciones: {
          sitios: 'Sites',
          versiones: 'Versions',
          instancias: 'Instances',
          bases: 'Databases',
          plantillas: 'Templates',
          workspaces: 'Workspaces',
          env: '.env files',
          ca: 'CA',
        },
        estados: {
          importado: 'Imported',
          pendiente: 'Pending',
          omitido: 'Skipped',
          error: 'Error',
          instalada: 'Installed',
          ya_instalada: 'Already there',
          creada: 'Created',
          existente: 'Already existed',
          puerto_reasignado: 'Port reassigned',
          reescrito: 'Rewritten',
          sin_marcar: 'Not marked',
        },
        ca: {
          importada: 'CA imported',
          nueva: 'New CA generated',
          sin_cambios: 'The CA did not change',
        },
        quitarCa: {
          boton: 'Remove the previous CA…',
          titulo: 'Remove the previous CA from trust',
          texto:
            'The CA this computer had before will be removed from the system certificate store. Windows may ask for confirmation. The new CA is not installed by itself.',
          si: 'Remove',
          hecho: 'Previous CA removed from trust.',
        },
        descartadosWorkspace: (lista: string) => `Does not exist here and was removed: ${lista}`,
        workspacesInvalidos: (n: number) => `${n} invalid workspaces were not imported.`,
        sustituida: (v: string) => `${v} was installed instead of the profile's version.`,
        puerto: (de: number, a: number) => `Port ${de} → ${a}`,
        copiaEnv: (ruta: string) => `.env copy: ${ruta}`,
      },
    },
    /** Aviso fuerte de la vista previa: la CA del perfil no tiene restricciones de nombre. */
    caSinRestricciones:
      'This CA can sign any website; import it only if it is yours, compare the fingerprint.',
    motivos: {
      procesos_quitados: 'Its processes (commands from another computer) were not imported.',
      subdominios_quitados:
        'Its subdomains do not travel in a profile: turn them on again on its card (you will be asked to confirm the hosts file).',
      bajo_demanda_quitado:
        'Its on-demand start does not travel in a profile: set it up again on its card.',
      tareas_quitadas:
        'Its scheduled tasks (commands from another computer) were not imported. Create them again or adopt them from wolfcore.yml.',
      tunel_con_nombre: 'Its named tunnel does not travel: it goes back to the quick tunnel.',
      php_ini: 'Some php.ini settings were not imported.',
      xdebug: 'Its Xdebug setting was not valid and was removed.',
      nginx_desactivado: 'Its Nginx rules are saved but not applied: review them in the editor.',
      carpeta_no_existe: 'Its folder does not exist on this computer: find it.',
      correo_sin_proveedor: 'Its SMTP provider was not imported: it uses the mail catcher.',
      sitio_invalido: 'The site is not valid.',
      dominio_invalido: 'Its domain is not valid (it must end in .test).',
      ruta_protegida: 'Its folder is a system or WolfCore Dev folder: not imported.',
      dominio_en_uso: 'Another site on this computer already uses that domain.',
      sitio_repetido: 'The site is repeated in the profile.',
      no_disponible: 'That version is no longer in the catalog.',
      version_sustituida:
        'That version is no longer in the catalog: the newest one of the same minor version (for example, 8.3) was installed.',
      huella_debil: 'That version has no strong checksum: install it by hand from Versions.',
      tope_descargas:
        'Not downloaded to avoid too many downloads at once: install it from Versions.',
      instancia_pendiente: 'Its instance is pending.',
      motor_no_soportado: 'That engine is not imported from a profile.',
      version_pendiente: 'Its engine version is pending.',
      danada: 'Its files in the profile are damaged.',
      bases_omitidas: 'Imported without the databases.',
      instancia_apagada: 'Its instance could not be started.',
      sin_copia_previa: 'The previous snapshot could not be taken: the database was not replaced.',
      sin_base: 'Its .env does not point to a local database.',
      base_no_resuelta: 'Could not tell which instance its database belongs to.',
      error_inesperado: 'Something failed.',
    },
    avisos: {
      ca_reemplazada:
        "This computer's previous CA is still in the system trust store and is no longer used. You can remove it from here.",
      instancia_no_incluida: p11cEn.ui.respaldo.instanciaNoIncluida,
      base_no_incluida: 'The database {base} ({instancia}) was not included.',
      sin_ca: 'There is no CA on this computer: the profile goes without it.',
      ca_no_importada:
        "The profile's CA was not imported: this computer's CA or a new one is used.",
      certificados: 'The certificates could not be prepared: {detalle}',
      aplicar: 'The imported sites were not fully applied (Nginx: {nginx}; hosts: {hosts}).',
    },
    quitado: {
      ia: 'AI provider {id}: it uses its own URL.',
      smtp: 'SMTP provider {id}: its host is not a known provider or its user is missing.',
      puerto: 'Port of {id}: out of range, back to the default.',
      carpeta_vigilada: 'The watched folder belongs to another computer.',
    },
  },

  inspectorHttp: {
    intro:
      'Receive webhooks and test requests at an address on this computer and see them instantly. Everything stays in memory: nothing is written to disk unless you export it.',
    control: 'Inspector controls',
    escuchando: 'Listening on this computer only (127.0.0.1)',
    detenido: 'Stopped',
    puerto: 'Port',
    puertoAuto: 'Automatic',
    iniciar: 'Start',
    detener: 'Stop',
    urlCubo: 'Send to',
    copiarUrl: 'Copy address',
    tunelActivo: 'Exposed on the internet:',
    tunel: 'Expose with a tunnel',
    respuestaBoton: (codigo: number) => `Response: ${codigo}`,
    exportar: 'Export',
    exportarJson: 'JSON',
    exportarHar: 'HAR (browser dev tools)',
    exportado: 'File saved. Sensitive headers are hidden.',
    limpiar: 'Clear',
    recuento: (n: number, tam: string) => `${n} ${n === 1 ? 'request' : 'requests'} · ${tam}`,
    tope: 'Up to 200 requests or 20 MB are kept (the oldest go first) and 1 MB of body per request. It stops when you close the tool or the app.',
    vacioTitulo: 'Nothing has arrived yet',
    vacioTextoActivo: 'Send a request to the address above: it will show up here instantly.',
    vacioTextoApagado: 'Press “Start” to receive requests at a local address.',
    ejemplo: 'Try it from a terminal',
    lista: 'Received requests',
    detalle: 'Request details',
    seleccione: 'Choose a request to see its details.',
    desde: (ip: string, hora: string) => `from ${ip} · ${hora}`,
    copiarCurl: 'Copy as cURL',
    curlCopiado: 'cURL copied; sensitive values are shown as <secreto>.',
    curlConSecretos: 'cURL copied with the sensitive values you revealed.',
    pestanas: {
      cuerpo: 'Body',
      cabeceras: 'Headers',
      consulta: 'Query',
      firma: 'Signature',
      reenviar: 'Replay',
    },
    sinCuerpo: 'The request has no body.',
    sinConsulta: 'The request has no query parameters.',
    verComo: 'View as',
    vistas: { json: 'JSON', form: 'Form', texto: 'Text', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Body truncated: the first MB of ${tam} was kept.`,
    hexRecortado: (tam: string) => `Showing the first ${tam}.`,
    oculta: 'Hidden because it is sensitive',
    mostrar: 'Show',
    ocultar: 'Hide',
    firma: {
      esquema: 'Signature provider',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'Header with the signature',
      secreto: 'Webhook secret',
      verificar: 'Verify',
      ayuda:
        'GitHub signs in X-Hub-Signature-256 and Stripe in Stripe-Signature. The secret is only used for this check: it is not saved or logged.',
      ok: 'Valid signature: the body was not altered and was sent by someone who knows the secret.',
      noCoincide: 'The signature does not match that secret.',
      sinCabecera: (c: string) => `The request does not have the ${c} header.`,
      truncado: 'Cannot check: the body is truncated.',
      formato: 'The signature header does not have the expected format.',
      antigua: (s: number) =>
        `The signed timestamp is ${s} s old: Stripe rejects those older than 300 s.`,
    },
    reenviarAyuda:
      'It is sent with the same method, headers and body to the URL you type (http and https only; 10 s at most).',
    incluirSensibles: (n: number) => `Include sensitive headers (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie and signatures will travel as is to the target URL: do this only if it is yours.',
    cabeceraNoValida: (n: string) =>
      `Invalid header: ${n}. The value only accepts Latin characters (no “€”, “✓” or emoji).`,
    noReenviable: 'This request cannot be replayed: its body is truncated or binary.',
    urlDestino: 'Target URL',
    urlDestinoEj: 'E.g. http://localhost:8000/webhook',
    reenviar: 'Replay',
    respuestaTitulo: 'Response for the sender',
    respuestaAyuda:
      'What the sender of the request receives: status code, headers and body (up to 64 KB).',
    codigo: 'Status code',
    cabeceras: 'Headers',
    cuerpo: 'Body',
    guardarRespuesta: 'Save response',
    respuestaGuardada: 'Response saved.',
    tuneles: {
      titulo: 'Webhook inspector',
      inactivo:
        'The inspector is not listening. Start it in Tools › HTTP client › Inspector and press “Expose with a tunnel” again.',
      texto: (p: number) =>
        `Listening on port ${p} of this computer. A tunnel gives it a public address to receive real webhooks from GitHub, Stripe or other services.`,
      puerto: 'Local port',
      publica: 'Public address',
      proveedor: 'Provider',
      abrir: 'Open tunnel',
      abriendo: 'Opening…',
      cerrar: 'Close tunnel',
      volver: 'Back to the inspector',
      detener: 'Stop inspector',
      nota: 'The tunnel closes when you stop the inspector or close the app.',
      confirmarTitulo: 'Expose the inspector on the internet?',
      confirmarTexto: (p: number) =>
        `Anyone with the address will be able to send requests to port ${p} of this computer and will get the configured response. Nothing else on the computer is exposed.`,
    },
  },
  registroSql: {
    boton: 'Query log',
    titulo: (nombre: string) => `Query log · ${nombre}`,
    descripcion:
      'Records every query the server receives so you can see live what your application does. It is a server-wide change and is only available on servers managed by WolfCore Dev.',
    cargando: 'Reading the log status…',
    estadoTitulo: 'Log status',
    estadoActivo: 'Logging every query',
    estadoApagado: 'Log off',
    apagaEn: (min: number) => `Turns itself off in ${min} min.`,
    fines: {
      usuario: 'You turned it off.',
      plazo: 'It turned itself off when the time ran out.',
      tope: 'It turned itself off when it reached the size limit.',
      arranque: 'It turned itself off: it had been left on from a previous session.',
      cierre: 'It was turned off when the app closed.',
    },
    noGestionada:
      'This server is not managed by WolfCore Dev: turning on its log would change another program’s settings, so it is not offered here.',
    avisoSensible:
      'The log stores every query with its values (emails, hashed passwords, personal data) and grows fast: use it only while you need it. It turns itself off, has a size limit and is kept in the WolfCore Dev logs folder.',
    avisoSinValores:
      'This server has databases with real data: queries are shown without their values. The log turns itself off and has a size limit.',
    minutos: 'Turn off after (min)',
    activar: 'Turn on log',
    desactivar: 'Turn off log',
    borrar: 'Delete log',
    tamano: (actual: string, tope: string) => `File: ${actual} of ${tope} at most`,
    confirmarTitulo: 'Change the log for the whole server?',
    confirmarBorrarTitulo: 'Delete the log file?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} will record every query on all its databases for ${min} min; then it will turn itself off.`,
    confirmarDesactivar: (nombre: string) => `${nombre} will stop recording queries.`,
    confirmarBorrar: 'The file with the recorded queries will be deleted. This cannot be undone.',
    confirmarBorrarPg:
      'In PostgreSQL the queries go to the service’s own log: it will be emptied entirely, including its startup messages. This cannot be undone.',
    confirmarBoton: 'Yes, change',
    activado: 'Log turned on.',
    desactivado: 'Log turned off.',
    borrado: 'Log file deleted.',
    filtroTexto: 'Filter by text',
    filtroBase: 'Database',
    filtroTipo: 'Statement type',
    umbral: 'Slow from (ms)',
    pausar: 'Pause',
    seguir: 'Resume',
    limpiarVista: 'Clear view',
    sinDuracion:
      'MySQL and MariaDB do not record the duration in this log: for slow queries, use Slow queries.',
    sinCoincidencias: 'No query matches the filter',
    vacioTitulo: 'No queries yet',
    vacioActivo: 'Use your application: queries will show up here within seconds.',
    vacioApagado: 'Turn on the log to see queries live.',
    columnas: { hora: 'Time', base: 'Database', tipo: 'Type', duracion: 'Duration', sql: 'SQL' },
    tipos: {
      select: 'Read',
      insert: 'Insert',
      update: 'Update',
      delete: 'Delete',
      ddl: 'Schema',
      transaccion: 'Transaction',
      otra: 'Other',
    },
    lenta: 'Slow',
    sqlOculto: 'SQL hidden (cannot be shown without values)',
  },
  consultasLentas: {
    boton: 'Slow queries',
    titulo: (motor: string) => `Slow queries on ${motor}`,
    descripcion:
      'The queries that take longer than the time you choose, from the slowest to the fastest.',
    cargando: 'Loading slow queries…',
    estadoTitulo: 'Log status',
    estadoActivo: (s: string) => `Logging is on: queries over ${s} s are recorded.`,
    estadoApagado: 'Logging is off.',
    noGestionada:
      'WolfCore Dev does not manage this server (for example, one started by another program): you can only view it here, not change it.',
    umbral: 'Record queries over (seconds)',
    activar: 'Turn logging on',
    aplicarUmbral: 'Change the time',
    desactivar: 'Turn logging off',
    actualizar: 'Read the log again',
    confirmarTitulo: 'Change slow query logging',
    confirmarActivar: (motor: string, s: string) =>
      `Logging will be turned on for the whole ${motor} server (queries over ${s} s) and saved in its configuration. It affects all of its databases.`,
    confirmarDesactivar: (motor: string) =>
      `Logging will be turned off for the whole ${motor} server and saved in its configuration. What was already recorded is kept.`,
    confirmarBoton: 'Confirm the change',
    cancelar: 'Cancel',
    activado: 'Slow query logging turned on',
    desactivado: 'Slow query logging turned off',
    privacidad:
      'The SQL is shown with its values replaced by “?”, because it can contain real customer data. None of this leaves this computer or is written to the application logs.',
    columnas: {
      duracion: 'Duration',
      filas: 'Rows examined',
      base: 'Database',
      fecha: 'Date',
      sql: 'Query',
      acciones: 'Actions',
    },
    sinBase: 'Not attributed',
    verLiteral: 'Show literal',
    ocultarLiteral: 'Hide literal',
    literalAviso: 'SQL as is, with its values',
    sqlOculto: 'SQL hidden',
    sqlOcultoAyuda:
      'This query cannot be shown without risking real data: this server has databases with real data or the query cannot be safely attributed to a database.',
    copiar: 'Copy',
    copiado: 'Query copied',
    truncado: (n: number) =>
      `At most the ${n} slowest queries from the tail of the log (the last 5 MB) are shown.`,
    vacioTitulo: 'No slow queries recorded yet',
    vacioTextoApagado:
      'Turn logging on and use your sites: queries that take longer than the chosen time will appear here.',
    vacioTextoActivo:
      'So far no query went over the chosen time. Use your sites and read the log again.',
  },
  esquemaBd: {
    boton: 'View schema',
    titulo: (base: string) => `Schema of ${base}`,
    descripcion:
      'Read only: tables, columns, keys and relations. No data from your tables is read.',
    cargando: 'Reading the schema…',
    error: 'The database schema could not be read.',
    reintentar: 'Try again',
    buscar: 'Search for a table',
    tablas: (n: number) => plural(n, 'table', 'tables'),
    vista: 'view',
    truncado: (n: number) => `The list was cut to ${n} tables: the database has more.`,
    sinResultados: 'No table matches the search.',
    elegir: 'Choose a table from the list to see its columns, keys and relations.',
    columnas: 'Columns',
    indices: 'Indexes',
    sinIndices: 'This table has no indexes.',
    relaciones: 'Relations',
    sinRelaciones: 'This table has no relations with others.',
    salientes: 'References',
    entrantes: 'Referenced by',
    alBorrar: 'On delete:',
    alActualizar: 'On update:',
    irA: (tabla: string) => `Go to table ${tabla}`,
    col: { nombre: 'Column', tipo: 'Type', nulo: 'Nullable', defecto: 'Default', clave: 'Key' },
    si: 'Yes',
    no: 'No',
    pk: 'PK',
    unico: 'unique',
    vacioTitulo: 'This database has no tables',
    vacioTexto:
      'When you create tables (for example, with your project migrations) they will appear here.',
    volverAlDiagrama: 'Back to the diagram',
  },
  diagramaBd: {
    boton: 'View diagram',
    titulo: (base: string) => `Diagram of ${base}`,
    descripcion:
      'Read-only: tables, keys and relationships drawn with zoom and drag. No data from your tables is read.',
    ayuda:
      'Drag the background to move around and use the mouse wheel to zoom in or out. Click a table to highlight its relationships.',
    calculando: 'Calculating the diagram…',
    error: 'The database diagram could not be drawn.',
    recortado: (mostradas: number, total: number) =>
      `Showing ${mostradas} of ${total} tables: the ones closest to the chosen one. Choose another table to see it with its relationships.`,
    fueraDeVista: (n: number) => `Relationships with tables out of view: ${n}`,
    enfocar: 'Focus table',
    buscar: 'Search for a table…',
    acercar: 'Zoom in',
    alejar: 'Zoom out',
    ajustar: 'Fit to window',
    lienzo: 'Diagram of the database tables and their relationships',
    tabla: (nombre: string, columnas: number) => `Table ${nombre} (${columnas} columns)`,
    otrasColumnas: (n: number) => `Other columns: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: primary key. FK: foreign key. Each line joins a field to the field it points to; 1:N means one row of the target table can have many related rows, and 1:1 means only one.',
    esquema: 'Schema',
    todosEsquemas: 'All schemas',
    exportarSvg: 'Export SVG',
    exportarPng: 'Export PNG',
    exportado: 'Diagram saved.',
    errorExportar: 'The diagram could not be exported.',
    topeAlcanzado: (n: number) =>
      `The limit of ${n} tables read was reached: the database has more and they do not appear in the diagram.`,
  },
  tarjetaProyecto: {
    detalles: 'Details',
    compartir: 'Share',
  },
  clienteHttpUi: {
    regionIdioma: 'Language by country (Accept-Language)',
    regionPlaceholder: 'Choose a country…',
    respuesta: 'Response',
  },
  guiaVideo: {
    noDisponible: 'This video is not available in this version.',
  },
  avisoPlegable: {
    verDetalles: 'Show details',
    ocultarDetalles: 'Hide details',
    tunelesRapidos: 'How quick tunnels work',
    seguridadBuzones: 'Notes on catchers and security',
    sinProveedores: 'No remote SMTP providers yet',
  },
  actualizaciones: {
    titulo: 'Updates',
    dialogoTitulo: 'A new version of WolfCore Dev is available',
    versiones: (actual: string, nueva: string) =>
      `Installed version: ${actual}. New version: ${nueva}.`,
    notas: 'What is new',
    smartscreen:
      'Windows may show a SmartScreen warning because WolfCore Dev is not yet signed with a code-signing certificate. The download is verified with a checksum (sha512) before it is installed.',
    respaldoSinBases:
      'Before installing, a backup of your settings is saved. It does not include the databases or the passwords: make your own database backup if you need one. Nothing is installed without your confirmation.',
    masTarde: 'Later',
    omitir: 'Skip this version',
    actualizarAhora: 'Update now',
    instalar: 'Install and restart',
    descargando: (porcentaje: number) => `Downloading… ${porcentaje}%`,
    lista:
      'The update is downloaded and verified. When you install it, WolfCore Dev closes, installs without a setup wizard (Windows may ask for administrator permission) and opens again by itself.',
    ajustes: {
      sinClave:
        'Updates are turned off: this version has no publishing key configured, so it cannot check that a new version is authentic. You can see the versions published on GitHub and install them by hand.',
      abrirPagina: 'Open the releases page',
      reportar: 'Report a problem or request a feature',
      descripcion:
        'WolfCore Dev only looks for new versions among those officially published on GitHub, and never installs one without your confirmation.',
      buscarAlAbrir: 'Check for updates on startup',
      buscarAhora: 'Check now',
      alDia: 'WolfCore Dev is up to date.',
      ultima: (fecha: string) => `Last checked: ${fecha}`,
      nunca: 'It has not been checked yet.',
      omitida: (version: string) => `Skipped version: ${version}`,
      volverAvisar: 'Notify me again',
    },
  },
  ayuda: {
    descripcion: 'The WolfCore Dev manual, searchable. Press F1 on any screen to open its chapter.',
    buscar: 'Search the manual… (e.g. “change the port”, “create a database”)',
    capitulos: 'Chapters',
    resultados: (n: number) => (n === 1 ? '1 result' : `${n} results`),
    sinResultados: (q: string) =>
      `We found nothing for “${q}” in the manual. Try other words or ask Zen-Pas.`,
    preguntarLobo: 'Ask Zen-Pas',
    soloEspanol: 'The manual is only available in Spanish for now.',
    exportar: {
      boton: 'Export',
      capituloPdf: 'This chapter as PDF',
      capituloWord: 'This chapter as Word (.docx)',
      completoPdf: 'Full manual as PDF',
      completoWord: 'Full manual as Word (.docx)',
      preparando: 'Preparing the document…',
      hecho: 'Document saved',
    },
    masEnManual: 'More in the manual →',
    capituloNoExiste: 'That chapter does not exist. Choose one from the list.',
    grupoManual: 'Manual',
  },
  selectorModelo: {
    vision: 'vision',
    grupoCombos: 'Combos (several providers with backup)',
    comboEtiqueta: 'Combo',
    etiqueta: 'Model',
    automatico: 'Automatic (first available local model)',
    grupoLocal: 'On this computer',
    grupoNube: 'Cloud (the question leaves the computer)',
    nubeEtiqueta: 'Cloud',
    local: 'local',
    nube: 'cloud',
    usando: 'Using: {modelo} ({donde})',
    ollamaApagado: 'Ollama is not running.',
    encender: 'Turn it on? (AI › Local)',
    sinModelos: 'There are no local models installed.',
    instalar: 'Install one? (AI › Local)',
    buscar: 'Search again',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev manages your local development environment on Windows: services, .test sites with HTTPS, databases, tunnels, tools and AI, all from a single app.',
    licenciaPrograma: 'WolfCore Dev is distributed under the MIT license.',
    notasTitulo: (v: string) => `What's new in version ${v}`,
    sinNotas: 'This version has no notes.',
    anteriores: 'Earlier versions',
    creditosTitulo: 'Credits and third-party licenses',
    creditosTexto:
      "WolfCore Dev builds on free software. This list is generated from the production dependencies that ship in the app, with each one's license.",
    verLicencias: (n: number) => `Show all ${n} dependencies`,
    ocultarLicencias: 'Hide the list',
    buscarLicencia: 'Search a dependency…',
    sinCoincidencias: 'No matches.',
    abrirManual: 'Open the manual',
    abrirRepositorio: 'Repository and releases',
  },
  capacidadesModelo: {
    aria: 'Model capabilities',
    detalle: 'Family, size, quantization and context according to Ollama',
    segunOllama: 'Reported by Ollama.',
    estimada: 'Estimated from the model name: Ollama does not confirm it.',
    contexto: (n: string) => `${n} context`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Vision',
      audio: 'Audio',
      herramientas: 'Tools',
      codigo: 'Code',
      razonamiento: 'Reasoning',
      embeddings: 'Embeddings',
      contextoLargo: 'Long context',
    },
    descripciones: {
      vision: 'understands images',
      audio: 'understands audio',
      herramientas: 'can call tools (functions) in your app',
      codigo: 'built for programming and code completion',
      razonamiento: 'reasons step by step before answering',
      embeddings: 'turns text into vectors for search; not for chatting',
      contextoLargo: 'accepts long texts in one go',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? 'Tokens per day and provider' : 'Estimated cost per day and provider',
    metrica: 'Show',
    tokens: 'Tokens',
    coste: 'Cost',
    unidadTokens: 'tokens',
    dias90: '90 days',
    totalPeriodo: (tokens: string, coste: string) =>
      `In this period: ${tokens} · ${coste} estimated`,
    otros: 'Others',
    sinUso: 'No requests this day',
    solicitudes: (n: number) => (n === 1 ? '1 request' : `${n} requests`),
    vacioTitulo: 'No usage in this period',
    cargando: 'Loading usage history…',
  },
  panelDisco: {
    limpiezaCompleta: 'More cleanup options',
    buscando: 'Looking for what can be cleaned…',
    nada: 'There is nothing safe to clean right now.',
    recientes: 'Temporary files newer than 24 hours and anything in use are left alone.',
    limpiarX: (x: string) => `Clean ${x}`,
    todoEnUso: 'Nothing was freed: the files are in use. Close those programs and try again.',
    soloPapelera: 'Everything went to the Recycle Bin: the space returns when you empty it.',
    ahoraLibres: (x: string) => `Now ${x} free.`,
    usados: (u: string, t: string) => `${u} used of ${t}`,
  },
  chat: {
    pestana: 'Chat',
    lista: 'Conversations',
    nueva: 'New conversation',
    listaVacia: 'There are no conversations yet. Write your first message.',
    sinTitulo: 'Untitled conversation',
    renombrar: 'Rename',
    renombrarTitulo: 'Conversation name',
    borrar: 'Delete',
    borrarTitulo: 'Delete this conversation?',
    borrarTexto: '“{titulo}” will be deleted from this computer. This cannot be undone.',
    borrarTodo: 'Delete all',
    borrarTodoTitulo: 'Delete the whole Chat history?',
    borrarTodoTexto: 'All conversations will be deleted from this computer. This cannot be undone.',
    cancelar: 'Cancel',
    cerrar: 'Close',
    exportar: 'Export to .md',
    exportado: 'Conversation exported.',
    exportadoEl: 'Exported from WolfCore Dev on',
    con: 'with',
    usted: 'You',
    modelo: 'Model',
    sinAcceso:
      'This chat cannot see your program, projects or files: only what you type, paste or attach here. It can create files and documents, and prepare reminders or notes that you confirm.',
    vacioTitulo: 'Talk about anything',
    vacioTexto:
      'Choose a model above and write your message. You can paste text or attach a document (PDF, Word, Excel, text or code) and, with a vision model, an image.',
    sug1: 'Explain a concept with a simple example',
    sug2: 'Help me write a formal email',
    sug3: 'Review and improve this text:',
    sug4: 'Give me ideas for a small project',
    escribir: 'Write your message…',
    enviar: 'Send',
    detener: 'Stop',
    reintentar: 'Retry',
    copiar: 'Copy',
    copiado: 'Copied',
    copiarCodigo: 'Copy the code',
    codigo: 'code',
    atajo: 'Enter sends · Shift+Enter adds a line break',
    pensando: 'Thinking…',
    razonamiento: 'Model reasoning',
    incompleta: 'The reply stopped before it finished.',
    cortada: 'The reply was cut off by the provider’s length limit.',
    respondioRespaldo: 'The combo’s backup replied.',
    enEsteEquipo: 'On this computer',
    saleDelEquipo: 'Cloud: the text leaves this computer',
    adjuntar: 'Attach image',
    sinVision:
      'This model does not support images. Choose one with vision (the “vision” label) to attach them.',
    imagenTipo: 'Only PNG, JPEG, WebP or GIF images are accepted.',
    imagenTamano: 'The image is larger than {mb} MB.',
    imagenMaximo: 'Up to {n} images are allowed per message.',
    imagenesMax: 'Up to {n} images of {mb} each (PNG, JPEG, WebP or GIF).',
    imagenesEnviadas: 'Images sent: {n} (not saved in the history).',
    quitarImagen: 'Remove image',
    secretosTitulo: 'Your message seems to contain keys or secrets',
    secretosTexto:
      'What leaves your computer cannot be taken back. You can remove it from the message before sending, or send it as is knowingly.',
    secretosNota:
      'It may be a false positive (for example, a long identifier). The history never stores keys: they are masked when saved.',
    secretoClave: 'Key or token',
    secretoRotulado: 'Password or secret value',
    secretoPrivada: 'Private key',
    secretoOpaca: 'Suspicious long string',
    secretoLargo: '{n} characters',
    quitarYEnviar: 'Remove and send',
    enviarAsi: 'Send as is',
    nubeTitulo: 'This message will leave your computer',
    nubeTexto:
      'What you write in this chat (and any images) will be sent over the internet to {proveedores}. The provider may keep it and its use may cost money depending on your plan. If you do not want that, choose a local model.',
    nubeNota: 'You are asked only once per provider. You can revoke the notice at any time.',
    nubeAceptar: 'I understand, continue',
    nubeRevocar: 'Revoke cloud notice',
  },
  grabadora: {
    vista: {
      titulo: 'Recording finished',
      recuperada:
        'This recording is left over from a previous session that closed before finishing.',
      topeDuracion: 'It stopped at the duration limit.',
      topeTamano: 'It stopped at the size limit.',
      cortadaPorError: 'It was cut short by an error; what was recorded up to then was kept.',
      reproductor: 'Recording player',
      sinVideo: 'The video could not be loaded.',
      duracion: 'Duration',
      tamano: 'Size',
      formato: 'Format',
      guardadaEn: 'Saved to',
      rutaCopiada: 'Path copied.',
      errorAccion:
        'It could not be completed. If you were saving, choose another name or folder and check the free space.',
      confirmarDescartar: 'Discard the recording? It is deleted and cannot be recovered.',
      descartarSi: 'Yes, discard',
      no: 'No',
      guardar: 'Save as…',
      copiarRuta: 'Copy the path',
      abrirCarpeta: 'Open the folder',
      descartar: 'Discard',
      cerrar: 'Close',
      formatoNota:
        'WebM opens in browsers and in VLC. Converting to MP4 needs ffmpeg, which is not in the WolfCore Dev catalog yet.',
    },
    titulo: 'Screen recording',
    empiezaEn: 'Starts in',
    enPausa: 'Paused',
    grabando: 'Recording',
    guardando: 'Saving…',
    preparando: 'Preparing…',
    pausar: 'Pause',
    reanudar: 'Resume',
    detener: 'Stop',
    cancelar: 'Cancel',
    atajo: 'Shortcut to stop',
    atajoOcupado: 'Another program uses the shortcut: use Stop',
    cercaDuracion: 'Near the duration limit',
    cercaTamano: 'Near the size limit',
    audioSistema: 'System audio',
    microfono: 'Microphone',
    pantalla: 'Screen',
    ventana: 'Window',
    area: 'Area',
  },
  iaUso: {
    titulo: 'AI usage history',
    descripcion:
      'Every request WolfCore Dev makes to a model: Zen-Pas, Chat, Telegram, tests and commit messages.',
    privacidad:
      'Kept only on this computer; it never includes the text of your questions or the answers, or any keys. Nothing leaves here.',
    periodo: 'Period',
    dias7: '7 days',
    dias30: '30 days',
    origen: 'Source',
    origenTodos: 'All sources',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Chat',
    origenTelegram: 'Telegram',
    origenCombo: 'Combo test',
    origenPrueba: 'Provider test',
    origenCommit: 'Commit message',
    actualizar: 'Refresh',
    exportar: 'Export CSV',
    borrar: 'Delete history',
    solicitudes: 'Requests',
    conError: 'With errors: {n}',
    tokens: 'Tokens',
    tokensEntrada: 'Input',
    tokensSalida: 'Output',
    tokensEstimados: 'Estimated (≈ 4 characters per token) in {n} requests',
    coste: 'Cost',
    costeEstimado: 'estimated',
    sinPrecioN: 'Not in the price table: {n} (not counted)',
    duracion: 'Average duration',
    vacio: 'There are no requests in this period yet.',
    graficaTitulo: 'Tokens per day',
    graficaAria: 'Chart of input and output tokens per day',
    graficaDia: '{dia}: {solicitudes} requests, {entrada} input and {salida} output',
    tablaTitulo: 'By provider and model',
    colProveedor: 'Provider',
    colModelo: 'Model',
    colSolicitudes: 'Requests',
    colErrores: 'Errors',
    colEntrada: 'Input',
    colSalida: 'Output',
    colCoste: 'Estimated cost',
    local: 'local',
    sinPrecio: 'no price',
    notaPrecios:
      'The cost is an estimate using a price table built into the app (date: {fecha}), in US dollars per million tokens. Prices can change and your account may have other rates: this is not an invoice. Local models cost 0.',
    retencion: 'Kept for {dias} days; older entries are deleted automatically.',
    borrarTitulo: 'Delete the AI usage history?',
    borrarTexto: 'All saved requests are deleted. This cannot be undone.',
    borrarConfirmar: 'Delete history',
    borrado: 'History deleted',
    exportado: 'CSV file saved',
    errorLeer: 'The AI usage history could not be read',
  },
  multimedia: {
    pestana: 'Voice',
    adjuntar: 'Attach image',
    sinVision: 'This model does not accept images: choose one with vision (“vision” tag).',
    imagenesSinVision:
      'The selected model does not accept images: choose one with vision or remove them to ask.',
    imagenTipo: 'That file is not a PNG, JPEG, WebP or GIF image.',
    imagenTamano: 'The image is larger than {mb} MB.',
    imagenMaximo: 'Up to {n} images per message.',
    imagenPixeles: 'The image has too many pixels (more than {mp} megapixels).',
    quitarImagen: 'Remove image',
    imagenAdjunta: 'Attached image',
    preguntaImagen: 'What does this image show and what does it mean in WolfCore Dev?',
    dictar: 'Dictate with the microphone',
    dictadoParar: 'Stop and transcribe',
    dictadoCancelar: 'Cancel dictation',
    grabando: 'Recording',
    transcribiendo: 'Transcribing…',
    muyCorto: 'The recording was too short.',
    sinMicrofono:
      'The microphone could not be used. Check that it is connected and that Windows allows desktop apps to use it.',
    configurarVoz: 'Set up in AI › Voice',
    motivos: {
      desactivado: 'Voice dictation is turned off in AI › Voice.',
      sinMotor:
        'The local transcription program is missing: install it in Tools › Speech to text or choose a provider in AI › Voice.',
      sinModeloLocal: 'A transcription model is missing: install one in Tools › Speech to text.',
      sinProveedor: 'Choose the transcription provider in AI › Voice.',
      proveedorSinAudio: 'The selected provider does not offer audio transcription.',
      sinModelo: 'Enter the provider’s transcription model in AI › Voice.',
      sinClave: 'The selected provider has no saved key: add it in AI › Cloud.',
      nubeSinAceptar: 'Accept in AI › Voice that the audio leaves your computer for that provider.',
      desconocido: 'Voice dictation could not be checked.',
    },
    leer: 'Read aloud',
    pausar: 'Pause',
    seguir: 'Resume',
    parar: 'Stop',
    bloqueCodigo: 'Code block',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'a path', clave: 'a key' },
    ajustes: {
      titulo: 'Voice',
      intro:
        'Dictate your questions to Zen-Pas and the Chat, and listen to the answers. Audio is never saved.',
      dictadoTitulo: 'Voice dictation',
      dictadoIntro:
        'How what you say into the microphone becomes text (also the Telegram bot’s voice notes).',
      viaLocal: 'On this computer',
      viaProveedor: 'With a provider',
      viaNinguna: 'Off',
      localExplica: 'whisper.cpp transcribes on your computer: the audio never leaves it.',
      faltaMotor:
        'The transcription program (whisper.cpp) is missing. It is installed, with its official checksum, in Tools › Speech to text.',
      faltaModelo: 'A transcription model is missing. Install one in Tools › Speech to text.',
      abrirVozATexto: 'Open Speech to text',
      modeloLocal: 'Model',
      automatico: 'Automatic (best installed)',
      proveedorExplica:
        'A provider from AI › Cloud that transcribes audio (OpenAI, Groq or another compatible one). If its address is not on this computer, the audio leaves it.',
      sinProveedores:
        'No provider transcribes audio. Add an OpenAI or compatible one (for example, Groq) in AI › Cloud.',
      proveedor: 'Provider',
      modelo: 'Transcription model',
      modeloEjemplo: 'e.g. whisper-1',
      nube: 'cloud',
      enEsteEquipo: 'on this computer',
      avisoNube:
        'With {proveedor}, the audio you dictate and the Telegram bot’s voice notes leave your computer for that service.',
      aceptoNube: 'I understand the audio leaves my computer',
      coste:
        'If the provider charges for transcription, each dictation appears in AI › Usage as “no price”: the app’s table has no per-minute audio prices.',
      idioma: 'Dictation language',
      idiomaApp: 'App language ({idioma})',
      idiomaAuto: 'Detect it',
      listo: 'Ready to dictate with {quien}.',
      guardar: 'Save',
      guardado: 'Voice settings saved',
      sinGuardar: 'There are unsaved changes.',
      lecturaTitulo: 'Read aloud',
      lecturaIntroNatural:
        'Answers are read with natural or system voices, offline. Code blocks are not read.',
      lecturaIntro: 'Answers are read with Windows voices, offline. Code blocks are not read.',
      lecturaAuto: 'Read answers automatically (Zen-Pas and Chat)',
      voz: 'Voice',
      vocesNaturales: 'Natural voices',
      vocesSistema: 'System voices',
      descargarNaturales: 'Download natural voices',
      naturalesAyuda:
        'Natural voices are generated on this computer and sound much better than system voices. If none is installed, the system voice is used.',
      vozAutomatica: 'Automatic (app language)',
      probar: 'Try the voice',
      muestra: 'Hello, I am Zen-Pas. This is how answers will sound.',
      sinVoces:
        'Windows has no voices for this language: the default one will be used. You can add voices in Settings › Time & language › Speech.',
      sinSintesis: 'This computer does not offer speech synthesis.',
      comoTranscribe: 'How it is transcribed',
      agregarProveedor: 'Add provider',
      guardarSinProveedor: 'Add a provider to be able to save.',
      guardarSinModelo: 'Enter the model name to be able to save.',
      guardarSinAviso:
        'Tick that you understand the audio leaves your computer to be able to save.',
      agregarAyudaDictado:
        'OpenAI and Groq transcribe with Whisper: in “Add provider” choose OpenAI, or “Compatible” with the Groq template.',
      sinAudioEtiqueta: 'does not transcribe audio',
      sinAudioNota: 'These do not transcribe audio: {nombres}.',
      nubeLecturaTitulo: 'Voice from a provider (optional)',
      modeloVoz: 'Voice model',
      modeloVozEjemplo: 'e.g. gpt-4o-mini-tts',
      vozNube: 'Provider voice',
      vozNubeEjemplo: 'e.g. alloy',
      sinVozEtiqueta: 'no voices',
      sinVozNota: 'These do not offer voices: {nombres}.',
      avisoNubeLectura:
        'With {proveedor}, the text of the answers read aloud leaves your computer and goes to that service: answers from Zen-Pas and the Chat, even when a local model writes them, including text taken from attached documents. Paths and anything that looks like a key are not sent.',
      aceptoNubeLectura: 'I understand the text leaves my computer',
      costeLectura: 'If the provider charges for voices, each reading is recorded in AI › Usage.',
      guardarVozNube: 'Save provider voice',
      quitarVozNube: 'Remove provider voice',
      vozNubeGuardada: 'Provider voice saved',
      vozNubeQuitada: 'Provider voice removed: answers are read on this computer.',
      vocesNube: 'Voice from a provider',
      listoLectura: 'Ready to read with {quien}.',
      motivosLectura: {
        sinConfigurar: 'No provider voice: answers are read on this computer.',
        sinProveedor: 'The chosen provider no longer exists.',
        proveedorSinVoz: 'The chosen provider does not offer voices.',
        sinModelo: 'Enter the provider’s voice model.',
        sinVoz: 'Enter the provider’s voice.',
        sinClave: 'The chosen provider has no saved key: add it in AI › Cloud.',
        nubeSinAceptar: 'Accept that the text leaves your computer for that provider.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Drag the background to move and use the mouse wheel to zoom. Click a table (or search for it) to center it, highlight its relationships and see its details on the right.',
    cerrar: 'Close the panel',
    clavePrimaria: 'Primary key',
    claveForanea: (destino: string) => `Foreign key to ${destino}`,
    admiteNulo: 'nullable',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `default ${valor}`,
    referenciaA: 'References…',
    laReferencian: 'Referenced by…',
    ninguna: 'None.',
    verEnEsquema: 'View in Schema',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman has no machine',
    sinMaquina:
      'On Windows, Podman runs containers inside a lightweight virtual machine (WSL 2). This computer does not have one yet, which is why Podman does not respond.',
    avisoCrear:
      'The official Podman machine image is downloaded (about 1 GB) and created with WSL 2. If WSL is not installed, Podman will try to install it and Windows may ask for administrator permission or a restart.',
    crear: 'Create and start the Podman machine',
    confirmarCrearTitulo: 'Create the Podman machine?',
    confirmarCrear:
      'This runs “podman machine init --now” with Podman’s default settings. It can take several minutes and can be cancelled.',
    apagadaTitulo: (nombre: string) => `The Podman machine “${nombre}” is stopped`,
    apagada: 'While it is stopped, Podman cannot list or run containers.',
    encender: 'Start machine',
    encendida: 'Machine running',
    apagar: 'Stop machine',
    confirmarApagarTitulo: 'Stop the Podman machine?',
    confirmarApagar: (nombre: string) =>
      `The machine “${nombre}” will be stopped, along with every container running in it.`,
    encendidaSinRespuesta:
      'The machine is running, but Podman does not respond yet. Wait a few seconds and click “Refresh”.',
    desconocidoTitulo: 'Could not read the Podman machine status',
    desconocido:
      'Podman did not answer “podman machine list”. Check your Podman installation and try again.',
    reintentar: 'Retry',
    cancelar: 'Cancel',
    paciencia: 'The first time it downloads about 1 GB: it can take several minutes.',
    operacion: {
      crear: 'Creating the Podman machine…',
      encender: 'Starting the Podman machine…',
      apagar: 'Stopping the Podman machine…',
    },
    hecho: {
      crear: 'Podman machine created and started.',
      encender: 'Podman machine started.',
      apagar: 'Podman machine stopped.',
    },
    cpus: (n: number) => `${n} CPU`,
    memoria: (gb: number) => `${gb} GB memory`,
    disco: (gb: number) => `${gb} GB disk`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: for loading PHP as an Apache module. WolfCore Dev runs PHP through FastCGI (php-cgi): if you are not sure, install NTS. Both go in the same folder: installing one replaces the other.',
        nts: 'Non Thread Safe: the build WolfCore Dev uses (FastCGI with php-cgi). Both go in the same folder: installing one replaces the other.',
      },
    },
    notas: {
      php74:
        'PHP 7.4 stopped getting security patches on 2022-11-28. It needs the 64-bit Visual C++ 2015–2022 runtime (VC15) installed on Windows. Use it only to maintain an old project on this computer.',
    },
    mostrar: 'Show old versions',
    aviso:
      'Unsupported versions are shown too: they no longer get security patches. Use them only to test or maintain a project that needs them, never on anything exposed.',
  },
  insigniaCalidad: {
    baja: 'Low quality',
    media: 'Medium quality',
    alta: 'High quality',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Public domain',
      'no-card': 'no card published',
      'see-card': 'see the voice card',
      'all-rights-reserved': 'All rights reserved',
    },
    retirada: 'removed from the catalog',
    noComercial: 'non-commercial use only',
    niveles: {
      natural: 'Natural',
      alta: 'High',
      media: 'Medium',
      basica: 'Basic',
    },
    generos: {
      f: 'Female voice',
      m: 'Male voice',
    },
    licencia: 'Licence: {licencia}',
    kokoroTitulo: 'Kokoro voices',
    masNatural: 'Most natural',
    kokoroNombre: 'Kokoro voice pack',
    kokoroDetalle: '{n} voices in {idiomas}. One download for all of them.',
    vocesIncluidas: 'Included voices',
    piperTitulo: 'Piper voices',
    piperAyuda:
      'One download per voice. The colored label shows the quality: green high, orange medium and red low.',
    filtroIdioma: 'Voice language',
    todos: 'All languages',
  },
  exploradorIa: {
    nube: {
      gratis: 'Free',
      creditos: 'With credits',
      pago: 'Paid',
      urlBase: 'Address',
      modelo: 'Model',
      crearClave: 'Create the key',
      cuenta: 'Replace ID_DE_CUENTA in the address with your Cloudflare account ID.',
      verificado: (fecha: string) => `Address checked in its official documentation on ${fecha}.`,
      limites: {
        gemini:
          'Free tier in AI Studio, no card needed, with per-minute and per-day limits that vary by model.',
        groq: 'Free plan with per-minute and per-day limits for each model; check the current ones in your console.',
        openrouter:
          'Free models (“openrouter/free” picks one for you): 20 requests per minute and 50 per day (1000 per day if you buy at least 10 credits).',
        mistral:
          'Its API no longer has free usage: the key only works with prepaid credits or a Pro or Team plan.',
        cerebras:
          'USD 5 in trial credits that expire after 30 days; you must add a verified payment method first.',
        huggingface:
          'Pay as you go: free accounts buy credits; PRO and team accounts include USD 2 a month.',
        cloudflare:
          '10,000 free neurons per day (reset at 00:00 UTC); some models require a payment method.',
        nvidia:
          'Free access for testing and prototyping with the NVIDIA Developer Program; check the current limits at build.nvidia.com.',
      },
    },
    explorador: {
      equipo: 'Your computer',
      libre: 'Free for models',
      discoModelos: 'Models disk',
      discoLibre: '{libre} free',
      queSignifica: 'What each tag means',
      significados: {
        conversar: 'Models you can talk to: ask questions, write, summarize or translate.',
        codigo: 'Trained for programming: they write, explain and fix code.',
        vision: 'Besides text, they understand images: photos, screenshots or scanned documents.',
        herramientas:
          'They can call functions or programs (search, read files…); agents need this.',
        razonamiento:
          'They think step by step before answering: slower, but better on hard problems.',
        embeddings:
          'They do not chat: they turn text into numbers to search by meaning (semantic search, RAG).',
      },
      recomendados: 'Recommended for your computer',
      recomendadosAyuda:
        'They fit comfortably in your computer’s memory, so they will run smoothly. One of each kind.',
      campoOllama: 'Model name',
      placeholderOllama: 'Type a name, for example llama3.2:3b',
      campoLmStudio: 'Search Hugging Face',
      placeholderLmStudio: 'For example qwen3 or gemma',
      autores: 'Authors (comma-separated)',
      ordenar: 'Sort by',
      orden: {
        popularidad: 'Popularity',
        tamano: 'Size',
      },
      filtrar: 'Filter models',
      filtros: {
        conversar: 'For chatting',
        codigo: 'Code',
        vision: 'Vision',
        herramientas: 'Tools',
        razonamiento: 'Reasoning',
        embeddings: 'Embeddings',
        cabe: 'Fits my computer',
      },
      veredicto: {
        fluido: 'Runs smoothly',
        lento: 'Runs, but slowly',
        no: 'Not recommended',
        desconocido: 'No data',
      },
      descripcionOriginal: 'Original description (English)',
      tamanos: (n: number) => (n === 1 ? '1 size' : `${n} sizes`),
      sinTamano: 'Unknown size',
      aprox: '≈',
      cuantizacion: 'Quantization',
      descargar: 'Download',
      confirmarGrande: (tam: string) => `It weighs ${tam}: download it?`,
      confirmarDisco: (tam: string, libre: string) =>
        `It weighs ${tam} and only ${libre} would be left free: download it?`,
      mostrando: (n: number, total: number) => `Showing ${n} of ${total}`,
      sinResultadosTitulo: 'No results found',
      sinResultados: 'No model matches the filters.',
      mostrarMas: 'Show more',
      cargando: 'Preparing the catalog…',
      errorBusqueda: 'Could not search Hugging Face. Check your connection and try again.',
      reintentar: 'Try again',
      catalogoIncluido: (fecha: string, dias: number) =>
        `Catalog bundled with the app, checked on ${fecha} (${dias} d ago).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Catalog updated on ${fecha} (${dias} d ago).`,
      actualizarCatalogo: 'Update catalog',
      catalogoListo: 'Catalog updated.',
      catalogoFallo: 'The catalog could not be updated.',
      archivoDescartado: 'The saved catalog was not valid and was discarded.',
    },
  },
  sugerenciasIa: {
    titulo: 'Suggestions',
    capacidades: 'Capabilities',
    categorias: {
      general: 'For chatting',
      codigo: 'For coding',
      vision: 'Understands images',
      razonamiento: 'Reasons step by step',
      embeddings: 'Embeddings: search and RAG (no chat)',
    },
    datos: (tam: string, ram: string) => `Download ≈ ${tam} · Recommended RAM ≈ ${ram}`,
    instalado: 'Installed',
    descargando: 'Downloading…',
    elegir: 'Choose',
    elegirDe: (n: string) => `Choose ${n} to download it`,
    fueraDeLista:
      'This model is not among the suggestions: its capabilities will be known once it is downloaded.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Detected',
    apagado: 'Not detected',
    local: 'On this computer',
    comprobar: 'Check again',
    descripcionEncendido:
      'The LM Studio local server answers on 127.0.0.1:1234. Its models can already be used in Chat and in Zen-Pas; to use them in combos, add it as a local provider.',
    descripcionApagado: 'The LM Studio local server is not responding on 127.0.0.1:1234.',
    sinModelos: 'LM Studio has no models available: download or load them in LM Studio.',
    modelos: (n: number) => (n === 1 ? '1 LM Studio model' : `${n} LM Studio models`),
    embedding: 'Embeddings',
    usarEnCombos: 'Use in combos',
    anadido: 'LM Studio was added as a local provider: you can now pick it in Combos.',
    yaEstaba: 'LM Studio is already among your providers.',
    irACombos: 'Go to Combos',
    soloLectura:
      'Models are downloaded from here with the LM Studio CLI (lms); to load or delete them, use LM Studio.',
  },
  reglasIa: {
    explicacion:
      'WolfCore adds to your project a block of instructions for AI assistants such as Claude or Cursor; your own text is left untouched.',
    estado: 'Status',
    estados: {
      sin: 'No rules',
      alDia: 'Rules up to date',
      nueva: 'A new version is available',
      rotas: 'Broken markers',
    },
    anadir: 'Add WolfCore rules',
    actualizar: 'Update rules',
    quitar: 'Remove WolfCore rules',
    abrirEditor: 'Open the file in the editor',
    cerrarEditor: 'Close the editor',
    ayudaAlDia: 'The rules in this file are already the ones of this WolfCore Dev version.',
    ayudaRotas:
      'The markers of the WolfCore Dev block are incomplete or repeated: fix them in the editor before adding or removing rules.',
  },
  terminalRemota: terminalRemotaEn.ui,
  agenda: agendaEn.ui.agenda,
  reloj: agendaEn.ui.reloj,
  editorPdf: editoresEn.pdf,
  editorCodigoExt: editoresEn.codigo,
  instalaciones: instalacionesEn.ui,
  exportarProyecto: exportarProyectoEn.ui,
  piezasTerminal: {
    ui: piezasTerminalEn.ui,
    piezas: piezasTerminalEn.piezas,
    integraciones: piezasTerminalEn.integraciones,
  },
  adjuntos: {
    adjuntar: 'Attach images or documents',
    adjuntarDocumentos: 'Attach documents (this model does not accept images)',
    leyendo: 'Reading the document…',
    quitar: 'Remove',
    paginasUsadas: 'The first {n} of {total} pages were used',
    caracteresUsados: 'The first {n} characters were used',
    maximo: 'You can attach up to {n} documents per message.',
    tipoNoAdmitido: '“{nombre}” cannot be attached: use PDF, DOCX, XLSX, text or code.',
    grande: '“{nombre}” is too large: up to {tamano}.',
    ayuda: 'Documents: PDF, DOCX, XLSX, text or code (up to {n}), read on this computer.',
    soltar: 'Drop your images or documents here',
    enviados: 'Attached documents',
    nubeTitulo: 'Send documents to the cloud',
    nubeUno: 'The content of “{nombre}” will be sent to {proveedor}.',
    nubeVarios: 'The content of these documents will be sent to {proveedor}:',
    nubeNota:
      'The text was extracted on this computer. The provider will receive it and handle it under its own terms.',
    recordar: 'Remember my choice in this conversation',
    enviar: 'Send',
    cancelar: 'Cancel',
    preguntaDocumento: 'Summarize this document.',
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · main' : ''}`,
      pantallaAyuda:
        'The whole monitor is recorded, with everything shown on it. With several monitors, pick the one you want by its thumbnail.',
      ventanaAyuda:
        'Only the chosen window is recorded, without the rest of the desktop. To record a whole monitor, choose the full screen option.',
      sinMiniatura: 'No preview',
    },
    captura: {
      seleccionar: 'Select',
      seleccionarAyuda: 'Select: pick an annotation to move it, resize it or delete it',
      pincel: 'Brush',
      pincelAyuda: 'Brush: draw freehand',
      resaltarZona: 'Highlight area',
      eliminar: 'Delete the selected annotation (Del)',
      ayudaSeleccion: 'Drag to move · handles to resize · Del to delete',
    },
    wsl: {
      reqHyperV: 'Hyper-V (not needed for WSL 2)',
      reqHipervisor: 'Windows Hypervisor Platform (not needed for WSL 2)',
      guiaTitulo: 'First WSL install, step by step',
      guiaPaso1:
        'Tick “Windows Subsystem for Linux” and “Virtual Machine Platform”: WSL 2 needs both.',
      guiaPaso2:
        'Hyper-V and “Windows Hypervisor Platform” are not needed for WSL 2: they are only for Docker with Hyper-V or for virtual machines, and Windows Home has no Hyper-V.',
      guiaPaso3: 'Click OK and restart the computer when Windows asks you to.',
      guiaUac:
        'When that window opens, Windows will ask for administrator permission: this is normal and handled by Windows, not by WolfCore Dev.',
    },
    apariencia: {
      forzarTitulo: 'Show animations even if Windows has them turned off',
      forzarAyuda:
        'By default Windows is respected: with “Animation effects” turned off (Accessibility › Visual effects), the opening animation is only a brief fade. This is common on new computers and over remote desktop or AnyDesk. Turn this on to see the full opening animation.',
    },
  },
  topologia: topologiaEn,
  q5b: q5bEn,
  q10: q10En,
  q8: q8En,
  q11: q11En,
  qa022: { ...qa022En, palabrasClave: { ...qa022En.palabrasClave, ...p8En.palabrasClave } },
  r11: r11En,
  p8: p8En,
  r17: r17En,
  r18: r18En,
  r19: r19En,
  r22: r22En,
  r23: r23En,
  r24: r24En,
  r25: r25En,
  r26: r26En,
  r27: r27En,
  r28: r28En,
  r29: r29En,
  traslado: trasladoEn,
  p10: p10En,
  p4voz: p4vozEn,
  p4: p4En,
  p5: p5En,
  p11a: p11aEn,
  p11d: p11dEn,
  r20: r20En,
  r21: r21En,
  p11c: p11cEn.ui,
  p2: p2En,
  p3: p3En,
  prepararIa: p6En,
  p7: p7En.ui,
  p11b: p11bEn,
  p11e: p11eEn,
  reporte: reporteEn,
  telegramPantalla: telegramPantallaEn,
  github: githubEn.ui,

  p12: p12En,
};
