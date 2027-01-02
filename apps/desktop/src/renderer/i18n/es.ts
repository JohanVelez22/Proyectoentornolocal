import { terminalRemotaEs } from './terminalRemota/es';
import { agendaEs } from './agenda/es';
import { editoresEs } from './editores/es';
import { piezasTerminalEs } from './piezasTerminal/es';
import { instalacionesEs } from './instalaciones/es';
import { exportarProyectoEs } from './exportarProyecto/es';
import { topologiaEs } from './topologia/es';
import { q10Es } from './q10/es';
import { q8Es } from './q8/es';
import { q11Es } from './q11/es';
import { qa022Es } from './qa022/es';
import { r11Es } from './r11/es';
import { textosP8 } from './p8';
import { r17Es } from './r17';
import { r18Es } from './r18';
import { r19Es } from './r19';
import { r22Es } from './r22';
import { r23Es } from './r23';
import { r24Es } from './r24';
import { r25Es } from './r25';
import { r26Es } from './r26';
import { r27Es } from './r27';
import { r28Es } from './r28';
import { r29Es } from './r29';
import { trasladoEs } from './traslado/es';
import { p10Es } from './p10/es';
import { p4vozEs } from './p4voz/es';
import { p4Es } from './p4/es';
import { p5Es } from './p5/es';
import { p11aEs } from './p11a/es';
import { p11dEs } from './p11d/es';
import { r20Es } from './r20/es';
import { r21Es } from './r21/es';
import { p11cEs } from './p11c/es';
import { p2Es } from './p2/es';
import { p3Es } from './p3/es';
import { p6Es } from './p6/es';
import { p7Es } from './p7/es';
import { p11bEs } from './p11b/es';
import { p11eEs } from './p11e/es';
import { reporteEs } from './reporte/es';
import { q5bEs } from './q5b/es';
import { telegramPantallaEs } from './telegramPantalla/es';
import { githubEs } from './github/es';
import { p12Es } from './p12/es';
/** Todos los textos visibles de la interfaz. Nada en español va escrito directo en los componentes. */

const plural = (n: number, uno: string, varios: string): string => `${n} ${n === 1 ? uno : varios}`;

const p8Es = textosP8('es');

export const es = {
  app: {
    nombre: 'WolfCore Dev',
    /** Desplegable con búsqueda: nada coincide con lo escrito. */
    desplegableSinResultados: (q: string) => `No se encontraron resultados para «${q}».`,
    lema: 'Su entorno local, listo para trabajar',
    version: 'Versión',
  },
  dominios: {
    descripcion:
      'Todos sus proyectos con su dominio, subdominios, proveedor del túnel y estado. Desde aquí puede encender «Abrir al iniciar» y gestionar los subdominios. Los proyectos con datos reales no aparecen: no se publican.',
    cuenta: {
      conectada: 'Cuenta de Cloudflare conectada',
      noConectada: 'Sin cuenta de Cloudflare conectada',
      gestionar: 'Gestionar en Túneles',
    },
    limitesTitulo: 'Límites del plan gratuito de Cloudflare',
    limites:
      'Hasta 200 subdominios por dominio y 1.000 túneles por cuenta. Los límites exactos y el uso de su cuenta se consultan en el panel de Cloudflare.',
    columnas: {
      proyecto: 'Proyecto',
      subdominios: 'Subdominios',
      proveedor: 'Proveedor',
      direccionPublica: 'Dirección pública',
      estado: 'Estado',
      abrirAlIniciar: 'Abrir al iniciar',
      acciones: 'Acciones',
    },
    proveedor: {
      cloudflareNombre: 'Cloudflare (dominio propio)',
      cloudflareRapido: 'Cloudflare rápido',
      ngrok: 'ngrok',
      expose: 'Expose',
      tailscale: 'Tailscale',
      ninguno: 'Sin túnel',
    },
    estadoApagado: 'Apagado',
    abrirAlIniciar: 'Abrir al iniciar',
    soloDominioPropio: 'Solo para túneles de dominio propio (Cloudflare con nombre).',
    configurarTunel: 'Configurar el túnel',
    configEnProyectos:
      '«Configurar el túnel» abre ese proyecto en Proyectos, donde se ajustan el túnel y su proveedor.',
    vacioTitulo: 'Aún no hay dominios',
    vacio: 'Cree un proyecto con un dominio para verlo aquí y poder publicarlo con un túnel.',
    irAProyectos: 'Ir a Proyectos',
  },
  nav: {
    dominios: 'Dominios',
    ayuda: 'Ayuda',
    inicio: 'Inicio',
    proyectos: 'Proyectos',
    agentes: 'Agentes',
    servicios: 'Servicios',
    basesDeDatos: 'Bases de datos',
    correo: 'Correo',
    php: 'PHP',
    ia: 'IA',
    tuneles: 'Túneles',
    contenedores: 'Contenedores',
    herramientas: 'Herramientas',
    doctor: 'Doctor',
    depuracion: 'Depuración',
    confianza: 'Certificados',
    registros: 'Registros',
    ajustes: 'Ajustes',
    telegram: 'Control remoto',
    contraer: 'Contraer menú',
    expandir: 'Expandir menú',
  },
  resumenGlobal: {
    servicios: (n: number) => plural(n, 'servicio encendido', 'servicios encendidos'),
    tuneles: (n: number) => plural(n, 'túnel activo', 'túneles activos'),
    cargando: 'Conectando con el núcleo…',
    conErrores: 'con errores',
    sinConexion: 'Sin conexión con el núcleo',
    /** Texto corto de la pastilla (siempre visible, máx. 14 caracteres). */
    cortoApagado: 'Todo apagado',
    cortoEncendidos: (n: number) => plural(n, 'encendido', 'encendidos'),
    cortoErrores: (n: number) => plural(n, 'con error', 'con errores'),
    cortoCargando: 'Conectando…',
    cortoSinConexion: 'Sin conexión',
    irAServicios: 'Ver Servicios',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: error`,
    variosErrores: (n: number) => `${n} servicios con error`,
    irAlServicio: 'Ir al servicio',
    problemasInicio: (n: number) => plural(n, 'problema en Inicio', 'problemas en Inicio'),
  },
  estado: {
    encendido: 'Encendido',
    apagado: 'Apagado',
    iniciando: 'Iniciando…',
    error: 'Error',
    externo: 'Externo',
    activo: 'Activo',
    aviso: 'Atención',
  },
  acciones: {
    aumentar: 'Aumentar',
    disminuir: 'Disminuir',
    irA: (destino: string): string => `Ir a ${destino}`,
    elegirOpcion: 'Elija una opción',
    ejemploPrefijo: 'Ej.:',
    encender: 'Encender',
    apagar: 'Apagar',
    iniciarTodo: 'Iniciar todo',
    detenerTodo: 'Detener todo',
    abrir: 'Abrir',
    copiar: 'Copiar',
    copiado: 'Copiado al portapapeles',
    copiarCompleto: 'Copiar el texto completo',
    guardar: 'Guardar',
    cerrar: 'Cerrar',
    abrirCarpeta: 'Abrir carpeta',
    abrirCarpetaFallo:
      'No se pudo abrir la carpeta: puede que el archivo se haya movido o borrado.',
    instalar: 'Instalar',
    reintentar: 'Reintentar',
    cancelar: 'Cancelar',
    borrar: 'Borrar',
    editar: 'Editar',
    duplicar: 'Duplicar',
    renovar: 'Renovar',
    masAcciones: 'Más acciones',
    actualizar: 'Actualizar',
    quitar: 'Quitar',
    reinstalar: 'Reinstalar',
  },
  errores: {
    titulo: 'No se pudo completar la acción',
    arranque: 'No se pudo leer el estado del entorno',
    desconocido: 'Ocurrió un error inesperado.',
    uacHuerfano: 'Si aparece una ventana de permiso de Windows, puede cancelarla: ya no hace nada.',
    /** Detalles que el núcleo manda como código dentro de un error. */
    detalles: {
      'sintaxis.comillas_sin_cerrar': 'comillas sin cerrar',
      'sintaxis.tras_comillas': 'falta un espacio o «;» después de las comillas',
      'sintaxis.punto_y_coma_inesperado': '«;» sin directiva',
      'sintaxis.llave_inesperada': '«{» sin directiva',
      'sintaxis.falta_punto_y_coma': 'falta «;» al final de la directiva',
      'sintaxis.sobra_llave': 'sobra una «}»',
      'sintaxis.falta_llave': 'falta una «}»',
    },
    codigos: {
      'acme.fallo': 'No se pudo completar la gestión con Let’s Encrypt.',
      'acme.dns_sin_verificar':
        'Let’s Encrypt todavía no ve el registro TXT «_acme-challenge». Compruebe que lo ha creado en el DNS de su dominio y vuelva a intentarlo en unos minutos.',
      'acme.pedido_caducado': 'La solicitud a Let’s Encrypt caducó. Empiece de nuevo.',
      ...terminalRemotaEs.codigos,
      ...agendaEs.codigos,
      ...p7Es.codigos,
      ...editoresEs.codigos,
      ...githubEs.codigos,
      ...p11dEs.codigos,
      ...r20Es.codigos,
      ...r21Es.codigos,
      ...r28Es.codigos,
      ...piezasTerminalEs.codigos,
      ...instalacionesEs.codigos,
      ...exportarProyectoEs.codigos,
      ...p11cEs.codigos,
      'sitios.servidor_web_invalido': 'Elija Nginx o Apache.',
      'sitios.servidor_web_tipo':
        'Este tipo de proyecto no se puede servir con Apache: solo PHP y estáticos.',
      'sitios.servidor_web_sin_confirmar': 'Confirme el cambio de servidor web del sitio.',
      'pruebas.sin_confirmar': 'Pulse «Ejecutar pruebas» para confirmar el comando.',
      'pruebas.sin_ejecutor': 'No se encontró cómo ejecutar las pruebas de este proyecto.',
      'pruebas.comando_cambio':
        'El comando de las pruebas cambió desde que se mostró: revíselo otra vez.',
      'pruebas.en_curso': 'Las pruebas de este proyecto ya están en marcha.',
      'pruebas.sin_gestor':
        'El Node de este proyecto no trae corepack para ejecutar {gestor}: use npm o instale otra versión de Node.',
      'revision.sin_confirmar': 'Falta confirmar el arreglo.',
      'revision.sin_copia':
        'No se pudo copiar la base, así que no se cambió nada. Compruebe que esté encendida en Servicios y que haya espacio en el disco.',
      'revision.opcion_invalida': 'Las opciones de la revisión no son válidas.',
      'revision.no_disponible':
        'La revisión no está disponible ahora. Cierre y abra WolfCore Dev e inténtelo otra vez.',
      'revision.en_curso': 'Ya hay una revisión en marcha. Espere a que termine o deténgala.',
      'contenedores.compose_proyecto_ajeno':
        'Ya hay contenedores con el nombre de este proyecto de Compose levantados desde otra carpeta. No se toca nada para no mezclar proyectos.',
      'contenedores.compose_proveedor':
        'Este archivo de Compose declara un proveedor (provider): Compose ejecutaría en su equipo un programa de la carpeta del proyecto. No se levanta ni se baja.',
      'contenedores.no_detenido': 'Solo se puede borrar un contenedor detenido. Deténgalo primero.',
      'contenedores.imagen_en_uso': 'Un contenedor usa esta imagen: no se puede quitar.',
      'contenedores.sin_archivo_compose':
        'Este proyecto no tiene un archivo compose.yaml ni docker-compose.yml en su carpeta.',
      'contenedores.sin_compose':
        '{motor} no tiene Compose disponible. Instale el complemento de Compose del motor (Docker Desktop ya lo incluye).',
      'ia.uso_destino_existe':
        'Ya existe un archivo con ese nombre (se le añadió .csv). Elija otro nombre para no pisarlo.',
      'ia.uso_no_guardado':
        'No se pudo guardar el historial de uso de IA. Revise el espacio en disco y los permisos de la carpeta de datos.',
      'ia.uso_sin_confirmar':
        'Confirme antes de borrar el historial de uso de IA: no se puede deshacer.',
      'herramientas.juego_invalido': 'Dato no válido en el fragmento: {campo}.',
      'herramientas.juego_sin_runtime': '{lenguaje} no está instalado. Instálelo desde Versiones.',
      'herramientas.juego_ocupado': 'Ya hay un fragmento en ejecución.',
      'herramientas.juego_no_lanza':
        'No se pudo iniciar el intérprete. Revise que la versión siga instalada.',
      'herramientas.voz_ruta_voz':
        'La carpeta donde está instalada la voz tiene caracteres que el programa de voz no admite (por ejemplo, letras de otro alfabeto). Cambie la carpeta de datos de la aplicación a una ruta sin esos caracteres.',
      'herramientas.transcripcion_ruta_modelo':
        'La carpeta donde está instalado el modelo tiene caracteres que el programa de transcripción no admite (por ejemplo, letras de otro alfabeto). Cambie la carpeta de datos de la aplicación a una ruta sin esos caracteres.',
      'herramientas.motor_sin_confirmar': 'Hace falta confirmar la descarga antes de instalar.',
      'herramientas.motor_desconocido': 'Ese paquete no existe en el catálogo o no está instalado.',
      'herramientas.motor_ocupado': 'Ya hay una instalación en curso. Espere a que termine.',
      'herramientas.salida_invalida': 'Eso no se puede guardar con ese tipo de archivo.',
      'herramientas.ocr_fallo': 'No se pudo leer el texto de la imagen.',
      'herramientas.ocr_ocupada': 'Ya hay una lectura en curso. Espere a que termine.',
      'herramientas.ocr_sin_motor': 'La lectura de imágenes no está disponible en esta ventana.',
      'herramientas.ocr_imagen_grande':
        'La imagen es demasiado grande para leerla ({ancho}×{alto} px; máximo {maximo}).',
      'herramientas.ocr_idioma': 'Elija entre uno y tres idiomas de los instalados.',
      'herramientas.ocr_idioma_no_instalado':
        'El idioma «{idioma}» no está instalado. Instálelo antes de leer.',
      'herramientas.ocr_plazo': 'La lectura tardó más de {segundos} s y se canceló.',
      'herramientas.ocr_cancelada': 'Lectura cancelada.',
      'herramientas.ocr_opciones': 'Las opciones de lectura no son válidas.',
      'herramientas.voz_fallo': 'No se pudo convertir el texto en voz.',
      'herramientas.voz_ocupada': 'Ya hay una conversión en curso. Espere a que termine.',
      'herramientas.voz_sin_motor': 'El programa de voz no está instalado.',
      'herramientas.voz_no_instalada': 'Esa voz no está instalada.',
      'herramientas.voz_texto_vacio': 'Escriba el texto que quiere escuchar.',
      'herramientas.voz_texto_largo':
        'El texto es demasiado largo para convertirlo de una vez (máximo {maximo} caracteres).',
      'herramientas.voz_plazo': 'La conversión tardó más de {segundos} s y se canceló.',
      'herramientas.voz_cancelada': 'Conversión cancelada.',
      'herramientas.transcripcion_fallo': 'No se pudo transcribir el audio.',
      'herramientas.transcripcion_ocupada':
        'Ya hay una transcripción en curso. Espere a que termine.',
      'herramientas.transcripcion_sin_motor': 'El programa de transcripción no está instalado.',
      'herramientas.transcripcion_sin_modelo': 'El modelo elegido no está instalado.',
      'herramientas.transcripcion_formato':
        'Ese formato de audio no se puede transcribir. Formatos admitidos: {formatos}.',
      'herramientas.transcripcion_archivo': 'No se pudo leer ese audio.',
      'herramientas.transcripcion_grande':
        'El audio es demasiado largo o pesa demasiado (máximo {maximo}).',
      'herramientas.transcripcion_vacia': 'El audio está vacío o no tiene voz.',
      'herramientas.transcripcion_plazo':
        'La transcripción tardó más de {segundos} s y se canceló.',
      'herramientas.transcripcion_cancelada': 'Transcripción cancelada.',
      'grabacion.config_invalida': 'La configuración de la grabación no es válida.',
      'grabacion.sin_confirmar': 'Falta confirmar qué se va a grabar.',
      'grabacion.ocupada': 'Ya hay una grabación en curso.',
      'grabacion.fuente_invalida':
        'Esa pantalla o ventana ya no está disponible. Actualice la lista.',
      'grabacion.area_invalida': 'El área elegida no es válida. Elíjala de nuevo.',
      'grabacion.no_disponible': 'No se puede grabar la pantalla en este equipo.',
      'grabacion.permiso_denegado':
        'El sistema no permite grabar la pantalla. Conceda el permiso en los ajustes del sistema.',
      'grabacion.sin_grabacion': 'No hay ninguna grabación para guardar.',
      'grabacion.trozo_invalido': 'La grabadora envió datos no válidos y se detuvo.',
      'grabacion.escritura_fallo':
        'No se pudo escribir la grabación en el disco. Revise el espacio libre.',
      'grabacion.destino_invalido': 'No se puede guardar en ese destino.',
      'grabacion.destino_existe': 'Ya existe un archivo con ese nombre; no se sobrescribe.',
      'herramientas.wsl_faltan_requisitos':
        'En la distribución faltan programas ({faltan}). Instálelos con los comandos de la guía (piden su contraseña de Linux) y vuelva a intentarlo.',
      'herramientas.wsl_instalacion_fallo':
        'El instalador oficial no terminó bien (código {codigo}). No se cambió ningún archivo suyo; revise la conexión a internet y vuelva a intentarlo.',
      'herramientas.config_sin_confirmar':
        'Confirme el cambio antes de continuar: no se escribió nada.',
      'herramientas.tema_invalido':
        'El tema de Oh My Posh no es válido o cambió desde que se descargó. Vuelva a descargar los temas.',
      'herramientas.path_respaldo_distinto':
        'La copia de seguridad cambió desde que se mostró, así que no se aplicó. Vuelva a abrirla y revísela.',
      'herramientas.path_respaldo_ajeno':
        'Esa copia no es de esta sesión: no se aplica con un clic. Ábrala como propuesta y guárdela por el camino normal.',
      'herramientas.path_invalido':
        'La entrada {entrada} del PATH no es válida ({razon}). No se guardó nada.',
      'herramientas.path_largo':
        'El PATH resultante mide {longitud} caracteres y el máximo permitido es {maximo}. Quite entradas y vuelva a intentarlo.',
      'herramientas.path_cambiado':
        'El PATH cambió mientras lo editaba (otro programa lo modificó). Vuelva a cargarlo y repita el cambio.',
      'herramientas.path_sin_confirmar': 'Falta la confirmación para cambiar el PATH.',
      'herramientas.path_sin_respaldo':
        'No hay copia de seguridad que restaurar, o no se pudo guardar la copia previa. No se cambió nada.',
      'herramientas.path_cancelado':
        'Se canceló el permiso de administrador: el PATH del sistema no cambió.',
      'herramientas.path_no_guardado': 'No se pudo guardar el PATH ({motivo}).',
      'herramientas.descomprimir_invalido':
        'El archivo está dañado o no es un archivo comprimido válido.',
      'herramientas.descomprimir_necesita_7zip':
        'Este formato (.gz, .bz2 o .xz sueltos, .cab, .iso…) no se puede abrir aquí. Sí se abren ZIP, 7z, RAR, tar.gz, tar.bz2 y tar.xz.',
      'herramientas.descomprimir_formato':
        'Este Windows no puede abrir de forma segura archivos {formato}: su programa «tar» no los admite o no se pudo leer su contenido. Pruebe con otro formato o actualice Windows.',
      'herramientas.descomprimir_sin_confirmar': 'Falta la confirmación para extraer.',
      'herramientas.descomprimir_peligroso':
        'El archivo trae rutas peligrosas o está manipulado: no se extrajo nada ({nombre}).',
      'herramientas.descomprimir_cifrado':
        'El archivo está protegido con contraseña y esta herramienta no puede abrirlo.',
      'herramientas.descomprimir_metodo':
        'El archivo usa un método de compresión que esta herramienta no admite.',
      'herramientas.descomprimir_demasiado':
        'El archivo supera un tope de seguridad ({limite}, máximo {maximo}). Puede subirlo en Avanzado si confía en el archivo.',
      'herramientas.descomprimir_pisa':
        'Hay archivos que ya existen y se pisarían ({cantidad}): {lista}. Falta la confirmación para sobrescribir.',
      'herramientas.descomprimir_conflicto':
        'Hay un archivo donde iría una carpeta (o al revés): {nombre}.',
      'herramientas.descomprimir_destino': 'La carpeta de destino no es válida (es un archivo).',
      'herramientas.descomprimir_ocupado': 'Ya hay una extracción en curso.',
      ...p11aEs.errores,
      ...p11eEs.errores,
      'chat.argumento_invalido': 'Argumento no válido: {campo}.',
      'chat.no_existe': 'Esa conversación ya no existe.',
      'chat.no_guardado':
        'No se pudo guardar el historial del Chat. Revise el espacio en disco y los permisos de la carpeta de datos.',
      'chat.mensaje_vacio': 'Escriba un mensaje o adjunte una imagen.',
      'chat.mensaje_largo': 'El mensaje es demasiado largo (máximo {maximo} caracteres).',
      'chat.datos_sensibles':
        'El mensaje parece contener claves o secretos ({cantidad}). Decida si los quita antes de enviar.',
      'chat.nube_sin_aceptar': 'Antes de enviar, acepte el aviso de la nube de: {proveedores}.',
      'chat.sin_modelo':
        'No hay ningún modelo local disponible. Instale uno en IA › Local o elija un proveedor en la nube.',
      'chat.sin_vision':
        'Este modelo no admite imágenes. Elija uno con visión o quite las imágenes.',
      'chat.imagen_invalida': 'La imagen no es válida: use PNG, JPEG o WebP de hasta 5 MB.',
      'chat.imagen_grande':
        'La imagen tiene demasiados píxeles: como mucho {megapixeles} megapíxeles.',
      'chat.demasiadas_imagenes': 'Se admiten hasta {maximo} imágenes por mensaje.',
      'chat.reservado':
        'Esa información no está permitida: la reservo para respetar la integridad del proyecto. Con gusto le explico cómo usar cualquier parte de WolfCore Dev.',
      'chat.nombre_archivo':
        'El nombre de un archivo no se puede usar en este equipo. Pida al modelo un nombre más sencillo.',
      'chat.fuera_de_normas':
        'Esta pregunta está fuera de las normas del Chat. Para ayuda con WolfCore Dev, pregunte a Zen-Pas.',
      'chat.ocupado': 'Esta conversación ya está esperando una respuesta.',
      'chat.demasiadas': 'Hay demasiadas respuestas en curso. Espere o detenga alguna.',
      'chat.sin_respuesta':
        'El modelo no devolvió ninguna respuesta. Pruebe de nuevo o elija otro modelo.',
      'chat.combo_sin_opciones':
        'Ningún proveedor del combo se puede usar ahora (falta la clave o el modelo).',
      'voz.sin_via': 'El dictado por voz está desactivado. Actívelo en IA › Voz.',
      'voz.audio_invalido': 'El audio grabado no es válido. Vuelva a intentarlo.',
      'voz.audio_largo': 'El audio dura más de {segundos} segundos.',
      'voz.sin_texto': 'No se entendió nada en el audio.',
      'voz.formato_local':
        'La transcripción local no admite este formato de audio: elija un proveedor en IA › Voz.',
      'voz.nube_sin_aceptar': 'Acepte en IA › Voz que el audio sale de su equipo.',
      'voz.nube_sin_confirmar':
        'Marque que entiende que el audio sale de su equipo antes de guardar.',
      'voz.sin_modelo': 'Indique el modelo de transcripción en IA › Voz.',
      'voz.proveedor_sin_audio': 'Ese proveedor no ofrece transcripción de audio.',
      'voz.argumento_invalido': 'Dato no válido en los ajustes de voz: {campo}.',
      'voz.ocupado': 'Ya se está transcribiendo un dictado: espere a que termine.',
      'voz.proveedor_sin_voz': 'Ese proveedor no ofrece voces (texto a voz).',
      'voz.texto_invalido': 'El texto para leer en voz alta no es válido.',
      'voz.lectura_sin_proveedor': 'No hay una voz de proveedor elegida en IA › Voz.',
      'voz.lectura_nube_sin_aceptar': 'Acepte en IA › Voz que el texto sale de su equipo.',
      'voz.lectura_nube_sin_confirmar':
        'Acepte antes el aviso: el texto que se lee sale de su equipo.',
      'telegram.archivo_grande': 'El archivo de Telegram es demasiado grande.',
      'telegram.pin_formato': 'El PIN debe tener entre 6 y 12 dígitos.',
      'telegram.pin_incorrecto':
        'El PIN no es correcto. Le quedan {restantes} intentos antes del bloqueo.',
      'telegram.pin_bloqueado':
        'Las acciones remotas están bloqueadas por PIN incorrectos. Inténtelo de nuevo en {minutos} minutos o restablezca el PIN.',
      'telegram.pin_existe': 'Ya hay un PIN. Para cambiarlo, use «Cambiar PIN» con el actual.',
      'telegram.sin_pin': 'Primero cree un PIN en Seguridad (PIN).',
      'telegram.codigo_incorrecto': 'El código no es correcto. Le quedan {restantes} intentos.',
      'telegram.codigo_caducado':
        'El código caducó, ya se usó o se agotaron sus intentos. Pida uno nuevo.',
      'telegram.codigo_limite':
        'Ya se pidieron 3 códigos en la última hora. Espere {minutos} minutos.',
      'telegram.codigo_requerido': 'Escriba el código que se envió a su correo de recuperación.',
      'telegram.sin_correo': 'No hay un correo de recuperación vinculado.',
      'telegram.correo_envio': 'No se pudo enviar el correo. Revise el proveedor en Correo.',
      'telegram.seguridad_no_guardada':
        'No se pudo guardar el intento en el disco: por seguridad no se comprobó el PIN. Revise el espacio y los permisos de la carpeta de datos.',
      'telegram.autorizacion_requerida':
        'Para cambiar o quitar el correo de recuperación, escriba su PIN actual o el código enviado a ese correo.',
      'chat.sin_confirmar': 'Confirme la acción en el diálogo antes de continuar.',
      'chat.documento_tipo':
        'Ese tipo de archivo no se puede adjuntar: use PDF, DOCX, XLSX, texto o código.',
      'chat.documento_grande': 'El documento pesa demasiado (hasta {maximo}).',
      'chat.documento_invalido': 'El documento está dañado o no es del tipo que indica su nombre.',
      'chat.documento_peligroso':
        'El documento parece manipulado (un ZIP bomba o contenido no permitido) y no se abrió.',
      'chat.documento_cifrado':
        'El PDF está protegido con contraseña: quite la protección y adjúntelo de nuevo.',
      'chat.documento_complejo':
        'El documento es demasiado grande o complejo para leerlo: pruebe con una parte.',
      'chat.documento_vacio':
        'El documento no tiene texto que se pueda leer. Si es un escaneo, use «Imagen a texto» en Herramientas.',
      'chat.documento_ocupado':
        'Se está leyendo otro documento o haciendo una conversión: espere un momento.',
      'chat.documento_caducado': 'El documento ya no está preparado: quítelo y adjúntelo otra vez.',
      'chat.demasiados_documentos': 'Hay demasiados documentos: hasta {maximo} por mensaje.',
      'chat.documentos_sin_confirmar':
        'Confirme antes que el contenido de los documentos se enviará a {proveedores}.',
      'telegram.token_invalido':
        'Ese texto no parece un token de Telegram. Debe verse así: 123456789:AAH… (lo entrega @BotFather).',
      'telegram.token_rechazado':
        'Telegram no acepta ese token. Revise que lo copió completo o pida uno nuevo a @BotFather.',
      'telegram.sin_chat': 'Primero vincule un chat: escriba /start al bot y apruébelo aquí.',
      'telegram.sin_token': 'Primero guarde el token del bot.',
      'telegram.sin_red': 'No se pudo conectar con Telegram. Revise su conexión a internet.',
      'telegram.plazo': 'Telegram no respondió a tiempo. Intente de nuevo.',
      'telegram.respuesta_rara': 'Telegram respondió algo inesperado (código {estado}).',
      'telegram.limite': 'Telegram pide esperar {segundos} segundos antes de seguir.',
      'telegram.conflicto':
        'Otro programa está leyendo los mensajes de este bot (o tiene un webhook activo). Use un bot solo para WolfCore Dev.',
      'telegram.sin_confirmar': 'Confirme la acción en el diálogo antes de continuar.',
      'telegram.chat_no_pendiente':
        'Ese chat ya no está en la lista de pendientes. Pida que escriban /start al bot otra vez.',
      'telegram.ya_vinculado': 'Ya hay un chat vinculado. Desvincúlelo antes de aprobar otro.',
      'telegram.argumento_invalido': 'Argumento no válido: {campo}.',
      'wsl.sin_confirmar': 'Confirme la acción en el diálogo antes de continuar.',
      'wsl.virtualizacion_apagada':
        'La virtualización está desactivada en el firmware (BIOS/UEFI) de este equipo. Actívela allí y vuelva a intentarlo.',
      'wsl.ocupado': 'Ya hay una instalación de WSL en curso.',
      'wsl.reinicio_fallo':
        'No se pudo programar ni cancelar el reinicio. Si no había uno programado, no hay nada que cancelar.',
      'edicion.sin_confirmar': 'Confirme la acción en el diálogo antes de continuar.',
      'edicion.sin_entender': 'Marque la casilla que confirma que Windows quedará sin activar.',
      'edicion.no_es_home':
        'Este Windows ya no figura como edición Home, así que no se cambió nada.',
      'edicion.no_leida': 'No se pudo leer la edición de Windows, así que no se cambió nada.',
      'edicion.ocupado': 'Ya hay una acción de edición en curso.',
      'red.red_cambio': 'La red cambió durante la búsqueda, así que se detuvo. Vuelva a buscar.',
      'proyectos.paso_generar_no_omitible':
        'Los pasos que crean el proyecto con el comando oficial no se pueden omitir.',
      'proyectos.sin_venv':
        'Falta el entorno virtual .venv: ejecute antes «Crear el entorno virtual».',
      'ia.reglas_bloque_alterado':
        'El bloque de WolfCore Dev (entre sus marcas) no se puede cambiar, quitar ni añadir desde aquí: edite solo lo de fuera.',
      'ia.reglas_secreto':
        'El texto nuevo parece contener una clave o un secreto: no se guarda. Estos archivos suelen subirse al repositorio.',
      'ia.plantillas_grande':
        'El archivo pesa más de {maximo} KB: no parece un archivo de plantillas y no se importó nada.',
      'ia.plantillas_clave':
        'El archivo trae un campo de clave («{campo}»): por seguridad no se importó nada. Las plantillas nunca llevan claves.',
      'ia.plantillas_url':
        'La dirección de «{nombre}» no es http(s) segura o no es la oficial de su tipo: no se importó nada.',
      'ia.plantillas_nombre_repetido':
        'El nombre «{nombre}» aparece dos veces: cámbielo para importar.',
      'ia.plantillas_nombre_existe':
        'Ya hay un proveedor llamado «{nombre}»: póngale otro nombre para importarlo.',
      'ia.plantillas_invalidas':
        'El archivo de plantillas no es válido o trae algo que no debe (una clave, una dirección insegura o campos de más): no se importó nada.',
      'ia.plantillas_sin_confirmar': 'Confirme que quiere importar las plantillas de proveedor.',
      'conversor.rango_invalido':
        'Las páginas indicadas no son válidas: use números dentro del documento, como 1-3, 5.',
      'conversor.pocos_pdf': 'Hacen falta entre 2 y 50 PDF para unir.',
      'herramientas.fuente_no_es_tuya':
        'Esa fuente no está instalada para su usuario: solo se pueden quitar las de usuario.',
      'plantillas.sin_archivos':
        'La carpeta no tiene archivos que guardar: todo lo que había se dejó fuera (por ejemplo .env, vendor o node_modules).',
      'herramientas.politica_directiva':
        'Una directiva de su organización fija la política de ejecución de PowerShell: no se puede cambiar desde aquí.',
      'herramientas.fuente_fallo':
        'No se pudo instalar la fuente. Compruebe su conexión a internet e inténtelo de nuevo.',
      'doctor.puerto_huerfano':
        'El puerto {puerto} de {servicio} lo ocupa un proceso de WolfCore Dev que quedó suelto ({proceso}).',
      'doctor.puerto_mismo':
        '{servicio} ya está abierto fuera de WolfCore Dev ({programa}). Puede usarlo tal cual o cerrarlo para que lo gestione WolfCore Dev.',
      'herramientas.mejora_sin_gpu':
        'No hay una GPU compatible con Vulkan: se usa el método clásico, que no es IA.',
      'herramientas.redimension_medida': 'La medida para redimensionar no es válida.',
      'herramientas.redimension_salida':
        'El resultado ({ancho}×{alto} px) pasaría del límite seguro ({maximo}).',
      'herramientas.svg_invalido': 'El SVG contiene elementos que no se pueden guardar.',
      'herramientas.mejora_entrada_grande':
        'La imagen ({ancho}×{alto} px) es demasiado grande para mejorarla con ese factor: el resultado pasaría de {maximo}.',
      'herramientas.mejora_no_instalada': 'El programa de mejora con IA no está instalado.',
      'herramientas.ohmyposh_no_instalado': 'Oh My Posh no está instalado: instálelo primero.',
      'herramientas.ohmyposh_alterado':
        'El programa de Oh My Posh cambió desde que se instaló, así que no se escribe en su perfil. Vuelva a instalarlo.',
      'herramientas.mejora_fallo': 'El programa de mejora no pudo procesar la imagen.',
      'herramientas.mejora_plazo': 'La mejora tardó más de {segundos} s y se canceló.',
      'herramientas.mejora_cancelada': 'Mejora cancelada.',
      'herramientas.mejora_ocupada': 'Ya hay una mejora en curso: espere a que termine.',
      'bd.diagrama_invalido': 'No se pudo guardar el diagrama: su contenido no es válido.',
      'ia.combo_cambio':
        'El .env cambió desde la vista previa: vuelva a mirarla antes de aplicar el combo.',
      'ia.combo_quita_clave':
        'El bloque de IA del .env trae una clave guardada: aplicar el combo la quitaría. Confirme aparte que quiere quitarla.',
      'ia.reglas_sin_confirmar':
        'Confirme que quiere escribir las reglas en el archivo del proyecto.',
      'ia.reglas_cambio':
        'El archivo cambió desde la vista previa: vuelva a mirarla antes de escribir.',
      'ia.reglas_marcas_rotas':
        'Las marcas de WolfCore Dev del archivo están incompletas o repetidas: arréglelas a mano; no se modificó nada.',
      'ia.reglas_demasiado_grande':
        'El archivo es demasiado grande (más de 1 MiB): no se modificó.',
      'ia.combo_invalido':
        'El combo no es válido: revise el nombre, el proveedor, el modelo, el agente y los respaldos.',
      'ia.combo_no_existe': 'El combo ya no existe.',
      'lobo.pregunta_invalida': 'Escriba una pregunta de hasta 800 caracteres.',
      'lobo.datos_sensibles':
        'La pregunta parece contener una clave o un secreto: no se envió nada.',
      'lobo.nube_sin_confirmar':
        'Para usar un proveedor de la nube, acepte antes el aviso: la pregunta sale de su equipo.',
      'lobo.sin_modelo_local':
        'No hay un modelo local de Ollama disponible: encienda Ollama e instale un modelo, o elija un proveedor de la nube.',
      'lobo.sin_respuesta': 'El asistente no devolvió ninguna respuesta. Inténtelo de nuevo.',
      'lobo.demasiadas': 'Zen-Pas ya tiene preguntas en curso: espere a que terminen o cancélelas.',
      'lobo.argumento_invalido': 'Dato no válido ({campo}).',
      'ia.combo_sin_confirmar':
        'Confirme que quiere aplicar el combo al archivo .env del proyecto.',
      'ia.combo_datos_sensibles':
        'El texto parece contener una clave o un secreto: no se envió nada al proveedor.',
      'asistentes.no_existe': 'Ese asistente no está soportado.',
      'asistentes.no_instalado': '{asistente} no está instalado.',
      'asistentes.no_compatible': '{asistente} todavía no se puede conectar.',
      'asistentes.enlace_rechazado': '{archivo} es un enlace (simbólico o unión): no se modificó.',
      'asistentes.vista_desfasada':
        'El archivo cambió después de la vista previa. Revísela de nuevo.',
      'asistentes.sin_carpeta': 'La carpeta de configuración de {asistente} no existe.',
      'asistentes.entrada_no_editable':
        'La entrada wolfcore de {archivo} tiene un formato que no se puede editar sin riesgo; edítela a mano.',
      'git.cambios_locales':
        'Hay cambios sin guardar en la carpeta: guárdelos (commit) o descártelos antes de traer cambios. No se tocó nada.',
      'git.divergencia':
        'La rama divergió del remoto (hay commits locales y remotos distintos): resuélvalo a mano. No se tocó nada.',
      'git.sin_upstream':
        'La rama actual no sigue a ninguna rama remota: no hay de dónde traer cambios.',
      'git.sin_rama': 'El repositorio está en un commit suelto (sin rama): no se tocó nada.',
      'git.traer_fallo': 'No se pudieron traer los cambios: {detalle}',
      'git.traer_sin_red':
        'No se pudieron traer los cambios: parece que no hay conexión. Revise su internet y vuelva a intentarlo.',
      'github.sin_sesion':
        'No hay una sesión de GitHub con permiso para este repositorio. Inicie sesión en GitHub e inténtelo de nuevo.',
      'git.no_repositorio': 'La carpeta no es un repositorio de git.',
      'git.destino_no_vacio': 'La carpeta de destino no está vacía.',
      'git.destino_es_archivo': 'El destino es un archivo, no una carpeta.',
      'git.no_encontrado': 'No se encontró git: instálelo primero.',
      'git.gh_no_encontrado': 'No se encontró GitHub CLI (gh): instálelo primero.',
      'git.plazo': 'El clon superó el plazo de {minutos} min y se canceló.',
      'git.token_invalido': 'El token de GitHub no es válido.',
      'git.url_con_credenciales':
        'La URL no debe llevar usuario ni clave: use un token por separado.',
      'servicios.desconocido': 'Servicio desconocido: {id}.',
      'servicios.no_instalado': '{nombre} no está instalado. Instálelo desde Servicios.',
      'servicios.puerto_invalido': 'El puerto debe ser un número entre 1024 y 65535.',
      'servicios.puerto_web_rango': 'El puerto debe ser 80, 443 o un número entre 1024 y 65535.',
      'servicios.puerto_privilegiado':
        'El puerto {puerto} necesita permisos de administrador en este sistema y WolfCore Dev no los pide. Use el {alternativo}.',
      'servicios.puerto_web_repetido': 'El puerto HTTP y el HTTPS no pueden ser el mismo.',
      'servicios.puerto_reservado_web':
        'El puerto {puerto} está reservado por el sistema: elija otro.',
      'arranque.servicio_invalido': 'El servicio «{id}» no admite el arranque automático.',
      'arranque.proceso_no_existe': 'El proceso «{id}» ya no existe.',
      'arranque.grupo_no_existe': 'El grupo de arranque «{id}» ya no existe.',
      'servicios.puerto_asignado': 'El puerto {puerto} ya está asignado a {otro}.',
      'servicios.puerto_ocupado':
        'El puerto {puerto} lo usa {nombre} (PID {pid}). Ciérrelo o elija otro puerto.',
      'servicios.confirmacion_borrado': 'Para borrar los datos de {nombre} escriba "{id}".',
      'servicios.ftp_no_disponible': 'El servidor FTP no está disponible.',
      'sistema.sin_cliente_ftp':
        'No hay un cliente FTP asociado en este equipo. Instale uno (por ejemplo FileZilla) o copie la dirección.',
      'servicios.mailpit_no_responde': 'Mailpit no responde. Inícielo desde Servicios.',
      'servicios.no_encendio': '{nombre} no llegó a encenderse. Revise Servicios y sus registros.',
      'servicios.iniciar_todo_fallos':
        'Iniciar todo no pudo encender: {nombres}. Revise Servicios y sus registros.',
      'servicios.respaldo_fallo':
        'No se actualizó {nombre}: falló el respaldo previo y no se cambió nada.',
      'servicios.espacio_insuficiente':
        'No hay espacio para copiar los datos: hacen falta {necesarios} MB y quedan {libres} MB libres.',
      'servicios.actualizacion_revertida':
        'La versión {version} no arrancó; {nombre} volvió a {anterior}. El respaldo se conserva.',
      'servicios.restauracion_fallo':
        'La versión nueva no arrancó y no se pudieron devolver los datos de {nombre}. No se encendió nada: los datos tocados están en {fallida} y el respaldo en {respaldo}.',
      'servicios.otra_rama':
        '{nombre} {version} es de una versión principal distinta: créela como instancia nueva.',
      'servicios.misma_version': '{id} ya usa la versión {version}.',
      'servicios.respaldo_sin_cambio':
        'conda-forge todavía no tiene {nombre} {version}; {id} sigue en {anterior}. Inténtelo más tarde.',
      'servicios.instancia_bloqueada':
        '{nombre} está bloqueada: una actualización no pudo devolver sus datos. Los datos tocados están en {fallida} y el respaldo en {respaldo}. Resuélvalo en Servicios → Versiones antes de encenderla.',
      'servicios.datos_apartados':
        '{nombre} no tiene datos en su carpeta, pero hay datos apartados de una actualización: no se crea una carpeta vacía. Revise Servicios → Versiones.',
      'servicios.puerto_reservado':
        'El puerto {puerto} está reservado por el sistema ({desde}–{hasta}): elija otro.',
      'servicios.clave_insuficiente':
        'La clave maestra de {nombre} es demasiado corta: no se arranca sin una clave segura.',
      'servicios.borrado_con_bloqueo':
        '{nombre} tiene una instancia bloqueada tras una actualización: resuélvala antes de borrar sus datos.',
      'servicios.config_no_revertida':
        '{nombre} {version} no arrancó y no se pudo volver a {anterior} en la configuración. Vuelva a elegir {anterior} en Servicios → Versiones.',
      'servicios.puerto_revertido_apagada':
        '{nombre} no arrancó en el puerto nuevo; se volvió al {anterior}, pero tampoco arrancó ahí: quedó apagada en el puerto {anterior}.',
      'servicios.puerto_no_revertido':
        '{nombre} no arrancó en el puerto {nuevo} y no se pudo volver al {anterior} en la configuración: quedó apagada.',
      'instancias.id_invalido': 'El identificador de la instancia no es válido.',
      'instancias.no_existe': 'No existe la instancia {id}.',
      'instancias.existe': 'Ya existe la instancia {id}.',
      'instancias.una_sola': '{nombre} admite una sola instancia.',
      'instancias.ultima': '{id} es la única instancia: no se puede quitar.',
      'instancias.sin_puerto_libre': 'No se encontró un puerto libre para la instancia.',
      'instancias.confirmacion': 'Para continuar escriba "{id}".',
      'instancias.sin_datos': '{id} no tiene datos en su carpeta: elija un respaldo para devolver.',
      'instancias.respaldo_no_existe': 'No existe ese respaldo de {id}.',
      'instancias.respaldo_en_uso':
        'Esa copia la necesita {id}, que está bloqueada: resuélvalo antes.',
      'instancias.version_requerida':
        'No se sabe a qué versión volver {id}: elija una versión instalada de la misma versión principal.',
      'instalador.version_en_uso':
        'No se puede desinstalar {servicio} {version}: la usa la instancia {instancia}.',
      'limpieza.sin_confirmar': 'Falta la confirmación para limpiar versiones.',
      'limpieza.seleccion_invalida': 'La selección de versiones no es válida.',
      'limpieza.en_curso': 'Ya hay una limpieza de versiones en curso.',
      'limpieza.no_existe': '{servicio} {version} ya no está instalada.',
      'limpieza.en_uso': '{servicio} {version} pasó a estar en uso: no se quitó.',
      'limpieza.ruta_insegura':
        'La carpeta de {servicio} {version} no es segura (un enlace o una ruta fuera de bin): no se tocó.',
      'limpieza.version_bloqueada':
        '{servicio} {version} tiene archivos en uso o bloqueados: no se quitó ni se dejó a medias.',
      'limpieza.otro_volumen':
        '{servicio} {version} está en otro disco que la carpeta temporal de datos: no se pudo mover entera y no se tocó.',
      'limpieza.contenido_ajeno':
        '{servicio} {version} tiene paquetes instalados por usted (npm, pip…): hay que aceptar perderlos para quitarla.',
      'limpieza.destino_ocupado':
        'Ya hay una carpeta de {servicio} {version} en bin: no se sobrescribe. Quítela antes de recuperar la otra.',
      'bd.encender_servicio': 'Encienda {nombre} para administrar sus bases.',
      'bd.sin_credenciales': 'No hay credenciales guardadas de {nombre}.',
      'bd.confirmacion_borrado': 'Para borrar la base {nombre} escriba su nombre exacto.',
      'bd.vector_sin_bases': 'Elija al menos una base.',
      'bd.vector_demasiadas': 'Son demasiadas bases en una sola operación.',
      'bd.vector_ocupado': 'Ya hay otra operación de pgvector en curso. Espere a que termine.',
      'bd.vector_confirmacion': 'Confirme la operación para continuar.',
      'bd.vector_no_instalado':
        'pgvector no está instalado: use «Instalar pgvector» en Bases de datos.',
      'bd.usuario_privilegiado':
        'El usuario {usuario} es un administrador o un rol del sistema: elija un usuario propio para el proyecto.',
      'bd.env_sin_confirmar': 'Confirme el cambio del .env antes de escribirlo.',
      'bd.env_cambio':
        'El .env cambió desde que se mostró la vista previa. Revise de nuevo los cambios y confirme otra vez.',
      'bd.env_enlace':
        'El .env de este proyecto es un enlace o está fuera de su carpeta. No se modificó: cambie el puerto a mano.',
      'bd.env_no_aplicable':
        'El .env de este proyecto no se puede cambiar automáticamente. Cambie el puerto a mano.',
      'bd.env_no_confiado': p12Es.codigos['bd.env_no_confiado'],
      'bd.env_instancias':
        'Las instancias indicadas no son dos instancias distintas del mismo motor.',
      'bd.env_base_no_copiada': 'La base {base} no está en {destino}. El .env no se cambió.',
      'bd.usuario_en_uso':
        'Otro proyecto ya usa el usuario {usuario}: no se cambia su clave para no dejarlo sin conexión. No se creó nada.',
      'bd.rol_sin_login':
        'El usuario {usuario} existe pero no puede iniciar sesión (rol sin LOGIN o regla de acceso del servidor). No se cambió nada.',
      'bd.usuario_clave_distinta':
        'El usuario {usuario} ya existe con otra clave. Use su clave actual: no se cambia para no dejar sin conexión a otros proyectos.',
      'bd.mongosh_faltante': 'Falta mongosh: instálelo desde Servicios para administrar MongoDB.',
      'tuneles.sitio_no_encontrado': 'No se encontró el proyecto.',
      'tuneles.sitio_no_confiable': p12Es.codigos['tuneles.sitio_no_confiable'],
      'tuneles.confirmacion_requerida':
        'Publicar {dominio} en internet exige confirmarlo en WolfCore Dev.',
      'tuneles.confirmacion_obsoleta':
        'El túnel de {dominio} cambió desde que se confirmó: confirme de nuevo.',
      'tuneles.cloudflared_no_instalado':
        'cloudflared no está instalado. Instálelo desde Servicios.',
      'tuneles.proveedor_no_disponible': 'El proveedor de túnel {proveedor} no está disponible.',
      'tuneles.cloudflare_sin_cuenta':
        'Conecte primero su cuenta de Cloudflare en las opciones del túnel.',
      'tuneles.cloudflare_sin_credencial':
        'Este túnel no tiene credencial guardada: créelo de nuevo en las opciones del túnel.',
      'tuneles.cloudflare_datos_invalidos':
        'El nombre del túnel (minúsculas, números y guiones) o el dominio público no son válidos.',
      'tuneles.cloudflare_conexion_en_curso': 'Ya hay una conexión con Cloudflare en curso.',
      'tuneles.cloudflare_dominio_distinto':
        'Cloudflare registró {registrado} en lugar de {dominio}: el dominio no pertenece a la zona que autorizó. Borre ese registro en el panel de Cloudflare.',
      'tuneles.cloudflare_conexiones_activas':
        'El túnel {nombre} tiene conexiones activas (cloudflared pide -f para borrarlo). Ciérrelo en todos los equipos donde esté abierto y vuelva a intentarlo, o use «Olvidar solo aquí».',
      'tuneles.nombre_en_uso': 'El túnel {nombre} ya lo usa otro sitio.',
      'tuneles.dominio_en_uso': 'El dominio {dominio} ya lo usa otro sitio.',
      'tuneles.abrir_al_iniciar_no_aplica':
        'Solo los túneles de Cloudflare con nombre (su dominio) pueden abrirse al iniciar.',
      'tuneles.confirmacion_olvidar': 'Olvidar o recrear el túnel {nombre} exige confirmarlo.',
      'tuneles.cloudflare_fallo': 'cloudflared no pudo completar la operación: {detalle}',
      'tuneles.credencial_no_protegida':
        'No se pudo restringir la credencial al usuario, así que no se usó.',
      'tuneles.sin_cifrado':
        'El cifrado del sistema no está disponible: no se pueden guardar credenciales.',
      'tuneles.token_invalido':
        'El token no es válido: solo letras, números y _ . - (de 8 a 200 caracteres). Guárdelo de nuevo en las opciones del túnel.',
      'tuneles.binario_alterado':
        'El archivo de {nombre} instalado ya no es el que se verificó al instalarlo, así que no se usará. Vuelva a instalarlo desde Servicios.',
      'tuneles.ngrok_no_instalado':
        'ngrok no está instalado en este equipo. Instálelo desde ngrok.com y vuelva a intentarlo.',
      'tuneles.ngrok_sin_token': 'Falta el token de ngrok: guárdelo en las opciones del túnel.',
      'tuneles.expose_sin_token': 'Falta el token de Expose: guárdelo en las opciones del túnel.',
      'tuneles.tailscale_no_instalado':
        'Tailscale no está instalado en este equipo. WolfCore Dev no lo instala: instálelo desde tailscale.com.',
      'tuneles.tailscale_sin_sesion':
        'Tailscale no tiene la sesión iniciada: inicie sesión en Tailscale y vuelva a intentarlo.',
      'tuneles.tailscale_puerto_ocupado':
        'Tailscale ya publica algo en el puerto HTTPS {puerto}. WolfCore Dev no lo pisa: retírelo con Tailscale y vuelva a intentarlo.',
      'lan.sitio_no_encontrado': 'No se encontró el sitio.',
      'lan.confirmacion_requerida':
        'Compartir {dominio} en la red local exige confirmarlo en WolfCore Dev.',
      'lan.datos_reales':
        '{dominio} tiene datos reales: no se comparte en la red local, ni con confirmación. Use una copia sin datos de clientes.',
      'lan.sin_red':
        'No hay una red local conectada (Wi-Fi o Ethernet). Conéctese a una red y vuelva a intentarlo.',
      'lan.ip_no_valida':
        'La dirección {ip} ya no es una de su red local. Vuelva a abrir el diálogo y confirme de nuevo.',
      'lan.requiere_https': '{dominio} redirige a HTTPS: compártalo con la opción HTTPS.',
      'lan.sin_puertos':
        'No hay puertos libres entre 8100 y 8199 para la red local (los sitios compartidos y el enlace de la CA usan ese rango). Deje de compartir un sitio o cierre el diálogo de la CA y vuelva a intentarlo.',
      'tuneles.expose_no_instalado':
        'Expose no está instalado. En Windows solo funciona con expose.phar: póngalo en {carpeta}.',
      'tuneles.expose_datos_reales':
        'Expose no se usa con sitios con datos reales: su inspector de peticiones queda visible en toda la red local. Use otro proveedor.',
      'tuneles.datos_reales':
        '{dominio}: tiene datos de clientes; desactive «datos reales» en su tarjeta para poder exponerlo.',
      'tuneles.confirmacion_requerida_tailnet':
        'Compartir {dominio} con su tailnet exige confirmarlo en WolfCore Dev.',
      'tuneles.tailscale_estado_ilegible':
        'No se pudo leer lo que Tailscale ya publica en este equipo, así que no se abrió nada para no pisarlo. Compruebe que Tailscale está en marcha y vuelva a intentarlo.',
      'tuneles.tailscale_no_habilitado':
        'Serve o Funnel no está habilitado en su tailnet. Habilítelo desde {enlace} y vuelva a intentarlo.',
      'tuneles.ngrok_desactualizado':
        'Su ngrok es una versión antigua que no admite lo que WolfCore Dev necesita. Actualícelo (ngrok update) y vuelva a intentarlo.',
      'hosts.dominio_invalido': 'Hay un dominio no válido.',
      'hosts.tiempo_agotado':
        'No hubo respuesta al permiso de administrador en {segundos} s; el archivo hosts quedó igual.',
      'https.sin_dominio': 'Un certificado necesita al menos un dominio.',
      'https.sin_autoridad':
        'No existe la autoridad de certificados de WolfCore Dev. Instale la CA en Ajustes › HTTPS antes de emitir certificados.',
      'clientehttp.peticion_invalida': 'Dato no válido en la petición: {campo}.',
      'clientehttp.variable_sin_definir':
        'La variable «{nombre}» no está definida en el entorno activo.',
      'clientehttp.secreto_faltante':
        'Falta un valor secreto guardado: vuelva a escribirlo y guarde la petición o el entorno.',
      'clientehttp.secreto_no_guardado':
        'No se pudo guardar un valor secreto: no puede tener saltos de línea ni pasar de 16 KB, y el cifrado del sistema debe estar disponible.',
      'clientehttp.url_invalida': 'La URL no es válida.',
      'clientehttp.url_con_credenciales':
        'La URL no puede llevar usuario ni contraseña: use la pestaña de autenticación.',
      'clientehttp.protocolo': 'Solo se admiten URL http:// y https://.',
      'clientehttp.cabecera_invalida': 'La cabecera «{nombre}» no es válida.',
      'clientehttp.cuerpo_grande': 'El cuerpo de la petición supera 1 MB.',
      'clientehttp.plazo': 'La petición superó el plazo de {segundos} s.',
      'clientehttp.cancelado': 'Petición cancelada.',
      'clientehttp.sin_conexion':
        'No se pudo conectar ({motivo}). Revise la dirección, el puerto y que el servidor esté encendido.',
      'clientehttp.certificado': 'No se pudo verificar el certificado del servidor ({motivo}).',
      'clientehttp.demasiadas_redirecciones': 'Más de {max} redirecciones seguidas.',
      'clientehttp.curl_invalido': 'El texto no es un comando curl válido.',
      'clientehttp.curl_grande': 'El texto de curl es demasiado grande (máximo 64 KB).',
      'clientehttp.no_existe': 'El elemento ya no existe.',
      'clientehttp.limite': 'Se alcanzó el límite de elementos guardados.',
      'ejemplohttp.no_arranca': 'No se pudo iniciar el servidor de ejemplo.',
      'laboratoriogit.sin_git': 'No hay git instalado en este equipo.',
      'laboratoriogit.orden_invalida': 'Esa orden no está en la lista del laboratorio.',
      'laboratoriogit.nombre_invalido':
        'El nombre solo puede llevar letras, números, guion y guion bajo (hasta 30 caracteres).',
      'laboratoriogit.mensaje_invalido':
        'El mensaje debe ser de una línea, de hasta 200 caracteres y no empezar por «-».',
      'laboratoriogit.archivo_invalido': 'Ese archivo no es uno de los de práctica.',
      'laboratoriogit.contenido_invalido': 'El contenido debe ser texto de hasta 2000 caracteres.',
      'laboratoriogit.ruta_insegura':
        'La carpeta del laboratorio no es la esperada, así que no se toca.',
      'laboratoriogit.fallo_sistema':
        'El sistema no permitió preparar o usar la carpeta del laboratorio. Pruebe «Reiniciar laboratorio».',
      'herramientas.pid_invalido': 'El PID no es válido.',
      'herramientas.pid_sistema': 'El PID {pid} es del sistema y no se puede finalizar.',
      'herramientas.proceso_propio':
        'No se puede finalizar WolfCore Dev ni el proceso que lo inició.',
      'herramientas.proceso_inexistente': 'El proceso {pid} ya no existe.',
      'procesos.acceso_denegado':
        'No se pudo finalizar {nombre} (PID {pid}): acceso denegado. Se abrió con permisos de administrador o con otra cuenta.',
      'procesos.no_elevable':
        '{nombre} (PID {pid}) no es un servidor de WolfCore Dev: no se ofrece finalizarlo con permisos de administrador.',
      'procesos.sin_confirmar': 'Falta la confirmación para finalizar el proceso.',
      'procesos.elevado_cancelado': 'Se canceló el permiso de administrador; no se finalizó nada.',
      'procesos.elevado_tiempo':
        'Nadie aceptó el permiso de administrador a tiempo; no se finalizó nada.',
      'procesos.elevado_cambio':
        'El proceso {pid} cambió desde que se listó; no se finalizó nada. Actualice la lista.',
      'procesos.elevado_fallo':
        'No se pudo finalizar {nombre} (PID {pid}) ni con permisos de administrador. Reinicie el equipo para liberarlo.',
      'procesos.elevado_no_disponible':
        'Finalizar con permisos de administrador no está disponible aquí.',
      'herramientas.sin_editor':
        'No se encontró ningún editor de código. Instale uno (VS Code, Cursor, PhpStorm, Sublime Text…).',
      'herramientas.editor_no_instalado':
        '{nombre} no está instalado. Elija otro editor en Ajustes.',
      'herramientas.editor_invalido': 'Ese editor no es válido.',
      'herramientas.carpeta_sitio_inexistente': 'La carpeta del proyecto no existe.',
      'herramientas.ruta_no_absoluta': 'La ruta debe ser absoluta.',
      'herramientas.sin_seleccion': 'Elija al menos un elemento.',
      'herramientas.dominio_invalido': 'Hay un dominio o IP no válido.',
      'herramientas.demasiados_dominios':
        'Un certificado admite como máximo {maximo} dominios o IP.',
      'buscar.consulta_invalida': 'Escriba qué buscar (hasta 500 caracteres).',
      'buscar.raiz_invalida': 'La carpeta o el archivo no existe o no es válido.',
      'buscar.regex_invalida': 'La expresión regular no es válida.',
      'buscar.regex_lenta':
        'La expresión regular tarda demasiado: simplifíquela o use texto literal.',
      'buscar.demasiadas': 'Ya hay {maximo} búsquedas en curso: cancele una o espere.',
      'buscar.ruta_vetada': 'Esa carpeta es de datos de WolfCore Dev: no se busca dentro de ella.',
      'buscar.resultado_caducado': 'Ese resultado ya no está disponible: vuelva a buscar.',
      'buscar.resultado_invalido': 'Ese resultado no se puede abrir.',
      'diff.raiz_invalida': 'Elija dos carpetas que existan y que no sean enlaces.',
      'diff.ruta_vetada': 'Esa carpeta es de datos de WolfCore Dev: no se compara.',
      'diff.cancelado': 'Comparación cancelada.',
      'diff.plazo': 'La comparación tardó más de {segundos} s y se canceló.',
      'diff.memoria': 'La comparación necesita demasiada memoria (más de {maximo}) y se canceló.',
      'diff.ocupado': 'Ya hay una comparación en curso: cancélela o espere.',
      'diff.caducado': 'Esa comparación ya no está disponible: vuelva a comparar.',
      'diff.archivo_invalido': 'Ese archivo ya no se puede comparar: cambió o desapareció.',
      'diff.fallo': 'La comparación falló.',
      'red.sin_confirmar': 'Confirme la acción en el diálogo antes de continuar.',
      'red.rango_no_permitido':
        'Solo se exploran redes privadas (10.x, 172.16 a 172.31 y 192.168.x), de hasta 254 equipos.',
      'red.sin_adaptador': 'No hay una red activa que explorar.',
      'red.red_publica': 'En redes públicas no se exploran otros equipos.',
      'red.perfil_desconocido':
        'No se pudo comprobar si la red es privada o pública, así que no se exploran otros equipos.',
      'red.ocupado': 'Ya hay otra operación de Mi red en curso: espere a que termine.',
      'red.equipo_no_valido': 'Solo se admiten direcciones IPv4 privadas de la red local.',
      'red.equipo_desconocido': 'Ese equipo no está en la lista: vuelva a leer la red.',
      'red.mac_invalida': 'La dirección MAC no es válida.',
      'red.alias_invalido': 'El nombre del equipo no es válido.',
      'red.conocidos_llenos': 'Hay demasiados equipos guardados.',
      'red.recurso_no_valido': 'Ese recurso no está en la lista del equipo.',
      'red.carpeta_no_valida': 'Esa carpeta compartida no se puede quitar desde aquí.',
      'red.lectura_fallo': 'No se pudo leer la red de este equipo.',
      'red.quitar_fallo': 'No se pudo dejar de compartir la carpeta.',
      'red.velocidad_fallo': 'No se pudo medir la velocidad: compruebe la conexión.',
      'red.ip_publica_fallo': 'No se pudo consultar la IP pública: compruebe la conexión.',
      'compartir.confirmacion_requerida':
        'Compartir en internet exige confirmarlo en la ventana de WolfCore Dev.',
      'compartir.topes_invalidos':
        'Los topes no son válidos: el tope por archivo va de 1 a 4096 MB, el total de 1 a 16384 MB y el de archivo no puede ser mayor que el total.',
      'compartir.ftp_sin_red':
        'Este equipo no está conectado a una red local: no hay con quién compartir por FTP.',
      'compartir.ftp_sin_puerto':
        'No hay un puerto libre para el FTP de Compartir (2122–2141): cierre el programa que los usa.',
      'contenedores.sin_maquina': 'Podman no tiene una máquina: créela primero en Contenedores.',
      'contenedores.maquina_existe': 'Podman ya tiene una máquina: no se crea otra.',
      'contenedores.maquina_ocupada': 'Ya hay una operación en marcha con la máquina de Podman.',
      'contenedores.maquina_fallo':
        'Podman no pudo completar la operación con la máquina (código {codigo}). Revise los mensajes de Podman que se muestran.',
      'contenedores.maquina_plazo':
        'La operación con la máquina de Podman tardó demasiado y se cortó.',
      'contenedores.maquina_cancelada': 'Operación con la máquina de Podman cancelada.',
      'compartir.ftp_subir_archivo': 'Para permitir subir, comparta una carpeta (no un archivo).',
      'compartir.destino_sitio':
        'La carpeta de un sitio o proyecto (ni nada dentro de ella) no sirve para recibir archivos: elija otra.',
      'ia.ollama_ajeno':
        'Encienda el Ollama de WolfCore Dev para descargar o borrar modelos: este Ollama lo gestiona otro programa.',
      'compartir.ocupado': 'Ya hay algo compartido: deje de compartir primero.',
      'compartir.ruta_invalida': 'Elija una carpeta o un archivo que exista.',
      'compartir.duracion_invalida': 'Elija 15 minutos, 1 hora, 24 horas o 7 días.',
      'compartir.proveedor_invalido': 'Ese túnel no se admite: use Cloudflare o ngrok.',
      'compartir.raiz_unidad': 'La raíz de una unidad no se comparte. Elija una carpeta de dentro.',
      'compartir.carpeta_usuario':
        'La carpeta personal entera (o una que la contenga) no se comparte. Elija una subcarpeta.',
      'compartir.carpeta_datos': 'La carpeta de datos de WolfCore Dev no se comparte.',
      'compartir.sitio_datos_reales':
        'Un sitio con datos reales (ni nada de lo que hay dentro) no se comparte.',
      'compartir.carpeta_secretos':
        'Esa carpeta guarda claves (.ssh, .aws, .git…) y no se comparte.',
      'compartir.carpeta_sistema': 'Las carpetas del sistema no se comparten.',
      'compartir.archivo_sensible':
        'Ese archivo parece guardar un secreto o datos reales y no se comparte.',
      'compartir.carpeta_perfil':
        'Los datos de los programas del usuario (AppData, .claude, .config…) no se comparten.',
      'compartir.archivo_grande':
        'Ese archivo es demasiado grande para revisarlo y no es un medio ni un paquete: no se comparte.',
      'compartir.tunel_sin_url':
        'El túnel no dio su dirección en {segundos} s. Inténtelo de nuevo.',
      'compartir.tunel_cerrado': 'El túnel se cerró antes de terminar de abrirse.',
      'compartir.fallo': 'No se pudo compartir.',
      'inspector.puerto_invalido':
        'Elija un puerto entre {min} y 65535, o déjelo vacío para usar uno libre.',
      'inspector.puerto_ocupado':
        'El puerto {puerto} ya está en uso. Elija otro o déjelo vacío para usar uno libre.',
      'inspector.inactivo': 'El inspector no está escuchando. Pulse «Iniciar» primero.',
      'inspector.peticion_no_existe':
        'Esa petición ya no está: se limpió o salió por el tope de memoria.',
      'inspector.respuesta_invalida':
        'La respuesta no es válida ({campo}). Revise el código (200-599), las cabeceras y el cuerpo (hasta 64 KB).',
      'inspector.metodo_no_reenviable': 'El método {metodo} no se puede reenviar.',
      'inspector.cuerpo_no_reenviable':
        'El cuerpo está truncado o es binario: no se puede reenviar tal cual.',
      'inspector.confirmacion_requerida':
        'Exponer el inspector en internet hay que confirmarlo en la ventana. No se abrió nada.',
      'inspector.secreto_invalido': 'Pegue el secreto del webhook (de 1 a 1024 caracteres).',
      'inspector.fallo': 'No se pudo completar la acción del inspector.',
      'disco.raiz_invalida': 'Elija una carpeta o unidad que exista y se pueda leer.',
      'disco.cancelado': 'Análisis cancelado.',
      'info.ruta_invalida': 'La ruta no es válida: debe ser absoluta y local.',
      'info.no_existe': 'El archivo o la carpeta no existe.',
      'info.sin_ruta':
        'Este elemento no es un archivo del disco (por ejemplo, un adjunto o algo dentro de un zip): guárdelo primero en una carpeta.',
      'info.enlace': 'Es un enlace: elija el archivo o la carpeta de destino.',
      'info.hash_grande': 'El archivo supera {maximo} MB: no se calculan los hashes.',
      'disco.plazo': 'El análisis tardó más de {minutos} min y se canceló.',
      'disco.memoria': 'El análisis necesita demasiada memoria (más de {maximo}).',
      'disco.ocupado': 'Ya hay un análisis en curso: cancélelo o espere.',
      'disco.caducado': 'Ese análisis ya no está disponible: vuelva a analizar.',
      'disco.entrada_invalida': 'Esa carpeta ya no existe o cambió: vuelva a analizar.',
      'disco.fallo': 'El análisis falló.',
      'terminal.no_abrio': 'No se pudo abrir la terminal.',
      'terminal.no_instalada': '{nombre} no está instalada. Elija otra terminal en Ajustes.',
      'wsl.no_disponible': 'WSL no está disponible en este equipo.',
      'wsl.distro_invalida': 'Esa distribución no existe o no se puede abrir.',
      'terminal.invalida': 'Esa terminal no es válida.',
      'terminal.powershell_restringido':
        'PowerShell está en modo de lenguaje restringido en este equipo (directiva de la organización o AppLocker): WolfCore Dev no puede abrir la terminal. Ábrala usted en la carpeta del proyecto.',
      'proyectos.no_existe': 'No existe el proyecto.',
      'sitios.subdominios_cambiaron':
        'Los subdominios o el archivo hosts cambiaron desde la vista previa: revíselos y vuelva a guardar.',
      'sitios.bajo_demanda_invalido':
        'Arranque bajo demanda no válido: los minutos deben estar entre 5 y 1440.',
      'sitios.subdominio_invalido':
        'Subdominio no válido: use letras, números y guiones, sin puntos ni espacios.',
      'sitios.dominio_invalido':
        'El dominio {dominio} no es válido: use letras, números, guiones y puntos, con una extensión como .test.',
      'sitios.dominio_publico_sin_confirmar':
        '{dominio} existe en internet: confirme que este sitio tapará el real en este equipo para usarlo.',
      'sitios.subdominio_ocupado': '{dominio} ya es un dominio del sitio {sitio}.',
      'sitios.subdominios_sin_confirmar':
        'Confirme el cambio del archivo hosts antes de guardar los subdominios.',
      'sitios.datos_reales_sin_confirmar':
        'Desactivar «datos reales» de «{nombre}» exige confirmarlo en WolfCore Dev.',
      'sitios.datos_reales_borrar_sin_confirmar':
        'Borrar «{nombre}», que tiene datos de clientes, exige confirmarlo en WolfCore Dev.',
      'sitios.datos_reales_cancelado': 'Se dejó «datos reales» activado en «{nombre}».',
      'sandbox.no_disponible': 'Windows Sandbox no está disponible en este equipo.',
      'sandbox.cambio':
        'La configuración o el proyecto cambiaron desde que se mostraron. Vuelva a pulsar «Abrir en Windows Sandbox».',
      'sandbox.externas_sin_confirmar':
        'El proyecto tiene enlaces a carpetas de fuera: confirme aparte que también serán visibles.',
      'sandbox.arbol_grande':
        'La carpeta del proyecto es demasiado grande para revisar sus enlaces (más de {entradas} entradas o {segundos} s). No se abrió nada.',
      'sandbox.carpeta_protegida':
        'Esa carpeta es su perfil de usuario, una de sus carpetas principales o del sistema: no se abre en Windows Sandbox.',
      'sandbox.carpeta_no_existe': 'Esa carpeta ya no existe. Elíjala de nuevo.',
      'sandbox.sin_confirmar':
        'Confirme la acción en la ventana de WolfCore Dev antes de continuar.',
      'sandbox.ocupado': 'Ya se está activando Windows Sandbox. Espere a que termine.',
      'sandbox.no_activable':
        'Windows Sandbox no se puede activar desde aquí en este momento. Vuelva a comprobar el estado.',
      'sandbox.reinicio_fallo':
        'No se pudo programar ni cancelar el reinicio. Hágalo desde el menú Inicio de Windows.',
      'sandbox.confirmacion_requerida':
        'Abrir en Windows Sandbox exige confirmarlo en la ventana de WolfCore Dev. No se abrió nada.',
      'proyectos.no_confiado': p12Es.codigos['proyectos.no_confiado'],
      'proyectos.receta_en_curso': 'Ya hay una receta en curso para este proyecto.',
      'proyectos.paso_no_omitible': 'El paso "Crear el sitio" no se puede omitir.',
      'workspaces.no_existe': 'No existe ese grupo de arranque (workspace).',
      'workspaces.invalido': 'El grupo no es válido: revise su nombre y sus elementos.',
      'workspaces.captadores_exclusivos':
        'Dos captadores de correo no pueden estar encendidos a la vez: solo corre uno.',
      'workspaces.elemento_fallo':
        'No se pudo completar la operación con {elemento}. Revise Servicios y sus registros.',
      'workspaces.base_no_responde':
        '{elemento} no se inició porque la base de datos de ese proyecto no responde.',
      'reverb.no_laravel': 'Reverb solo está disponible en proyectos Laravel.',
      'reverb.no_confiado': p12Es.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'Falta el paquete laravel/reverb: instálelo con composer require laravel/reverb.',
      'reverb.sin_confirmar': 'Confirme que quiere encender Reverb.',
      'reverb.sin_activar': 'Encienda Reverb en el proyecto primero.',
      'tareas.cron_invalida':
        'La expresión cron no es válida. Use 5 campos: minuto, hora, día del mes, mes y día de la semana (por ejemplo, 0 3 * * *).',
      'tareas.comando_invalido':
        'El comando no está permitido. Use php, node, npm run o python con un archivo del proyecto, sin código en la línea (-r, -e, -c).',
      'tareas.invalida': 'La tarea no es válida: revise el nombre, el horario y el comando.',
      'tareas.no_existe': 'Esa tarea ya no existe.',
      'tareas.sin_confirmar': 'Confirme el comando de la tarea para poder ejecutarla.',
      'tareas.sitio_no_confiado': p12Es.codigos['tareas.sitio_no_confiado'],
      'tareas.receta_cambio': p12Es.codigos['tareas.receta_cambio'],
      'tareas.aislado':
        'Esta es una carpeta de datos de prueba (WOLFCORE_DATOS): permita las tareas programadas para ejecutarlas.',
      'tareas.carpeta': 'No existe la carpeta del proyecto: la tarea no se puede ejecutar.',
      'tareas.en_curso': 'La tarea ya se está ejecutando.',
      'tareas.demasiadas': 'Hay demasiadas tareas en este proyecto (máximo {maximo}).',
      'cli.no_autorizado':
        'La orden de la CLI no está autorizada: vuelva a ejecutarla con la app de WolfCore Dev abierta.',
      'cli.orden_desconocida': 'WolfCore Dev no conoce esa orden de la CLI.',
      'cli.argumentos_invalidos': 'Los argumentos de la orden no son válidos.',
      'cli.solicitud_grande': 'La solicitud es demasiado grande (máximo {maximo} bytes).',
      'cli.formato_no_admitido': 'La solicitud no tiene el formato que acepta la CLI.',
      'cli.plazo':
        'La orden tardó demasiado: puede que siga en curso. Revise el estado en WolfCore Dev.',
      'cli.ocupado':
        'WolfCore Dev está atendiendo demasiadas órdenes de la CLI: espere un momento.',
      'cli.requiere_confirmacion':
        'Esta orden publica o cambia algo y exige confirmarla (--si) en {sitio}.',
      'cli.requiere_confirmacion_datos_reales':
        '{sitio} tiene datos reales: confirme también con la opción de datos reales de la orden (el dominio del sitio).',
      'cli.requiere_confirmacion_global':
        'Cambiar el PHP de todas las terminales exige confirmarlo (--si).',
      'cli.confirmacion_rechazada':
        'La confirmación en la ventana de WolfCore Dev se rechazó o no estaba disponible: no se hizo nada.',
      'cli.confirmacion_vencida':
        'Nadie confirmó en la ventana de WolfCore Dev a tiempo: no se hizo nada.',
      'cli.tunel_fallo': 'No se pudo abrir el túnel. Revise su registro en WolfCore Dev.',
      'cli.inicio_fallo':
        'No se pudo iniciar todo lo pedido. Revise los registros en WolfCore Dev.',
      'cli.parada_fallo':
        'No se pudo detener todo lo pedido. Revise los registros en WolfCore Dev.',
      'cli.interno': 'Error interno del servidor de la CLI.',
      'cli.proveedor_distinto':
        'El sitio usa otro proveedor de túnel ({proveedor}). Revise y confirme de nuevo.',
      'cli.sitio_no_encontrado': 'El sitio {sitio} no existe.',
      'cli.carpeta_invalida':
        'La carpeta no existe, es del sistema o es la carpeta de datos de WolfCore Dev.',
      'cli.carpeta_sin_sitio':
        'Esa carpeta no pertenece a ningún sitio de WolfCore Dev: vincúlela primero.',
      'cli.ya_vinculada': 'Esa carpeta ya es el sitio {sitio}.',
      'cli.tipo_no_soportado':
        'Los proyectos de tipo {tipo} se crean desde la interfaz de WolfCore Dev.',
      'cli.sitio_sin_php': 'El sitio {sitio} no usa PHP.',
      'cli.version_no_instalada':
        '{servicio} {version} no está instalado. Instálelo desde Servicios.',
      'cli.fuente_no_existe': 'Ese registro todavía no existe.',
      'cli.token_no_protegido':
        'No se pudo restringir el archivo del token al usuario actual: la CLI no se activa.',
      'cli.carpeta_ajena':
        'La carpeta run/ de la carpeta de datos es de otro usuario: la CLI no se activa.',
      'cli.ruta_invalida': 'La ruta de WolfCore Dev tiene caracteres que wolf.cmd no admite.',
      'cli.path_aislado':
        'Con una carpeta de datos de prueba (WOLFCORE_DATOS) no se cambia el PATH del usuario.',
      'cli.sin_cliente': 'Esta versión de WolfCore Dev no trae el cliente wolf (falta compilarlo).',
      'cli.demasiados_dialogos':
        'Demasiadas confirmaciones en el último minuto: espere un momento y vuelva a intentarlo.',
      'cli.error': 'No se pudo completar la orden: {detalle}',
      'proyectos.carpeta_no_vacia':
        'La carpeta del proyecto ya tiene archivos: elija otra o vacíela.',
      'secretos.sin_cifrado':
        'El cifrado del sistema no está disponible: no se puede guardar la clave del usuario propio. No se cambió nada.',
      'proyectos.clave_bd_falta':
        'Falta la clave guardada del usuario {usuario}: no se escribió nada. En el gestor de .env, "Usar usuario propio" genera una clave nueva.',
      'env.archivo_grande': 'El archivo de variables es demasiado grande (máximo {maximo}).',
      'env.no_regular': 'El archivo .env no es un archivo normal: no se lee ni se modifica.',
      'env.clave_inexistente': 'La variable {clave} no existe.',
      'env.cambio_invalido': 'Un cambio del .env no es válido.',
      'env.variable_invalida': 'El cambio de la variable {clave} no es válido.',
      'env.solo_lectura': 'La variable {clave} ocupa varias líneas: edítela a mano en el archivo.',
      'env.usuario_compartido':
        'La base {base} también la usa el proyecto {proyecto}: confirme si quiere compartir su usuario.',
      'env.cambio_externo':
        'El .env cambió desde que se mostró la vista previa: revíselo de nuevo antes de guardar.',
      'env.meilisearch_no_disponible': 'Meilisearch no está instalado: instálelo en Servicios.',
      'env.redis_no_disponible': 'Redis no está instalado: instálelo en Servicios.',
      'env.sin_confirmar': 'Confirme que quiere guardar los cambios del .env.',
      'env.versionado':
        'Git ya sigue el .env de este proyecto: el próximo commit subiría sus valores. Confirme aparte para continuar.',
      'env.versionado_desconocido':
        'No se pudo comprobar si git sigue el .env de este proyecto: confirme aparte para continuar.',
      'env.copia_invalida': 'La copia del .env no es válida o ya no existe.',
      'env.sin_base': 'El .env de este proyecto no tiene una conexión a una base de datos.',
      'env.base_no_resuelta':
        'La base de este proyecto no es de un servidor local de WolfCore Dev: no se cambió nada.',
      'env.motor_no_soportado': 'Por ahora "Usar usuario propio" funciona con MySQL y MariaDB.',
      'env.ya_usa_usuario_propio': 'Este proyecto ya usa un usuario propio.',
      'plantillas.id_invalido': 'El identificador de la plantilla no es válido.',
      'plantillas.no_existe': 'La plantilla no existe.',
      'plantillas.danada':
        'La plantilla está dañada o fue modificada: no se usa. Bórrela y guárdela de nuevo.',
      'plantillas.demasiado_grande':
        'El proyecto tiene demasiados archivos o pesa demasiado para guardarlo como plantilla (hasta {maximo} archivos). Excluya carpetas grandes.',
      'plantillas.demasiado_pesada':
        'El proyecto pesa demasiado para guardarlo como plantilla (hasta {maximo}). Excluya carpetas grandes.',
      'plantillas.exclusion_invalida':
        'Una de las exclusiones no es válida (use nombres o rutas relativas, sin "..").',
      'plantillas.nombre_invalido':
        'El nombre de la plantilla no es válido (de 1 a 60 caracteres).',
      'plantillas.esquema_fallo':
        'No se pudo leer el esquema de la base del proyecto: compruebe que su servicio esté encendido.',
      'plantillas.base_no_resuelta':
        'No se puede guardar la plantilla: el servidor de la base es remoto o ninguno de los servicios locales usa ese puerto.',
      'plantillas.sin_generador_base':
        'Este tipo de proyecto no tiene un generador base: la plantilla debe incluir los archivos del proyecto.',
      'plantillas.exclusiones_nuevas':
        'La plantilla trae un archivo que ahora se excluye ({archivo}): guárdela de nuevo desde el proyecto o bórrela.',
      'plantillas.motor_distinto':
        'El esquema de la plantilla es de MySQL y el servidor elegido es MariaDB (o al revés): puede haber diferencias. Confirme que quiere continuar.',
      'bd.sql_no_permitido':
        'El esquema trae una sentencia que no es de estructura y no se ejecutó nada: {sentencia}',
      'bd.extension_no_permitida':
        'El esquema pide la extensión {nombre}, que no está en la lista permitida: no se restauró nada.',
      'bd.esquema_fallo': 'No se pudo restaurar el esquema completo: no se dejó nada a medias.',
      'bd.datos_no_permitidos':
        'El volcado de datos trae algo que no son datos (solo se aceptan INSERT, LOCK TABLES y SET): no se importó nada.',
      'bd.datos_fallo':
        'No se pudieron importar los datos: la base quedó como estaba, sin nada a medias.',
      'bd.lentas_confirmar':
        'Cambiar el registro de consultas lentas afecta a todo el servidor: hay que confirmarlo. No se cambió nada.',
      'bd.lentas_umbral_invalido': 'El tiempo debe estar entre 0,1 y 60 segundos.',
      'bd.lentas_motor_no_soportado':
        'Las consultas lentas solo se pueden cambiar en MySQL, MariaDB y PostgreSQL gestionados por WolfCore Dev.',
      'bd.lentas_literal_no_permitido':
        'No se muestra el SQL con sus valores: la base tiene datos reales o la consulta no se puede atribuir a una base conocida.',
      'bd.lentas_entrada_no_existe': 'Esa consulta ya no está en el registro. Vuelva a leerlo.',
      'bd.lentas_fallo':
        'No se pudo leer o cambiar el registro de consultas lentas. Compruebe que el servidor está encendido.',
      'bd.registro_confirmar':
        'El registro de consultas afecta a todo el servidor: hay que confirmarlo. No se cambió nada.',
      'bd.registro_motor_no_soportado':
        'El registro de consultas es para MySQL, MariaDB y PostgreSQL.',
      'bd.registro_no_gestionada':
        'Solo se puede usar en un servidor gestionado por WolfCore Dev: en uno externo cambiaría la configuración de otro programa.',
      'bd.registro_minutos_invalidos':
        'El apagado automático debe estar entre {min} y {max} minutos.',
      'bd.registro_fallo':
        'No se pudo leer o cambiar el registro de consultas. Compruebe que el servidor está encendido.',
      'bd.esquema_base_no_existe': 'La base no existe en ese servidor.',
      'bd.esquema_motor_no_soportado': 'El visor de esquema es para MySQL, MariaDB y PostgreSQL.',
      'bd.esquema_lectura_fallo':
        'No se pudo leer el esquema de la base. Compruebe que el servidor está encendido.',
      'bd.explorador_motor_no_soportado':
        'El explorador de datos es para MySQL, MariaDB y PostgreSQL.',
      'bd.explorador_base_no_existe': 'La base no existe en ese servidor.',
      'bd.explorador_tabla_no_valida': 'Falta la tabla a explorar.',
      'bd.explorador_tabla_no_existe': 'La tabla no existe en esa base.',
      'bd.explorador_filtro_no_valido': 'El filtro o el orden no son válidos.',
      'bd.explorador_sql_vacio': 'Escriba una consulta.',
      'bd.explorador_una_sentencia': 'Ejecute una sola sentencia por escritura.',
      'bd.explorador_solo_lectura':
        'En modo lectura solo se permiten consultas (SELECT, WITH, SHOW, DESCRIBE, EXPLAIN, TABLE o VALUES). Use el modo escritura para cambiar datos.',
      'bd.lector_no_disponible':
        'No se puede abrir el modo lectura: falta el usuario de solo lectura.',
      'bd.pgadmin_no_disponible': 'pgAdmin no se puede abrir desde aquí.',
      'bd.pgadmin_no_reparado':
        'No se pudo reparar pgAdmin. Si lo tiene abierto, ciérrelo y vuelva a intentarlo.',
      'bd.pgadmin_clave_perdida':
        'Se perdió la contraseña de pgAdmin. Use «Restablecer pgAdmin» para volver a empezar.',
      'bd.pgadmin_restablecer_innecesario':
        'Solo se puede restablecer pgAdmin cuando se perdió la contraseña.',
      'herramienta.dbeaver_no_disponible': 'DBeaver no se puede abrir desde aquí.',
      'perfiles.destino_invalido': 'Elija dónde guardar el perfil (un archivo .wolfperfil).',
      'perfiles.frase_debil': 'La frase de la CA debe tener al menos {minimo} caracteres.',
      'respaldo_nube.carpeta_invalida':
        'No se puede usar esa carpeta: elija una carpeta normal que exista (no un enlace, ni la raíz de una unidad, ni la carpeta de datos de WolfCore Dev).',
      'respaldo_nube.no_escribe':
        'No se pudo escribir en la carpeta elegida. Compruebe que existe y que tiene permiso de escritura.',
      'respaldo_nube.verificacion':
        'El respaldo no pasó la verificación, así que no se guardó. No se borró ninguna copia anterior.',
      'respaldo_nube.archivo_invalido': 'Ese archivo no es un respaldo de WolfCore Dev.',
      'copias.sin_destino': 'Elija dónde guardar las copias de seguridad.',
      'copias.en_curso': 'Ya hay una copia en curso. Espere a que termine.',
      'copias.fallo': 'No se pudo hacer la copia de seguridad.',
      'copias.nada_que_copiar': 'Con lo elegido no hay nada que copiar.',
      'copias.nada_que_restaurar': 'Elija qué restaurar.',
      'copias.proyecto_sin_carpeta': 'La carpeta del proyecto no existe.',
      'copias.demasiado_grande': 'La copia sería demasiado grande (hasta {maximo} GB).',
      'copias.no_escribe':
        'No se pudo escribir en la carpeta de las copias. Compruebe que existe y que tiene permiso de escritura.',
      'copias.verificacion': 'La copia no pasó la verificación y no se guardó.',
      'copias.no_encontrada': 'Esa copia ya no está en el destino.',
      'copias.copia_danada': 'La copia está dañada o fue modificada: no se restauró nada.',
      'copias.contrasena_requerida': 'Escriba la contraseña de las copias.',
      'copias.contrasena_incorrecta': 'La contraseña no es correcta: no se restauró nada.',
      'copias.contrasena_debil': 'La contraseña debe tener al menos {minimo} caracteres.',
      'copias.clave_ilegible':
        'No se pudo leer una clave guardada de las copias: vuelva a escribirla.',
      'copias.sin_cifrado_sistema':
        'Este equipo no puede guardar claves cifradas (el cifrado del sistema no está disponible).',
      'copias.confirmacion': 'Confirme la restauración para continuar.',
      'copias.no_preparada': 'Vuelva a abrir la copia para restaurarla.',
      'copias.sin_carpeta': 'Elija la carpeta donde restaurar.',
      'copias.destino_existe':
        'Ya existe una carpeta o un archivo con ese nombre en el destino: no se escribió nada.',
      'copias.instancia_apagada':
        'Encienda la instancia {instancia} de WolfCore Dev para usar su base.',
      'copias.instancia_incompatible': 'La base es de otro motor que la instancia {instancia}.',
      'copias.s3_invalido': 'El dato «{campo}» del almacenamiento S3 no es válido.',
      'copias.s3_sin_https':
        'El endpoint de S3 debe usar HTTPS (solo 127.0.0.1 o [::1] pueden ir sin él).',
      'copias.s3_sin_claves': 'Faltan la clave de acceso o la clave secreta de S3.',
      'copias.s3_credenciales': 'El almacenamiento rechazó las claves de acceso.',
      'copias.s3_no_existe': 'El bucket no existe en ese almacenamiento.',
      'copias.s3_red':
        'No se pudo conectar con el almacenamiento S3. Compruebe el endpoint y la red.',
      'copias.s3_respuesta': 'El almacenamiento S3 respondió con un error ({estado}).',
      'copias.sin_cifrar':
        'Esta copia no está cifrada y las copias van cifradas: no se puede comprobar su origen.',
      'copias.nombre_no_coincide':
        'La copia no corresponde a su nombre (fecha, equipo o tipo distintos): no se restauró nada.',
      'perfiles.frase_incorrecta': 'La frase no es correcta: no se importó nada.',
      'perfiles.certificados_sin_ca':
        'Los certificados de los sitios solo viajan junto con la CA cifrada: incluya la CA con una frase.',
      'perfiles.no_existe': 'El archivo del perfil no existe.',
      'perfiles.danado': 'El perfil está dañado o fue modificado: no se importó nada.',
      'perfiles.demasiado_grande': 'El perfil es demasiado grande (hasta {maximo}).',
      'perfiles.version_no_soportada':
        'El perfil es de una versión más nueva de WolfCore Dev (formato {version}): actualice la app para importarlo.',
      'perfiles.sin_confirmar': 'Confirme que quiere importar el perfil.',
      'perfiles.vista_previa_vieja':
        'La carpeta de datos o el perfil cambiaron desde la vista previa: revísela otra vez.',
      'perfiles.carpeta_datos_invalida':
        'WOLFCORE_DATOS no es una carpeta de datos válida: debe ser absoluta, no del sistema y distinta de la carpeta real.',
      'perfiles.confirmar_reemplazar_ca':
        'El perfil trae una CA y este equipo ya tiene la suya: compare la huella y confirme aparte que quiere reemplazarla (solo si es su propia CA).',
      'herramientas.imagen_tipo':
        'Ese archivo no es una imagen admitida (PNG, JPG, WebP, GIF, BMP o ICO) o su contenido no coincide con el tipo.',
      'herramientas.imagen_grande': 'La imagen pesa demasiado (hasta {maximo}).',
      'herramientas.imagen_dimensiones':
        'La imagen es demasiado grande ({ancho}×{alto} px; hasta {maximo} px por lado) y no se abre por seguridad.',
      'herramientas.zip_sin_archivos': 'No hay archivos para comprimir (los enlaces no se siguen).',
      'herramientas.zip_demasiados': 'Hay demasiados archivos para comprimir (hasta {maximo}).',
      'herramientas.zip_grande': 'Lo que se quiere comprimir pesa demasiado (hasta {maximo}).',
      'herramientas.pdf_invalido': 'El archivo no es un PDF que se pueda optimizar.',
      'herramientas.pdf_grande': 'El PDF pesa demasiado (hasta {maximo}).',
      'herramientas.pdf_cifrado': 'El PDF está protegido con contraseña y no se puede optimizar.',
      'herramientas.pdf_plazo': 'El PDF tardó más de {segundos} s y se canceló.',
      'herramientas.salida_ocupada': 'No se encontró un nombre libre para el archivo nuevo.',
      'captura.atajo_invalido':
        'Ese atajo no es válido: use Ctrl, Alt, Mayús o Super con una letra, un número o una tecla F.',
      'captura.atajo_no_permitido':
        'Ese atajo no se permite: use Ctrl o Super con otro modificador (Ctrl+Alt sin Mayús es AltGr y quita la @) y evite atajos comunes como Ctrl+C o Alt+F4.',
      'captura.atajo_ocupado': 'El atajo {atajo} ya lo usa otro programa.',
      'captura.no_disponible': 'La captura de pantalla no está disponible en este equipo.',
      'captura.permiso_denegado': 'Falta el permiso de grabación de pantalla.',
      'captura.sin_imagen': 'No hay ninguna imagen para capturar.',
      'captura.imagen_invalida': 'La imagen de la captura no es válida.',
      'conversor.formato': 'Esa conversión no está disponible.',
      'disco.sin_confirmar': 'Confirme la limpieza en el diálogo antes de continuar.',
      'disco.categoria_invalida': 'Esa categoría de limpieza no existe.',
      'disco.ruta_vetada':
        'La categoría toca una ruta protegida (datos, respaldos, proyectos o FlyEnv); no se limpió nada.',
      'disco.sin_analisis': 'Analice de nuevo antes de limpiar: el análisis caducó o falta.',
      'disco.ocupada': 'Ya hay un análisis o una limpieza en curso.',
      'disco.sin_registro': 'No se pudo crear el registro de la limpieza; no se borró nada.',
      'apps.sin_confirmar': 'Confirme la desinstalación en el diálogo antes de continuar.',
      'apps.id_invalido': 'Esa aplicación no está en la lista de las que se pueden desinstalar.',
      'dns.sin_confirmar': 'Confirme el cambio de DNS en el diálogo antes de continuar.',
      'dns.id_invalido': 'Esa conexión de red no es válida.',
      'dns.proveedor_invalido': 'Ese proveedor de DNS no está disponible.',
      'editor.sin_confirmar': 'Confirme el guardado antes de continuar.',
      'editor.confirmacion_reforzada':
        'Este archivo parece guardar secretos o es de un sitio con datos reales: confirme con refuerzo para guardarlo.',
      'editor.ruta_invalida': 'La ruta del archivo no es válida.',
      'editor.no_existe': 'El archivo no existe.',
      'editor.no_regular': 'Solo se editan archivos normales.',
      'editor.ruta_vetada':
        'Ese archivo está en la carpeta de datos de WolfCore Dev: no se abre ni se guarda desde el editor.',
      'editor.archivo_env':
        'Los archivos .env se gestionan desde las variables del proyecto, no desde el editor.',
      'editor.demasiado_grande': 'El archivo es demasiado grande para el editor (máximo {maximo}).',
      'editor.binario': 'El archivo no es de texto (es binario): no se edita aquí.',
      'editor.codificacion': 'El archivo no está en UTF-8: el editor no lo abre para no dañarlo.',
      'editor.no_abierto':
        'Ese archivo no se abrió en el editor (o su versión cambió): ábrelo de nuevo.',
      'editor.eol_mixto': 'El archivo mezcla saltos de línea: confirme normalizarlos para guardar.',
      'editor.contenido_invalido': 'El contenido no es texto válido.',
      'editor.huella_invalida': 'Falta la huella del archivo abierto: ábralo de nuevo.',
      'editor.archivo_cambiado':
        'El archivo cambió fuera del editor desde que se abrió. Recárgalo o confirma sobrescribirlo.',
      'editor.copia_fallo': 'No se pudo hacer la copia previa ({codigo}); no se guardó nada.',
      'editor.lectura_fallo': 'No se pudo leer el archivo ({codigo}).',
      'editor.escritura_fallo': 'No se pudo guardar el archivo ({codigo}). El original no se tocó.',
      'memoria.sin_confirmar': 'Confirme la acción en el diálogo antes de continuar.',
      'memoria.modo_invalido': 'Ese nivel de liberación no existe.',
      'memoria.no_disponible': 'Liberar memoria no está disponible aquí o no pudo leer el sistema.',
      'conversor.archivo_invalido':
        'El archivo está dañado o no es del tipo que indica su extensión.',
      'conversor.archivo_grande': 'El archivo pesa demasiado (hasta {maximo}).',
      'conversor.archivo_peligroso':
        'El archivo parece un ZIP bomba o está manipulado (demasiado contenido, entidades XML o nombres no válidos) y no se abre por seguridad.',
      'conversor.limite_filas': 'La tabla tiene demasiadas filas (hasta {maximo}).',
      'conversor.limite_columnas': 'La tabla tiene demasiadas columnas (hasta {maximo}).',
      'conversor.limite_paginas': 'El PDF tiene demasiadas páginas (hasta {maximo}).',
      'conversor.pdf_cifrado': 'El PDF está protegido con contraseña y no se puede convertir.',
      'conversor.plazo': 'La conversión tardó más de {segundos} s y se canceló.',
      'conversor.ocupado': 'Ya hay una conversión en curso y otra en espera: espere a que termine.',
      'conversor.cancelado': 'Conversión cancelada.',
      'conversor.libreoffice_ausente':
        'Esa conversión necesita LibreOffice y no está instalado en este equipo (WolfCore Dev no lo instala).',
      'conversor.libreoffice_fallo': 'LibreOffice no pudo convertir el documento.',
      'conversor.limite_celdas': 'La tabla tiene demasiadas celdas (hasta {maximo}).',
      'conversor.memoria': 'El archivo necesita demasiada memoria (más de {maximo}) y se canceló.',
      'conversor.pdf_no_disponible': 'La impresión a PDF no está disponible en este momento.',
      'herramientas.imagen_pixeles':
        'La imagen tiene demasiados píxeles en total ({ancho}×{alto} px; hasta {maximo}) y no se abre por seguridad.',
      'herramientas.zip_cambio': 'Un archivo cambió mientras se comprimía: vuelva a intentarlo.',
      'herramientas.pdf_demasiado_complejo':
        'El PDF es demasiado complejo (inflaría más memoria de la permitida) y se canceló.',
      'herramientas.salida_denegada':
        'No se puede escribir en esa ubicación: revise el permiso o que la carpeta exista.',
      'herramientas.fuera_de_la_ca':
        'La CA de WolfCore Dev solo firma dominios .test, localhost y direcciones locales: {dominio} no se puede incluir.',
      'perfiles.frase_requerida':
        'Escriba la frase del perfil para importar sus bases o su CA (o importe sin las bases).',
      'perfiles.sin_espacio':
        'No hay espacio libre suficiente para importar el perfil: hacen falta {necesarios} y hay {libres}.',
      'perfiles.ca_sin_restricciones':
        'Esta CA puede firmar cualquier sitio web: impórtela solo si es la suya y compare la huella. Confírmelo aparte para continuar.',
      'perfiles.ca_restricciones_ajenas':
        'La CA del perfil tiene restricciones de nombre que no son las de WolfCore Dev: no se importa.',
      'perfiles.instantanea_fallo':
        'No se pudo guardar la copia previa del entorno: no se cambió nada. Revise el espacio en disco y los permisos de la carpeta de datos.',
      'perfiles.en_curso': 'Ya hay una importación de perfil en curso: espere a que termine.',
      'importar.origen_apagado':
        'No se pudo conectar al servidor de base de datos del otro programa: enciéndalo desde ese programa e inténtelo de nuevo. Los sitios sí se importaron.',
      'importar.origen_no_local': 'El servidor de origen debe estar en este equipo (127.0.0.1).',
      'importar.origen_rechazado': 'El servidor de origen rechazó el usuario o la clave.',
      'importar.origen_version':
        'La versión del servidor de origen no se puede importar con lo que hay instalado en WolfCore Dev.',
      'importar.volcado_enorme':
        'Los datos de la base pesan más de {maximo} MB: no se importan de una vez.',
      'importar.motor_no_soportado':
        'Solo se importan bases de MySQL y MariaDB desde otros programas.',
      'importar.ruta_fuera':
        'Se descartó una carpeta o archivo que apunta fuera de la instalación o a una carpeta del sistema.',
      'importar.carpeta_invalida': 'Se descartó una carpeta que ya no existe o no es una carpeta.',
      'importar.archivo_grande':
        'Un archivo de configuración pesa más de {maximo} KB y no se leyó.',
      'importar.archivo_ilegible': 'Un archivo de configuración no es de texto o no se pudo leer.',
      'importar.demasiados':
        'Hay demasiados sitios o archivos de configuración: solo se leyeron los primeros.',
      'importar.candidato_desconocido':
        'Ese sitio ya no aparece en el programa de origen: vuelva a buscar.',
      'importar.ya_vinculado': 'Esa carpeta ya es un sitio de WolfCore Dev.',
      'importar.dominio_existe':
        'Ya hay un sitio con el dominio {dominio}: cámbielo antes de importar.',
      'importar.sin_php':
        'Este sitio necesita PHP y no hay ninguna versión instalada: instálela desde Servicios.',
      'importar.base_existe':
        'La base {nombre} ya existe en el destino y no se tocó. Confirme el reemplazo para importarla (se hace una copia antes).',
      'importar.base_fallo':
        'No se pudo importar la base {nombre}: quedó como estaba, sin nada a medias.',
      'importar.sitio_fallo': 'No se pudo crear el sitio.',
      'importar.origen_invalido':
        'Los datos del servidor de origen no son válidos (usuario, clave o puerto).',
      'importar.sin_seleccion': 'Elija al menos un sitio para importar.',
      'importar.en_curso': 'Ya hay una importación en curso: espere a que termine.',
      'importar.cancelado': 'Importación cancelada: lo que se estaba importando quedó como estaba.',
      'importar.origen_estancado':
        'El servidor del otro programa dejó de responder durante el volcado: no se importó la base.',
      'importar.sin_espacio':
        'No hay espacio libre suficiente para importar la base: hacen falta unos {necesarios} MB y hay {libres} MB.',
      'importar.origen_fallo': 'No se pudo volcar la base del otro programa.',
      'importar.clave_no_ascii':
        'La clave tiene acentos o símbolos que no se pueden pasar al volcado: use una clave solo con caracteres ASCII.',
      'plantillas.sin_esquema': 'La plantilla no trae el esquema de una base de datos.',
      'proyectos.carpeta_invalida': 'La carpeta del proyecto no es válida.',
      'proyectos.nombre_invalido':
        'El nombre del proyecto solo puede llevar minúsculas, números y guiones (hasta 40).',
      'proyectos.argumento_invalido': 'Un dato del proyecto no es válido (campo: {campo}).',
      'proyectos.base_existe': 'La base {nombre} ya existe: elija otro nombre.',
      'proyectos.dominio_existe': 'Ya existe un sitio con el dominio {dominio}.',
      'proyectos.carpeta_de_otro_sitio':
        'Esa carpeta es la del proyecto {dominio} o está dentro de ella: elija otra.',
      'proyectos.sin_python': 'No hay Python instalado: instálelo desde Servicios.',
      'proyectos.venv_ajeno':
        'El proyecto trae su propio .venv y WolfCore Dev no ejecuta el Python de un repositorio ajeno: bórrelo y vuelva a crear el entorno.',
      'proyectos.paso_base_no_omitible':
        'El paso "Crear la base de datos" de un proyecto nuevo no se puede omitir.',
      'proyectos.sin_composer':
        'Composer no está instalado: instálelo con «Instalar lo que falta» o desde Servicios.',
      'proyectos.sin_php': 'No hay PHP instalado: instálelo desde Servicios.',
      'proyectos.php_no_instalado': 'PHP {version} no está instalado: instálelo desde Servicios.',
      'proyectos.python_no_instalado':
        'Python {version} no está instalado: instálelo desde Servicios.',
      'mcp.token_invalido': 'El token del servidor MCP no es válido.',
      'mcp.solicitud_cancelada': 'El cliente MCP canceló la solicitud: no se ejecutó la acción.',
      'doctor.puerto_ocupado': 'El puerto {puerto} de {servicio} lo usa otro programa ({proceso}).',
      'doctor.puerto_iis': 'IIS ({programa}) ocupa el puerto {puerto} de {servicio}.',
      'doctor.puerto_http_sys':
        'Un servicio de Windows ({programa}) ocupa el puerto {puerto} de {servicio}.',
      'doctor.puerto_flyenv':
        '{programa} ocupa el puerto {puerto} de {servicio}. Ciérrelo o cambie el puerto de WolfCore Dev.',
      'doctor.puerto_xampp': '{programa} ocupa el puerto {puerto} de {servicio}.',
      'doctor.puerto_skype': '{programa} ocupa el puerto {puerto} de {servicio}.',
      'doctor.puerto_reservado':
        'El puerto {puerto} de {servicio} está en un rango reservado por Windows ({desde}-{hasta}: Hyper-V, WSL o Docker).',
      'doctor.ca_por_vencer': 'La autoridad de certificados de WolfCore Dev vence en {dias} días.',
      'doctor.ca_vencida': 'La autoridad de certificados de WolfCore Dev venció.',
      'doctor.certificado_por_vencer': 'El certificado de {dominio} vence en {dias} días.',
      'doctor.certificado_vencido': 'El certificado de {dominio} venció.',
      'doctor.hosts_ilegible': 'No se pudo leer el archivo hosts.',
      'doctor.hosts_utf16':
        'El archivo hosts está guardado en UTF-16: Windows puede no leer sus entradas.',
      'doctor.hosts_bloque_duplicado':
        'El archivo hosts tiene {bloques} bloques de WolfCore Dev; debe haber uno.',
      'doctor.hosts_bloque_sin_cierre':
        'Un bloque de WolfCore Dev en el archivo hosts quedó sin su marca de cierre.',
      'doctor.hosts_dominios_faltantes':
        'Faltan {cantidad} dominios de sus sitios en el archivo hosts.',
      'doctor.hosts_solo_lectura':
        'El archivo hosts es de solo lectura (suele ponerlo un antivirus). WolfCore Dev igual puede escribirlo con permiso de administrador.',
      'doctor.path_duplicados':
        'El PATH del usuario tiene {cantidad} entradas repetidas de WolfCore Dev.',
      'doctor.path_ajeno_delante':
        'Otra carpeta con {programa} ({origen}) está antes que WolfCore Dev en el PATH: en las terminales se usará esa.',
      'discos.sin_lectura': 'No se pudo leer la salud de los discos. Vuelva a intentarlo.',
      'discos.sin_eventos': 'No se pudieron leer los eventos del disco.',
      'discos.admin_cancelado': 'Se canceló el permiso de administrador: no se leyó nada.',
      'discos.admin_tiempo':
        'No hubo respuesta al permiso de administrador a tiempo: no se leyó nada.',
      'discos.admin_fallo': 'No se pudo leer la salud de los discos con permisos de administrador.',
      'doctor.disco_atencion': 'El disco {modelo} necesita atención.',
      'doctor.disco_critico':
        'El disco {modelo} está en estado crítico: haga un respaldo cuanto antes.',
      'doctor.entorno_virtualizado':
        'WolfCore Dev se está ejecutando dentro de una copia aislada (paquete MSIX), por ejemplo lanzado desde la terminal de otra aplicación: sus datos se guardan en una copia aislada y no en la carpeta real. Ciérrelo y ábralo desde el menú Inicio.',
      'actualizador.sin_actualizacion':
        'No hay una actualización lista para esa acción. Busque actualizaciones de nuevo.',
      'actualizador.version_invalida': 'La versión indicada no es válida.',
      'actualizador.integridad':
        'La descarga no coincide con la huella publicada (sha512): se descartó y no se instaló nada.',
      'actualizador.sin_red':
        'No se pudo conectar con GitHub para buscar o descargar la actualización. Revise su conexión.',
      'actualizador.respaldo':
        'No se pudo hacer el respaldo previo, así que no se instaló nada. Libere espacio y vuelva a intentarlo.',
      'actualizador.fallo': 'No se pudo completar la actualización. Vuelva a intentarlo más tarde.',
      'cli.mcp_apagado':
        'El servidor MCP de WolfCore Dev está apagado. Enciéndalo en Ajustes › Servidor MCP y vuelva a intentarlo.',
      'asistentes.cli_inactiva':
        'Para conectar {asistente} hace falta el comando wolf: agréguelo al PATH desde Ajustes y vuelva a intentarlo.',
      'actualizador.sin_clave':
        'Las actualizaciones están desactivadas: esta versión no trae una clave de publicación configurada.',
      'actualizador.firma_invalida':
        'No se pudo comprobar la firma de la versión nueva (falta, no coincide o es de otra clave): no se descargó ni se instaló nada.',
      'actualizador.url_no_permitida':
        'La versión nueva apunta a una descarga fuera de GitHub: se rechazó y no se instaló nada.',
      'doctor.copia_aislada_antigua':
        'Hay una copia aislada de los datos de WolfCore Dev (de una vez que se ejecutó dentro de un paquete MSIX): no es la carpeta real y puede traer datos viejos. Revísela y bórrela a mano si no la necesita.',
      'doctor.vcredist_ausente':
        'Falta Microsoft Visual C++ 2015-2022 (x64): PHP y otros servicios no arrancan sin él.',
      'doctor.enlazador_msvc_ausente':
        'Rust está instalado pero faltan las herramientas de C++ de Visual Studio Build Tools (enlazador MSVC): cargo no podrá enlazar los programas.',
      'doctor.antivirus_sin_exclusion':
        'El antivirus revisa la carpeta de datos de WolfCore Dev: PHP y los servicios pueden arrancar lento.',
      'doctor.firewall_reglas':
        'Windows deja entrar desde la red a {cantidad|regla|reglas} de programas de WolfCore Dev (nginx, PHP o bases de datos) en los perfiles {perfiles}: esos programas quedan abiertos a la red.',
      'doctor.firewall_no_comprobado':
        'No se pudo comprobar el cortafuegos de Windows (puede hacer falta administrador).',
      'doctor.firewall_reglas_ajenas':
        'Hay {cantidad|regla|reglas} de entrada de otros programas (FlyEnv, Laragon, XAMPP u otros) con nginx, PHP o bases de datos en los perfiles {perfiles}. No son de WolfCore Dev: solo se muestran, nunca se quitan desde aquí.',
      'doctor.firewall_reglas_acotadas':
        'Hay {cantidad|regla|reglas} de programas de WolfCore Dev con alcance limitado a la red local (solo perfil privado, subred local y puertos concretos), como las que recomienda la propia aplicación para compartir un sitio. Solo se muestran: no se quitan desde aquí.',
      'doctor.firewall_almacen_inseguro':
        'La copia protegida de las reglas no es de fiar (permisos o contenido distintos de lo mostrado): no se creó ni se cambió ninguna regla.',
      'doctor.firewall_quitadas':
        'WolfCore Dev quitó antes {cantidad|regla|reglas} del cortafuegos y guardó una copia: puede volver a crear lo que necesite.',
      'doctor.firewall_parcial':
        'Se quitaron algunas reglas, pero otras no: cambiaron desde que se mostró la lista, no eran de WolfCore Dev o Windows no dejó quitarlas. Revise la lista.',
      'doctor.firewall_sin_cambios':
        'No se cambió ninguna regla: ya no coinciden con lo que se mostró o no se pudieron cambiar.',
      'doctor.firewall_registro_fallido':
        'No se pudo guardar la copia de las reglas en el registro protegido HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos: no se cambió nada.',
      'doctor.proyecto_con_fallos': 'El proyecto {proyecto} no puede abrir: {detalle}.',
      'doctor.servicio_en_error': '{servicio} está en error.',
      'doctor.revision_fallida': 'No se pudo completar la revisión {revision}.',
      'doctor.confirmacion_requerida': 'Confirme la reparación antes de aplicarla.',
      'doctor.hallazgo_desconocido': 'Ese hallazgo ya no está: vuelva a revisar.',
      'doctor.solo_informa':
        'Este hallazgo no tiene una reparación automática: siga las indicaciones.',
      'doctor.reparacion_fallida': 'No se pudo aplicar la reparación.',
      'doctor.reparacion_cancelada': 'Se canceló el permiso de administrador: no se cambió nada.',
      'doctor.reparacion_tiempo':
        'No hubo respuesta al permiso de administrador a tiempo: no se cambió nada.',
      'doctor.reparacion_denegada': 'Windows o un antivirus negó el acceso: no se cambió nada.',
      'doctor.ya_resuelto': 'El problema ya no estaba: no hizo falta cambiar nada.',
      'doctor.ca_vieja_sin_quitar':
        'La autoridad de certificados nueva ya está en uso, pero no se pudo quitar la anterior del almacén de Windows. Puede quitarla desde la sección HTTPS.',
      'doctor.sin_puerto_libre': 'No se encontró un puerto libre para mover el servicio.',
      'doctor.ca_vuelta_atras_incompleta':
        'No se pudo aplicar la autoridad nueva y la vuelta atrás quedó incompleta. Revise la sección HTTPS; hay una copia con fecha en etc/respaldos.',
      'doctor.firefox_sin_confianza':
        'Firefox no confía en la autoridad de WolfCore Dev en {cantidad} perfiles (usa su propio almacén).',
      'confianza.sin_ca': 'Aún no hay autoridad de certificados: créela desde HTTPS.',
      'confianza.sin_raices':
        'No se encontraron raíces de confianza para Python (ni certifi ni las de Windows): no se cambió nada.',
      'confianza.node_variable_ajena':
        'Ya tiene su propia NODE_EXTRA_CA_CERTS: WolfCore Dev no la reemplaza.',
      'confianza.variable_fallida': 'No se pudo cambiar la variable del usuario.',
      'firefox.abierto': 'Firefox está abierto: ciérrelo y vuelva a intentarlo.',
      'firefox.error': 'No se pudo cambiar el user.js de ese perfil; quedó como estaba.',
      'firefox.fuera':
        'Hay perfiles fuera de la carpeta de Firefox: actívelos desde Confianza de la CA, con su confirmación aparte.',
      'confianza.node_variable_cambiada':
        'NODE_EXTRA_CA_CERTS ya no apunta a la autoridad de WolfCore Dev (se cambió a mano): no se borró.',
      'ia.clave_invalida': 'El proveedor rechazó la clave: revísela o genere una nueva.',
      'ia.sin_saldo': 'La cuenta del proveedor no tiene saldo o cuota disponible.',
      'ia.limite': 'El proveedor limitó las peticiones: espere un momento y vuelva a probar.',
      'ia.region': 'El proveedor no da servicio desde su país o región.',
      'ia.sin_red': 'No se pudo conectar con el proveedor: revise la red o la URL base.',
      'ia.url_invalida':
        'La URL base no es válida: use https:// (o http:// solo hacia 127.0.0.1 o [::1]), sin usuario ni clave.',
      'ia.plazo': 'El proveedor no respondió en {segundos} s.',
      'ia.respuesta_rara': 'El proveedor respondió algo inesperado.',
      'ia.cancelado': 'Se canceló la petición al proveedor.',
      'ia.sin_clave': 'Este proveedor necesita una clave: guárdela primero.',
      'ia.clave_mal_formada':
        'La clave no tiene un formato válido (sin espacios ni saltos de línea).',
      'ia.modelo_invalido': 'El nombre del modelo no es válido.',
      'ia.modelo_no_disponible': 'El modelo no existe o su cuenta no tiene acceso a él.',
      'ia.proveedor_invalido': 'La configuración del proveedor no es válida.',
      'ia.env_conflicto':
        'El .env ya define {claves} con otro valor: confirme si quiere reemplazarlo.',
      'ia.env_sin_confirmar':
        'Confirme que quiere escribir la clave en el .env (queda en texto plano).',
      'ia.env_versionado':
        'Git ya sigue el .env de este proyecto: el próximo commit subiría la clave aunque esté en .gitignore. Quítelo del índice con git rm --cached .env.',
      'ia.env_versionado_desconocido':
        'No se pudo comprobar si git ya sigue el .env de este proyecto: confirme aparte que quiere escribir la clave.',
      'ia.proveedor_no_existe': 'El proveedor de IA ya no existe.',
      'ia.omniroute_sin_confirmar': 'Confirme la acción sobre OmniRoute antes de continuar.',
      'ia.omniroute_no_instalado':
        'OmniRoute no está instalado: instálelo con el botón «Instalar OmniRoute».',
      'ia.omniroute_sin_node':
        'No se encontró Node para ejecutar OmniRoute. Instale Node desde Servicios o en su sistema.',
      'ia.omniroute_ya_escucha':
        'Ya hay algo escuchando en 127.0.0.1:{puerto}: no se arranca otro OmniRoute. Si es el suyo, ya puede usarlo.',
      'ia.omniroute_no_gestionado':
        'Este OmniRoute no lo inició WolfCore Dev: deténgalo desde donde lo arrancó.',
      'ia.omniroute_fallo': 'No se pudo iniciar OmniRoute: {detalle}',
      'ia.url_cambia_con_clave':
        'El proveedor tiene una clave guardada: confirme que quiere enviarla a la nueva URL.',
      'ia.mensaje_sin_confirmar':
        'Confirme el envío del mensaje de prueba (gasta tokens de su cuenta).',
      'ia.clave_ilegible':
        'No se pudo leer la clave guardada del proveedor: bórrela y vuelva a guardarla.',
      'ia.argumento_invalido': 'Dato no válido ({campo}).',
      'correo.auth': 'El proveedor rechazó el usuario o la clave.',
      'correo.conexion': 'No se pudo conectar con el servidor SMTP: revise el host y el puerto.',
      'correo.tls':
        'No se pudo establecer una conexión cifrada y válida con el servidor (certificado, nombre o STARTTLS). No se envió nada.',
      'correo.rechazado':
        'El servidor rechazó el mensaje o una dirección. Revise el remitente: muchos proveedores solo aceptan un remitente o dominio verificado.',
      'correo.plazo': 'El servidor no respondió a tiempo (20 s).',
      'correo.host_invalido':
        'El servidor SMTP debe ser un nombre de host o una IP, sin esquema, puerto ni ruta.',
      'correo.host_local':
        'Ese servidor apunta a este equipo o a la red local: confírmelo para usarlo.',
      'correo.destinatario_invalido': 'La dirección de destino no es válida.',
      'correo.proveedor_invalido': 'Los datos del proveedor no son válidos.',
      'correo.proveedor_no_existe': 'El proveedor de correo ya no existe.',
      'correo.sin_clave': 'El proveedor no tiene una clave guardada.',
      'correo.clave_ilegible':
        'No se pudo leer la clave guardada del proveedor: bórrela y vuelva a guardarla.',
      'correo.cambia_con_clave':
        'El proveedor tiene una clave guardada: confirme que quiere enviarla al nuevo servidor.',
      'correo.env_sin_confirmar':
        'Confirme que quiere escribir las variables de correo en el .env.',
      'correo.ocupado': 'Ya hay una prueba de envío en curso.',
      'correo.limite': 'Espere {segundos} s antes de otra prueba de envío.',
      'correo.clave_mal_formada':
        'La clave no tiene un formato válido: solo caracteres imprimibles, sin saltos de línea y de hasta 4096 caracteres.',
      'correo.argumento_invalido': 'Dato no válido ({campo}).',
      'agentes.no_existe': 'Ese agente no está soportado.',
      'agentes.sin_confirmar': 'Confirme la acción en el diálogo antes de continuar.',
      'agentes.no_instalable':
        'Este agente no se instala desde WolfCore Dev: siga la guía oficial ({guia}).',
      'agentes.sin_node': 'Instale Node desde Servicios para poder instalar el agente.',
      'agentes.node_antiguo':
        '{agente} necesita Node {requerida} o superior y el que se usaría es el {actual}. Instale un Node más nuevo desde Servicios.',
      'agentes.node_version_desconocida':
        'No se pudo saber la versión de Node y {agente} necesita Node {requerida} o superior. Revise el Node de Servicios.',
      'instalador.zip_demasiado_grande':
        'El paquete descargado es demasiado grande o trae demasiados archivos: no se instala.',
      'rust.rustup_init_fallo': 'rustup-init no terminó bien (código {codigo}): {detalle}',
      'rust.toolchain_fallo': 'No se pudo instalar Rust {version} (código {codigo}): {detalle}',
      'rust.desinstalar_fallo': 'No se pudo desinstalar Rust {version}: {detalle}',
      'rust.descarga_fallo': 'No se pudo descargar rustup (HTTP {estado}).',
      'agentes.instalacion_fallo': 'No se pudo instalar el agente: {detalle}',
      'agentes.no_instalado': '{agente} no está instalado.',
      'agentes.mcp_no_soportado':
        '{agente} no documenta cómo tomar el token de una variable de entorno: no se le registra el MCP.',
      'agentes.config_ilegible':
        'No se pudo interpretar {archivo}; no se modificó. Revíselo a mano.',
      'agentes.config_en_uso':
        '{archivo} cambió mientras WolfCore Dev lo editaba: cierre el agente y vuelva a intentarlo. No se modificó.',
      'agentes.proveedor_incompatible': '{agente} no puede usar ese proveedor de IA.',
      'agentes.sin_cambios_preparados': 'No hay cambios preparados (git add) para describir.',
      'agentes.argumento_invalido': 'Dato no válido ({campo}).',
      'git.commit_fallo': 'No se pudo hacer el commit: {detalle}',
      'git.mensaje_invalido': 'El mensaje de commit está vacío o no es válido.',
      'php.rama_no_instalada': 'PHP {rama} no está instalado.',
      'php.argumento_invalido': 'Dato no válido ({campo}).',
      'php.valor_invalido': 'El valor de {clave} no es válido.',
      'php.ini_invalido': 'PHP no arranca con ese php.ini; no se guardó nada. Salida: {salida}',
      'php.no_arranco':
        'PHP {rama} no volvió a arrancar con el cambio; se restauró lo anterior y responde como antes.',
      'php.caido_tras_restaurar':
        'PHP {rama} no volvió a arrancar; se restauró lo anterior, pero sigue sin responder. Revise Servicios y los registros de PHP.',
      'php.respaldo_no_existe': 'Esa copia del php.ini no existe.',
      'php.extension_no_existe': 'La extensión {nombre} no está en la carpeta ext de esta versión.',
      'php.extension_no_catalogo':
        'La extensión {nombre} no está en el catálogo para esta versión.',
      'php.variante_desconocida': 'No se pudo saber cómo está compilado este PHP.',
      'php.sin_variante': 'El catálogo no tiene {nombre} para la compilación {variante}.',
      'php.huella_distinta': 'La descarga no coincide con la huella publicada; no se instaló nada.',
      'php.descarga_fallida': 'No se pudo descargar la extensión: {detalle}',
      'php.extension_en_uso':
        'La DLL de {nombre} está en uso. Detenga PHP {rama} y vuelva a intentarlo.',
      'php.extension_sin_dll':
        'No se pudo cambiar la DLL de {nombre} y la carpeta ext de PHP {rama} quedó sin ella. Detenga PHP {rama} y vuelva a intentarlo: la anterior vuelve a su lugar al arrancar.',
      'php.sitio_sin_php': 'Ese sitio no usa PHP.',
      'php.sitio_no_arranco':
        'El PHP propio de {sitio} no respondió con el cambio; se volvió a lo anterior.',
      'php.sin_puertos_sitio': 'No quedan puertos libres para los PHP propios de los sitios.',
      'php.parche_destino_invalido':
        'La carpeta de la actualización de PHP no es válida; no se instaló nada.',
      'php.parche_sin_novedad': 'PHP {rama} ya está en el último parche disponible.',
      'php.parche_no_arranca':
        'El parche nuevo de PHP {rama} no arranca con su php.ini; se descartó y todo sigue como antes.',
      'php.parche_sin_espacio':
        'No hay espacio libre suficiente para preparar la actualización de PHP: hacen falta ≈{necesarios} MB y quedan {libres} MB.',
      'php.parche_sin_confirmar': 'Falta la confirmación del cambio de PHP; no se tocó nada.',
      'php.parche_no_preparado':
        'Todavía no hay un parche preparado para PHP {rama}. Prepárelo primero.',
      'php.parche_sin_anterior':
        'PHP {rama} no tiene una versión anterior guardada a la que volver.',
      'php.parche_en_uso':
        'Todavía hay procesos de PHP {rama} en marcha (por ejemplo, de un proyecto). Ciérrelos y vuelva a intentarlo; no se cambió nada.',
      'php.parche_revertido':
        'No se pudo completar el cambio de PHP {rama}; se deshizo todo y la versión anterior sigue funcionando.',
      'php.parche_no_revertido':
        'No se pudo completar el cambio de PHP {rama} ni volver atrás del todo. Revise Servicios y los registros de PHP.',
      'php.parche_rama_en_cambio':
        'PHP {rama} se está cambiando de versión ahora mismo. Espere a que termine y vuelva a intentarlo.',
      'php.parche_procesos_ilegibles':
        'No se pudo comprobar si hay procesos de PHP en marcha; no se cambió nada.',
      'php.parche_espacio_ilegible':
        'No se pudo comprobar el espacio libre en el disco; no se preparó la actualización.',
      'xdebug.launch_invalido':
        'El .vscode/launch.json del proyecto no se puede interpretar; no se cambió nada.',
      'xdebug.launch_no_seguro':
        'La carpeta .vscode o su launch.json son un enlace u otra cosa: no se escribe ahí.',
      'xdebug.sin_configurar': 'Configure Xdebug en el sitio antes de generar el launch.json.',
      'nginx.sitio_no_existe': 'Ese sitio ya no existe.',
      'nginx.texto_invalido':
        'El texto del vhost es demasiado largo, está vacío o tiene caracteres de control.',
      'sitios.config_rechazada': 'Nginx no aceptó la configuración regenerada: {detalle}',
      'nginx.sintaxis': 'Línea {linea}: {detalle}. No se cambió nada.',
      'nginx.directiva_prohibida':
        'Línea {linea}: «{directiva}» no se permite en el vhost de un sitio (podría afectar a otros sitios o a archivos fuera del proyecto). No se cambió nada.',
      'nginx.ruta_fuera':
        'Línea {linea}: «{directiva}» apunta fuera de la carpeta del proyecto o de sus registros y certificados. No se cambió nada.',
      'nginx.fuera_de_server':
        'Línea {linea}: el vhost completo solo puede tener bloques «server»; «{directiva}» queda fuera. No se cambió nada.',
      'nginx.dominio_ajeno':
        'Línea {linea}: «{nombre}» no es un dominio de este sitio. Agréguelo como alias del sitio primero.',
      'nginx.puerto_ajeno':
        'Línea {linea}: el sitio solo puede escuchar en los puertos de Nginx configurados en Ajustes.',
      'nginx.version_no_existe': 'Esa versión del vhost ya no está en el historial.',
      'nginx.argumento_invalido': 'Argumento no válido: {campo}',
      'nginx.destino_interno':
        'Línea {linea}: «{directiva}» apunta a un servicio interno de WolfCore Dev (Adminer, Mailpit, bases de datos, PHP de otros sitios…) y lo expondría en la red y en los túneles. No se cambió nada.',
      'nginx.caido_tras_restaurar':
        'Nginx no volvió a responder: se restauró el vhost anterior, pero sigue sin responder. Revise Servicios y el registro de Nginx. {salida}',
      'depuracion.puerto_ocupado':
        'El puerto {puerto} ya está en uso: la captura de volcados no puede escuchar. Cierre el programa que lo usa (p. ej. un server:dump de Symfony).',
      'depuracion.no_iniciado': 'La captura de volcados está apagada.',
      'depuracion.tipo_no_soportado': 'La captura de volcados es para sitios PHP y FastAPI.',
      'depuracion.confirmacion': 'Confirme la captura de volcados en el diálogo.',
      'depuracion.argumento_invalido': 'Argumento no válido: {campo}',
      'depuracion.archivo_fuera_del_sitio':
        'Ese archivo no está dentro de la carpeta del sitio: no se abre en el editor.',
      'contenedores.motor_invalido': 'Motor de contenedores desconocido.',
      'contenedores.id_invalido': 'El id del contenedor no es válido.',
      'contenedores.argumento_invalido': 'Argumento no válido: {campo}',
      'contenedores.sin_motor': '{motor} no está instalado en este equipo.',
      'contenedores.no_responde':
        '{motor} no responde. Abra Docker Desktop o inicie la máquina de Podman y vuelva a intentarlo.',
      'contenedores.remoto':
        'La conexión predeterminada de {motor} apunta a otro equipo: WolfCore Dev solo usa motores locales.',
      'contenedores.no_existe': 'El contenedor ya no existe. Refresque la lista.',
      'contenedores.accion_fallo': 'El motor no pudo hacerlo: {detalle}',
      'contenedores.demasiados_registros':
        'Se pueden seguir como mucho {maximo} registros de contenedores a la vez.',
      'contenedores.sin_confirmar': 'Confirme la acción en el diálogo.',
      'catalogo.indice_invalido':
        'El índice de versiones de {servicio} no pasó la validación; se usa la lista guardada.',
      'catalogo.sin_huella':
        '{servicio} {version} no tiene huella publicada: confirme la instalación en el diálogo.',
      'catalogo.huella_debil':
        '{servicio} {version} solo tiene una huella débil (MD5 o SHA-1): confirme la instalación en el diálogo.',
      'catalogo.huella_no_coincide': 'La descarga no coincide con la huella publicada.',
      'catalogo.paquete_invalido':
        'El paquete descargado no es seguro (rutas fuera de la carpeta, enlaces o tamaño excesivo).',
      'catalogo.extraccion_fallo': 'No se pudo leer o extraer el paquete .7z descargado.',
      'runtimes.falta_runtime':
        'No hay {nombre} instalado para este proyecto: instálelo desde Servicios.',
      'runtimes.falta_jdk':
        'No hay un JDK instalado para este proyecto: instale Java desde Servicios.',
      'runtimes.instalacion_incompleta':
        'La instalación de {nombre} está incompleta: reinstálela desde Servicios.',
      'procesos.escucha_publica':
        'El proceso escucha en {direccion}:{puerto} ({programa}), abierto a la red. Se detuvo: debe escuchar solo en 127.0.0.1.',
      'procesos.escucha_publica_livereload':
        'El proceso escucha en {direccion}:{puerto} ({programa}), abierto a la red. Se detuvo: debe escuchar solo en 127.0.0.1. Es LiveReload de Spring DevTools: desactívelo con spring.devtools.livereload.enabled=false.',
      'procesos.escucha_publica_inspector':
        'El proceso escucha en {direccion}:{puerto} ({programa}), abierto a la red. Se detuvo: debe escuchar solo en 127.0.0.1. Es el inspector de Node: use --inspect=127.0.0.1.',
      'catalogo.redireccion_ajena': 'La descarga intentó ir a un sitio no permitido ({host}).',
      'catalogo.demasiadas_redirecciones':
        'La descarga hizo demasiadas redirecciones (más de {maximo}).',
      'catalogo.respuesta_grande': 'La respuesta del servidor es demasiado grande.',
      'catalogo.version_no_encontrada':
        'La versión {version} de {servicio} no está en el catálogo.',
      'catalogo.huella_no_disponible':
        'No se pudo obtener la huella de {servicio} {version} (sin conexión o la fuente no respondió). Vuelva a intentarlo.',
      'catalogo.firma_invalida':
        'La firma PGP de {servicio} {version} no es válida o no está publicada: no se instaló nada.',
      'catalogo.firma_no_soportada':
        'La firma PGP de {servicio} {version} usa un formato que WolfCore Dev no verifica: no se instaló nada.',
      'catalogo.clave_desconocida':
        'La firma de {servicio} {version} es de una clave que no está en las claves fijadas de la app: no se instaló nada.',
      'catalogo.firma_vencida':
        'La firma de {servicio} {version} o su clave están vencidas: no se instaló nada. Actualice WolfCore Dev para tener las claves al día.',
      'catalogo.reloj_atrasado':
        'La firma de {servicio} {version} tiene fecha futura: revise la fecha y hora del equipo y vuelva a intentarlo.',
      'acceso_bd.datos_invalidos': 'Los datos de acceso a la base no son válidos.',
      'acceso_bd.sin_base': 'El .env de este proyecto no apunta a una base de datos.',
      'acceso_bd.motor_no_soportado':
        'phpMyAdmin solo abre bases de MySQL y MariaDB; use Adminer para PostgreSQL.',
      'acceso_bd.servidor_no_resuelto':
        'La base de este proyecto no es de un servidor local de WolfCore Dev.',
      'acceso_bd.no_listo':
        'La herramienta no está lista: instálela desde Servicios y encienda PHP.',
      'auditoria.tabla_invalida': 'La tabla no existe en esa base.',
      'auditoria.columna_invalida':
        'La columna no existe en esa tabla (y la del usuario y la del hash deben ser distintas).',
      'auditoria.usuario_no_encontrado': 'No hay ninguna cuenta con ese usuario.',
      'auditoria.usuario_repetido':
        'Hay más de una cuenta con ese usuario: no se restablece, para no tocar la que no es.',
      'auditoria.formato_no_soportado':
        'El formato del hash actual no se puede reproducir: no se restablece.',
      'auditoria.clave_larga':
        'bcrypt solo usa los primeros 72 bytes de la contraseña: elija una más corta.',
      'auditoria.clave_invalida': 'La contraseña nueva no es válida.',
      'auditoria.sin_confirmar': 'Confirme que quiere restablecer esta contraseña.',
      'auditoria.respaldo_previo_fallo':
        'No se pudo guardar una copia de la base antes de restablecer: no se cambió nada.',
      'auditoria.copia_fallo': 'No se pudo guardar la copia de la fila: no se cambió nada.',
      'auditoria.motor_no_soportado':
        'La auditoría de contraseñas es para MySQL, MariaDB y PostgreSQL.',
      'auditoria.cancelada': 'Auditoría cancelada.',
      'auditoria.usuario_invalido': 'El usuario debe tener entre 1 y 256 caracteres.',
      'auditoria.en_curso': 'Ya hay una auditoría en curso: espere a que termine o cancélela.',
      'auditoria.sin_sitio': 'No se encontró el proyecto que se quería auditar.',
      'recorridos.sin_sitio': 'No se encontró el proyecto del recorrido.',
      'recorridos.sin_recorrido': 'No se encontró el recorrido.',
      'recorridos.invalido': 'El recorrido no es válido.',
      'recorridos.origen_externo':
        'Un recorrido solo puede correr contra un sitio local, no uno externo.',
      'recorridos.en_curso': 'Ya hay un recorrido en curso: espere a que termine o cancélelo.',
      'recorridos.sin_navegador': 'El navegador de recorridos no está listo todavía.',
      'recorridos.sin_almacen': 'El almacén de secretos no está listo todavía.',
      'recorridos.credencial_invalida': 'El nombre de la credencial de prueba no es válido.',
      'auditoria.base_sistema': 'No se audita una base del sistema: elija la base de un proyecto.',
      'auditoria.esquema_invalido': 'El esquema no existe en esa base.',
      'auditoria.fila_cambio':
        'La cuenta cambió mientras tanto: no se restableció. Vuelva a intentarlo.',
      'auditoria.verificacion_fallo':
        'La base no guardó la contraseña tal como se esperaba: se deshizo el cambio.',
      'auditoria.columna_corta':
        'La columna del hash admite {largo} caracteres y el hash nuevo necesita {necesario}: no se cambió nada. Amplíe la columna.',
      'auditoria.datos_reales_sin_confirmar':
        'Esta base tiene datos reales de clientes: restablecer una contraseña exige la confirmación reforzada.',
      'instantaneas.id_invalido': 'La instantánea no es válida.',
      'instantaneas.no_encontrada': 'No se encontró la instantánea; puede que ya se haya borrado.',
      'instantaneas.otra_base': 'Esta instantánea es de otra base: no se puede aplicar a esta.',
      'instantaneas.sin_confirmar': 'Confirme que quiere volver a esta instantánea.',
      'instantaneas.motor_no_soportado': 'Las instantáneas son para MySQL, MariaDB y PostgreSQL.',
      'instantaneas.demasiado_grande':
        'La base pesa más de {maximo} MB, el máximo que guarda una instantánea.',
      'instantaneas.sin_espacio':
        'No hay espacio libre suficiente para la instantánea: hacen falta {necesarios} MB y hay {libres} MB.',
      'instantaneas.limite':
        'Ya hay {maximo} instantáneas de esta base: borre alguna para tomar otra.',
      'instantaneas.tomar_fallo': 'No se pudo tomar la instantánea. La base no se tocó.',
      'instantaneas.huella_no_coincide':
        'El archivo de la instantánea cambió o está dañado: no se restauró nada.',
      'instantaneas.respaldo_previo_fallo':
        'No se pudo guardar el estado actual de la base: no se restauró nada.',
      'instantaneas.restauracion_fallo':
        'No se pudo restaurar la instantánea. La base volvió a como estaba antes. Motivo: {detalle}',
      'instantaneas.restauracion_sin_copia':
        'No se pudo restaurar la instantánea y no se había guardado el estado anterior: la base puede haber quedado vacía o a medias. Motivo: {detalle}',
      'instantaneas.restauracion_sin_revertir':
        'No se pudo restaurar la instantánea ni volver al estado anterior. Ese estado está guardado en la instantánea automática {respaldo}: vuelva a ella desde Instantáneas.',
    },
  },
  instantaneas: {
    abrir: 'Instantáneas',
    titulo: (base: string) => `Instantáneas de ${base}`,
    ayuda:
      'Una instantánea guarda la base tal como está ahora. Puede volver a ella cuando quiera: antes de volver se guarda sola una instantánea del estado actual.',
    ubicacion:
      'Se guardan en la carpeta de datos de WolfCore Dev, legibles solo por su usuario. Los servicios y sus datos no se tocan.',
    notaEtiqueta: 'Nota (opcional)',
    notaMarcador: 'Por ejemplo: antes de migrar',
    tomar: 'Tomar instantánea',
    tomada: 'Instantánea guardada',
    cargando: 'Leyendo instantáneas…',
    vacio: 'Todavía no hay instantáneas de esta base.',
    automatica: 'Automática',
    sinNota: 'Sin nota',
    detalle: (tablas: number, tamano: string) =>
      `${tablas} ${tablas === 1 ? 'tabla' : 'tablas'} · ${tamano}`,
    volver: 'Volver a esta instantánea',
    borrar: 'Borrar',
    borrada: 'Instantánea movida a la papelera',
    papelera:
      'Las instantáneas borradas se pueden recuperar durante 7 días desde la papelera de WolfCore Dev.',
    cerrar: 'Cerrar',
    papeleraTitulo: 'Papelera',
    papeleraVacia: 'No hay instantáneas en la papelera.',
    recuperar: 'Recuperar',
    recuperada: 'Instantánea recuperada',
    borradaEl: (fecha: string) => `Borrada el ${fecha}`,
    borrarPregunta: '¿Mover esta instantánea a la papelera?',
    borrarSi: 'Mover a la papelera',
    notaAutomatica: (fecha: string) =>
      `Estado anterior, guardado antes de volver a la instantánea del ${fecha}`,
    notaAutomaticaSinOrigen: 'Estado anterior, guardado antes de volver a otra instantánea',
    extensionesAviso: (lista: string) =>
      `Trae extensiones de PostgreSQL (${lista}) que solo se restauran con el registro de huellas de este equipo.`,
    limites:
      'En MySQL y MariaDB se guardan también las rutinas, los disparadores y los eventos. En PostgreSQL es un volcado comprimido de una sola base: no incluye los roles ni los usuarios del servidor. Una instantánea que no se pueda comprobar como propia de este equipo se restaura con un usuario limitado a la base, que no admite vistas, rutinas ni disparadores de otros usuarios.',
    basesBorradas: 'Instantáneas de bases que ya no existen',
    basesBorradasAyuda: 'Elija una base para volver a crearla desde su instantánea.',
    dialogoVolver: {
      titulo: (base: string) => `Volver a una instantánea de ${base}`,
      cargando: 'Preparando la vista previa…',
      base: 'Base',
      instantanea: 'Instantánea',
      ahora: 'Ahora',
      tamano: 'Tamaño',
      tablas: 'Tablas',
      nota: 'Nota',
      aviso: (base: string) =>
        `La base ${base} se reemplazará por completo por esta instantánea: lo que cambió desde entonces se pierde de la base. Antes se guarda una instantánea automática del estado actual; si algo falla, la base vuelve sola a ese estado.`,
      pedir: (base: string) => `Para confirmar, escriba ${base}`,
      confirmar: 'Volver a esta instantánea',
      trabajando: (base: string) => `Restaurando ${base}… No cierre el programa hasta que termine.`,
      hecho: (base: string) => `La base ${base} volvió a la instantánea`,
      respaldoPrevio: 'El estado anterior quedó guardado en la instantánea automática del',
      advertencias: 'La restauración terminó con avisos:',
      hechoConAvisos: (base: string) => `La base ${base} volvió a la instantánea, con avisos`,
      baseVacia: 'La base no existe o está vacía: no hay nada que guardar antes de volver.',
      sinGuardarTitulo: 'No se pudo guardar el estado actual',
      sinGuardarTexto:
        'WolfCore Dev no pudo guardar el estado actual de la base antes de volver. Si continúa SIN guardarlo y la restauración falla, los datos actuales de la base se pierden.',
      sinGuardarConfirmar: 'Entiendo que se perderán los datos actuales de la base',
      sinGuardarBoton: 'Volver sin guardar el estado actual',
    },
  },
  avisoInicio: {
    titulo: 'Aviso de WolfCore Dev',
  },
  tareas: {
    repoEjecutaResumen: 'Lo que hay en el repositorio se ejecuta tal cual',
    titulo: 'Tareas programadas',
    resumen: (n: number) => (n === 0 ? 'Sin tareas' : n === 1 ? '1 tarea' : `${n} tareas`),
    mostrar: 'Ver tareas',
    ocultar: 'Ocultar',
    cargando: 'Cargando las tareas',
    errorCargar: 'No se pudieron cargar las tareas',
    soloAbierta:
      'Las tareas solo corren mientras WolfCore Dev está abierto. No usan el Programador de tareas de Windows: con la aplicación cerrada o el equipo en reposo no se ejecutan, y una ejecución que se pierde no se recupera.',
    repoEjecuta:
      'En un proyecto de confianza, lo que está dentro del repositorio se ejecuta tal cual: el archivo que nombra la tarea, `artisan`, los scripts de `package.json`, `.venv`… Si cambian al hacer `git pull`, la tarea ejecutará la versión nueva.',
    vacio:
      'Este proyecto no tiene tareas programadas. Cree una (por ejemplo «php artisan schedule:run» cada minuto en un Laravel).',
    nueva: 'Nueva tarea',
    pausada: 'pausada',
    enCurso: 'Ejecutándose…',
    nunca: 'Aún no se ejecutó',
    ultima: (f: string) => `Última: ${f}`,
    proxima: (f: string) => `próxima: ${f}`,
    codigo: (n: number) => `código ${n}`,
    resultadoTitulo: (n: string) => `«${n}»`,
    origen: { usuario: 'escrita aquí', 'wolfcore.yml': 'de wolfcore.yml' },
    describir: {
      cadaMinuto: 'Cada minuto',
      cadaN: (n: number) => `Cada ${n} minutos`,
      cadaHora: 'Cada hora, en punto',
      diaria: (h: string) => `Todos los días a las ${h}`,
      laborables: (h: string) => `De lunes a viernes a las ${h}`,
      personalizada: (e: string) => `Cron ${e}`,
    },
    estado: {
      ok: 'Correcta',
      fallo: 'Falló',
      tiempo: 'Superó el tiempo máximo',
      cancelada: 'Cancelada',
      omitida: 'Omitida',
      bloqueada: 'No se ejecutó',
    },
    motivo: {
      aislado:
        'Es una carpeta de datos de prueba (WOLFCORE_DATOS): no corre hasta que permita las tareas en esta sesión.',
      no_confiado: p12Es.confianza.tareaNoConfiado,
      receta_cambio: p12Es.codigos['tareas.receta_cambio'],
      sin_confirmar: 'Falta confirmar su comando: no se ejecuta hasta que lo revise y lo confirme.',
      comando_invalido: 'Su comando no está permitido (solo php, node, npm run y python).',
      cron_invalida: 'Su horario no es una expresión cron válida.',
      carpeta: 'La carpeta del proyecto no existe.',
      solapada: 'La anterior seguía en ejecución: se saltó esta.',
      retraso: 'Llegó tarde (la aplicación estaba suspendida): no se recupera.',
      error: 'No se pudo ejecutar el programa.',
    },
    acciones: {
      ejecutar: 'Ejecutar ahora',
      editar: 'Editar',
      borrar: 'Borrar',
      verRegistro: 'Ver registro',
      revisarConfirmar: 'Revisar y confirmar',
      activar: (n: string) => `Activar la tarea ${n}`,
    },
    borrar: {
      titulo: (n: string) => `¿Borrar «${n}»?`,
      texto:
        'Se quita la tarea y su historial. Lo que ya ejecutó no se deshace y los archivos del proyecto no se tocan.',
      confirmar: 'Borrar',
      hecho: (n: string) => `Tarea «${n}» borrada.`,
    },
    aislado: {
      titulo: 'Carpeta de datos de prueba.',
      texto:
        'Con WOLFCORE_DATOS ninguna tarea corre sola. Permítalas solo si quiere probarlas en esta sesión.',
      permitir: 'Permitir en esta sesión',
      confirmarTitulo: '¿Permitir las tareas en esta carpeta de prueba?',
      confirmarTexto:
        'Las tareas activas de los proyectos de confianza empezarán a ejecutarse hasta que cierre la aplicación. Los comandos son los de cada proyecto y corren en su carpeta real.',
      permitido: 'Tareas permitidas en esta sesión.',
    },
    yml: {
      titulo: 'Propuestas de wolfcore.yml',
      texto:
        'El archivo del proyecto propone estas tareas. Nada corre por estar escrito ahí: revise el comando y confírmelo para adoptarla.',
      estado: { nueva: 'Nueva', adoptada: 'Adoptada', cambiada: 'Cambió' },
      revisar: 'Revisar y adoptar',
      cambiada:
        'El comando de wolfcore.yml cambió desde que la adoptó. La tarea del proyecto sigue con el comando que confirmó; adopte la versión nueva si la reconoce.',
      guardarEn: 'Guardar en wolfcore.yml',
      escribirTitulo: '¿Escribir la tarea en wolfcore.yml?',
      escribirTexto:
        'Se agrega o actualiza la tarea en el archivo del proyecto (sin tocar el resto) para que viaje con el repositorio. Quien la clone deberá confirmarla en su equipo.',
      escribir: 'Escribir',
      escrita: 'Tarea guardada en wolfcore.yml.',
    },
    registro: {
      titulo: (n: string) => `Registro de «${n}»`,
      historial: 'Últimas ejecuciones',
      sinHistorial: 'Aún no hay ejecuciones.',
      salida: 'Salida de la última ejecución',
      sinSalida: 'Sin salida guardada.',
      enmascarado:
        'Los registros ocultan contraseñas y claves, tienen un tamaño máximo y rotan solos.',
      origen: { programada: 'programada', manual: 'a mano' },
    },
    dialogo: {
      tituloNueva: 'Nueva tarea programada',
      tituloEditar: 'Editar tarea programada',
      tituloAdoptar: 'Adoptar la tarea de wolfcore.yml',
      tituloConfirmar: 'Confirmar el comando de la tarea',
      nombre: 'Nombre',
      nombrePlaceholder: 'Tareas de Laravel',
      horario: 'Cuándo',
      preset: {
        cadaMinuto: 'Cada minuto',
        cadaN: 'Cada varios minutos',
        cadaHora: 'Cada hora',
        diaria: 'Todos los días a una hora',
        laborables: 'De lunes a viernes a una hora',
        personalizada: 'Expresión cron propia',
      },
      cadaNOpcion: (n: number) => `Cada ${n} minutos`,
      hora: 'Hora',
      horaPlaceholder: '03:00',
      horaInvalida: 'Escriba una hora válida, por ejemplo 03:00.',
      expresion: 'Expresión cron',
      cronEquivale: 'Expresión cron:',
      expresionAyuda:
        '5 campos: minuto, hora, día del mes, mes y día de la semana (* , - /). Mínimo, una vez por minuto.',
      proximas: 'Próximas ejecuciones:',
      comando: 'Comando',
      comandoPlaceholder: 'php artisan schedule:run',
      comandoAyuda:
        'Solo php, node, npm run y python, con un archivo del proyecto. Corre en la carpeta del proyecto, sin shell y sin código en la línea (-r, -e, -c).',
      comandoFijo:
        'Este comando tiene argumentos con comillas que no se pueden escribir como texto: se conserva tal cual y no se edita aquí (bórrela y cree otra si necesita cambiarlo).',
      argumentos: 'Se ejecutará con estos argumentos:',
      comillasSinCerrar: 'Falta cerrar unas comillas.',
      tiempo: 'Tiempo máximo',
      minutos: 'minutos',
      tiempoAyuda: 'Si tarda más, se detiene sola (solo ese proceso y lo que lanzó).',
      activa: 'Activa (corre sola mientras la aplicación esté abierta)',
      advertencia:
        'Al aceptar autoriza este comando exacto: se ejecutará solo, en la carpeta de este proyecto, cada vez que toque. Si lo cambia, deberá confirmarlo de nuevo.',
      revise: 'Revisé este comando y lo reconozco.',
      guardar: 'Guardar y confirmar el comando',
      adoptar: 'Confirmar y adoptar',
      confirmar: 'Confirmar el comando',
      guardada: 'Tarea guardada.',
      adoptada: 'Tarea adoptada.',
      confirmada: 'Comando confirmado.',
    },
  },
  workspaces: {
    titulo: 'Grupos de arranque',
    descripcion:
      'Conjuntos con nombre de bases de datos, servicios y procesos que se encienden y se apagan juntos.',
    nuevo: 'Nuevo grupo',
    vacio:
      'Todavía no hay grupos de arranque. Cree uno, por ejemplo «Bot FastAPI» con PostgreSQL, Redis, Ollama y el proceso de su proyecto.',
    elementos: (n: number) => (n === 1 ? '1 elemento' : `${n} elementos`),
    sinElementos: 'Sin elementos',
    estado: { apagado: 'Apagado', parcial: 'En parte', encendido: 'Encendido' },
    acciones: {
      iniciar: 'Encender',
      detener: 'Apagar',
      editar: 'Editar',
      borrar: 'Borrar',
      cerrar: 'Cerrar',
    },
    borrar: {
      titulo: (n: string) => `¿Borrar «${n}»?`,
      texto:
        'Borrar el grupo no apaga ni borra nada: solo quita el conjunto. Lo que está encendido sigue encendido.',
      confirmar: 'Borrar',
      hecho: (n: string) => `Grupo «${n}» borrado.`,
    },
    dialogo: {
      tituloNuevo: 'Nuevo grupo',
      tituloEditar: 'Editar grupo',
      nombre: 'Nombre',
      nombrePlaceholder: 'Bot FastAPI',
      nombreVacio: 'Escriba un nombre.',
      aviso:
        'Un grupo solo guarda qué encender. No abre túneles, no comparte en la red local y no enciende los procesos de un proyecto en el que no confía.',
      secciones: {
        instancias: 'Bases de datos',
        servicios: 'Servicios',
        procesos: 'Procesos de proyectos',
      },
      sinOpciones: 'No hay nada para elegir aquí.',
      captadorUnico: 'Solo un captador de correo a la vez: elegir otro reemplaza al anterior.',
      yaNoExisten: (lista: string) => `Ya no existen y se quitarán al guardar: ${lista}`,
      guardar: 'Guardar',
      guardado: (n: string) => `Grupo «${n}» guardado.`,
    },
    resultado: {
      tituloIniciar: (n: string) => `«${n}»: así quedó al encender`,
      tituloDetener: (n: string) => `«${n}»: así quedó al apagar`,
      encendido: 'Encendido',
      apagado: 'Apagado',
      yaEncendido: 'Ya estaba encendido',
      yaApagado: 'Ya estaba apagado',
      noExiste: 'Ya no existe: se ignoró',
      compartido: 'Sigue encendido: lo usa otro grupo encendido',
      reemplaza: (otro: string) => `Encendido; apagó ${otro}, del mismo grupo de correo`,
      fallo: 'No quedó encendido',
      falloApagar: 'Sigue encendido',
      ok: (n: string) => `«${n}» listo.`,
      parcial: (n: string, encendidos: number, total: number) =>
        `«${n}»: quedaron encendidos ${encendidos} de ${total}. Revise lo que no arrancó.`,
      parcialApagar: (n: string, siguen: number) =>
        `«${n}»: ${siguen} siguen encendidos. Revise lo que no se apagó.`,
    },
  },
  inicio: {
    titulo: 'Inicio',
    bienvenida: 'Su entorno de desarrollo, de un vistazo.',
    paneles: {
      prototipo: 'Prototipo',
      nota: 'Inicio en paneles, para comparar. El Inicio habitual no cambia.',
      verTodo: 'Ver todo',
      proyectosRecientes: 'Proyectos recientes',
      sinProyectos: 'Aún no hay proyectos.',
      sinServicios: 'Aún no hay servicios instalados.',
      copias: 'Copias de seguridad',
      avisosRecientes: 'Avisos recientes',
      sinAvisos: 'No hay avisos.',
    },
    tiles: {
      hostsSinRegistrar: (n: number): string =>
        n === 1 ? 'dominio sin registrar' : 'dominios sin registrar',
      servicios: 'Servicios encendidos',
      serviciosDe: (total: number) => `de ${total}`,
      sitios: 'Proyectos',
      tuneles: 'Túneles activos',
      hosts: 'Hosts pendientes',
      hostsOk: 'Todo en orden',
    },
    hosts: {
      titulo: 'Hay dominios sin registrar en el archivo hosts',
      texto:
        'Estos dominios todavía no apuntan a su equipo. Al corregirlo, Windows pedirá permiso de administrador.',
      corregir: 'Corregir',
      reintentarPermiso: 'Reintentar con permiso',
      corregido: 'Archivo hosts actualizado',
      fallo: 'No se pudo actualizar el archivo hosts',
      verInstrucciones: 'Ver instrucciones',
      duplicados:
        'Estos dominios ya están en hosts fuera del bloque de WolfCore Dev (se conservan):',
      motivos: {
        cancelado: 'Se canceló el permiso de administrador. El archivo hosts quedó igual.',
        tiempo:
          'Nadie respondió el permiso de administrador a tiempo. El sitio se guardó; el archivo hosts quedó igual. Si aún ve el aviso de Windows, cancélelo (ya no hará nada). Aplique los pendientes cuando pueda (un solo permiso para todos).',
        denegado:
          'Windows no permitió escribir el archivo hosts. Es posible que un antivirus lo bloquee.',
      } as Record<string, string>,
      modalTitulo: 'Corregir hosts manualmente',
      modalTexto:
        'Abra PowerShell como administrador (clic derecho en Inicio → Terminal (administrador)), pegue este comando y pulse Enter.',
    },
    servicios: {
      titulo: 'Servicios',
      ver: 'Ver servicios',
      irA: (nombre: string) => `Ir al servicio ${nombre}`,
      vacio: 'Todavía no hay servicios instalados.',
    },
    tuneles: {
      titulo: 'Túneles activos',
      vacio: 'No hay túneles abiertos. Puede abrir uno desde Proyectos.',
      sitioDesconocido: 'Sitio sin nombre',
      irA: (nombre: string) => `Ir al proyecto ${nombre}`,
    },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number): string => `${estado} (proceso ${pid})`,
    titulo: 'Servicios',
    descripcion:
      'Encienda y apague el servidor web, PHP, las bases de datos y las herramientas. El estado se actualiza solo.',
    grupos: {
      web: 'Web',
      php: 'PHP',
      bd: 'Bases de datos',
      correo: 'Correo',
      ia: 'IA',
      complementos: 'Complementos',
    },
    gruposAyuda: {
      web: 'Servidor que atiende los dominios .test.',
      php: 'Una instalación por versión (8.3, 8.4…); cada sitio usa la suya.',
      bd: 'Escuchan solo en 127.0.0.1.',
      correo: 'Atrapa los correos que envían sus proyectos, sin que salgan a internet.',
      ia: 'Modelos de lenguaje en su equipo.',
      complementos: 'Programas que acompañan a sus servicios: FTP y administradores de bases.',
    },
    puerto: 'Puerto',
    /** «Iniciar todo» sin nada que arrancar. */
    sinParaEncenderTodo:
      'No hay nada pendiente: Nginx, el PHP y las bases de sus proyectos ya están encendidos o no están instalados. Los demás servicios se encienden con su botón «Encender».',
    /** Franja cuando solo hay motores externos (D54a). */
    franjaExternos: {
      texto: 'Aún no instaló el servidor web ni PHP. Los motores externos se detectaron solos.',
      accion: 'Instalar Nginx y PHP',
    },
    externos: {
      titulo: 'Detectados en su equipo',
      ayuda: 'Los gestiona otro programa; WolfCore Dev solo los muestra.',
    },
    cambiarPuerto: 'Cambiar puerto',
    cambiarPuertoDe: (nombre: string) => `Cambiar el puerto de ${nombre}`,
    versionesDe: (nombre: string) => `Versiones de ${nombre}`,
    instancias: (n: number, encendidas: number) => `${n} instancias, ${encendidas} encendidas`,
    usarPuerto: (p: number) => `Usar puerto ${p}`,
    puertoCambiado: (nombre: string, p: number) => `${nombre} ahora usa el puerto ${p}`,
    conflicto: 'Puerto ocupado',
    autoIniciar: 'Encender al iniciar WolfCore Dev',
    autoIniciarActivado: (nombre: string) => `${nombre} se encenderá al iniciar WolfCore Dev`,
    autoIniciarDesactivado: (nombre: string) =>
      `${nombre} ya no se encenderá al iniciar WolfCore Dev`,
    puertosWeb: {
      http: 'Puerto HTTP',
      https: 'Puerto HTTPS',
      resumen: 'HTTP {http} · HTTPS {https}',
      cambiar: 'Cambiar puertos',
      titulo: 'Puertos de {nombre}',
      ayuda:
        'Siempre en 127.0.0.1: solo este equipo los ve. Se admiten el 80, el 443 y del 1024 al 65535.',
      ayudaCambio:
        'Al guardar se actualizan los sitios (direcciones y HTTPS). Si {nombre} está encendido, se reinicia.',
      ocupado:
        'El puerto {puerto} lo está usando {proceso} (PID {pid}). WolfCore Dev no lo cierra: elija otro.',
      asignado: 'El puerto {puerto} ya lo usa {otro} en WolfCore Dev.',
      privilegios:
        'Los puertos por debajo de 1024 piden permisos de administrador en este sistema y WolfCore Dev no los pide.',
      rango: 'Use 80, 443 o un número entre 1024 y 65535.',
      reservado: 'El sistema tiene reservado el puerto {puerto}.',
      repetido: 'El puerto HTTP y el HTTPS no pueden ser el mismo.',
      usar: 'Usar el {puerto}',
      guardar: 'Guardar y aplicar',
      hechoNginx: 'Nginx ahora usa HTTP {http} y HTTPS {https}.',
      hechoApache: 'Apache ahora usa el puerto {puerto}.',
      direcciones: 'Los sitios ahora se abren con el puerto, por ejemplo {ejemplo}.',
    },
    dialogoPuerto: {
      titulo: (nombre: string) => `Puerto de ${nombre}`,
      etiqueta: 'Puerto nuevo',
      ayuda:
        'Entre 1024 y 65535 y libre. Si el servicio está encendido, se reinicia. Actualice el .env de sus proyectos.',
      rango: 'Use un número entre 1024 y 65535',
      igual: 'Es el puerto actual',
      guardar: 'Cambiar puerto',
    },
    borrarDatos: {
      opcion: 'Borrar datos',
      titulo: (nombre: string) => `Borrar los datos de ${nombre}`,
      copias: (n: number, tam: string) =>
        `También se borrarán ${n === 1 ? 'una copia' : `${n} copias`} de las actualizaciones (${tam}). Si quiere conservarlas, cópielas antes desde la carpeta de datos.`,
      /** Qué se pierde, según el servicio. */
      que: {
        mysql: 'todas las bases y usuarios de MySQL',
        mariadb: 'todas las bases y usuarios de MariaDB',
        postgresql: 'todas las bases y usuarios de PostgreSQL',
        redis: 'todas las claves y datos guardados en Redis',
        mongodb: 'todas las bases, colecciones y datos de MongoDB',
        mailpit: 'todos los correos atrapados por Mailpit',
        smtp4dev: 'todos los correos atrapados por smtp4dev',
        inbucket: 'todos los correos atrapados por Inbucket',
        papercut: 'todos los correos atrapados por Papercut SMTP',
        ollama: 'todos los modelos descargados de Ollama',
        meilisearch: 'todos los índices de Meilisearch',
      } as Record<string, string>,
      texto: (que: string) =>
        `Se borran ${que}. No se puede deshacer. El programa sigue instalado.`,
      generico: (nombre: string) => `todos los datos de ${nombre}`,
      pedir: (id: string) => `Para confirmar, escriba ${id}`,
      boton: 'Borrar datos',
      hecho: (nombre: string) => `Datos de ${nombre} borrados`,
    },
    ftp: {
      interruptor: 'Servidor FTP',
      redLocal: 'Permitir conexiones de la red local',
      redLocalAyuda:
        'Apagado, solo este equipo puede conectarse (127.0.0.1). Cada proyecto activa su acceso en Proyectos.',
      avisoTitulo: 'Abrir el FTP a la red local',
      avisoTexto:
        'El FTP envía usuarios, claves y archivos sin cifrar. Cualquier equipo de su red podrá intentar conectarse. Úselo solo en una red de confianza.',
      avisoConfirmar: 'Permitir',
      redLocalActivada: 'El FTP acepta conexiones de la red local',
      redLocalDesactivada: 'El FTP solo acepta conexiones de este equipo',
      compartir: {
        enlace: 'Compartir carpeta o archivo…',
        ayuda:
          'El FTP no se comparte por túnel: va sin cifrar y el túnel solo deja pasar HTTP. Para publicar algo en internet use «Compartir carpeta o archivo» (HTTP, de solo lectura); el FTP queda para la red local.',
      },
    },
    composer: {
      nombre: 'Composer',
      detalle: 'Gestor de dependencias de PHP',
      instalado: 'Instalado',
      noInstalado: 'No instalado',
      uso: 'Uso',
      usoTexto: 'composer',
      ayuda: 'Use «Terminal» en un proyecto, o agregue WolfCore Dev al PATH en Ajustes.',
      instaladoOk: 'Composer instalado',
      sinPhp: 'Instale PHP primero',
      actualizado: (v: string) => `Composer actualizado: ${v}`,
    },
    adminer: {
      nombre: 'Adminer',
      detalle: 'Administrador web de bases de datos',
      direccion: 'Dirección',
      disponible: 'Listo',
      noInstalado: 'No instalado',
      sinPhp: 'Falta PHP',
      abrir: 'Abrir Adminer',
      instaladoOk: 'Adminer instalado',
    },
    phpmyadmin: {
      nombre: 'phpMyAdmin',
      detalle: 'Administrador web de MySQL y MariaDB',
      direccion: 'Dirección',
      disponible: 'Listo',
      noInstalado: 'No instalado',
      sinPhp: 'Falta PHP',
      abrirDesdeProyecto: 'Se abre desde la tarjeta de cada proyecto, ya autenticado.',
      faltaExtension: (ext: string, rama: string) =>
        `PHP ${rama} no tiene activa la extensión ${ext}. Reinicie PHP o actívela en su php.ini.`,
      phpFueraDeRango: (rama: string) =>
        `phpMyAdmin declara soporte hasta PHP 8.3 y se está usando PHP ${rama}: puede mostrar errores. Encienda una versión de PHP 7.2 a 8.3 si algo falla.`,
      instalarPrimero: 'Instale phpMyAdmin para usarlo.',
      encenderPhp: 'Encienda PHP para usar phpMyAdmin.',
      instaladoOk: 'phpMyAdmin instalado',
    },
    puertos: 'Puertos',
    pid: 'PID',
    sinVersion: 'sin versión',
    datosConexion: 'Datos de conexión',
    avisoPanel:
      'El panel guarda en este navegador la clave que pegue en él. Úselo en una ventana privada o borre los datos del sitio al terminar, y no lo use en un navegador compartido.',
    abrirPanel: 'Abrir panel web',
    sinPuertos: '—',
    terminado: 'Terminó sin errores',
    externo: 'Administrado fuera de WolfCore Dev',
    verDetalle: 'Ver detalle del error',
    vacioTitulo: 'Aún no hay servicios',
    vacio:
      'Todavía no hay servicios instalados. Empiece por Nginx y PHP para sus sitios, o por una base de datos.',
    irAInstalar: 'Ir a instalar',
  },
  bd: {
    descripcion:
      'Cree, respalde y restaure las bases de sus proyectos. Los servidores escuchan solo en 127.0.0.1.',
    motores: {
      mysql: 'MySQL',
      mariadb: 'MariaDB',
      postgresql: 'PostgreSQL',
      mongodb: 'MongoDB',
    } as Record<string, string>,
    nueva: 'Nueva base',
    restaurar: 'Restaurar en una base nueva…',
    importar: 'Importar desde otro servidor',
    soloSql: 'Disponible en MySQL, MariaDB y PostgreSQL',
    enCursoAyuda: 'Espere a que termine la operación en curso',
    encenderPrimero: (motor: string) => `Encienda ${motor} primero`,
    cargando: 'Cargando bases…',
    recargar: 'Volver a cargar la lista',
    vacioTitulo: 'No hay ningún servidor de bases de datos instalado',
    vacio:
      'Instale MySQL, MariaDB, PostgreSQL o MongoDB desde Servicios para administrar sus bases.',
    irAServicios: 'Ir a Servicios',
    apagado: {
      titulo: (motor: string) => `${motor} está apagado`,
      texto: (motor: string) => `Encienda ${motor} para ver y administrar sus bases.`,
      iniciando: (motor: string) => `${motor} se está encendiendo…`,
      error: (motor: string) => `${motor} no pudo encender`,
      encender: (motor: string) => `Encender ${motor}`,
      verServicios: 'Ver en Servicios',
    },
    errorLista: 'No se pudo leer la lista de bases',
    sinBases: 'Este servidor todavía no tiene bases propias.',
    total: (n: number) => plural(n, 'base', 'bases'),
    columnas: { nombre: 'Base', tamano: 'Tamaño', acciones: 'Acciones' },
    acciones: {
      respaldar: 'Respaldar',
      restaurarAqui: 'Restaurar sobre esta base…',
      adminer: 'Abrir en Adminer',
      conexion: 'Datos de conexión',
      vector: 'Activar vector',
      carpetaServidor: 'Abrir carpeta de datos del servidor…',
      borrar: 'Borrar',
      de: (accion: string, base: string) => `${accion}: ${base}`,
    },
    carpetaDatos: {
      titulo: 'Carpeta de datos del servidor',
      texto:
        'Son los archivos internos del motor de base de datos. No los edite ni los mueva: el servidor podría dejar de arrancar. Para copiar una base, use «Respaldar».',
      boton: 'Abrir la carpeta',
    },
    adminerNoDisponible: 'Instale Adminer y PHP en Servicios para abrirlo',
    vectorSinInstalar: 'Instale pgvector más abajo para activarlo en una base',
    vectorActivado: (base: string) => `Vector activado en ${base}`,
    formatos: {
      sql: 'SQL plano',
      pgdump: 'Respaldo de PostgreSQL (pg_dump, formato personalizado)',
      gz: 'SQL comprimido (.gz)',
      zip: 'Archivo .zip (se descomprime antes de restaurar)',
      rar: 'Archivo .rar (se intenta descomprimir con Windows)',
      '7z': 'Archivo .7z (se intenta descomprimir con Windows)',
      desconocido: 'Formato no reconocido',
    } as Record<string, string>,
    formatoDesconocido:
      'No se reconoce el formato. Si es un archivo comprimido, descomprímalo y elija el .sql o .dump que contiene.',
    formatoIncompatible:
      'Este archivo es un respaldo de PostgreSQL: restáurelo en la pestaña PostgreSQL.',
    nombre: {
      etiqueta: 'Nombre de la base',
      vacio: 'Escriba un nombre',
      largo: 'El nombre es demasiado largo',
      caracteres: {
        mysql: 'Use solo letras, números y guion bajo',
        mariadb: 'Use solo letras, números y guion bajo',
        postgresql: 'Use minúsculas, números y guion bajo',
        mongodb: 'Use solo letras, números, guion y guion bajo',
      } as Record<string, string>,
      inicio: 'En PostgreSQL el nombre no puede empezar por un número',
    },
    reemplazo: {
      titulo: (base: string) => `La base ${base} ya tiene tablas`,
      texto: (base: string) =>
        `Si continúa, la base ${base} actual se REEMPLAZARÁ por completo. Primero se guarda una copia de seguridad automática; después se borra la base y se vuelve a crear con el contenido nuevo.`,
      donde: 'La copia de seguridad se guarda en',
      carpetaPorDefecto: 'Documentos\\WolfCore Dev\\Respaldos',
      otraBase:
        'Si no quiere reemplazarla, vuelva atrás y elija otro nombre: se creará una base nueva.',
      pedir: (base: string) => `Para confirmar, escriba ${base}`,
      volver: 'Volver',
      confirmar: 'Reemplazar la base',
    },
    resultado: {
      restaurada: (base: string) => `Base ${base} restaurada`,
      importada: (base: string) => `Base ${base} importada`,
      respaldada: (base: string) => `Respaldo de ${base} guardado`,
      archivo: 'Archivo',
      respaldoPrevio: 'Copia de seguridad de la base anterior',
      advertencias: (n: number) => plural(n, 'advertencia', 'advertencias'),
      advertenciasAyuda:
        'La operación terminó. Revise estos avisos; normalmente son roles o permisos que no existen en este equipo.',
      fallo: {
        restaurar: 'No se pudo restaurar',
        importar: 'No se pudo importar',
        respaldar: 'No se pudo respaldar',
      } as Record<string, string>,
      trasReemplazo: 'La base original se reemplazó y la restauración no terminó',
      trasReemplazoAyuda:
        'Sus datos anteriores están en la copia de seguridad indicada. Puede restaurarla con «Restaurar respaldo».',
    },
    progreso: {
      titulo: 'Registro',
      corriendo: {
        restaurar: (base: string) => `Restaurando ${base}…`,
        importar: (base: string) => `Importando ${base}…`,
        respaldar: (base: string) => `Respaldando ${base}…`,
      } as Record<string, (base: string) => string>,
      vacio: 'Esperando la salida de la herramienta…',
      limitado: (n: number) => `Se muestran las últimas ${n} líneas.`,
      noCierre:
        'No cierre el programa hasta que termine. Puede salir de esta pantalla y volver: aquí verá el resultado.',
      otraEnCurso: 'Ya hay una operación en curso; espere a que termine.',
      ver: 'Ver detalle',
      descartar: 'Descartar',
    },
    dialogoRestaurar: {
      titulo: (motor: string) => `Restaurar respaldo en ${motor}`,
      confianza:
        'Restaure solo respaldos de confianza: un respaldo puede ejecutar acciones en el servidor.',
      archivo: 'Archivo de respaldo',
      elegir: 'Elegir archivo…',
      cambiar: 'Cambiar',
      sinArchivo: 'Ningún archivo elegido',
      formato: 'Formato detectado',
      detectando: 'Detectando formato…',
      destino: 'Base destino',
      destinoAyuda:
        'Si no existe, se crea. Si existe y está vacía, se usa. Si tiene tablas, se le pedirá confirmación.',
      restaurar: 'Restaurar',
    },
    dialogoImportar: {
      titulo: (motor: string) => `Importar a ${motor} desde otro servidor`,
      soloLectura:
        'Solo se lee el servidor de origen: su base se copia a este equipo y el origen no se modifica.',
      detectado: (puerto: number) =>
        `Se detectó otro servidor en el puerto ${puerto} (por ejemplo, el de FlyEnv).`,
      origen: 'Servidor de origen',
      host: 'Servidor',
      puerto: 'Puerto',
      usuario: 'Usuario',
      clave: 'Clave',
      claveAyuda: 'Se usa solo para esta copia y no se guarda.',
      baseOrigen: 'Base de origen',
      destino: 'Base destino en este equipo',
      destinoAyuda:
        'Si no existe, se crea. Si tiene tablas, se le pedirá confirmación antes de reemplazarla.',
      faltaHost: 'Escriba el servidor',
      faltaPuerto: 'Use un puerto entre 1 y 65535',
      faltaUsuario: 'Escriba el usuario',
      faltaBase: 'Escriba la base de origen',
      importar: 'Importar',
    },
    dialogoNueva: {
      titulo: (motor: string) => `Nueva base en ${motor}`,
      codificacion: 'Codificación',
      codificacionValor: {
        mysql: 'utf8mb4 (admite emojis y todos los acentos)',
        mariadb: 'utf8mb4 (admite emojis y todos los acentos)',
        postgresql: 'UTF8',
        mongodb: 'UTF-8',
      } as Record<string, string>,
      usuarioPropio: 'Crear un usuario propio para esta base',
      usuarioPropioAyuda:
        'Opcional. Si no, sus proyectos usan el usuario administrador del servidor.',
      usuario: 'Usuario',
      clave: 'Clave',
      faltaClave: 'Escriba una clave',
      crear: 'Crear base',
      creada: (base: string) => `Base ${base} creada`,
      mongo: 'En MongoDB la base se crea con una colección inicial (_pel_init).',
      cambiarClave: 'Cambiar la clave',
      cambiarClaveTitulo: (u: string) => `El usuario ${u} ya existe con otra clave`,
      cambiarClaveTexto: (u: string) =>
        `Si cambia la clave de ${u}, los proyectos que ya la usan dejarán de conectar hasta que actualice su .env. Lo normal es usar la clave actual. ¿Cambiarla de todos modos?`,
    },
    dialogoBorrar: {
      titulo: (base: string) => `¿Borrar la base ${base}?`,
      texto: (base: string, motor: string) =>
        `Se borran la base ${base} de ${motor} y todos sus datos. No se puede deshacer. Si la necesita, respáldela antes.`,
      pedir: (base: string) => `Para confirmar, escriba ${base}`,
      boton: 'Borrar base',
      hecho: (base: string) => `Base ${base} borrada`,
    },
    dialogoRespaldar: {
      titulo: (base: string) => `Respaldar ${base}`,
      destino: 'Se guardará en',
      porDefecto: 'Documentos\\WolfCore Dev\\Respaldos (carpeta por defecto)',
      porDefectoEn: (carpeta: string) => `${carpeta} (carpeta por defecto)`,
      cambiar: 'Elegir otra carpeta…',
      porDefectoVolver: 'Usar la carpeta por defecto',
      formato: {
        mysql: 'Archivo .sql (mysqldump con rutinas y disparadores)',
        mariadb: 'Archivo .sql (mysqldump con rutinas y disparadores)',
        postgresql: 'Archivo .dump (pg_dump, formato personalizado)',
      } as Record<string, string>,
      boton: 'Respaldar',
    },
    dialogoConexion: {
      tituloServicio: 'Conexión a Meilisearch',
      notaMeilisearch:
        'Para usarla en un proyecto: Variables (.env) → Agregar un bloque → Meilisearch. Se muestra una vista previa con la clave enmascarada y se pide confirmación. La clave es solo de este equipo.',
      sitio: 'Proyecto',
      sitioAyuda:
        'Se lee el .env del sitio para usar las variables que ya tiene (por ejemplo, CodeIgniter 4). Su contenido no se muestra ni se copia.',
      generico: 'Genérico (formato Laravel)',
      titulo: (base: string) => `Conexión a ${base}`,
      host: 'Servidor',
      puerto: 'Puerto',
      usuario: 'Usuario',
      clave: 'Clave',
      base: 'Base',
      sinClave: 'Sin clave (solo escucha en 127.0.0.1)',
      mostrar: 'Mostrar clave',
      ocultar: 'Ocultar clave',
      copiarDato: (dato: string) => `Copiar ${dato}`,
      env: 'Bloque para el archivo .env',
      envAyuda: 'Péguelo en el .env de su proyecto. WolfCore Dev no escribe en sus proyectos.',
      copiarEnv: 'Copiar bloque',
      cargando: 'Leyendo los datos de conexión…',
    },
    pgvector: {
      ayuda:
        'pgvector permite guardar y buscar "vectores" (listas de números que representan el significado de un texto o una imagen), útil para búsquedas con IA. En PostgreSQL se activa base por base porque cada base tiene sus propias extensiones.',
      variasBoton: 'Activar en varias bases',
      variasTitulo: 'Activar pgvector en varias bases',
      variasTexto:
        'Elija las bases de esta instancia en las que crear la extensión. Las que ya la tienen no cambian.',
      truncado:
        'Solo se muestran las primeras 200 bases: hay más de las que caben en una operación.',
      variasVacio: 'Esta instancia aún no tiene bases.',
      seleccionarTodas: 'Seleccionar todas',
      quitarSeleccion: 'Quitar la selección',
      yaLaTiene: 'Ya la tiene',
      datosReales: 'Datos reales',
      variasConfirmarTitulo: 'Confirmar la activación',
      variasConfirmarTexto: (n: number) =>
        `Se creará la extensión pgvector en las bases elegidas (${n}). No se borra ni se modifica ningún dato.`,
      variasActivar: (n: number) => `Activar en las bases elegidas (${n})`,
      informeTitulo: 'Resultado por base',
      estados: {
        activada: 'Activada',
        yaEstaba: 'Ya estaba activada',
        error: 'Error',
        quitada: 'Quitada',
        requiereAviso: 'Sin tocar: datos reales',
      },
      motivos: {
        dependencias: 'Hay objetos que usan la extensión',
        sistema: 'Es una base del sistema',
        nombreNoValido:
          'Su nombre no es válido para WolfCore Dev (solo minúsculas, números y guion bajo)',
        sinPgvector: 'pgvector no está instalado',
        noExiste: 'La base ya no existe',
        permiso: 'Permiso denegado',
        conexion: 'Se perdió la conexión con PostgreSQL',
        enUso: 'La base está en uso',
        otro: 'PostgreSQL rechazó la operación',
      },
      realesTexto: (n: number) =>
        `Entre las bases elegidas hay ${n} con datos reales y no se tocaron. Si desea activar pgvector también en ellas, confírmelo expresamente. La extensión no borra datos, pero conviene tener un respaldo reciente.`,
      realesBoton: 'Activar también en las bases con datos reales',
      cerrar: 'Cerrar',
      plantilla: {
        titulo: 'Bases nuevas',
        explicacion:
          'Crea la extensión en template1, la plantilla de PostgreSQL: las bases que se creen después la tendrán; las existentes no cambian.',
        estadoSi: 'Activada: las bases nuevas llevarán pgvector',
        noSePudo: 'No se pudo comprobar',
        estadoNo: 'No activada: las bases nuevas no llevan pgvector',
        activar: 'Activar también en las bases nuevas',
        quitar: 'Quitar de las bases nuevas',
        confirmarActivarTitulo: 'Activar pgvector en las bases nuevas',
        confirmarActivarTexto:
          'Se creará la extensión en template1. Las bases que cree a partir de ahora la tendrán; las existentes no cambian. Podrá quitarla cuando quiera.',
        confirmarQuitarTitulo: 'Quitar pgvector de las bases nuevas',
        confirmarQuitarTexto:
          'Se quitará la extensión de template1. Las bases nuevas ya no la tendrán; las que ya la usan no cambian.',
        activadaOk: 'pgvector activado en las bases nuevas',
        quitadaOk: 'pgvector quitado de las bases nuevas',
        yaEstaba: 'No hubo cambios: ya estaba así',
      },
      errorBases: 'No se pudo leer el estado de las bases',
      titulo: 'pgvector',
      enCurso: 'Ya hay una instalación de pgvector en curso.',
      descripcion:
        'Búsqueda por similitud (embeddings) dentro de PostgreSQL. Se compila desde el código oficial.',
      instalado: (v: string | null) => (v ? `Instalado (versión ${v})` : 'Instalado'),
      noInstalado: 'No instalado',
      herramientas: 'Herramientas de compilación',
      herramientasSi: 'Listas',
      herramientasNo: 'Faltan',
      instalar: 'Instalar pgvector',
      reinstalar: 'Compilar de nuevo',
      instalarHerramientas: 'Instalar herramientas de compilación',
      dialogoHerramientasTitulo: 'Instalar herramientas de compilación',
      dialogoHerramientas:
        'Para compilar pgvector hacen falta las Build Tools de Visual Studio. Se descargarán ~6 GB y Windows pedirá permiso de administrador. Puede tardar bastante; deje WolfCore Dev abierto.',
      dialogoCompilarTitulo: 'Compilar e instalar pgvector',
      dialogoCompilar:
        'Se descarga el código oficial de pgvector, se compila y se instala en su PostgreSQL. PostgreSQL se detiene unos segundos mientras se copia la extensión y vuelve a encenderse.',
      continuar: 'Continuar',
      instalando: 'Instalando las herramientas de compilación…',
      compilando: 'Compilando pgvector…',
      herramientasOk: 'Herramientas de compilación instaladas',
      instaladoOk: (v: string) => `pgvector ${v} instalado`,
      sinWinget:
        'Este equipo no tiene winget. Instale «Build Tools para Visual Studio 2022» desde visualstudio.microsoft.com con la carga «Desarrollo para el escritorio con C++» y vuelva a intentarlo.',
      falloHerramientas: 'No se pudieron instalar las herramientas de compilación',
      activarAyuda: 'Después, use «Activar vector» en cada base que lo necesite.',
      errorEstado: 'No se pudo leer el estado de pgvector',
    },
  },
  instalar: {
    catalogoFijo:
      'Sin conexión: lista incluida en WolfCore Dev; puede faltar alguna versión nueva.',
    catalogoCache: (h: number) =>
      h < 1
        ? 'Sin conexión: lista guardada hace menos de 1 h; puede faltar alguna versión nueva.'
        : `Sin conexión: lista guardada hace ${h} h; puede faltar alguna versión nueva.`,
    titulo: 'Instalar',
    descripcion:
      'Descargue versiones oficiales. Cada archivo se verifica con su huella SHA-256 antes de usarse.',
    servicios: {
      apache: { nombre: 'Apache', detalle: 'Servidor web con .htaccess (apachelounge.com)' },
      nginx: { nombre: 'Nginx', detalle: 'Servidor web (nginx.org)' },
      php: { nombre: 'PHP', detalle: 'NTS x64 (windows.php.net)' },
      cloudflared: { nombre: 'cloudflared', detalle: 'Túneles públicos (Cloudflare)' },
      ngrok: { nombre: 'ngrok', detalle: 'Túneles públicos con su cuenta (ngrok)' },
      mysql: { nombre: 'MySQL', detalle: 'Base de datos, 8.4 LTS (dev.mysql.com)' },
      mariadb: { nombre: 'MariaDB', detalle: 'Base de datos, 11.4 LTS (mariadb.org)' },
      postgresql: { nombre: 'PostgreSQL', detalle: 'Base de datos (enterprisedb.com)' },
      redis: { nombre: 'Redis', detalle: 'Caché y colas en memoria (redis-windows)' },
      mongodb: { nombre: 'MongoDB', detalle: 'Base de datos de documentos (mongodb.com)' },
      mongosh: { nombre: 'mongosh', detalle: 'Consola de MongoDB (mongodb.com)' },
      mailpit: { nombre: 'Mailpit', detalle: 'Correo de prueba (github.com/axllent)' },
      smtp4dev: { nombre: 'smtp4dev', detalle: 'Correo de prueba (github.com/smtp4dev)' },
      inbucket: { nombre: 'Inbucket', detalle: 'Correo de prueba (github.com/inbucket)' },
      papercut: {
        nombre: 'Papercut SMTP',
        detalle: 'Correo de prueba (github.com/ChangemakerStudios)',
      },
      ollama: { nombre: 'Ollama', detalle: 'IA local (ollama.com)' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Búsqueda para Laravel Scout (github.com/meilisearch)',
      },
      composer: { nombre: 'Composer', detalle: 'Dependencias de PHP (getcomposer.org)' },
      adminer: { nombre: 'Adminer', detalle: 'Administrador web de bases de datos' },
      phpmyadmin: { nombre: 'phpMyAdmin', detalle: 'Administrador web de MySQL (phpmyadmin.net)' },
    },
    grupos: {
      web: 'Web y PHP',
      bd: 'Bases de datos',
      otros: 'Correo, IA y túneles',
    },
    instalados: 'Instalado',
    ninguno: 'Ninguna versión instalada',
    elegir: 'Elija una versión',
    buscando: 'Buscando versiones…',
    sinVersiones: 'No se encontraron versiones',
    rama: (rama: string) => rama,
    yaInstalada: 'ya instalada',
    ngrokCuenta: {
      titulo: 'Conectar su cuenta de ngrok',
      intro: 'ngrok necesita el authtoken de su cuenta para abrir túneles.',
      paso1: 'Entre en el panel de ngrok y copie su authtoken.',
      abrirPanel: 'Abrir el panel de ngrok',
      paso2: 'Péguelo en este campo.',
      etiqueta: 'Authtoken de ngrok',
      marcador: 'Pegue aquí el authtoken',
      paso3: 'Guárdelo: queda cifrado en este equipo.',
      guardar: 'Guardar el authtoken',
      borrar: 'Borrar el authtoken',
      guardado: (f: string) => `Authtoken guardado (termina en ${f}).`,
      sinGuardar: 'Todavía no hay un authtoken guardado.',
      nota: 'WolfCore Dev se lo entrega a ngrok solo mediante la variable de entorno NGROK_AUTHTOKEN del proceso del túnel, junto con una configuración propia dentro de su carpeta de datos. No escribe en el ngrok.yml de su usuario ni usa la línea de órdenes.',
    },
    fases: {
      descargando: 'Descargando',
      verificando: 'Verificando SHA-256',
      extrayendo: 'Extrayendo',
      compilando: 'Compilando',
      listo: 'Instalado',
      error: 'Falló la instalación',
    },
    exito: (nombre: string, version: string) => `${nombre} ${version} instalado`,
    respaldoVersion: (nombre: string, instalada: string, pedida: string) =>
      `Se instaló ${nombre} ${instalada}: la ${pedida} todavía no está disponible para descargar`,
  },
  sitios: {
    titulo: 'Sitios',
    descripcion: 'Cada sitio es una carpeta servida por Nginx en su propio dominio .test.',
    nuevo: 'Nuevo sitio',
    buscar: 'Buscar por nombre o dominio',
    sinResultados: (q: string) => `Ningún sitio coincide con «${q}».`,
    vacioTitulo: 'Todavía no hay sitios',
    vacio:
      'Elija la carpeta de un proyecto y WolfCore Dev detecta si es Laravel, CodeIgniter o estático.',
    agregar: 'Agregar sitio',
    total: (n: number) => plural(n, 'sitio', 'sitios'),
    abrirSitio: (dominio: string) => `Abrir ${dominio} en el navegador`,
    carpeta: 'Carpeta',
    abrirCarpeta: 'Abrir la carpeta del proyecto',
    alias: (n: number) => `+${plural(n, 'alias', 'alias')}`,
    tipos: {
      laravel: 'Laravel',
      codeigniter3: 'CodeIgniter 3',
      estatico: 'Estático',
      proxy: 'Proxy (puerto local)',
      personalizado: 'Personalizado',
      codeigniter4: 'CodeIgniter 4',
      wordpress: 'WordPress',
      fastapi: 'FastAPI (puerto local)',
      node: 'Node / Vite (puerto local)',
      rails: 'Rails (puerto local)',
      springboot: 'Spring Boot (puerto local)',
      aspnet: 'ASP.NET Core (puerto local)',
      go: 'Go (puerto local)',
      rust: 'Rust (puerto local)',
      bun: 'Bun (puerto local)',
      deno: 'Deno (puerto local)',
    } as Record<string, string>,
    tiposCortos: {
      laravel: 'Laravel',
      codeigniter3: 'CI3',
      estatico: 'Estático',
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
    datosReales: 'Datos reales',
    datosRealesAyuda: 'Contiene datos reales de clientes: tenga cuidado al publicarlo.',
    faltaHosts: 'Falta en hosts',
    faltaHostsAyuda: (dominios: string) =>
      `${dominios} todavía no apunta a este equipo. Corrija el archivo hosts con el aviso de arriba.`,
    estado: {
      enLinea: 'En línea',
      faltaHosts: 'Falta en hosts',
      iniciando: 'Nginx iniciando…',
      errorNginx: 'Error en Nginx',
      nginxExterno: 'Nginx externo',
      nginxApagado: 'Nginx apagado',
    },
    borrar: {
      titulo: (nombre: string) => `¿Borrar el sitio ${nombre}?`,
      texto: 'La carpeta del proyecto no se toca.',
      hecho: (nombre: string) => `Sitio ${nombre} borrado`,
      nginxFallo: 'El sitio se borró, pero Nginx no aceptó la nueva configuración',
    },
  },
  formSitio: {
    tituloNuevo: 'Nuevo sitio',
    tituloEditar: 'Editar sitio',
    tituloDuplicar: 'Duplicar sitio',
    paso: 'Empiece por la carpeta del proyecto',
    pasoAyuda:
      'Se detecta el tipo de proyecto, la versión de PHP y un dominio sugerido. Después puede cambiar todo.',
    elegirCarpeta: 'Elegir carpeta',
    cambiarCarpeta: 'Cambiar',
    detectando: 'Analizando el proyecto…',
    detectado: (tipo: string) => `Detectado: ${tipo}`,
    sinDeteccionAlEditar: 'La detección automática solo se aplica al crear; revise tipo y PHP.',
    nombre: 'Nombre',
    nombreAyuda: 'Solo para reconocerlo en la lista.',
    nombreCopia: (nombre: string) => `${nombre} (copia)`,
    duplicarProxy:
      'La copia apunta al mismo puerto local que el original y no copia sus procesos: cambie el puerto o agregue un proceso propio.',
    dominio: 'Dominio',
    dominioPlaceholder: 'mi-proyecto',
    alias: 'Alias',
    aliasAyuda: 'Otros dominios .test que abren el mismo sitio. Escriba y pulse Enter.',
    aliasAgregar: 'Agregar alias',
    carpeta: 'Carpeta del proyecto',
    tipo: 'Tipo de proyecto',
    php: 'Versión de PHP',
    phpElegir: 'Elija una versión',
    phpNinguno: 'No hay ninguna versión de PHP instalada.',
    phpInstalar: 'Instalar PHP',
    phpNoInstalada: (pedida: string, elegida: string) =>
      `El proyecto pide PHP ${pedida}, que no está instalado. Se eligió PHP ${elegida}.`,
    puertoProxy: 'Puerto local',
    puertoProxyAyuda:
      'Nginx reenviará las peticiones a http://127.0.0.1:<puerto> (por ejemplo, Vite o Node).',
    urlBaseVar: 'Variable de URL base',
    urlBaseVarAyuda:
      'Al abrir un túnel se escribe el enlace público en esta variable del .env, y al cerrarlo se restaura.',
    urlBaseVarNinguna: 'Ninguna (no tocar el .env)',
    datosReales: 'Tiene datos reales de clientes',
    datosRealesAyuda:
      'Se marca en la lista y se pide confirmación antes de publicarlo con un túnel.',
    avanzado: 'Avanzado',
    reglasExtra: 'Reglas extra de Nginx',
    reglasExtraAyuda:
      'Se insertan dentro del bloque server (cabeceras de seguridad, deny propios…). Se validan con nginx -t al guardar.',
    reglasExtraEjemplo: 'add_header X-Frame-Options "SAMEORIGIN";',
    nota: 'Nota',
    notaPlaceholder: 'Algo que quiera recordar de este sitio',
    guardar: 'Guardar sitio',
    guardado: (nombre: string) => `Sitio ${nombre} guardado`,
    errorGuardar: 'No se pudo guardar el sitio',
    nginxFallo: 'El sitio se guardó, pero Nginx rechazó la configuración',
    nginxFalloAyuda:
      'Se restauró la configuración anterior de Nginx. Revise las reglas extra y vuelva a guardar.',
    errores: {
      carpeta: 'Elija la carpeta del proyecto',
      sufijo: 'El dominio debe terminar en .test',
      caracteres: 'Use solo letras, números, guiones y puntos',
      aliasIgualDominio: (d: string) => `El alias ${d} es igual al dominio del sitio`,
      aliasRepetido: (d: string) => `El alias ${d} está repetido`,
      ocupado: (d: string) => `Ya existe un sitio con el dominio ${d}`,
      puertoFalta: 'Un sitio proxy necesita un puerto',
      puertoRango: 'El puerto debe estar entre 1 y 65535',
      php: 'Seleccione una versión de PHP para este sitio',
      urlBaseVar: 'Use letras, números y guion bajo (por ejemplo, APP_URL)',
    },
  },
  tunel: {
    datosReales: 'Tiene datos de clientes: nunca se publica',
    tokenCambiar: 'Cambiar',
    tokenGuardadoOk: 'Token guardado en este equipo (cifrado).',
    guardarSinToken: 'Falta el token: péguelo para poder guardar.',
    guardarSinCuenta: 'Conecte su cuenta de Cloudflare para poder guardar.',
    sinAtar: 'Sin atar',
    sinAtarAyuda:
      'Este túnel no se pudo atar al cierre de WolfCore Dev: si la aplicación se cae, puede quedar abierto. Al volver a abrirla se cerrará solo.',
    interruptor: (dominio: string) => `Túnel público para ${dominio}`,
    etiqueta: 'Túnel',
    apagadoAyuda: 'Comparta este sitio con un enlace público temporal.',
    abriendo: 'Abriendo túnel…',
    cerrando: 'Cerrando túnel…',
    error: 'El túnel falló',
    sinNginx: 'Encienda Nginx primero',
    sinCloudflared: 'Instale cloudflared en Servicios',
    sinConfianza: p12Es.confianza.tunel,
    abrirUrl: 'Abrir el enlace público',
    copiarUrl: 'Copiar el enlace público',
    verQr: 'Mostrar el código QR del enlace',
    qrTitulo: 'Enlace público de este sitio',
    renovar: 'Renovar (nuevo enlace)',
    cerrar: 'Cerrar túnel',
    confirmarTitulo: 'Publicar un sitio con datos reales',
    confirmarRealesTexto: (dominio: string, destino: string) =>
      `${dominio} tiene datos reales de clientes y se publicaría en internet con ${destino}: cualquiera con el enlace podrá verlo mientras siga abierto. ¿Publicar?`,
    confirmarExposeTexto: (dominio: string) =>
      `Se publicará ${dominio} en internet con Expose: cualquiera con el enlace podrá entrar mientras siga abierto. Además, el inspector de peticiones de Expose queda visible para cualquier equipo de su red local. ¿Publicar?`,
    compartir: 'Compartir',
    confirmar: 'Publicar',
    confirmarPublicoTitulo: 'Publicar el sitio en internet',
    confirmarPublicoTexto: (dominio: string) =>
      `Se abrirá un túnel público de Cloudflare para ${dominio}: cualquiera con el enlace podrá entrar mientras siga abierto. ¿Publicar?`,
    opciones: 'Opciones del túnel',
    abrirAlIniciar: 'Abrir al iniciar',
    abrirAlIniciarAyuda:
      'Reabre este túnel al arrancar WolfCore Dev, con el mismo dominio, y lo reintenta si se cae. Solo para túneles con nombre.',
    abrirAlIniciarConfirmTitulo: '¿Abrir este túnel al iniciar?',
    abrirAlIniciarConfirmTexto: (dominio: string) =>
      `${dominio} se publicará en internet cada vez que abra WolfCore Dev, sin volver a preguntar, hasta que lo apague aquí. ¿Continúa?`,
    abrirAlIniciarConfirmar: 'Sí, abrir al iniciar',
    abrirAlIniciarOk: 'Se abrirá al iniciar.',
    abrirAlIniciarApagadoOk: 'Ya no se abrirá al iniciar.',
    reintentoLento: 'No se pudo reabrir; se reintenta cada 5 minutos.',
    reintentoRapido: 'No se pudo reabrir; reintentando…',
    reintentarAhora: 'Reintentar ahora',
    opcionesDe: (dominio: string) => `Opciones del túnel de ${dominio}`,
    proveedor: 'Proveedor',
    proveedorRapido: 'Rápido (sin cuenta)',
    proveedorRapidoAyuda: 'Un enlace de trycloudflare.com que cambia cada vez que se abre.',
    proveedorNombre: 'Con nombre (su dominio)',
    proveedorNombreAyuda:
      'Un enlace fijo en un dominio suyo de Cloudflare. Necesita una cuenta de Cloudflare.',
    cuentaConectada: 'Cuenta de Cloudflare conectada.',
    cuentaSinConectar: 'Todavía no hay una cuenta de Cloudflare conectada.',
    conectar: 'Conectar con Cloudflare',
    conectando: 'Esperando la autorización en su navegador…',
    conectarAyuda:
      'Se abre su navegador para autorizar a WolfCore Dev en su cuenta. El certificado queda solo en su carpeta de datos.',
    autorizacion: 'Autorización de Cloudflare',
    abrirAutorizacion: 'Abrir la página de autorización',
    copiarAutorizacion: 'Copiar el enlace de autorización',
    cancelarConexion: 'Cancelar',
    recrear: 'Recrear el túnel',
    olvidar: 'Olvidar el túnel',
    recrearTitulo: 'Recrear el túnel',
    recrearTexto: (n: string) =>
      `Se borrará el túnel «${n}» en Cloudflare y se creará uno nuevo con el mismo nombre. Los sitios que lo usan se cierran.`,
    olvidarTitulo: 'Olvidar el túnel',
    olvidarTexto: (n: string) =>
      `Se borrará el túnel «${n}» en Cloudflare y su credencial guardada. Los sitios que lo usan vuelven al túnel rápido.`,
    olvidarAqui: 'Olvidar solo aquí',
    olvidarAquiTitulo: 'Olvidar el túnel solo en este equipo',
    olvidarAquiTexto: (n: string) =>
      `Se borrará la credencial guardada del túnel «${n}» en este equipo; el túnel seguirá existiendo en Cloudflare. Los sitios que lo usan vuelven al túnel rápido.`,
    desconectar: 'Desconectar',
    nombreTunel: 'Nombre del túnel',
    nombreTunelAyuda: 'Minúsculas, números y guiones.',
    dominioPublico: 'Dominio público',
    dominioPublicoAyuda:
      'Un subdominio de un dominio suyo en Cloudflare, p. ej. demo.midominio.com.',
    crear: 'Crear y enrutar',
    guardadoNombre: 'Túnel con nombre listo. Al abrirlo se pedirá confirmación.',
    guardadoRapido: 'Este sitio vuelve a usar el túnel rápido.',
    cambiarCierra: 'Al cambiar de proveedor se cierra el túnel abierto de este sitio.',
    usarRapido: 'Usar el túnel rápido',
    nombreActual: (nombre: string, dominio: string) => `Túnel «${nombre}» en ${dominio}`,
    confirmarPublicoNombreTexto: (dominio: string, publico: string) =>
      `Se publicará ${dominio} en ${publico} con un túnel de Cloudflare: cualquiera con el enlace podrá entrar mientras siga abierto. ¿Publicar?`,
    proveedorNgrokAyuda:
      'Con su cuenta de ngrok. Necesita el programa ngrok ya instalado en este equipo.',
    proveedorExposeAyuda:
      'Con su cuenta de Expose. Necesita Expose ya instalado en este equipo; en Windows solo funciona con expose.phar. Su inspector queda visible en la red local, así que no se usa con sitios con datos reales.',
    proveedorTailscaleAyuda:
      'Por su red privada de Tailscale. Necesita Tailscale instalado y con sesión iniciada.',
    tokenGuardado: (f: string) => `Token guardado (termina en ${f}).`,
    tokenSinGuardar: 'Todavía no hay un token guardado.',
    tokenNgrok: 'Token de ngrok',
    tokenExpose: 'Token de Expose',
    tokenAyuda:
      'Se guarda cifrado en este equipo y solo se entrega al programa al abrir el túnel; nunca se muestra.',
    tokenPlaceholder: 'Pegue aquí el token',
    guardarToken: 'Guardar el token',
    borrarToken: 'Borrar el token',
    usarProveedor: 'Usar este proveedor',
    guardadoProveedor: 'Proveedor guardado. Al abrir el túnel se pedirá confirmación.',
    ngrokAyuda:
      'Instale ngrok desde Servicios (descarga oficial con su huella SHA-256 verificada) o use el que ya tenga en este equipo. El authtoken también se guarda allí, en «Conectar su cuenta de ngrok». Su configuración global no se toca.',
    exposeAyudaInstalacion:
      'Expose ya debe estar instalado o tener su expose.phar en la carpeta bin/expose de los datos de WolfCore Dev (en Windows solo funciona con el phar; no hay descarga con huella). Su inspector de peticiones queda visible en toda la red local, por eso no se usa con sitios con datos reales. Su configuración global no se toca.',
    tailscaleAlcance: 'Hasta dónde llega',
    tailscaleServe: 'Serve: solo su tailnet',
    tailscaleServeAyuda: 'Solo los equipos de su red Tailscale. No sale a internet.',
    tailscaleFunnel: 'Funnel: todo internet',
    tailscaleFunnelAyuda: 'Cualquiera con el enlace puede entrar, esté o no en su tailnet.',
    tailscaleFunnelAviso:
      'Funnel publica este sitio en internet: cualquiera con el enlace podrá entrar mientras esté abierto.',
    tailscaleAyudaInstalacion:
      'WolfCore Dev no instala Tailscale (es un servicio del sistema): debe estar instalado y con sesión iniciada. No se cambia nada de lo que ya publica con Tailscale; el sitio usa el puerto HTTPS 8443.',
    confirmarTailnetTitulo: 'Compartir con su tailnet',
    confirmarTailnetTexto: (dominio: string) =>
      `Se compartirá ${dominio} con Tailscale Serve: solo podrán entrar los equipos de su tailnet; no se publica en internet. ¿Compartir?`,
    confirmarTailnetRealesTexto: (dominio: string) =>
      `${dominio} tiene datos reales de clientes. Con Tailscale Serve solo podrán verlo los equipos de su tailnet (no se publica en internet). ¿Compartir?`,
    confirmarFunnelTexto: (dominio: string) =>
      `Se publicará ${dominio} en internet con Tailscale Funnel: cualquiera con el enlace podrá entrar mientras siga abierto. ¿Publicar?`,
    confirmarProveedorTexto: (dominio: string, proveedor: string) =>
      `Se publicará ${dominio} en internet con ${proveedor}: cualquiera con el enlace podrá entrar mientras siga abierto. ¿Publicar?`,
    tituloError: 'No se pudo abrir el túnel',
  },
  tuneles: {
    compartido: {
      titulo: 'Carpeta o archivo compartido ahora',
      dejar: 'Dejar de compartir',
    },
    manuales: 'Túneles manuales: carpeta y FTP…',
    manualesAyuda: 'Guía paso a paso con cloudflared y ngrok, con las advertencias de FTP y TCP.',
    dominiosAyuda: 'Vista general de los dominios y subdominios de todos sus proyectos.',
    titulo: 'Túneles',
    descripcion: 'Enlaces públicos temporales de Cloudflare para mostrar un sitio fuera de su red.',
    explicacion:
      'Los túneles rápidos cambian de dirección cada vez que se abren o renuevan, y solo funcionan mientras este equipo esté encendido y sus procesos sigan vivos (si sale de WolfCore Dev dejándolos encendidos, siguen activos).',
    columnas: { sitio: 'Sitio', estado: 'Estado', url: 'Enlace', acciones: 'Acciones' },
    vacioTitulo: 'No hay túneles abiertos',
    vacio: 'Encienda el interruptor de túnel de un sitio para obtener un enlace público.',
    irAProyectos: 'Ir a Proyectos',
    sinNombre: 'Sitio borrado',
    compartir: {
      enlace: 'Compartir carpeta o archivo…',
      ayuda: 'Publica una carpeta o un archivo suelto (solo lectura), sin necesidad de un sitio.',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        'Encendido: WolfCore Dev está conectado a Telegram. Solo sale hacia Telegram, no abre puertos.',
      activoAyudaSinConexion: 'Encendido, pero todavía sin conexión con Telegram.',
      vinculoTitulo: 'Chat vinculado',
      vinculoAyuda:
        'Solo un chat privado puede usar el bot. Desde su cuenta de Telegram, escríbale /start al bot: aparecerá aquí para que lo apruebe. Mientras no apruebe ninguno, el bot no hace nada.',
      esperando: 'Esperando que alguien escriba /start al bot…',
      pendientesTitulo: 'Chats que escribieron /start',
      sinUsuario: 'sin @usuario',
      aprobar: 'Aprobar',
      descartar: 'Descartar',
      aprobarTitulo: '¿Vincular este chat?',
      aprobarTexto:
        '{nombre} ({usuario}, id {id}) podrá ver el estado de sus servicios, encenderlos y apagarlos (con confirmación) y hacerle preguntas a Zen-Pas. Apruébelo solo si es usted.',
      aprobarConfirmar: 'Sí, es mi chat',
      vinculado: 'Vinculado con {nombre} ({usuario}, id {id}).',
      desvincular: 'Desvincular',
      desvincularTitulo: '¿Desvincular este chat?',
      desvincularTexto:
        'El bot dejará de responderle y de enviarle avisos. Podrá vincular otro chat después.',
      desvincularConfirmar: 'Desvincular',
      avisosTitulo: 'Avisos que se envían a Telegram',
      avisosAyuda:
        'Los mismos de la campana, solo los que marque. Como mucho uno por minuto del mismo tipo y 20 por hora; el texto nunca lleva rutas ni claves.',
      iaTitulo: 'Preguntas a Zen-Pas',
      iaAyuda:
        'El texto libre que escriba en el chat lo responde Zen-Pas, con sus mismas reglas y su guardia de secretos.',
      iaModelo: 'Modelo para responder',
      iaLocal: 'Modelo local (Ollama)',
      iaNube:
        'Este modelo funciona en la nube: el texto de sus preguntas saldrá de su equipo. El bot se lo avisará la primera vez y esperará su «Sí».',
      iaNubeAceptada: 'Ya aceptó ese aviso para este modelo.',
      ignorados: 'Mensajes ignorados de otros chats: {n}',
      registroTitulo: 'Registro local',
      registroAyuda:
        'Lo recibido y enviado del chat vinculado, sin el token ni claves. Se guarda solo en este equipo.',
      registroVacio: 'Todavía no hay movimientos.',
      registroBorrar: 'Borrar registro',
      sentidoRecibido: 'Recibido',
      sentidoEnviado: 'Enviado',
      sentidoSistema: 'Sistema',
      errorGuardar: 'No se pudo guardar el cambio de Telegram',
      titulo: 'Telegram',
      descripcion:
        'Reciba avisos de WolfCore Dev en su teléfono y controle sus servicios desde un chat privado. No abre puertos: la app solo se conecta a Telegram.',
      estadoConectado: 'Conectado',
      estadoDesconectado: 'Desconectado',
      estadoError: 'Error',
      estadoSinConfigurar: 'Sin configurar',
      pasosTitulo: 'Cómo crear su bot (una sola vez)',
      paso1:
        '1. En Telegram, busque a @BotFather (tiene la marca azul de verificación) y escríbale /newbot.',
      paso2:
        '2. Elija un nombre para el bot y luego un usuario que termine en «bot», por ejemplo mi_wolfcore_bot.',
      paso3:
        '3. @BotFather le responderá con un token, una línea como 123456789:AAH… Cópiela. Quien tenga ese token controla el bot: no la comparta.',
      paso4:
        '4. Péguela abajo y pulse «Guardar y probar». Se guarda cifrada en este equipo y no vuelve a mostrarse.',
      tokenEtiqueta: 'Token del bot',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato: 'No parece un token de Telegram: números, dos puntos y letras, sin espacios.',
      guardarProbar: 'Guardar y probar',
      cambiar: 'Cambiar',
      probar: 'Probar',
      quitar: 'Quitar token',
      cancelar: 'Cancelar',
      tokenGuardado: 'Token guardado (cifrado)',
      botEs: 'Su bot es @{usuario}.',
      abrirBot: 'Abra t.me/{usuario} en Telegram y escríbale /start.',
      probarOk: 'Telegram respondió: el bot @{usuario} funciona.',
      quitarTitulo: '¿Quitar el token de Telegram?',
      quitarTexto:
        'Se borra el token cifrado, se desvincula el chat y el bot deja de funcionar. Si quiere usarlo otra vez, deberá pegar el token de nuevo.',
      quitarConfirmar: 'Quitar token',
      activo: 'Telegram activado',
      activoAyuda: 'Apagado, WolfCore Dev no se conecta a Telegram.',
    },
    indiceAria: 'Secciones de Ajustes',
    titulo: 'Ajustes',
    descripcion: 'Preferencias del entorno.',
    general: 'General',
    carpetaDatos: 'Carpeta de datos',
    carpetaDatosAyuda: 'Binarios, configuración y registros. Se puede abrir, no cambiar.',
    servicios: 'Servicios',
    puertoNginx: 'Puerto de Nginx',
    puertoNginxAyuda:
      'Normalmente 80. Si no es 80, las URL locales llevarán el puerto. Los túneles abiertos siguen en el puerto anterior: renuévelos.',
    trabajadores: 'Trabajadores PHP',
    trabajadoresAyuda:
      'Procesos php-cgi por versión. Más trabajadores atienden más peticiones a la vez.',
    nota: 'Al guardar se regeneran los sitios con el puerto nuevo. Si Nginx está encendido se reinicia (o se recarga si el puerto no cambió), y las versiones de PHP encendidas se reinician si cambian los trabajadores.',
    guardado: (reiniciados: string[]) =>
      reiniciados.length
        ? `Ajustes guardados y aplicados. Reiniciado: ${reiniciados.join(', ')}.`
        : 'Ajustes guardados y aplicados.',
    errorAplicar: 'Ajustes guardados, pero no se pudieron aplicar del todo',
    errorSeccion: (detalle: string) => `No se pudo leer este dato: ${detalle}`,
    arranque: {
      titulo: 'Arranque',
      descripcion:
        'Elija qué se enciende cuando usted abre WolfCore Dev o enciende el equipo. Todo corre en su sesión: sin servicios de Windows y sin permisos de administrador.',
      alEncender: 'Iniciar WolfCore Dev al encender el equipo',
      alEncenderAyuda:
        'Se abre cuando usted inicia sesión y puede quitarlo cuando quiera. No instala ningún servicio ni pide permisos de administrador.',
      simulado: 'Esta es una versión de desarrollo: el cambio no se guarda en el sistema.',
      enBandeja: 'Abrir minimizada en la bandeja',
      enBandejaAyuda:
        'Al abrirse con el equipo no muestra la ventana: queda junto al reloj hasta que usted la abra.',
      queSeEnciende: 'Qué se enciende al abrir WolfCore Dev',
      orden:
        'Se enciende en este orden: bases de datos, PHP, Apache, Nginx, procesos de proyecto y, al final, el grupo de arranque.',
      datos: 'Bases de datos y servicios',
      php: 'PHP',
      web: 'Servidor web',
      procesos: 'Procesos de proyecto',
      procesosAyuda:
        'Arrancan después de los servicios y solo si responde la base de datos que usan.',
      grupo: 'Grupo de arranque',
      grupoAyuda:
        'Un grupo de la pantalla Inicio (por ejemplo «Trabajo PHP») que se enciende al final.',
      grupoNinguno: 'Ninguno',
      sinServicios: 'Todavía no hay servicios instalados. Instálelos desde Servicios.',
      sinProcesos: 'Ningún proyecto tiene procesos todavía.',
      sinGrupos: 'Todavía no hay grupos de arranque. Cree uno en Inicio.',
      errorGuardar: 'No se pudo guardar el cambio',
      procesoDe: '{proceso} · {proyecto}',
    },
    acerca: 'Acerca de',
    avisos: {
      titulo: 'Avisos',
      descripcion:
        'Qué avisos se guardan en la campana y si Windows muestra una notificación cuando la ventana no está a la vista.',
      nativas: 'Notificaciones de Windows',
      nativasAyuda:
        'Solo cuando WolfCore Dev no está en primer plano; como mucho una por tipo cada 5 min.',
      tiposTitulo: 'Tipos de aviso',
      versionesTitulo: 'Versiones nuevas por servicio',
      versionesAyuda:
        'Desactive un servicio para no recibir avisos de sus versiones nuevas (la pestaña Versiones sigue marcando las actualizaciones).',
      versionesDe: (s: string) => `Avisar de versiones nuevas de ${s}`,
      tipos: {
        'servicio-caido': 'Un servicio se detuvo con un error',
        'puerto-ocupado': 'Puerto ocupado al iniciar un servicio',
        'certificado-por-vencer': 'Certificados por vencer',
        'tunel-caido': 'Un túnel se cayó',
        'proceso-error': 'Un proceso de proyecto falló',
        'proceso-terminado': 'Un proceso de proyecto terminó',
        'receta-terminada': 'Una receta de proyecto terminó',
        doctor: 'Diagnóstico (Doctor)',
        'contenedor-detenido': 'Un contenedor se detuvo',
        'salud-disco': 'Avisos de salud del disco',
        'copia-seguridad': 'Avisos de copias de seguridad',
        github: githubEs.tipoAviso,
        'version-nueva': 'Hay una versión nueva de un servicio instalado',
      } as Record<string, string>,
      errorGuardar: 'No se pudieron guardar los avisos',
    },
    versionPrograma: 'Versión del programa',
    https: {
      titulo: 'HTTPS',
      autoridad: 'Autoridad local',
      autoridadAyuda:
        'WolfCore Dev firma los certificados de sus sitios .test con una autoridad propia. Se instala en el almacén de su usuario de Windows, sin permisos de administrador.',
      instalada: 'Instalada en Windows',
      noInstalada: 'No instalada',
      instalar: 'Instalar autoridad',
      reinstalar: 'Reinstalar',
      quitar: 'Quitar',
      aisladoNoDisponible: 'No disponible en modo aislado',
      instaladaOk: 'Autoridad HTTPS instalada',
      quitadaOk: 'Autoridad HTTPS quitada',
      cancelado: 'Se canceló la confirmación de Windows. No se cambió nada.',
      fallo: 'No se pudo cambiar la autoridad HTTPS',
      quitarTitulo: '¿Quitar la autoridad HTTPS?',
      quitarTexto:
        'Los navegadores dejarán de confiar en los certificados de sus sitios .test hasta que la vuelva a instalar.',
      puerto: 'Puerto HTTPS',
      puertoAyuda:
        'Normalmente 443. Si lo usa otro programa, elija uno entre 1024 y 65535; las URL llevarán el puerto.',
      puertoRango: 'Use 443 o un número entre 1024 y 65535',
      puertoGuardado: (p: number) => `HTTPS ahora usa el puerto ${p}`,
      puertoAplicarFallo: 'Puerto guardado, pero Nginx no aceptó la nueva configuración',
      firefox:
        'Firefox usa su propio almacén de certificados. Para que confíe en la autoridad, abra about:config y active',
    },
    herramientas: {
      pathAbrirVariables: 'Abrir Variables de entorno',
      titulo: 'Terminal y herramientas',
      phpPorDefecto: 'PHP por defecto',
      phpPorDefectoAyuda:
        'La versión de php y composer en la terminal y en los atajos de WolfCore Dev. «Terminal» usa el PHP de cada proyecto.',
      phpMasReciente: 'La más reciente instalada',
      phpSinInstalar: 'Instale PHP en Servicios para elegir una versión',
      phpGuardado: 'PHP por defecto actualizado',
      path: 'PATH del usuario',
      pathAyuda:
        'Agrega php y composer de WolfCore Dev al PATH de su usuario para usarlos en cualquier terminal.',
      pathActivo: 'Agregado al PATH',
      pathInactivo: 'No está en el PATH',
      pathAgregar: 'Agregar al PATH del usuario',
      pathQuitar: 'Quitar del PATH',
      pathTitulo: 'PATH actualizado',
      pathAviso: 'Abra una terminal nueva para ver el cambio: las terminales abiertas no lo ven.',
      pathQuitarTitulo: '¿Quitar WolfCore Dev del PATH?',
      pathQuitarTexto:
        'php y composer de WolfCore Dev dejarán de estar disponibles en las terminales nuevas. Las terminales abiertas no cambian.',
      adminer: 'Puerto de Adminer',
      adminerAyuda: 'Adminer se sirve solo en este equipo, en esta dirección fija.',
      terminal: 'Terminal predeterminada',
      terminalSistema: 'La del sistema (PowerShell)',
      terminalAyuda:
        'La que abre «Terminal» en los proyectos. Si el proyecto necesita variables propias (su PHP en el PATH, la clave de un agente), con «Windows Terminal» se abre PowerShell dentro de la terminal predeterminada de Windows: Windows Terminal ya abierto no recibiría esas variables.',
      terminalGuardada: 'Terminal predeterminada actualizada',
      editor: 'Editor predeterminado',
      editorPrimero: 'El primero que se detecte',
      editorAyuda:
        'El que abre «Editor» en los proyectos y «Abrir en el editor» en las búsquedas y los errores. Se detectan VS Code, Cursor, Windsurf, PhpStorm, Sublime Text, Zed y Notepad++.',
      editorGuardado: 'Editor predeterminado actualizado',
      editorNinguno: 'No se detectó ningún editor.',
    },
  },
  /* ───────────── HTTPS, terminal y FTP en sitios; Correo; IA local ───────────── */
  sitioHttps: {
    etiqueta: 'HTTPS',
    candado: 'HTTPS activo',
    candadoAyuda: 'Este sitio también responde por HTTPS con un certificado de WolfCore Dev.',
    redirige: 'Redirige http → https',
    abrirHttp: (dominio: string) => `Abrir http://${dominio} en el navegador`,
    abrirHttps: (url: string) => `Abrir ${url} en el navegador`,
    pendiente: (motivo: string) => `HTTPS pendiente: ${motivo}`,
    pendienteCorto: 'HTTPS pendiente',
    ocupado: (puerto: number, nombre: string, pid: number) =>
      `el puerto ${puerto} lo usa ${nombre} (PID ${pid}).`,
    sinAutoridad: 'falta la autoridad de certificados. Instálela en Ajustes.',
    pendienteAyuda:
      'El sitio sigue funcionando por HTTP. Cierre ese programa o elija otro puerto HTTPS en Ajustes.',
    sinConfianza: 'Autoridad sin instalar',
    sinConfianzaAyuda:
      'El navegador mostrará un aviso de seguridad hasta que instale la autoridad de WolfCore Dev (Ajustes → HTTPS).',
  },
  formSitioHttps: {
    titulo: 'HTTPS',
    https: 'Servir también por HTTPS',
    httpsAyuda: 'Con un certificado propio para el dominio y sus alias, firmado por WolfCore Dev.',
    redirigir: 'Redirigir a HTTPS',
    redirigirAyuda: 'Las visitas por http pasan a https. Los túneles públicos no se ven afectados.',
    redirigirDeshabilitado: 'Active HTTPS primero',
    sinAutoridadTitulo: 'La autoridad HTTPS no está instalada',
    sinAutoridadTexto:
      'Sin ella el navegador mostrará un aviso de seguridad. Windows le pedirá confirmar la instalación.',
    instalar: 'Instalar autoridad',
    instalada: 'Autoridad HTTPS instalada',
    cancelado: 'Se canceló la confirmación de Windows. No se cambió nada.',
    fallo: 'No se pudo instalar la autoridad HTTPS',
  },
  terminalSitio: {
    boton: 'Terminal',
    ayuda: 'Abre una terminal en la carpeta del proyecto, con su PHP y Composer en el PATH.',
    elegir: 'Elegir terminal',
    predeterminada: 'predeterminada',
  },
  editorSitio: {
    ayuda: 'Abre la carpeta del proyecto en el editor predeterminado.',
    elegir: 'Abrir con…',
    predeterminada: 'predeterminado',
    sustituido: (pred: string, usado: string) =>
      '{pred} no está instalado: se abrió con {usado}.'
        .replace('{pred}', pred)
        .replace('{usado}', usado),
    error: 'No se pudo abrir el editor',
  },
  dominiosSitio: {
    etiqueta: 'Dominios',
    mostrar: 'Ver dominios',
    ocultar: 'Ocultar',
    localTitulo: 'Dominio local',
    localAyuda: (dominio: string) =>
      `${dominio} resuelve en 127.0.0.1 en este equipo (archivo hosts). HTTPS con la autoridad local; no sale del equipo.`,
    copiar: 'Copiar el dominio',
    realesAviso: 'Este proyecto tiene datos de clientes: no se puede publicar en internet.',
    irCertificados: 'Certificados HTTPS',
    irTuneles: 'Compartir en internet',
    guiaTitulo: '¿Cómo funcionan los dominios?',
    guiaLocal:
      'Local (.test): funciona solo en este equipo, sin configurar nada, con HTTPS de la autoridad local.',
    guiaSubdominios:
      'Subdominios comodín *.dominio para APIs, paneles o versiones: se configuran aquí mismo.',
    guiaPublico:
      'Dominio público propio: para abrirlo a internet con HTTPS de verdad, emita un certificado Let’s Encrypt desde Certificados (validación por DNS) y publíquelo con un túnel con nombre.',
  },
  subdominiosSitio: {
    etiqueta: 'Subdominios',
    desactivados: 'Sin subdominios',
    enHosts: (n: number) => (n === 1 ? '1 en hosts' : `${n} en hosts`),
    mostrar: 'Configurar',
    ocultar: 'Ocultar',
    interruptor: (dominio: string) => `Aceptar subdominios *.${dominio}`,
    ayuda: (dominio: string) =>
      `Nginx responderá a cualquier subdominio de ${dominio} y, con HTTPS, el certificado de la CA local incluirá *.${dominio}.`,
    lista: 'Subdominios en el archivo hosts',
    hostsAyuda:
      'El archivo hosts de Windows no admite comodines: anote los subdominios que va a usar y se escribirán en hosts (Windows pedirá permiso de administrador).',
    sinComodin: 'Active los subdominios para anotar nombres concretos.',
    nuevo: 'Nuevo subdominio',
    placeholder: 'api',
    agregar: 'Añadir',
    vacia: 'Todavía no hay subdominios en hosts.',
    etiquetaInvalida: (etiqueta: string) =>
      `«${etiqueta}» no vale: use letras, números y guiones, sin puntos ni espacios.`,
    repetido: (dominio: string) => `${dominio} ya está en la lista.`,
    maximo: (n: number) => `Como máximo ${n} subdominios.`,
    guardar: 'Guardar subdominios',
    guardados: 'Subdominios guardados.',
    confirmarTitulo: 'Cambiar el archivo hosts',
    confirmarTexto:
      'Para que estos nombres funcionen en este equipo se cambiará el bloque de WolfCore Dev del archivo hosts de Windows. Windows pedirá permiso de administrador.',
    seAgregan: 'Se agregarán',
    seQuitan: 'Se quitarán',
    nginx: 'Nginx',
    certificado: (nombres: string) => `Certificado HTTPS: ${nombres}`,
    confirmar: 'Cambiar hosts y guardar',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `El puerto ${puerto} lo usa ${nombre} (PID ${pid}): Apache no podrá encenderse hasta que se libere.`,
    etiqueta: 'Servidor web',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache (con .htaccess, detrás de Nginx)',
    mostrar: 'Configurar',
    ocultar: 'Ocultar',
    elegir: 'Servidor web del sitio',
    explicacionNginx: 'Nginx sirve el sitio directamente: es lo más rápido y lo recomendado.',
    explicacionApache:
      'Apache lee los archivos .htaccess del proyecto. Nginx sigue delante: el dominio, HTTPS, los subdominios y los puertos no cambian. Apache solo escucha en este equipo (127.0.0.1).',
    noInstalado:
      'Apache no está instalado. Instálelo en Servicios › Instalar (Apache Lounge, verificado con su huella SHA-256 oficial; necesita el Visual C++ Redistributable de Microsoft).',
    irAServicios: 'Ir a Servicios',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: 'encendido',
    apagado: 'apagado',
    verVista: 'Ver la configuración de Apache',
    ocultarVista: 'Ocultar la configuración',
    vistaAyuda: (ruta: string) =>
      `Se escribe en ${ruta} solo si «httpd -t» la acepta; la anterior se guarda como copia.`,
    copiar: 'Copiar',
    copiado: 'Configuración copiada',
    aplicar: 'Aplicar',
    confirmarTitulo: 'Cambiar el servidor web',
    confirmarApache: (dominio: string) =>
      `${dominio} pasará a servirse con Apache y sus .htaccess empezarán a aplicarse. Si Nginx está encendido, también se encenderá Apache.`,
    confirmarNginx: (dominio: string) =>
      `${dominio} volverá a servirse solo con Nginx y sus .htaccess dejarán de aplicarse.`,
    confirmar: 'Cambiar',
    cambiado: 'Servidor web cambiado.',
    falloApache: 'Apache no aceptó la configuración',
    errorCargar: 'No se pudo leer el servidor web del sitio',
  },
  pruebasSitio: {
    scripts: 'Lo que ejecuta (package.json)',
    codigoRepo: 'Se ejecuta código del repositorio: las pruebas y lo que ellas carguen.',
    corepack: 'La primera vez, corepack puede descargar el gestor del proyecto.',
    noConfiado: p12Es.confianza.pruebas,
    etiqueta: 'Pruebas',
    sinEjecutar: 'Sin ejecutar',
    sinPruebas: 'No se encontraron',
    enCurso: 'Ejecutando…',
    mostrar: 'Mostrar',
    ocultar: 'Ocultar',
    ejecutor: 'Ejecutor',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: 'Comando',
    ayuda:
      'Se ejecuta en la carpeta del proyecto con su PHP, Node o Python. Nada se ejecuta hasta que pulse el botón.',
    vacio:
      'No se encontraron pruebas. Se buscan Pest y PHPUnit (vendor/bin), php artisan test, el script «test» de package.json y pytest.',
    ejecutar: 'Ejecutar pruebas',
    cancelar: 'Cancelar',
    salida: 'Salida de las pruebas',
    sinSalida: 'Todavía no hay salida.',
    enmascarado: 'Las claves y los tokens se ocultan en la salida.',
    pasadas: (n: number) => `${n} pasadas`,
    fallidas: (n: number) => `${n} fallidas`,
    duracion: (d: string) => `Duración: ${d}`,
    ultimo: (fecha: string) => `Última: ${fecha}`,
    estado: {
      ok: 'Correctas',
      fallo: 'Con fallos',
      cancelada: 'Cancelada',
      error: 'No se pudo ejecutar',
    },
    errorCargar: 'No se pudo leer el estado de las pruebas',
  },
  sandbox: {
    etiqueta: 'Máquina de pruebas',
    resumen: 'Pruebe el proyecto en una máquina desechable',
    noDisponible: 'No disponible en este equipo',
    mostrar: 'Opciones',
    ocultar: 'Ocultar',
    explicacion:
      'Abre una máquina Windows desechable con la carpeta del proyecto en solo lectura y ninguna otra carpeta suya. Al cerrarla se borra todo lo que pasó dentro.',
    avisoEnlaces:
      'Si el proyecto contiene uniones o enlaces a carpetas de fuera, también serían visibles dentro: WolfCore Dev los busca y se los muestra antes de abrir.',
    configuracionExacta: 'Configuración exacta que se abrirá (.wsb):',
    externasTitulo: 'Carpetas de fuera del proyecto.',
    externasTexto:
      'Estos enlaces del proyecto llevan a carpetas externas, que también serán visibles dentro del Sandbox (en solo lectura):',
    externasConfirmar: 'Entiendo que estas carpetas externas también serán visibles',
    destinoRoto: '(destino no disponible)',
    arbolGrande: (entradas: number, segundos: number) =>
      `No se pudo revisar toda la carpeta del proyecto (más de ${entradas} entradas o ${segundos} s), así que no se sabe si tiene enlaces a carpetas de fuera. Por seguridad, no se abre en Windows Sandbox.`,
    dondeEsta: 'Dentro, el proyecto está en el Escritorio, carpeta «Proyecto».',
    red: 'Permitir acceso a la red',
    avisoRed:
      'Con la red activada, lo que ejecute dentro puede conectarse a internet y a su red local. Actívela solo si lo necesita.',
    verConfiguracion: 'Ver configuración (.wsb)',
    ocultarConfiguracion: 'Ocultar configuración',
    abrir: 'Abrir en la máquina de pruebas',
    confirmarTitulo: '¿Abrir en la máquina de pruebas?',
    confirmarTexto: (proyecto: string) =>
      `Se abrirá Windows Sandbox con la carpeta de «${proyecto}» en solo lectura.`,
    confirmarSinRed: 'Sin acceso a la red.',
    confirmarConRed:
      'CON acceso a la red: lo que ejecute dentro podrá conectarse a internet y a su red local.',
    abriendo: 'Abriendo la máquina de pruebas…',
    motivos: {
      'edicion-home':
        'Windows Sandbox solo existe en Windows Pro, Enterprise y Education. Su equipo tiene Windows Home, donde no está disponible.',
      'no-activada':
        'Windows Sandbox no está activado en este equipo. Requiere Windows Pro, Enterprise o Education, la virtualización habilitada y la característica «Espacio aislado de Windows» activada en Características de Windows.',
      'no-windows': 'En Linux y macOS la máquina de pruebas usa QEMU (o UTM en Mac).',
    },
  },
  bajoDemanda: {
    etiqueta: 'Arranque',
    aMano: 'A mano',
    alAbrirResumen: 'Al abrir el proyecto',
    conApagado: (minutos: number) => `Al abrir · se apaga tras ${minutos} min sin uso`,
    mostrar: 'Configurar',
    ocultar: 'Ocultar',
    alAbrir: 'Encender al abrir el proyecto',
    queConPhp: (rama: string) =>
      `Al abrirlo desde WolfCore Dev (Abrir, editor o terminal) se encienden, si están apagados, su base de datos local, PHP ${rama} y Nginx.`,
    queSinPhp:
      'Al abrirlo desde WolfCore Dev (Abrir, editor o terminal) se encienden, si están apagados, su base de datos local y Nginx.',
    apagarTras: 'Apagar tras',
    minutos: 'Minutos sin uso',
    minutosSinUso: 'minutos sin uso',
    ayudaApagar:
      'Solo se apaga lo que se encendió así, cuando ningún sitio que lo usa recibe peticiones en ese tiempo. Lo que usted encienda o detenga a mano y los servicios externos no se tocan.',
    guardar: 'Guardar arranque',
    guardado: 'Arranque del proyecto guardado.',
    encendidos: (nombres: string) => `Encendido para el proyecto: ${nombres}`,
    fallo: (nombre: string) => `No se pudo encender ${nombre}`,
    notaBases:
      'Una base de datos, además, solo se apaga si no tiene conexiones abiertas (un proceso o un cliente SQL la mantienen encendida).',
    sinRegistro:
      'Este sitio usa un vhost propio o sin registro de acceso: no se puede saber si recibe peticiones, así que Nginx y PHP se encienden al abrirlo pero no se apagan solos.',
  },
  phpSitio: {
    ramaXdebugTitulo: 'Xdebug de la versión',
    ramaXdebugActivo: (rama: string) => `Xdebug está activo en PHP ${rama} para todos sus sitios.`,
    ramaXdebugApagado: (rama: string) => `Xdebug está apagado en PHP ${rama}.`,
    ramaXdebugGestionar: 'Abrir Xdebug de la versión',
    ramaXdebugCopiar: 'Copiar launch.json',
    etiqueta: 'PHP',
    compartido: (rama: string) => `PHP ${rama} compartido`,
    propio: (rama: string) => `PHP ${rama} propio de este sitio`,
    conXdebug: 'Xdebug activo',
    mostrar: 'Ajustes de PHP',
    ocultar: 'Ocultar ajustes de PHP',
    cargando: 'Leyendo los ajustes de PHP…',
    apagadoRama: (rama: string) =>
      `PHP ${rama} está apagado: el PHP propio de este sitio arranca con él.`,
    ajustesTitulo: 'php.ini propio',
    ajustesAyuda: (rama: string) =>
      `Se suman al php.ini de PHP ${rama} solo para este sitio. Con alguno (o con Xdebug), el sitio usa su propio PHP de 1 o 2 procesos; los demás sitios no cambian.`,
    clave: 'Directiva',
    valor: 'Valor',
    clavePlaceholder: 'memory_limit',
    valorPlaceholder: '512M',
    quitarAjuste: (clave: string) => `Quitar ${clave || 'ajuste'}`,
    agregar: 'Agregar ajuste',
    guardarAjustes: 'Probar y guardar',
    ajustesGuardados: 'Ajustes de PHP del sitio aplicados',
    sinAjustes: 'Sin ajustes propios: usa el php.ini compartido tal cual.',
    xdebugTitulo: 'Xdebug',
    xdebugInterruptor: (dominio: string) => `Xdebug para ${dominio}`,
    xdebugAyuda:
      'Se carga solo en el PHP de este sitio, nunca en el PHP compartido: los demás sitios siguen igual de rápidos.',
    xdebugDescarga:
      'Xdebug no está instalado en esta versión de PHP: se descargará del catálogo (xdebug.org, huella SHA-256 verificada).',
    modo: 'Modos',
    modos: {
      debug: 'debug (puntos de interrupción)',
      develop: 'develop (mejores errores)',
      coverage: 'coverage (cobertura)',
      profile: 'profile (perfilado)',
      trace: 'trace (traza)',
    },
    puerto: 'Puerto del editor',
    inicio: 'Cuándo se conecta',
    inicioTrigger: 'Solo con XDEBUG_TRIGGER',
    inicioYes: 'En cada petición',
    inicioAyuda:
      'Con «Solo con XDEBUG_TRIGGER», la depuración empieza cuando la petición trae la cookie, el parámetro GET/POST o la extensión del navegador (Xdebug Helper).',
    guardarXdebug: 'Guardar Xdebug',
    xdebugPuertoEnUso: (puerto: number) =>
      `El puerto ${puerto} ya lo usa un PHP u otro servicio de WolfCore Dev: su editor no podrá escucharlo. Elija otro (9003 es el habitual).`,
    xdebugGuardado: 'Xdebug del sitio aplicado',
    quitarXdebug: 'Quitar Xdebug',
    quitarXdebugTitulo: '¿Quitar Xdebug de este sitio?',
    quitarXdebugTexto:
      'Se borra su configuración. Si el sitio no tiene otros ajustes, vuelve al PHP compartido. El launch.json del proyecto no se toca.',
    xdebugQuitado: 'Xdebug quitado del sitio',
    ide: 'Editor',
    generarLaunch: 'Generar launch.json',
    launchTitulo: '.vscode/launch.json del proyecto',
    launchNuevo:
      'Se creará .vscode/launch.json con esta configuración (PHP Debug de VS Code, escucha solo en 127.0.0.1).',
    launchFusion:
      'Ya existe un launch.json: se agrega (o actualiza) solo la configuración de WolfCore; las demás y sus comentarios quedan. Antes se guarda una copia con fecha en la carpeta de datos de WolfCore Dev.',
    launchSinCambios: 'El launch.json ya tiene esta configuración.',
    launchEscribir: 'Escribir launch.json',
    launchCreado: 'launch.json creado en .vscode',
    launchActualizado: (respaldo: string) => `launch.json actualizado. Copia previa: ${respaldo}`,
    phpStorm: 'Configuración para PhpStorm',
    copiarPhpStorm: 'Copiar configuración de PhpStorm',
    errorNginx: (salida: string) => `Nginx no aceptó el cambio; se volvió a lo anterior. ${salida}`,
  },
  nginxEditor: {
    etiqueta: 'Nginx',
    generadoResumen: 'Vhost generado',
    conReglas: 'con reglas propias',
    manualResumen: 'Vhost escrito a mano (no se regenera)',
    mostrar: 'Editar vhost',
    ocultar: 'Ocultar vhost',
    cargando: 'Leyendo el vhost…',
    reglasTitulo: 'Reglas propias',
    reglasAyuda:
      'Van dentro del bloque server de este sitio. Antes de aplicar se prueban con nginx -t sobre una copia de toda la configuración; si algo falla, todo queda como estaba.',
    reglasEtiqueta: 'Reglas propias de Nginx',
    reglasPlaceholder: '# Por ejemplo: client_max_body_size 256m;',
    snippetsTitulo: 'Fragmentos',
    insertar: (titulo: string) => `Insertar: ${titulo}`,
    snippets: {
      cors: 'CORS',
      'cache-estaticos': 'Caché de estáticos',
      'limite-subida': 'Límite de subida',
      spa: 'SPA (index.html)',
      'cabeceras-seguridad': 'Cabeceras de seguridad',
      websocket: 'Proxy WebSocket',
      gzip: 'Compresión gzip',
      ocultos: 'Negar archivos ocultos',
    },
    aplicar: 'Probar y aplicar',
    descartar: 'Descartar cambios',
    aplicado: 'Vhost aplicado y Nginx recargado',
    aplicadoApagado: 'Vhost guardado; se usará al encender Nginx',
    fallo: 'Nginx no aceptó el cambio; el vhost sigue como estaba',
    salidaTitulo: 'Salida de nginx -t',
    desactivado:
      'Nginx no aceptó lo que escribió para este sitio al aplicar la configuración y quedó fuera del vhost (sigue guardado). Corríjalo y aplíquelo de nuevo para volver a usarlo.',
    avisoDestino: (destino: string, linea: number) =>
      `Línea ${linea}: el tráfico se envía a otro equipo (${destino}). Revise que sea lo que quiere.`,
    generadoTitulo: 'Vhost generado (solo lectura)',
    avanzadoTitulo: 'Modo avanzado',
    avanzadoInterruptor: 'Escribir el vhost completo a mano',
    avanzadoAyuda:
      'Reemplaza el vhost generado. WolfCore Dev ya no lo regenera: si cambia el dominio, el HTTPS, los puertos o la carpeta, tendrá que ajustarlo usted. Solo puede usar los dominios y puertos de este sitio.',
    avanzadoActivarTitulo: '¿Escribir el vhost a mano?',
    avanzadoActivarTexto:
      'Se parte del vhost generado actual. Mientras esté activo, los cambios del sitio (dominio, HTTPS, PHP…) no se reflejan en el vhost: los tendrá que hacer usted.',
    avanzadoActivar: 'Escribir a mano',
    manualEtiqueta: 'Vhost completo del sitio',
    aplicarManual: 'Probar y aplicar el vhost',
    volverGenerado: 'Volver al vhost generado',
    volverGeneradoTitulo: '¿Volver al vhost generado?',
    volverGeneradoTexto:
      'El vhost escrito a mano se guarda en el historial y WolfCore Dev vuelve a generar el del sitio (con sus reglas propias).',
    historial: 'Historial',
    historialTitulo: 'Versiones anteriores del vhost',
    historialVacio: 'Todavía no hay versiones anteriores.',
    historialAyuda:
      'Se guardan las 10 últimas versiones, antes de cada cambio. Restaurar pasa por la misma prueba con nginx -t.',
    modoReglas: 'Generado con reglas',
    modoManual: 'Escrito a mano',
    restaurar: 'Restaurar',
    restaurarTitulo: '¿Restaurar esta versión?',
    restaurarTexto: (fecha: string) =>
      `El vhost vuelve a como estaba el ${fecha}. La versión actual queda en el historial.`,
    restaurado: 'Versión restaurada',
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'El proceso de Reverb de este proyecto no tiene el comando de WolfCore Dev (otro host, programa o puerto). Al encenderlo se reemplaza por el propio, que solo escucha en 127.0.0.1.',
    ayuda: 'WebSockets de Laravel, solo en 127.0.0.1.',
    puerto: (p: number) => 'Puerto {p}'.replace('{p}', String(p)),
    interruptor: (dominio: string) => 'Encender o apagar Reverb de {d}'.replace('{d}', dominio),
    activarTitulo: '¿Encender Reverb?',
    activarTexto: (dominio: string) =>
      'Se ejecutará «php artisan reverb:start» en {d}, escuchando solo en 127.0.0.1 con un puerto libre. El código del proyecto se ejecuta con su PHP.'.replace(
        '{d}',
        dominio,
      ),
    desactivarTitulo: '¿Apagar Reverb?',
    desactivarTexto:
      'Se detiene el proceso y se quita del proyecto. Las variables REVERB_* del .env no se tocan.',
    activar: 'Encender',
    desactivar: 'Apagar',
    proponer: 'Proponer variables REVERB_*',
    tituloError: 'Reverb',
    estados: {
      apagado: 'Apagado',
      iniciando: 'Iniciando',
      encendido: 'Encendido',
      error: 'Con error',
    },
  },
  lan: {
    etiqueta: 'Red local',
    interruptor: (dominio: string) => `Compartir ${dominio} en la red local`,
    apagadoAyuda: 'Abra este sitio desde su móvil u otro equipo de la misma red.',
    sinNginx: 'Encienda Nginx para compartir el sitio en la red local.',
    sinRed: 'No hay una red local conectada (Wi-Fi o Ethernet).',
    activo: 'Visible en la red local',
    abriendo: 'Compartiendo…',
    cerrando: 'Dejando de compartir…',
    abrirUrl: 'Abrir en este equipo',
    copiarUrl: 'Copiar la dirección',
    verQr: 'Mostrar el QR',
    qrTitulo: (dominio: string) => `${dominio} en la red local`,
    qrAviso: 'Escanee el QR con un móvil conectado a la misma red.',
    confirmarTitulo: 'Compartir en la red local',
    confirmarTexto: (dominio: string, ip: string) =>
      `${dominio} quedará visible para cualquier dispositivo conectado a la misma red que este equipo (${ip}), sin pedir contraseña. Se deja de compartir al apagar el interruptor, al cerrar WolfCore Dev y al arrancarlo de nuevo.`,
    ipEtiqueta: 'Red (IP de este equipo)',
    https: 'Usar HTTPS',
    httpsAyuda:
      'Con HTTPS el móvil debe confiar en la CA de WolfCore Dev (botón «Instalar la CA en el móvil»). Sin él, el sitio va por HTTP.',
    httpsObligatorio: 'Este sitio redirige a HTTPS, así que se comparte con HTTPS.',
    compartir: 'Compartir en la red',
    tituloError: 'No se pudo compartir en la red local',
    caBoton: 'Instalar la CA en el móvil',
    firewallTitulo: '¿No abre en el móvil?',
    datosRealesBloqueado: (dominio: string) =>
      `${dominio} tiene datos reales y no se comparte en la red local, ni con confirmación.`,
    redPublica:
      'Esta red está marcada como pública en Windows: el cortafuegos bloqueará la entrada y el comando solo abre redes privadas. Márquela como privada si es su red de confianza.',
    firewallTexto:
      'WolfCore Dev no cambia el cortafuegos. No acepte el aviso de Windows para todo el programa: use el comando de este puerto (solo la subred local y solo redes privadas) en PowerShell como administrador. En una red pública no abrirá, y una regla de bloqueo que ya exista tiene prioridad sobre la de permitir.',
    copiarComando: 'Copiar el comando',
  },
  caMovil: {
    titulo: 'Instalar la CA en el móvil',
    intro:
      'Escanee el QR con un móvil conectado a la misma red para descargar el certificado de la autoridad de WolfCore Dev. Solo se entrega ese archivo y el enlace se cierra solo.',
    abriendo: 'Abriendo el enlace…',
    expira: (minutos: number) => `El enlace se cierra solo en ${minutos} min.`,
    expirado: 'El enlace se cerró.',
    reabrir: 'Abrir de nuevo',
    android: 'Android',
    ios: 'iPhone o iPad',
    pasosAndroid: [
      'Escanee el QR o abra la dirección en el navegador del móvil y descargue el archivo.',
      'Abra Ajustes > Seguridad y privacidad > Más seguridad > Cifrado y credenciales > Instalar un certificado > Certificado de CA (los nombres cambian según la marca).',
      'Antes de confiar, compare la huella SHA-256 del certificado que muestra el móvil con la de este diálogo: si no coinciden, no lo instale.',
      'Elija el archivo descargado y acepte el aviso: es normal, Android avisa con toda CA.',
    ],
    pasosIos: [
      'Abra la dirección en Safari y permita descargar el perfil.',
      'Abra Ajustes > Perfil descargado y compare la huella SHA-1 del detalle con la de este diálogo: si no coinciden, no lo instale. Luego instálelo.',
      'Abra Ajustes > General > Información > Ajustes de confianza de certificados y active la confianza total para la CA de WolfCore Dev.',
    ],
    aviso:
      'Una CA instalada da confianza a todo lo que firme en ese móvil: instálela solo en sus dispositivos y quítela cuando termine.',
    firewallAviso: (puerto: number) =>
      'Para que el móvil llegue al enlace hay que abrir el puerto ' +
      puerto +
      ' (solo la subred local y redes privadas). No acepte el aviso de Windows para todo el programa: ejecute este comando en PowerShell como administrador. En una red pública no abrirá, y una regla de bloqueo ya existente tiene prioridad.',
    huellas: 'Huellas del certificado',
    tituloError: 'No se pudo abrir el enlace de la CA',
  },
  dialogoQr: {
    descargar: 'Descargar PNG',
    largo: 'El texto es demasiado largo para un QR.',
    generando: 'Generando el código QR…',
  },
  ftpSitio: {
    etiqueta: 'FTP',
    interruptor: (dominio: string) => `Acceso FTP para ${dominio}`,
    apagadoAyuda: 'Permita subir archivos a la carpeta de este sitio por FTP.',
    activoAyuda: 'Acceso activo.',
    soloLecturaEtiqueta: 'solo lectura',
    mostrarDatos: 'Mostrar datos de FTP',
    ocultarDatos: 'Ocultar datos de FTP',
    host: 'Servidor',
    puerto: 'Puerto',
    usuario: 'Usuario',
    clave: 'Clave',
    mostrarClave: 'Mostrar clave',
    ocultarClave: 'Ocultar clave',
    copiarDato: (dato: string) => `Copiar ${dato}`,
    cargando: 'Leyendo los datos de FTP…',
    regenerar: 'Regenerar clave',
    regenerarTitulo: '¿Regenerar la clave FTP?',
    regenerarTexto:
      'La clave actual deja de funcionar y se cierran las conexiones abiertas de este sitio. Tendrá que actualizarla en su cliente FTP.',
    regenerada: 'Clave FTP regenerada',
    soloLectura: 'Solo lectura',
    soloLecturaAyuda: 'Se puede descargar, pero no subir, cambiar ni borrar archivos.',
    soloLecturaActivado: 'El FTP de este sitio ahora es de solo lectura',
    soloLecturaDesactivado: 'El FTP de este sitio ahora permite escribir',
    activado: 'Acceso FTP activado',
    desactivarTitulo: '¿Quitar el acceso FTP de este sitio?',
    desactivarTexto:
      'Se borra la clave y se cierran las conexiones abiertas. La carpeta del sitio no se toca.',
    desactivar: 'Quitar acceso',
    desactivado: 'Acceso FTP quitado',
    redLocalAviso:
      'El FTP acepta conexiones de la red local y envía la clave y los archivos sin cifrar. Úselo solo en una red de confianza.',
    redLocalHost: 'o la IP de este equipo en su red',
    servidorApagado: 'El servidor FTP está apagado: nadie podrá conectarse hasta que lo encienda.',
    encender: 'Encender FTP',
    urlEtiqueta: 'Dirección',
    urlAyuda:
      'La dirección no incluye la clave: se pide al conectarse. Si prefiere FileZilla o WinSCP, use el servidor, el puerto, el usuario y la clave de arriba (protocolo FTP).',
    abrirUrl: 'Abrir en el Explorador de archivos',
    copiarUrl: 'Copiar la dirección FTP',
    verQr: 'Mostrar el código QR de la dirección',
    qrTitulo: 'Dirección FTP de este sitio',
    qrAviso: 'El código solo lleva la dirección, no la clave.',
    compartirNota:
      'El FTP solo se usa en la red local: no se comparte por un túnel de internet porque envía la clave y los archivos sin cifrar.',
    compartirIr: 'Compartir una carpeta o un archivo con un enlace temporal',
  },
  correo: {
    descripcion:
      'Los captadores atrapan los correos que envían sus proyectos para que los revise sin que salgan a internet. Escuchan solo en este equipo (127.0.0.1) y solo uno está encendido a la vez.',
    seccionCaptadores: 'Captadores locales',
    seccionProveedores: 'Proveedores SMTP remotos',
    proveedores: {
      descripcion:
        'Un proveedor SMTP real envía el correo de verdad: úselo para probar el envío de su proyecto antes de publicarlo. La clave se guarda cifrada en este equipo y nunca se muestra.',
      agregar: 'Agregar proveedor',
      vacio:
        'Todavía no agregó ningún proveedor. Elija Mailtrap, Resend, Brevo, Mailgun, SendGrid, Postmark, Amazon SES, SMTP2GO o Gmail, o escriba el suyo.',
      errorLista: 'No se pudo leer la lista de proveedores',
      tarjeta: {
        servidor: 'Servidor',
        usuario: 'Usuario',
        clave: 'Clave',
        sinClave: 'Sin clave',
        claveIlegible: 'Guardada (no se pudo leer)',
        red: 'Red',
        redLocal: 'Servidor de este equipo o de la red local (confirmado)',
        editar: 'Editar',
        borrar: 'Borrar',
        borrarTitulo: (n: string) => `¿Borrar ${n}?`,
        borrarTexto:
          'Se borra el proveedor y su clave guardada. Los proyectos que lo usan vuelven al captador local, pero sus .env no se tocan: conservan las variables MAIL_* de este proveedor (y su clave, si la escribió). Reescriba el bloque de correo en cada .env.',
        borrado: (n: string) => `${n} borrado`,
        usar: 'Usar en un proyecto',
        destino: 'Dirección de destino de la prueba',
        destinoPlaceholder: 'su-direccion@ejemplo.com',
        probar: 'Probar envío',
        probando: 'Enviando…',
        probarAyuda:
          'Envía un solo correo de verdad a esa dirección, con conexión cifrada verificada. Máximo uno cada 15 s.',
        sinClaveParaProbar: 'Guarde la clave del proveedor para poder probar el envío.',
        hostLocal: 'El nombre de este servidor se resuelve a este equipo o a la red local.',
        confirmarRed: 'Confirmar red local',
        enviado: (para: string) => `Correo enviado a ${para}. Revise su bandeja.`,
        fallos: {
          'correo.auth': 'El proveedor rechazó el usuario o la clave.',
          'correo.conexion': 'No se pudo conectar: revise el host y el puerto.',
          'correo.tls':
            'La conexión cifrada no es válida (certificado, nombre o STARTTLS). No se envió nada.',
          'correo.rechazado':
            'El servidor rechazó el mensaje o una dirección. Revise el remitente: muchos proveedores solo aceptan un remitente o dominio verificado.',
          'correo.plazo': 'El servidor no respondió a tiempo (20 s).',
        },
      },
      dialogo: {
        nuevo: 'Agregar proveedor SMTP',
        editar: (n: string) => `Editar ${n}`,
        preset: 'Proveedor',
        presetOtro: 'Otro (escribir los datos)',
        presetAyuda: 'Host y puerto vienen de la documentación oficial de cada proveedor.',
        documentacion: 'Ver documentación',
        region: 'Región',
        nombre: 'Nombre',
        nombreObligatorio: 'Escriba un nombre.',
        host: 'Servidor (host)',
        hostAyuda: 'Solo el nombre o la IP, sin smtp:// ni puerto.',
        hostObligatorio: 'Escriba el servidor.',
        puerto: 'Puerto',
        seguridad: 'Cifrado',
        seguridadAyuda:
          'Siempre se exige una conexión cifrada y con certificado válido: nunca se baja a texto plano.',
        tls: 'TLS directo (puerto 465)',
        starttls: 'STARTTLS (puerto 587)',
        usuario: 'Usuario',
        usuarioObligatorio: 'Escriba el usuario.',
        usuarioFijoAyuda: 'Este proveedor usa siempre este usuario; la clave es la de su cuenta.',
        clave: 'Clave SMTP',
        claveGuardada: (f: string) => `Guardada: ••••${f}`,
        claveNueva: 'Escriba la clave para guardarla',
        claveAyuda:
          'Se guarda cifrada en este equipo y nunca vuelve a mostrarse. Déjela vacía para no cambiarla.',
        remitente: 'Remitente de la prueba (opcional)',
        remitenteAyuda:
          'Muchos proveedores solo envían desde un remitente o dominio verificado. Si lo deja vacío, el remitente es la propia dirección de destino.',
        claveSinEspacios:
          'Pegue la clave tal como la da el proveedor: los espacios internos se conservan.',
        borrarClave: 'Borrar la clave',
        borrarClaveTitulo: (n: string) => `¿Borrar la clave de ${n}?`,
        borrarClaveTexto: 'Se borra la clave guardada. El proveedor sigue en la lista.',
        claveBorrada: 'Clave borrada',
        guardar: 'Guardar',
        guardado: (n: string) => `${n} guardado`,
        redLocalTitulo: 'Servidor en este equipo o en la red local',
        redLocalTexto: (h: string) =>
          `${h} apunta a este equipo o a la red local. WolfCore Dev solo se conecta ahí si usted lo confirma. ¿Es un servidor suyo?`,
        redLocalConfirmar: 'Sí, es mío',
        cambiaTitulo: 'Enviar la clave a otro servidor',
        cambiaTexto: (h: string) =>
          `El proveedor tiene una clave guardada y cambió el servidor o el usuario. La clave se enviará a ${h}. ¿Continuar?`,
        cambiaConfirmar: 'Sí, continuar',
      },
      env: {
        titulo: (n: string) => `Usar ${n} en un proyecto`,
        proyecto: 'Proyecto',
        sinProyectos: 'Todavía no hay proyectos.',
        yaUsaSmtp: 'Este proyecto ya envía por un proveedor SMTP.',
        volverCaptador: 'Volver al captador local',
        volvio: (n: string) =>
          `${n} vuelve a enviar al captador local, pero su .env no se tocó: conserva las variables MAIL_* del proveedor (y su clave, si la escribió). Reescriba su bloque de correo.`,
        incluirClave: 'Escribir también la clave en el .env',
        incluirClaveAyuda: 'Sin marcar, el bloque no lleva MAIL_PASSWORD y usted la agrega a mano.',
        sinClaveGuardada: 'El proveedor no tiene una clave guardada.',
        vista: 'Cambios en el .env (la clave va enmascarada)',
        textoPlano:
          'La clave quedará en texto plano en el .env del proyecto. Cualquiera con acceso a esa carpeta, o a su repositorio si lo sube, podrá leerla.',
        claveTitulo: 'Escribir la clave en el .env',
        claveTexto:
          'La clave se guarda en texto plano en el archivo .env del proyecto. Úsela solo si el proyecto no se sube a un repositorio y la carpeta es solo suya.',
        claveConfirmar: 'Entiendo, incluir la clave',
        agregarGitignore: 'Agregar .env al .gitignore',
        gitignoreTitulo: 'Modificar .gitignore',
        gitignoreTexto:
          'Se agrega la línea .env al .gitignore del proyecto (con una copia previa).',
        gitignoreConfirmar: 'Agregar',
        versionadoTitulo: 'Git ya sigue el .env',
        versionadoTexto:
          'El próximo commit subiría sus valores. Quítelo del índice con git rm --cached .env.',
        desconocidoTitulo: 'No se pudo comprobar git',
        desconocidoTexto: 'No se pudo saber si git sigue el .env de este proyecto.',
        aceptarVersionado: 'Escribir de todos modos',
        aceptarTitulo: 'Escribir en un .env versionado',
        aceptarTexto:
          'Si git sigue el .env, estas variables pueden acabar en el repositorio. ¿Escribir de todos modos?',
        aceptarConfirmar: 'Escribir de todos modos',
        confirmarTitulo: 'Escribir en el .env',
        confirmarTexto: (ruta: string) =>
          `Se guardará una copia de ${ruta} y se agregarán las variables MAIL_* sin la clave.`,
        confirmarTextoClave: (ruta: string) =>
          `Se guardará una copia de ${ruta} y se agregarán las variables MAIL_*, con la clave en texto plano.`,
        confirmar: 'Escribir',
        escribir: 'Escribir en el .env',
        escrito: (n: string) => `${n} ahora envía por este proveedor`,
      },
    },
    estado: 'Estado',
    smtp: 'SMTP',
    buzon: 'Buzón web',
    abrirBuzon: 'Abrir buzón',
    noLeidos: 'Sin leer',
    noLeidosValor: (n: number) => plural(n, 'correo sin leer', 'correos sin leer'),
    noLeidosError: 'No se pudo leer el buzón',
    actualizar: 'Volver a contar los correos',
    actualizaSolo: 'Se actualiza cada 15 segundos mientras esta pantalla está abierta.',
    env: 'Bloque para el .env de Laravel',
    envAyuda: (captador: string) =>
      `Péguelo en el .env de su proyecto. El correo queda en ${captador}, sin cifrado y sin usuario.`,
    copiarEnv: 'Copiar bloque',
    irAServicios: 'Ir a Servicios',
    cargando: 'Leyendo los captadores…',
    errorLista: 'No se pudo leer la lista de captadores',
    captador: {
      opcional: 'Opcional',
      elegido: 'Recibe el correo de sus proyectos',
      noInstalado: 'No instalado',
      instalar: 'Instalar',
      usar: 'Usar este',
      apagar: 'Apagar',
      iniciando: 'Encendiéndose…',
      avisoMantenimiento:
        'Este captador casi no recibe mantenimiento. Prefiera Mailpit o smtp4dev.',
    },
    notaDescartados:
      'MailHog y MailDev no se ofrecen: MailHog no publica una huella con la que comprobar la descarga y MailDev solo existe en npm. Sin huella verificable no se descarga nada.',
    notaHost:
      'Los buzones web solo responden en 127.0.0.1, pero mientras un captador está encendido una página web maliciosa podría intentar leer su buzón (DNS rebinding). smtp4dev y Papercut rechazan cabeceras Host ajenas; Mailpit sirve su buzón bajo una ruta secreta propia de este equipo (WolfCore Dev abre esa dirección por usted); Inbucket no tiene ninguna protección: apáguelo cuando no lo use.',
  },
  ia: {
    plantillas: {
      // D2b: importar y exportar como archivo .json.
      abrirArchivo: 'Abrir un archivo .json…',
      oPegar: 'O pegue el texto de un archivo exportado:',
      guardadoArchivo: (n: number) => `Plantillas guardadas en el archivo (${n}), sin claves.`,
      vistaPrevia: (n: number) =>
        n === 1 ? 'Se añadirá 1 proveedor, sin clave:' : `Se añadirán ${n} proveedores, sin clave:`,
      yaExiste: 'Ya hay un proveedor con este nombre: póngale otro para importarlo.',
      nuevoNombre: (nombre: string) => `Nombre nuevo para «${nombre}»`,
      exportar: 'Exportar plantillas',
      importar: 'Importar plantillas',
      exportado: (n: number) => `Plantillas copiadas (${n}), sin claves.`,
      titulo: 'Importar plantillas de proveedor',
      pegar: 'Pegue aquí el texto que exportó',
      revisar: 'Revisar',
      sinClaves:
        'Las plantillas no llevan claves: cada proveedor le pedirá la suya. Si el archivo trae algo raro (una clave, una dirección insegura), se rechaza entero.',
      importarN: (n: number) => `Importar ${n}`,
      importado: (n: number) => `Se importaron ${n} (sin clave: añada la de cada uno).`,
    },
    guia: {
      titulo: 'Guía rápida: IA en la nube',
      queEs:
        'Un proveedor en la nube es una empresa que ejecuta modelos de IA en sus servidores. Usted los usa por internet con su propia cuenta, en lugar de instalar el modelo en este equipo.',
      apiKey:
        'La API key es una contraseña larga que le da el proveedor. WolfCore Dev la guarda cifrada en este equipo, nunca la escribe en archivos de configuración y no vuelve a mostrarla.',
      plantilla: 'Usar esta plantilla',
      openrouter:
        'Una sola cuenta y una sola clave para muchos modelos de distintas empresas; algunos son gratuitos. Cómodo para probar varios.',
      nvidia:
        'Catálogo de build.nvidia.com con interfaz compatible con OpenAI (https://integrate.api.nvidia.com/v1). La clave se pide en esa web.',
      omniroute:
        'Pasarela que corre en su propio equipo (paquete npm «omniroute», licencia MIT) y reparte sus peticiones entre varios proveedores desde una sola dirección local: http://127.0.0.1:20128/v1.',
      comprobando: 'Comprobando OmniRoute…',
      instalado: 'Instalado (versión {version}).',
      instaladoSinVersion: 'Instalado.',
      noInstalado:
        'No se encontró instalado. WolfCore Dev puede instalarlo por usted con este comando:',
      comprobar: 'Volver a comprobar',
      anadir: 'Añadir OmniRoute como proveedor',
      anadido: 'OmniRoute ya está en su lista de proveedores.',
      anadidoOk:
        'OmniRoute añadido. Falta su clave de acceso: créela en el panel de OmniRoute y péguela al editar el proveedor.',
      cuandoTitulo: '¿Cuál me conviene?',
      cuandoOpcion: 'Opción',
      cuandoSi: 'Le conviene si…',
      cuandoLocalNombre: 'Modelos locales',
      cuandoFilas: {
        gemini: 'quiere empezar gratis, sin tarjeta, con los modelos de Google (AI Studio).',
        groq: 'quiere un plan gratuito para modelos abiertos como gpt-oss-120b.',
        openrouter:
          'quiere probar muchos modelos de distintas empresas con una sola cuenta y una sola clave; los marcados «:free» no cuestan.',
        mistral: 'quiere los modelos de Mistral y acepta pagar: su API ya no tiene uso gratuito.',
        cerebras:
          'quiere probar un modelo abierto grande como gpt-oss-120b con 5 USD de crédito; pide un método de pago.',
        huggingface:
          'ya usa Hugging Face y quiere sus modelos pagando por uso o con los créditos mensuales de una cuenta PRO.',
        cloudflare:
          'quiere una cuota diaria gratuita (10 000 neuronas al día) sin pagar de entrada.',
        nvidia:
          'ya tiene cuenta en NVIDIA o quiere sus modelos; el acceso para pruebas es gratuito.',
        omniroute:
          'usa varios proveedores o cuotas gratuitas y quiere una sola dirección local para todos.',
        local:
          'no quiere que nada salga de su equipo o prefiere no depender de internet ni de cuotas: use Ollama o LM Studio, en la otra pestaña.',
      },
      omni: {
        paso1: '1. Instalar',
        paso2: '2. Iniciar',
        paso3: '3. Crear una clave en su panel',
        paso4: '4. Añadirlo como proveedor',
        iniciar: 'Iniciar OmniRoute',
        iniciarAyuda:
          'WolfCore Dev lo arranca en segundo plano solo en 127.0.0.1 (no se ve desde otros equipos) y lo detiene al cerrarse la app.',
        arrancando: 'Arrancando OmniRoute… La primera vez puede tardar hasta un minuto.',
        detener: 'Detener',
        gestionado: 'En marcha: lo inició WolfCore Dev en {host}:{puerto}.',
        ajeno:
          'Algo responde en {host}:{puerto} y no lo inició WolfCore Dev (no se detiene desde aquí). Si es su OmniRoute, siga con el paso 3.',
        terminal: 'Abrir terminal con el comando',
        comandoAyuda: 'O arránquelo usted en una terminal (el botón ya lo liga a 127.0.0.1):',
        errorProceso: 'OmniRoute se detuvo al arrancar. Revise las últimas líneas de su registro.',
        registro: 'Registro de OmniRoute (últimas líneas)',
        sinAtar: 'No se pudo ligar al cierre de WolfCore Dev: deténgalo antes de salir.',
        panel: 'Abrir panel de OmniRoute',
        panelAyuda:
          'En el panel, entre en «Endpoints», cree una clave de API y cópiela. La primera vez le pedirá crear una contraseña de acceso.',
        clave: 'Clave de API de OmniRoute',
        claveAyuda:
          'Obligatoria: pegue la clave que creó en el panel de OmniRoute. Se guarda cifrada en este equipo, como las demás claves, y no vuelve a mostrarse.',
        anadirProbar: 'Añadir y probar la conexión',
        guardarProbar: 'Guardar clave y probar',
        sigueSinResponder: 'Comprobado: sigue sin responder en {host}:{puerto}.',
        responde: 'Comprobado: hay algo respondiendo en {host}:{puerto}.',
        claveAuto:
          'Déjela vacía para usar la clave que generó WolfCore Dev, o pegue otra creada en el panel. Se guarda cifrada y no vuelve a mostrarse.',
        claveWolf:
          'WolfCore Dev lo arrancó con clave obligatoria: generó una clave propia, la guarda cifrada en este equipo y la pone sola en el proveedor. No necesita crear otra en el panel.',
        ajenoSinControl:
          'Está en marcha sin control de WolfCore; si no exige clave, cualquier programa de su equipo puede usarlo.',
      },
      documentacion: 'Documentación',
    },
    descripcion:
      'Proveedores de IA en la nube. Las claves se guardan cifradas en este equipo y nunca se muestran.',
    nube: {
      titulo: 'IA en la nube',
      agregar: 'Agregar proveedor propio',
      agregarAyuda:
        'Registra un servicio de IA en la nube con su propia clave. Las guías de arriba abren este mismo formulario ya rellenado; use este botón para un servicio que no esté en ellas.',
      vacio:
        'Todavía no agregó ningún proveedor. Agregue OpenAI, Anthropic, Gemini, Hermes (Nous) o un compatible con OpenAI.',
      errorLista: 'No se pudo leer la lista de proveedores',
    },
    local: { titulo: 'IA local' },
    pestanas: {
      etiqueta: 'Secciones de IA',
      agentes: 'Agentes',
      nube: 'Nube',
      local: 'Modelos locales',
    },
    tipos: {
      ollama: 'Ollama',
      hermes: 'Hermes (Nous Research)',
      gemini: 'Google Gemini',
      openai: 'OpenAI',
      anthropic: 'Anthropic Claude',
      compatible: 'Compatible con OpenAI',
    } as Record<string, string>,
    tarjeta: {
      clave: 'Clave',
      sinClave: 'Sin clave',
      claveIlegible: 'Guardada (no se pudo leer)',
      url: 'URL base',
      modeloPorDefecto: 'Modelo por defecto',
      ninguno: 'Ninguno',
      probarConexion: 'Probar conexión',
      probarConexionAyuda: 'Lista los modelos del proveedor. No gasta tokens.',
      probando: 'Probando…',
      conectado: (ms: number, n: number) => `Conectado · ${ms} ms · ${n} modelos`,
      verModelos: (n: number) => `Ver los ${n} modelos`,
      soloGratuitos: 'Solo gratuitos',
      fallo: 'No se pudo conectar',
      probarMensaje: 'Probar un mensaje',
      probarMensajeAyuda:
        'Envía un mensaje corto fijo para comprobar que el modelo responde. Gasta unos pocos tokens.',
      elegirModelo: 'Modelo para el mensaje',
      sinModelo: 'Pruebe la conexión o fije un modelo por defecto para elegir uno.',
      enviando: 'Enviando…',
      respuesta: (ms: number) => `Respuesta en ${ms} ms`,
      tokens: (entrada: number, salida: number) =>
        `${entrada} tokens de entrada, ${salida} de salida`,
      usar: 'Usar en un proyecto',
      editar: 'Editar',
      borrar: 'Borrar',
      acciones: (nombre: string) => `Acciones de ${nombre}`,
    },
    costo: {
      titulo: 'Probar un mensaje',
      texto: (modelo: string, proveedor: string) =>
        `Se enviará un mensaje corto y fijo al modelo ${modelo} de ${proveedor}. Gasta tokens de su cuenta: la respuesta se corta en 16 tokens y suele costar fracciones de centavo.`,
      enviar: 'Enviar el mensaje',
    },
    dialogo: {
      nombreObligatorio: 'Escriba un nombre para el proveedor.',
      urlInvalida:
        'La dirección debe empezar por https://. Solo http://127.0.0.1 (su propio equipo) puede ir sin cifrar, y sin usuario, espacios ni parámetros.',
      claveLarga:
        'La clave es demasiado larga (máximo 512 caracteres): revise que pegó solo la clave.',
      claveMalFormada: 'La clave no puede llevar espacios, saltos de línea ni letras con tilde.',
      avanzado: 'Avanzado',
      nuevo: 'Agregar proveedor de IA',
      editar: (nombre: string) => `Editar ${nombre}`,
      tipo: 'Tipo',
      preset: 'Proveedor compatible',
      presetAyuda: 'Rellena el nombre y la URL; puede cambiarlos.',
      presetOtro: 'Otro',
      documentacion: 'Ver documentación',
      nombre: 'Nombre',
      urlBase: 'Dirección del servicio (déjela vacía para usar la oficial)',
      urlAyuda:
        'Solo https://, o http:// hacia su propio equipo (127.0.0.1). Si la deja vacía se usa la dirección oficial del proveedor.',
      urlObligatoria: 'Escriba la URL base del proveedor compatible.',
      modelo: 'Modelo (opcional)',
      modeloAyuda: 'Si lo deja vacío, se usa el modelo predeterminado del proveedor.',
      clave: 'Clave de API',
      claveNueva: 'Pegue la clave',
      claveGuardada: (final: string) =>
        `Hay una clave guardada (${final}). Escriba otra solo si quiere reemplazarla.`,
      claveAyuda:
        'Se guarda cifrada en este equipo y nunca se vuelve a mostrar. Solo se ven los 4 últimos caracteres.',
      claveOpcional: 'Opcional para servidores locales (LM Studio).',
      borrarClave: 'Borrar la clave',
      guardar: 'Guardar',
      guardado: (nombre: string) => `${nombre} guardado`,
      urlCambiaTitulo: 'La clave irá a otra URL',
      urlCambiaTexto: (url: string) =>
        `Este proveedor tiene una clave guardada. Desde ahora se enviará a ${url}. Confirme solo si confía en ese servidor.`,
      urlCambiaConfirmar: 'Enviar la clave a la nueva URL',
    },
    borrar: {
      claveTitulo: (nombre: string) => `¿Borrar la clave de ${nombre}?`,
      claveTexto:
        'La clave se borra de este equipo. Los .env donde la escribió no se tocan: cámbiela también allí si la revoca.',
      proveedorTitulo: (nombre: string) => `¿Borrar ${nombre}?`,
      proveedorTexto:
        'Se borran el proveedor y su clave guardada. Los .env de sus proyectos no se tocan.',
      respaldos: (n: number) =>
        n === 1
          ? 'Borrar también las copias del .env de 1 proyecto que tienen esta clave en texto plano'
          : `Borrar también las copias del .env de ${n} proyectos que tienen esta clave en texto plano`,
      respaldosAyuda:
        'WolfCore Dev guarda copias del .env antes de escribirlo, fuera de los proyectos. Borrarlas no se puede deshacer.',
      claveBorrada: 'Clave borrada',
      proveedorBorrado: (nombre: string) => `${nombre} borrado`,
      respaldosBorrados: (n: number) => `Se borraron las copias del .env de ${n} proyecto(s)`,
    },
    env: {
      titulo: (nombre: string) => `Usar ${nombre} en un proyecto`,
      proyecto: 'Proyecto',
      sinProyectos: 'No hay proyectos montados.',
      modelo: 'Modelo (AI_MODEL)',
      modeloAyuda: 'Opcional. Elija uno de la lista o escríbalo.',
      vista: 'Bloque que se escribirá en .env (la clave se muestra enmascarada)',
      cargando: 'Preparando la vista previa…',
      textoPlano:
        'La clave quedará en texto plano en el .env del proyecto. Cualquiera con acceso a esa carpeta podrá leerla.',
      copiaPrevia:
        'El .env actual se copia antes, fuera del proyecto (en la carpeta de datos de WolfCore Dev).',
      sinClave: 'Este proveedor necesita una clave: guárdela antes de usarlo en un proyecto.',
      gitignoreFalta: 'El .gitignore del proyecto no ignora el .env.',
      gitignoreNoExiste: 'El proyecto no tiene .gitignore.',
      gitignoreOk: 'El .gitignore ya ignora el .env.',
      agregarGitignore: 'Agregar .env al .gitignore',
      gitignoreTitulo: 'Modificar .gitignore',
      gitignoreTexto:
        'Se agregará la línea .env al .gitignore del proyecto (o se creará el archivo), con una copia previa.',
      gitignoreConfirmar: 'Agregar al .gitignore',
      versionadoTitulo: 'Git ya sigue el .env de este proyecto',
      versionadoTexto:
        'Aunque esté en .gitignore, el próximo commit subiría la clave. Antes de escribirla, quítelo del índice y haga commit:',
      desconocidoTitulo: 'No se pudo comprobar si git sigue el .env',
      desconocidoTexto:
        'Git no respondió (no está instalado o la carpeta no es de confianza). Si el .env ya está en el repositorio, el próximo commit subiría la clave. Revíselo con:',
      aceptarVersionado: 'Entiendo el riesgo: escribir la clave igual',
      aceptarTitulo: 'Escribir aunque git pueda subir la clave',
      aceptarTexto:
        'Si el .env está en el repositorio, la clave quedará en el próximo commit y en el historial. Hágalo solo si ya ejecutó git rm --cached .env o si el repositorio es solo suyo.',
      aceptarConfirmar: 'Acepto el riesgo',
      conflictoTitulo: 'El .env ya define estas variables con otro valor',
      reemplazar: (claves: string) => `Reemplazar ${claves}`,
      reemplazarTitulo: 'Reemplazar variables del .env',
      reemplazarTexto: (claves: string) =>
        `Se quitarán las líneas de ${claves} que ya tenía el .env y quedarán las del bloque de WolfCore Dev. El .env anterior se copia antes.`,
      reemplazarConfirmar: 'Reemplazar',
      escribir: 'Escribir en .env',
      confirmarTitulo: 'Escribir la clave en texto plano',
      confirmarTexto: (carpeta: string) =>
        `La clave se escribirá sin cifrar en ${carpeta}. No comparta ese archivo ni lo suba a un repositorio.`,
      confirmar: 'Escribir la clave',
      escrito: (proyecto: string) => `Bloque de IA escrito en el .env de ${proyecto}`,
      copiarComando: 'Copiar comando',
    },
  },
  iaProyecto: {
    hostPrivado:
      'La URL base apunta a un equipo de su red local o a una dirección de enlace local: su clave se enviaría a ese equipo. Confirme que es suyo y de confianza.',
    pestanas: {
      uso: 'Uso',
      combos: 'Combos',
      reglas: 'Reglas',
    },
    reglas: {
      editarAyuda:
        'Aquí puede cambiar el resto del archivo. El bloque de WolfCore Dev (entre sus marcas) no se puede editar: queda tal cual. Se muestran los cambios y se guarda una copia con fecha antes de escribir.',
      estadoExiste: (kb: string) => `Existe · ${kb}`,
      estadoNuevo: 'No existe: se creará al guardar',
      guardarCambios: 'Guardar cambios',
      editorEtiqueta: 'Contenido del archivo',
      titulo: 'Reglas de IA para un proyecto',
      proyecto: 'Proyecto',
      archivo: 'Archivo',
      vistaPrevia: 'Ver vista previa',
      cambios: 'Cambios',
      acciones: {
        borrar: 'Se borrará el archivo: solo tenía las reglas de WolfCore Dev.',
        crear: 'Se creará el archivo con el bloque.',
        agregar: 'Se agregará el bloque al final.',
        reemplazar: 'Se actualizará el bloque existente.',
        quitar: 'Se quitará el bloque.',
        sin_cambios: 'No hay nada que cambiar.',
      },
      copia: 'Antes de escribir se guarda una copia con fecha del archivo actual.',
      escribir: 'Escribir en el proyecto',
      quitar: 'Quitar del proyecto',
      confirmarEscribir: (archivo: string) => `¿Escribir las reglas en ${archivo}?`,
      confirmarQuitar: (archivo: string) => `¿Quitar el bloque de WolfCore Dev de ${archivo}?`,
      hecho: (archivo: string) => `${archivo} actualizado.`,
      hechoCopia: 'Se guardó una copia del archivo anterior.',
      sinProyectos: 'Todavía no hay proyectos.',
    },
    combos: {
      salud: {
        sinDatos: 'Sin medir',
        sano: 'Responde bien',
        lento: 'Lento',
        falla: 'Falla',
        medir: 'Medir',
        ayuda:
          'Se mide con la lista de modelos (no envía nada suyo) y con las pruebas de los combos; vale solo en esta sesión.',
      },
      titulo: 'Combos de IA',
      intro:
        'Un combo agrupa un proveedor, un modelo y un agente, con proveedores de respaldo por si el principal falla. Se aplica de una vez al .env de un proyecto. Las claves no se guardan en el combo ni se escriben en el .env: siguen en el almacén cifrado.',
      nuevo: 'Nuevo combo',
      vacio: 'Todavía no hay combos.',
      sinProveedores: 'Primero añada un proveedor en la pestaña Nube.',
      sinModelo: 'modelo del proveedor',
      sinAgente: 'sin agente',
      proveedorBorrado: 'Proveedor eliminado',
      respaldosEtiqueta: 'Respaldos',
      editar: 'Editar',
      borrar: 'Borrar',
      aplicar: 'Aplicar a un proyecto',
      probar: 'Probar la cadena',
      form: {
        estrategias: {
          prioridad: 'Prioridad',
          rapida: 'La más rápida',
          rotacion: 'Rotación',
        },
        estrategia: 'Estrategia',
        estrategiaAyuda:
          'Prioridad: en el orden dado. La más rápida: empieza por el que respondió antes (se mide con «Medir» y con las pruebas). Rotación: empieza por uno distinto cada vez.',
        plazo: 'Esperar a cada proveedor (segundos)',
        plazoAyuda:
          'Si un proveedor se cuelga y no responde en ese tiempo, se pasa al siguiente (de 3 a 60).',
        tituloNuevo: 'Nuevo combo',
        tituloEditar: 'Editar combo',
        nombre: 'Nombre',
        proveedor: 'Proveedor',
        modelo: 'Modelo',
        modeloAyuda: 'Vacío: se usa el modelo del proveedor.',
        agente: 'Agente',
        respaldos: 'Proveedores de respaldo',
        respaldosAyuda:
          'Se prueban en orden si el anterior falla por cuota, saldo, tiempo o error. Un solo intento por proveedor.',
      },
      borrarTitulo: (nombre: string) => `¿Borrar el combo «${nombre}»?`,
      borrarTexto: 'Solo se borra el combo; los proveedores y sus claves no cambian.',
      aplicarDialogo: {
        quitaClave:
          'El bloque de IA actual del .env trae una clave escrita con «Usar en un proyecto». Aplicar el combo la quita del .env (queda en la copia con fecha).',
        quitarClave: 'Quitar la clave del .env',
        titulo: (nombre: string) => `Aplicar «${nombre}»`,
        proyecto: 'Proyecto',
        bloque: 'Bloque que se escribirá en el .env',
        existeEnv: 'El .env ya existe: se guardará una copia con fecha.',
        sinEnv: 'Se creará el .env.',
        conflictos: (claves: string) => `El .env ya define ${claves} con otro valor.`,
        reemplazar: 'Reemplazar esas variables',
        avisoClave: (proveedor: string) =>
          `Este bloque no escribe la clave de ${proveedor}. Si su proyecto la necesita, use «Usar en un proyecto» en la pestaña Nube, que pide su confirmación.`,
        escribir: 'Escribir en el .env',
        hecho: '.env actualizado.',
        hechoCopia: 'Se guardó una copia del .env anterior.',
      },
      prueba: {
        titulo: 'Mensaje de prueba',
        texto:
          'Se enviará un mensaje de prueba muy corto por la cadena de proveedores y gasta tokens de su cuenta. No se envía nada de su proyecto.',
        enviar: 'Enviar',
        respondio: (nombre: string) => `Respondió ${nombre}.`,
        respondioRespaldo: (nombre: string) => `Respondió un proveedor de respaldo: ${nombre}.`,
        fallo: 'Ningún proveedor respondió.',
        intentos: {
          ok: 'respondió',
          limite: 'sin cuota',
          sin_saldo: 'sin saldo',
          plazo: 'no respondió a tiempo',
          sin_red: 'sin conexión',
          error: 'error del servidor',
          sin_clave: 'sin clave guardada',
          sin_modelo: 'sin modelo',
          tope: 'tope de tiempo alcanzado',
        },
      },
    },
  },
  iaLocal: {
    descripcion:
      'Modelos de lenguaje que corren en su equipo con Ollama. Úselos desde sus proyectos sin enviar datos a internet.',
    sinInstalarTitulo: 'Ollama no está instalado',
    sinInstalar: 'Instálelo desde Servicios para descargar y usar modelos en su equipo.',
    irAServicios: 'Ir a Servicios',
    externo:
      'Este Ollama lo gestiona otro programa (está en marcha fuera de WolfCore Dev): aquí se ven, se prueban y se usan sus modelos, pero no se descargan ni se borran. Para que WolfCore Dev lo administre, instale Ollama desde Servicios.',
    apagadoTitulo: 'Ollama está apagado',
    apagado: 'Enciéndalo para ver, descargar y probar modelos.',
    iniciando: 'Ollama se está encendiendo…',
    errorTitulo: 'Ollama no pudo encender',
    encender: 'Encender Ollama',
    verServicios: 'Ver en Servicios',
    modelos: 'Modelos instalados',
    sinModelos: 'Todavía no hay modelos. Descargue uno más abajo.',
    errorModelos: 'No se pudo leer la lista de modelos',
    recargar: 'Volver a cargar la lista',
    total: (n: number) => plural(n, 'modelo', 'modelos'),
    espacio: 'Espacio usado',
    espacioAyuda: 'Lo que ocupan todos los modelos en la carpeta de datos.',
    probarDe: (modelo: string) => `Probar ${modelo}`,
    borrarDe: (modelo: string) => `Borrar ${modelo}`,
    borrarTitulo: (modelo: string) => `¿Borrar el modelo ${modelo}?`,
    borrarTexto: (tamano: string) =>
      `Se libera ${tamano} de disco. Para volver a usarlo tendrá que descargarlo otra vez.`,
    borrado: (modelo: string) => `Modelo ${modelo} borrado`,
    compat: {
      capacidades: {
        vision: 'Visión',
        herramientas: 'Herramientas',
        razonamiento: 'Razonamiento',
        codigo: 'Código',
        embeddings: 'Embeddings',
        contextoLargo: 'Contexto largo',
        aviso:
          'Las capacidades salen de una tabla de modelos conocidos; un modelo que no está en ella no muestra ninguna.',
      },
      etiquetas: {
        recomendado: 'Recomendado',
        liviano: 'Liviano',
        equilibrado: 'Equilibrado',
        pesado: 'Pesado',
        dificil: 'Difícil en este equipo',
      },
      sugerenciaVram:
        'Para su equipo: modelos de hasta ≈{b}B, que caben en la memoria de la tarjeta gráfica.',
      sugerenciaRam: 'Para su equipo: modelos de hasta ≈{b}B, que se ejecutan en la memoria RAM.',
      sugerenciaPequena: 'Para su equipo: solo modelos muy pequeños (menos de 1B).',
      sugerenciaDesconocida:
        'No se pudo leer el hardware de su equipo, así que no hay recomendación.',
      aviso: 'Es solo una orientación: puede descargar cualquier modelo.',
      comprobando: 'Comprobando su equipo…',
      niveles: {
        recomendado: 'Recomendado',
        lento: 'Puede ir lento',
        'no-cabe': 'No cabe',
        desconocido: 'Sin datos',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'Cabe con holgura en la memoria de la tarjeta gráfica (necesita ≈{necesario} de {disponible}).',
        'justo-vram':
          'Cabe en la tarjeta gráfica, pero justo (necesita ≈{necesario} de {disponible}).',
        'solo-ram':
          'No cabe en la tarjeta gráfica e irá en la RAM (necesita ≈{necesario} de {disponible} útiles): más despacio.',
        'cabe-ram': 'Cabe con holgura en la RAM (necesita ≈{necesario} de {disponible} útiles).',
        'ram-justo':
          'Cabe en la RAM, pero justo (necesita ≈{necesario} de {disponible} útiles): puede ir lento.',
        'cpu-limite':
          'Cabe en la RAM con holgura (necesita ≈{necesario} de {disponible} útiles), pero sin tarjeta gráfica útil la CPU lo calcula despacio: puede ir lento.',
        'sin-memoria': 'Necesita ≈{necesario} de memoria y su equipo dispone de ≈{disponible}.',
        'sin-disco': 'No hay espacio libre en el disco para descargarlo (quedan {disponible}).',
        'tamano-desconocido':
          'No se pudo consultar el tamaño del modelo (sin conexión al registro de Ollama).',
        'equipo-desconocido': 'No se pudo leer la memoria de su equipo.',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: 'Modelos que coinciden',
      sinCoincidencias:
        'Ningún modelo conocido coincide: puede escribir el nombre exacto de ollama.com/library.',
      titulo: 'Descargar un modelo',
      campo: 'Nombre del modelo',
      placeholder: 'llama3.2, qwen2.5-coder:7b…',
      ayuda: 'Escriba el nombre que usa Ollama (ollama.com/library) o elija una sugerencia.',
      boton: 'Descargar',
      invalido: 'Use letras, números y . _ : / - (por ejemplo llama3.2)',
      yaInstalado: 'Ese modelo ya está instalado',
      enCurso: 'Ese modelo ya se está descargando',
      confirmarTitulo: (modelo: string) => `¿Descargar ${modelo}?`,
      confirmarTexto: 'Puede cancelar la descarga en cualquier momento; lo ya bajado se descarta.',
      tamano: (t: string) => `Tamaño de la descarga: ${t}.`,
      tamanoDesconocido:
        'No se pudo consultar el tamaño (sin conexión al registro de Ollama). Los modelos suelen pesar de 1 a más de 40 GB.',
      libre: (l: string) => `Espacio libre en el disco de los modelos: ${l}.`,
      libreDesconocido: 'No se pudo medir el espacio libre del disco.',
      sinEspacio: (t: string, l: string) =>
        `No hay espacio suficiente: el modelo pesa ${t} y quedan ${l} libres. Libere espacio o elija un modelo más pequeño.`,
      confirmar: 'Descargar',
    },
    progreso: {
      quedan: (t: string) => `quedan ${t}`,
      resumenTiempos: (
        total: string,
        manifiesto: string,
        descarga: string,
        verificacion: string,
        guardado: string,
      ) =>
        `Tardó ${total}: manifiesto ${manifiesto}, descarga ${descarga}, verificación ${verificacion}, guardado ${guardado}.`,
      fases: {
        preparando: 'Preparando…',
        descargando: 'Descargando',
        verificando: 'Verificando',
        guardando: 'Guardando',
        listo: 'Listo',
      } as Record<string, string>,
      de: (hecho: string, total: string) => `${hecho} de ${total}`,
      cancelarDe: (modelo: string) => `Cancelar la descarga de ${modelo}`,
      cancelando: 'Cancelando…',
      listo: (modelo: string) => `${modelo} descargado`,
      cancelado: (modelo: string) => `Descarga de ${modelo} cancelada`,
      error: (modelo: string) => `No se pudo descargar ${modelo}`,
      descartar: 'Descartar',
      descartarDe: (modelo: string) => `Descartar el aviso de ${modelo}`,
    },
    prueba: {
      titulo: 'Probar un modelo',
      modelo: 'Modelo',
      elegir: 'Elija un modelo',
      prompt: 'Mensaje',
      placeholder: 'Escriba una pregunta corta y pulse Enter',
      enviar: 'Enviar',
      respuesta: 'Respuesta',
      pensando: 'El modelo está respondiendo… la primera vez puede tardar mientras se carga.',
      vacia: '(El modelo no devolvió texto.)',
      sinModelos: 'Descargue un modelo para probarlo.',
    },
    conexion: {
      titulo: 'Conexión desde sus proyectos',
      base: 'URL base de Ollama',
      openai: 'Endpoint compatible con OpenAI',
      env: 'Bloque para el archivo .env',
      envAyuda:
        'Sirve para Laravel o para un bot con FastAPI. WolfCore Dev no escribe en sus proyectos.',
      copiarEnv: 'Copiar bloque',
      copiarDato: (dato: string) => `Copiar ${dato}`,
    },
  },
  proyectos: {
    titulo: 'Proyectos',
    descripcion:
      'Cada proyecto es una carpeta con su sitio .test, su receta de instalación y sus procesos.',
    agregar: 'Usar carpeta o repositorio existente',
    vacioTitulo: 'Todavía no hay proyectos',
    vacio:
      'Cree un proyecto desde cero (Laravel, WordPress, sitio estático…) o use una carpeta o un repositorio que ya tenga. WolfCore Dev detecta el tipo y lo prepara paso a paso.',
    pasos: {
      porTipo: {
        'copiar-proyecto': 'Copiar el código del proyecto de origen',
        'composer-install': 'Instalar dependencias de PHP (composer install)',
        'env-crear': 'Crear el archivo .env',
        'key-generate': 'Generar la clave de la aplicación',
        'bd-crear': 'Crear la base de datos',
        'bd-restaurar': 'Restaurar un respaldo',
        migrar: 'Migrar la base de datos',
        'storage-link': 'Enlazar storage (storage:link)',
        'npm-ci': 'Instalar dependencias de Node (npm ci)',
        'npm-build': 'Compilar recursos (npm run build)',
        'python-venv': 'Crear el entorno virtual (.venv)',
        'pip-install': 'Instalar dependencias de Python (pip)',
        'pgvector-activar': 'Activar pgvector en la base',
        'sitio-crear': 'Crear el sitio',
        comando: 'Comando del proyecto',
      } as Record<string, string>,
      sitioCrear: (dominio: string) => (dominio ? `Crear el sitio ${dominio}` : 'Crear el sitio'),
      bdRestaurar: (archivo: string | null) =>
        archivo ? `Restaurar el respaldo ${archivo}` : 'Restaurar un respaldo',
      migrar: 'Migrar la base de datos',
      migrarSemilla: 'Migrar la base de datos y cargar datos de prueba (--seed)',
      comando: (linea: string) => (linea ? `Ejecutar: ${linea}` : 'Comando del proyecto'),
    },
    estadoPaso: {
      pendiente: 'Pendiente',
      corriendo: 'En curso',
      listo: 'Listo',
      error: 'Error',
      omitido: 'Omitido',
    } as Record<string, string>,
    estadoReceta: {
      inactiva: 'Sin preparar',
      corriendo: 'Preparando…',
      lista: 'Preparado',
      error: 'Un paso falló',
      cancelada: 'Preparación cancelada',
      incompleta: 'Preparación incompleta',
    } as Record<string, string>,
    agregarDialogo: {
      titulo: 'Usar carpeta o repositorio existente',
      pestanas: { github: 'GitHub', url: 'URL de Git', carpeta: 'Carpeta' },
      destino: 'Carpeta de destino',
      destinoAyuda: (base: string) =>
        `Se clona en ${base}. Para otro lugar, use «Elegir carpeta…».`,
      nombreCarpeta: 'Nombre de la carpeta',
      nombrePlaceholder: 'mi-proyecto',
      elegirDestino: 'Elegir carpeta…',
      destinoPorDefecto: 'Usar la carpeta de proyectos',
      clonar: 'Clonar',
      clonando: 'Clonando…',
      clonado: 'Repositorio clonado',
      errorClonar: 'No se pudo clonar el repositorio',
      sinCancelar:
        'El clon no se puede interrumpir desde aquí: espere a que termine (puede tardar varios minutos).',
      sinGit:
        'Git no está instalado. Instálelo con el botón (winget, solo para su usuario): se detecta sin cerrar este diálogo.',
    },
    github: {
      comprobando: 'Comprobando la conexión con GitHub…',
      estadoGh: (usuario?: string) =>
        usuario ? `Conectado con GitHub CLI como ${usuario}` : 'Conectado con GitHub CLI',
      estadoToken: 'Conectado con un token personal',
      estadoNinguna: 'Sin conexión con GitHub',
      ayudaNinguna:
        'Inicie sesión con GitHub CLI (recomendado) o use un token personal de grano fino con permiso de lectura de contenido.',
      instalarGh: 'Instalar GitHub CLI',
      instalandoGh: 'Instalando GitHub CLI…',
      ghInstalado: 'GitHub CLI instalado. Ahora inicie sesión.',
      iniciarSesion: 'Iniciar sesión',
      sesionAbierta:
        'Se abrió una ventana para iniciar sesión. Cuando termine, pulse «Comprobar de nuevo».',
      comprobar: 'Comprobar de nuevo',
      usarToken: 'Usar un token',
      token: 'Token personal de GitHub',
      tokenPlaceholder: 'github_pat_…',
      tokenAyuda:
        'Se guarda cifrado en este equipo y nunca se muestra de nuevo ni se escribe en los proyectos.',
      guardarToken: 'Guardar token',
      tokenGuardado: 'Token guardado',
      quitarToken: 'Quitar token',
      tokenQuitado: 'Token quitado',
      buscar: 'Buscar repositorios',
      cargando: 'Cargando repositorios…',
      sinRepos: 'No se encontraron repositorios.',
      cargarMas: 'Cargar más',
      privado: 'Privado',
      yaClonado: 'Ya clonado',
      yaClonadoAyuda: 'Ya hay un proyecto con este repositorio o en su carpeta de destino.',
      actualizado: (fecha: string) => `Actualizado ${fecha}`,
      elegir: 'Elegir',
      errorRepos: 'No se pudo leer la lista de repositorios',
    },
    url: {
      etiqueta: 'URL del repositorio',
      placeholder: 'https://github.com/usuario/proyecto.git',
      ayuda:
        'https://…, git@host:ruta o usuario/proyecto (GitHub). Sin usuario ni clave en la URL.',
      invalida: 'Use https://…, git@host:ruta o usuario/proyecto',
    },
    carpeta: {
      titulo: 'Proyecto que ya está en el equipo',
      texto: 'Elija la carpeta: se detecta el tipo de proyecto y se propone su receta.',
      elegir: 'Elegir carpeta',
      manual: 'Agregar sin receta (configuración manual)',
      yaEsProyecto: (nombre: string) => `Esa carpeta ya es el proyecto ${nombre}.`,
      vigilarTitulo: 'Su carpeta de proyectos',
      vigilarTexto:
        'Elija la carpeta donde guarda sus proyectos, por ejemplo C:\\Proyectos. WolfCore Dev le avisa cuando aparece uno nuevo y ahí también clona los repositorios.',
      vigilando: (carpeta: string) => `Vigilando ${carpeta}`,
      sinVigilar: 'No se vigila ninguna carpeta.',
      vigilar: 'Elegir carpeta',
      cambiarVigilada: 'Cambiar',
      dejarDeVigilar: 'Dejar de avisar',
    },
    asistente: {
      titulo: (nombre: string) => `Preparar ${nombre}`,
      cargando: 'Analizando el proyecto…',
      origenYml: 'La receta viene del wolfcore.yml del repositorio.',
      origenDefecto: 'Receta propuesta según el tipo de proyecto.',
      deteccion: 'Lo que se detectó',
      deteccionAyuda: 'Corríjalo si algo no coincide con el proyecto.',
      tipo: 'Tipo',
      php: 'PHP',
      phpNinguno: 'Ninguno instalado',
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
      versionAuto: 'La que detecte',
      servicios: 'Servicios',
      serviciosNinguno: 'Ninguno',
      nombresServicio: {
        mysql: 'MySQL',
        mariadb: 'MariaDB',
        postgresql: 'PostgreSQL',
        mongodb: 'MongoDB',
        redis: 'Redis',
        mailpit: 'Mailpit',
      } as Record<string, string>,
      detectado: (v: string) => `Detectado: ${v}`,
      nodeInstalar: 'No hay Node instalado: instálelo en Servicios.',
      pythonInstalar: 'No hay Python instalado: instálelo en Servicios.',
      lenguajeInstalar: (nombre: string) => `No hay ${nombre} instalado: instálelo en Servicios.`,
      dominio: 'Dominio',
      puertoProxy: 'Puerto local',
      puertoPlaceholder: '8000',
      puertoAyuda:
        'Puerto en el que escucha su aplicación (p. ej. el de «npm run dev» o Vite: 8000, 5173…); el sitio reenvía las peticiones a ese puerto.',
      receta: 'Pasos',
      recetaAyuda:
        'Se ejecutan en orden. Desactive los que no quiera; los opcionales se pueden mover.',
      subir: 'Subir',
      bajar: 'Bajar',
      fijo: 'Este paso es necesario',
      restaurar: 'Restaurar un respaldo…',
      cambiarRespaldo: 'Cambiar respaldo',
      quitarRespaldo: 'Quitar respaldo',
      sobrescribir: 'Sobrescribir la base si ya tiene tablas',
      semilla: 'Cargar datos de prueba (--seed)',
      sinMotor:
        'Sin base de datos: elija un motor en Servicios para crearla o restaurar un respaldo.',
      confio: p12Es.confianza.casilla,
      confioAyuda:
        'Los pasos ejecutan programas del proyecto (composer, npm, pip, migraciones) en su equipo. Márquelo solo si conoce el código.',
      montar: 'Montar proyecto',
      montando: 'Montando proyecto…',
      reintentar: 'Reintentar',
      omitir: 'Omitir',
      cancelar: 'Cancelar',
      cancelando: 'Cancelando…',
      cerrar: 'Cerrar',
      cerrarCorriendo: 'Ocultar (sigue en segundo plano)',
      abrirSitio: 'Abrir sitio',
      verRegistro: 'Ver registro',
      ocultarRegistro: 'Ocultar registro',
      listo: 'El proyecto quedó listo.',
      fallo: (paso: string) => `Falló: ${paso}. Reintente, omítalo o cancele; nada se deshizo.`,
      cancelada: 'Se canceló la preparación. Puede reanudarla desde la tarjeta del proyecto.',
      incompleta: 'Quedan pasos sin ejecutar.',
      errorCrear: 'No se pudo crear el proyecto',
      errorReceta: 'No se pudo leer la receta',
      recetaCambio:
        'La receta del proyecto (wolfcore.yml) cambió desde que confió en él. Reintentar usa la receta guardada de la última vez.',
      recargar: 'Revisar la receta nueva',
      seguirGuardada: 'Seguir con la guardada',
      soloLectura:
        'El tipo, PHP, dominio, versiones y puerto son los del proyecto: cámbielos con Editar.',
    },
    tarjeta: {
      receta: 'Preparación',
      reinstalar: 'Reinstalar dependencias',
      reinstalarTitulo: (nombre: string) => `¿Ejecutar la receta de ${nombre}?`,
      reinstalarTexto:
        'Se repiten los pasos de la última preparación (los que revisó en el asistente):',
      noRestaura: 'no se vuelve a restaurar',
      recetaCambio:
        'La receta del proyecto (wolfcore.yml) cambió desde que confió en él. Reinstalar repite la guardada; use "Revisar la receta" para revisar la nueva.',
      revisarReceta: 'Revisar la receta',
      preparar: 'Preparar…',
      ejecutar: 'Ejecutar',
      verPreparacion: 'Ver preparación',
      sinConfianza: p12Es.confianza.asistente,
      runtimes: 'Avisos de versiones',
      verRegistros: 'Ver registros',
      verEnBases: 'Ver en Bases de datos',
      conectarRedis: 'Conectar a Redis',
      redisYaConectado: (url: string) => `El .env ya usa ${url}.`,
      redisDistintaTitulo: 'REDIS_URL ya tiene otro valor',
      redisDistintaTexto: (url: string) =>
        `Se cambiará en su misma línea por ${url}. Antes verá la vista previa y se guardará una copia del .env.`,
      redisDistintaConfirmar: 'Ver el cambio',
      abrirAgente: 'Abrir un agente de IA',
      vscode: 'Editor',
      vscodeAyuda: 'Abrir la carpeta del proyecto en el editor predeterminado',
      vscodeError: 'No se pudo abrir el editor',
      baseDatos: 'Base de datos',
      baseDatosAyuda: (base: string) =>
        `Abrir la base «${base}» ya autenticada (Adminer o phpMyAdmin)`,
      baseDatosSinDetectar: 'Abrir la base de datos del proyecto (Adminer o phpMyAdmin)',
      sinBase: 'El .env del proyecto no declara una base MySQL, MariaDB o PostgreSQL.',
      adminerNoListo: 'Adminer no está listo',
      entradaAutomatica: 'Entra ya autenticada, sin escribir la clave.',
      elegirBd: 'Elegir Adminer o phpMyAdmin',
      opcionAdminer: 'Adminer',
      opcionPhpMyAdmin: 'phpMyAdmin',
      opcionPhpMyAdminSoloMysql: 'phpMyAdmin (solo MySQL y MariaDB)',
      abrirBaseAdminer: (base: string) => `Abrir «${base}» en Adminer`,
      opcionPgAdmin: 'Abrir en pgAdmin',
      phpMyAdminNoListo: 'phpMyAdmin no está listo',
      entroComoAdmin: (usuario: string) =>
        `Entró como ${usuario}, el administrador del servidor, porque este proyecto no usa un usuario propio. En el gestor de .env, «Usar usuario propio» crea uno limitado a su base.`,
      entroComoAdminSinClave: (usuario: string) =>
        `Entró como ${usuario}, el administrador del servidor: la clave del usuario propio de este proyecto no está guardada en este equipo. En el gestor de .env, «Usar usuario propio» genera una nueva.`,
      abrirSitio: 'Abrir el sitio en el navegador',
      github: 'Repositorio',
      abrirRemoto: (url: string) => `Abrir ${url}`,
      confiado: 'Confiado',
      confiadoAyuda: 'Sus pasos de instalación se pueden ejecutar.',
    },
    git: {
      rama: (rama: string) => rama,
      sinRama: 'HEAD suelto',
      cambios: (n: number) => plural(n, 'cambio sin guardar', 'cambios sin guardar'),
      limpio: 'Sin cambios',
      atras: (n: number) => `${n} por traer`,
      adelante: (n: number) => `${n} por subir`,
      traer: 'Traer cambios',
      traerAyuda: 'git pull sin mezclar: si hay cambios locales o ramas divergidas no toca nada.',
      alDia: 'Ya estaba al día.',
      actualizado: 'Cambios traídos',
      sugeridosTitulo: 'Cambios traídos',
      sugeridosTexto: 'Según lo que cambió, conviene ejecutar estos pasos:',
      sugeridosNinguno: 'No hace falta ejecutar ningún paso.',
      migracionesNuevas: (n: number) => plural(n, 'migración nueva', 'migraciones nuevas'),
      ejecutarSugeridos: 'Ejecutar pasos',
      corridaTitulo: 'Pasos tras traer cambios',
      corridaAyuda: 'No cambia la receta guardada del proyecto.',
      ahoraNo: 'Ahora no',
      errorEstado: 'No se pudo leer el estado de Git',
      commitIa: {
        boton: 'Sugerir commit',
        ayuda:
          'Propone con IA un mensaje para lo preparado (git add) y hace el commit si usted lo acepta.',
        titulo: 'Commit con mensaje sugerido',
        con: 'Escribir con',
        grupoProveedores: 'Proveedores',
        grupoLocales: 'Modelos locales',
        grupoAsistentes: 'Asistentes de suscripción',
        modelo: 'Modelo',
        sinProveedores:
          'No hay con qué sugerir. Configure un proveedor de IA (pantalla IA), instale un modelo en Ollama o LM Studio, o instale Claude Code, Codex, Gemini CLI o Qwen Code.',
        privacidad:
          'Se envía al proveedor el diff de lo preparado, sin .env, claves, certificados, archivos de credenciales ni binarios, y como mucho 20 000 caracteres. Gasta pocos tokens.',
        privacidadLocal:
          'El modelo está en este equipo: el diff no sale de él. Se omiten .env, claves, certificados, archivos de credenciales y binarios, y como mucho van 20 000 caracteres.',
        privacidadAsistente:
          'El asistente envía el diff a su servicio con la cuenta que usted tenga iniciada y gasta de su plan. Va sin .env, claves, certificados, archivos de credenciales ni binarios, y como mucho 20 000 caracteres.',
        sugerir: 'Sugerir mensaje',
        mensaje: 'Mensaje (puede editarlo)',
        commit: 'Hacer commit',
        commitAyuda: 'Solo lo preparado (git add): no agrega archivos ni hace push.',
        hecho: 'Commit hecho con lo preparado.',
      },
    },
    procesos: {
      titulo: 'Procesos',
      /** Mensaje del supervisor de un proceso sin reinicio que salió con código 0. */
      terminado: 'Terminó sin errores',
      ninguno: 'Sin procesos. Agregue npm run dev, queue:work, uvicorn…',
      agregar: 'Agregar proceso',
      editar: 'Editar proceso',
      nuevo: 'Nuevo proceso',
      interruptor: (nombre: string) => `Encender o apagar ${nombre}`,
      proxy: 'Proxy',
      proxyAyuda: 'Nginx envía el sitio a este proceso.',
      puerto: (p: number) => `:${p}`,
      reinicios: (n: number) => plural(n, 'reinicio', 'reinicios'),
      verLog: 'Ver log',
      ocultarLog: 'Ocultar log',
      logVacio: 'Sin salida todavía.',
      abrirCarpetaLog: 'Abrir carpeta del log',
      quitar: 'Quitar proceso',
      quitarTitulo: (nombre: string) => `¿Quitar el proceso ${nombre}?`,
      quitarTexto: 'Si está en marcha se detiene.',
      nombre: 'Nombre',
      nombrePlaceholder: 'Vite',
      comando: 'Comando',
      comandoPlaceholder: 'npm run dev',
      comandoAyuda: 'Programa y argumentos, sin shell. Use comillas para argumentos con espacios.',
      cwd: 'Carpeta',
      cwdPlaceholder: 'raiz',
      cwdAyuda: 'raiz o una subcarpeta del proyecto (por ejemplo, frontend).',
      puertoCampo: 'Puerto',
      puertoNinguno: 'Ninguno',
      puertoAyuda: 'Solo informativo, salvo que el proceso sea el destino del proxy.',
      autoIniciar: 'Encender al iniciar WolfCore Dev',
      reiniciar: 'Reiniciar si se cae',
      esProxy: 'Destino del proxy de Nginx',
      requiereReinicio:
        'El proceso está en marcha: los cambios de comando, carpeta o puerto se aplican al reiniciarlo.',
      reinicieAhora: 'Guardado. Apague y encienda el proceso para aplicar los cambios.',
      resuelto: 'Lo que faltaba al encenderlo ya está instalado: reinicie el proceso para usarlo.',
      reiniciarAhora: 'Reiniciar',
      guardado: 'Proceso guardado',
      errores: {
        comando: 'Escriba el comando',
        puerto: 'El puerto debe estar entre 1 y 65535',
        proxySinPuerto: 'El destino del proxy necesita un puerto',
        cwd: 'Use raiz o una subcarpeta dentro del proyecto',
        repetido: 'Ya hay un proceso con ese nombre',
      },
      estados: {
        encendido: 'Encendido',
        apagado: 'Apagado',
        iniciando: 'Iniciando…',
        error: 'Error',
        externo: 'Externo',
      } as Record<string, string>,
    },
    registros: {
      titulo: (nombre: string) => `Registros de ${nombre}`,
      fuente: 'Fuente',
      ninguna: 'Este proyecto todavía no tiene registros.',
      vacio: 'El registro está vacío.',
      actualizar: 'Actualizar',
      abrirCarpeta: 'Abrir carpeta',
    },
    sugerencias: {
      titulo: (n: number) =>
        n === 1
          ? 'Hay una carpeta nueva que parece un proyecto'
          : `Hay ${n} carpetas nuevas que parecen proyectos`,
      montar: 'Preparar',
      ignorar: 'Ignorar',
      tipo: (tipo: string) => tipo,
    },
  },
  inicioExtra: {
    correo: 'Correos sin leer',
    correoApagado: 'Mailpit apagado',
    correoSinInstalar: 'Mailpit sin instalar',
    modelos: 'Modelos de IA',
    iaApagada: 'Ollama apagado',
    iaSinInstalar: 'Ollama sin instalar',
    iaExterno: 'Ollama externo',
    sinLeer: 'No se pudo leer',
    sinDato: '—',
  },
  /* ───────────── Panel de rendimiento, visor de registros y MCP (Task 13) ───────────── */
  unidades: {
    bytes: ['B', 'KB', 'MB', 'GB', 'TB'],
    porSegundo: '/s',
    porcentaje: '%',
    segundos: 's',
    minutos: 'min',
    horas: 'h',
    dias: 'd',
    /** Trabajador N de un servicio (p. ej. PHP 8.4 #2). */
    trabajador: (n: string) => `#${n}`,
  },
  panel: {
    // Tarjeta «Disco» de Rendimiento (D2b), como en el Administrador de tareas.
    actividadDisco: {
      titulo: 'Disco',
      unidad: 'Unidad del disco',
      activo: 'Activo',
      ayudaActivo: 'Tiempo activo: parte del tiempo en que la unidad estuvo leyendo o escribiendo.',
      lectura: 'Lectura',
      escritura: 'Escritura',
      tipo: 'Tipo',
      tipoAyuda:
        'Tipo de unidad y cómo se conecta. Windows no informa la forma (M.2 o 2,5"); un SSD NVMe casi siempre es M.2.',
      noDisponible: 'La actividad del disco no está disponible en este sistema.',
      graficaActivo: (unidad: string, valor: string) =>
        `Gráfica del tiempo activo del disco ${unidad} de los últimos 5 minutos; ahora ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `Gráfica de lectura y escritura del disco ${unidad} de los últimos 5 minutos; lectura ${lectura}, escritura ${escritura}`,
    },
    titulo: 'Rendimiento',
    ventana: 'Últimos 5 minutos',
    pausado: 'En pausa mientras la ventana está oculta',
    esperando: 'Esperando la primera muestra…',
    errorMuestreo: (detalle: string) => `No se pudo pedir el muestreo de rendimiento: ${detalle}`,
    cpu: 'CPU',
    ram: 'Memoria',
    disco: 'Disco de datos',
    red: 'Red',
    deTotal: (usado: string, total: string) => `${usado} de ${total}`,
    libre: (libre: string) => `${libre} libres`,
    ipLocal: 'IP local',
    ipLocalAyuda: (nombre: string) =>
      `Dirección de este equipo en su red local, por la conexión «${nombre}».`,
    bajada: 'Bajada',
    subida: 'Subida',
    noDisponible: 'no disponible',
    velocidad: 'Velocidad',
    velocidadAyuda: 'Velocidad actual del procesador, como en el Administrador de tareas.',
    nucleosHilos: 'Núcleos · hilos',
    encendido: 'Encendido',
    encendidoAyuda: 'Tiempo desde que se encendió o reinició el equipo.',
    enUso: 'En uso',
    disponible: 'Disponible',
    disponibleAyuda: 'Memoria que los programas pueden usar ahora mismo.',
    total: 'Total',
    graficaCpu: (valor: string) => `Gráfica de CPU de los últimos 5 minutos; ahora ${valor}`,
    graficaRam: (valor: string) => `Gráfica de memoria de los últimos 5 minutos; ahora ${valor}`,
    graficaRed: (bajada: string, subida: string) =>
      `Gráfica de red de los últimos 5 minutos; bajada ${bajada}, subida ${subida}`,
    insignias: { memoriaAlta: 'Memoria alta' },
    discos: {
      salud: 'Salud del disco',
      titulo: 'Espacio en disco',
      leyendo: 'Leyendo los discos…',
      sistema: 'Sistema',
      datos: 'Datos de WolfCore',
      ambos: 'Sistema y datos de WolfCore',
      libre: (unidad: string, libre: string, pct: number) => `${unidad} ${libre} libres (${pct} %)`,
      poco: 'Poco espacio libre',
      casiLleno: 'Casi sin espacio',
      liberar: 'Liberar espacio',
      versiones: 'Limpiar versiones sin uso',
      temporales: 'Limpiar temporales y cachés de WolfCore',
      ocupaMas: 'Ver qué ocupa más',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} ya está abierto fuera de WolfCore Dev (${programa}). Puede usarlo tal cual o cerrarlo para que lo gestione WolfCore Dev.`,
      titulo: 'Alertas',
      conflicto: (servicio: string, puerto: number, programa: string, pid: number) =>
        `El puerto ${puerto} de ${servicio} lo usa otro programa: ${programa} (PID ${pid}).`,
      ramAlta: (porcentaje: number) =>
        `La memoria del equipo está al ${porcentaje} %. Apague lo que no use para que todo responda mejor.`,
      huerfanoSinOrigen: (pid: number, puertos: number[]) =>
        `Hay un php-cgi (PID ${pid}) escuchando en ${puertos.join(', ')} que no es de esta sesión; no se pudo saber de qué programa es.`,
      huerfanoAnterior: (nombre: string, pid: number, puertos: number[]) =>
        `${nombre} (PID ${pid}) es de una sesión anterior de WolfCore Dev y sigue escuchando en ${puertos.join(', ')}.`,
      huerfanoAdmin: (nombre: string, pid: number, puertos: number[]) =>
        `Proceso de una sesión anterior de WolfCore Dev, abierto con permisos de administrador: ${nombre} (PID ${pid}) escucha en ${puertos.join(', ')}.`,
      huerfanoOtraCuenta: (nombre: string, pid: number, puertos: number[]) =>
        `Proceso de una sesión anterior de WolfCore Dev, abierto con otra cuenta de Windows: ${nombre} (PID ${pid}) escucha en ${puertos.join(', ')}.`,
      huerfanoAjeno: (nombre: string, pid: number, puertos: number[]) =>
        `${nombre} (PID ${pid}) es de otro programa y escucha en ${puertos.join(', ')}.`,
      ocupado: (servicio: string, puerto: number) =>
        `El puerto ${puerto} de ${servicio} está ocupado.`,
      denegadoTitulo: 'Acceso denegado',
      denegadoTexto: (nombre: string, pid: number) =>
        `WolfCore Dev no puede finalizar ${nombre} (PID ${pid}) con sus permisos normales: se abrió con permisos de administrador o con otra cuenta de Windows.`,
      denegadoAdmin:
        'Es un servidor de WolfCore Dev, así que puede finalizarlo con permisos de administrador: Windows le pedirá confirmación y solo se cerrará ese proceso, tras comprobar de nuevo que es el mismo.',
      denegadoAlternativas:
        'También puede reiniciar el equipo, o abrir el Administrador de tareas como administrador, ir a Detalles y finalizar ese PID.',
      finalizarAdmin: 'Finalizar con permisos de administrador',
      finalizadoAdmin: (nombre: string) => `${nombre} finalizado con permisos de administrador`,
      grupo: (n: number) => `Problemas detectados (${n})`,
      verTodos: (n: number) => `Ver los ${n}`,
      verMenos: 'Ver menos',
      masAcciones: 'Más acciones',
      finalizar: 'Finalizar proceso',
      finalizarTitulo: '¿Finalizar este proceso?',
      finalizarTexto: (nombre: string, pid: number) =>
        `Se cerrará ${nombre} (PID ${pid}) sin guardar lo que tenga abierto. Úselo solo si sabe que ese programa no hace falta.`,
      finalizado: (nombre: string) => `${nombre} finalizado`,
      verPuertos: 'Ver puertos',
      errorPuertos: 'No se pudo revisar qué programas usan los puertos.',
    },
    procesos: {
      titulo: 'Servicios y procesos',
      vacio: 'No hay servicios ni procesos de proyecto en marcha.',
      nombre: 'Nombre',
      cpu: 'CPU',
      ram: 'RAM',
      pid: 'PID',
      puerto: 'Puerto',
      encendido: 'Encendido',
      acciones: 'Acciones',
      resto: 'Resto de servicios',
      detener: 'Detener',
      registros: 'Ver registros',
      servicio: 'Servicio',
      proyecto: 'Proyecto',
      procesoDe: (proyecto: string, proceso: string) => `${proyecto}: ${proceso}`,
    },
  },
  registros: {
    titulo: 'Registros',
    descripcion:
      'Siga en vivo los registros de Nginx, PHP, los servicios, los sitios, los procesos de proyecto y los túneles.',
    fuente: 'Fuente',
    elegirFuente: 'Elija un registro',
    sinFuentes:
      'Todavía no hay registros. Aparecen cuando un servicio, sitio o proceso escribe el primero.',
    buscar: 'Filtrar por texto',
    niveles: { error: 'Errores', warning: 'Avisos', info: 'Información' } as Record<string, string>,
    pausar: 'Pausar',
    reanudar: 'Reanudar',
    pausadoNuevas: (n: number) =>
      n === 1 ? '1 línea nueva en pausa' : `${n} líneas nuevas en pausa`,
    copiar: 'Copiar lo visible',
    copiadas: (n: number) => (n === 1 ? '1 línea copiada' : `${n} líneas copiadas`),
    limpiar: 'Limpiar',
    abrirCarpeta: 'Abrir carpeta',
    alFinal: 'Seguir el final',
    mostrarMas: 'Mostrar más',
    ocultas: (n: number) =>
      n === 1 ? '1 línea anterior sin mostrar' : `${n} líneas anteriores sin mostrar`,
    vacio: 'Sin líneas todavía. Las nuevas aparecen aquí en cuanto se escriben.',
    sinCoincidencias: 'Ninguna línea coincide con el filtro.',
    cuenta: (visibles: number, total: number) =>
      visibles === total ? `${total} líneas` : `${visibles} de ${total} líneas`,
    descartadas: (n: number) => `(se guardan las últimas 5000; ${n} más antiguas descartadas)`,
    grupos: {
      nginx: 'Nginx',
      php: 'PHP',
      servicio: 'Servicios',
      sitio: 'Sitios',
      laravel: 'Laravel',
      proyecto: 'Procesos de proyecto',
      tunel: 'Túneles',
      ci3: 'CodeIgniter 3',
    },
    fuentes: {
      nginxAcceso: 'Nginx (acceso)',
      nginxError: 'Nginx (errores)',
      php: (version: string) => `PHP ${version}`,
      servicio: (nombre: string) => nombre,
      sitioAcceso: (dominio: string) => `${dominio} (acceso)`,
      sitioError: (dominio: string) => `${dominio} (errores)`,
      tunel: (sitio: string) => `Túnel de ${sitio}`,
      tunelSalida: (sitio: string) => `Túnel de ${sitio} (salida)`,
      laravel: (sitio: string) => `${sitio}: laravel.log`,
      ci3: (sitio: string) => `${sitio}: CodeIgniter`,
      proceso: (sitio: string, proceso: string) => `${sitio}: ${proceso}`,
    },
  },
  cli: {
    avisoTerminalNueva:
      'Abra una terminal nueva para ver el cambio: las terminales abiertas no lo ven.',
    enPathSinCliente: 'En el PATH, pero falta el comando',
    reparar: 'Reparar',
    repararTitulo: '¿Reparar el comando wolf?',
    repararTexto:
      'wolf está en el PATH pero sus archivos no están completos. Se volverán a copiar a la carpeta de datos y se encenderá el servidor local, como al agregarlo.',
    titulo: 'Terminal: comando wolf',
    descripcion:
      'Maneja WolfCore Dev desde PowerShell, cmd o Git Bash: wolf status, wolf use php@8.4, wolf share, wolf logs. Solo funciona con la app abierta.',
    activo: 'Disponible en el PATH',
    enPathSinServidor: 'En el PATH, servidor apagado',
    inactivo: 'No está en el PATH',
    agregarBoton: 'Agregar wolf al PATH',
    quitarBoton: 'Quitar wolf del PATH',
    agregarTitulo: '¿Agregar wolf al PATH del usuario?',
    agregarTexto:
      'Se copiará el comando wolf a la carpeta de datos de WolfCore Dev, se agregará esa carpeta al PATH de su usuario (se guarda una copia del PATH original) y se encenderá un servidor local en 127.0.0.1 que solo atiende a wolf con una clave que cambia en cada arranque. Publicar un sitio en internet o cambiar el PHP de todas las terminales siempre se confirma además en la ventana de la app. Puede quitarlo cuando quiera.',
    agregar: 'Agregar',
    quitarTitulo: '¿Quitar wolf del PATH?',
    quitarTexto:
      'Se quitará la carpeta de wolf del PATH de su usuario, se apagará el servidor local y se borrará el comando copiado. Las terminales abiertas no cambian.',
    quitar: 'Quitar',
    listoTitulo: 'Comando wolf actualizado',
    ayuda: 'Abra una terminal nueva después de agregarlo. El servidor solo escucha en 127.0.0.1.',
    aislado: 'Con una carpeta de datos de prueba (WOLFCORE_DATOS) el PATH no se toca.',
    errorCargar: (detalle: string) => `No se pudo leer el estado de wolf: ${detalle}`,
  },
  mcp: {
    titulo: 'Servidor MCP',
    descripcion:
      'Permite que Claude Code y otros asistentes manejen sus sitios, servicios y bases desde este equipo. Solo escucha en 127.0.0.1 y pide un token.',
    estado: 'Estado',
    activo: 'Activo',
    inactivo: 'Detenido',
    activar: 'Activar',
    detener: 'Detener',
    activado: 'Servidor MCP activo',
    detenido: 'Servidor MCP detenido',
    direccion: 'Dirección',
    puerto: 'Puerto',
    puertoAyuda: 'Entre 1024 y 65535. Si está activo, se reinicia en el puerto nuevo.',
    puertoRango: 'Use un número entre 1024 y 65535',
    puertoGuardado: (p: number) => `El servidor MCP usará el puerto ${p}`,
    copiarConfig: 'Copiar configuración para Claude Code',
    copiarConfigAyuda:
      'Copia al portapapeles la configuración con el token. Péguela en Claude Code; el token no se muestra aquí.',
    configCopiada: 'Configuración copiada al portapapeles',
    regenerar: 'Regenerar token',
    regenerarTitulo: '¿Regenerar el token del servidor MCP?',
    regenerarTexto:
      'El token actual deja de valer al instante: los asistentes conectados tendrán que usar la configuración nueva.',
    regenerado: 'Token regenerado. Copie la configuración de nuevo.',
    errorCargar: (detalle: string) => `No se pudo leer el estado del servidor MCP: ${detalle}`,
    confirmacion: {
      titulo: 'Un asistente pide confirmación',
      herramienta: 'Herramienta',
      pendientes: (actual: number, total: number) => `${actual} de ${total}`,
      aprobar: 'Aprobar',
      rechazar: 'Rechazar',
      aprobada: 'Acción aprobada',
      rechazada: 'Acción rechazada',
      vencida: 'La solicitud ya no estaba pendiente.',
      descartadas: (n: number) =>
        n === 1
          ? 'y 1 más que no cupo (vencerá sola)'
          : `y ${n} más que no cupieron (vencerán solas)`,
      falloRespuesta: (detalle: string) =>
        `No se pudo enviar la respuesta; la solicitud sigue pendiente. ${detalle}`,
      si: 'Sí',
      no: 'No',
      campos: {
        motor: 'Motor',
        base: 'Base de datos',
        archivo: 'Archivo',
        sobrescribir: 'Sobrescribir',
        pid: 'PID',
        nombre: 'Proceso',
        proyecto: 'Proyecto',
        pasos: 'Pasos',
        cantidad: 'Volcados',
      } as Record<string, string>,
    },
  },
  captura: {
    copiarTexto: 'Copiar el texto de la captura (imagen a texto, en este equipo)',
    textoCopiado: (n: number) => `Texto copiado (${n} caracteres)`,
    textoSinMotor: 'La lectura de imágenes no está disponible.',
    textoSinIdioma:
      'Instale un idioma en Herramientas › Imagen a texto para poder leer el texto de la captura.',
    textoVacio: 'No se encontró texto en la captura.',
    errorTexto: 'No se pudo leer el texto de la captura.',
    grabacion: {
      errores: {
        permiso:
          'El sistema no dejó grabar. Conceda el permiso de grabación de pantalla (o de micrófono) y vuelva a intentarlo.',
        sin_fuente: 'La pantalla o la ventana elegida ya no está. Actualice la lista y elija otra.',
        codec: 'Este equipo no puede codificar vídeo WebM.',
        escritura: 'No se pudo escribir la grabación en el disco. Revise el espacio libre.',
        otro: 'La grabación se detuvo por un error. Lo grabado hasta ahí se conservó si fue posible.',
      },
      calidades: {
        baja: 'Baja',
        media: 'Media',
        alta: 'Alta',
      },
      ayuda:
        'Grabe la pantalla completa, una ventana o un área en un vídeo WebM o MP4. Todo ocurre en este equipo: nada se sube a ningún servicio. Nunca se graba sin que usted lo confirme.',
      noDisponible: 'Este equipo no permite grabar la pantalla ahora mismo.',
      queGrabar: 'Qué grabar',
      pantalla: 'Pantalla completa',
      ventana: 'Una ventana',
      area: 'Un área',
      actualizarLista: 'Actualizar la lista',
      sinPantallas: 'No se encontró ninguna pantalla.',
      sinVentanas: 'No hay ventanas abiertas que grabar.',
      elegirArea: 'Elegir el área…',
      otraArea: 'Elegir otra área…',
      areaAyuda: 'Arrastre sobre la pantalla para marcar el rectángulo que se grabará.',
      areaElegida: (ancho: number, alto: number) => `Área elegida: ${ancho}×${alto} px`,
      opciones: 'Opciones',
      audioSistema: 'Audio del sistema',
      audioSoloWindows: 'El audio del sistema solo se puede grabar en Windows.',
      microfono: 'Micrófono',
      microfonoDispositivo: 'Dispositivo de micrófono',
      microfonoPredeterminado: 'Predeterminado del sistema',
      buscarMicrofonos: 'Buscar micrófonos',
      microfonoAyuda:
        'Buscar micrófonos usa el micrófono un instante para leer sus nombres; no se graba nada.',
      fps: 'Cuadros por segundo',
      calidad: 'Calidad',
      cuentaAtras: 'Cuenta atrás de 3 segundos',
      excluirWolf: 'Ocultar WolfCore de la grabación',
      excluirAyuda:
        'Las ventanas de WolfCore (y el indicador flotante) no saldrán en el vídeo. Usted las sigue viendo.',
      atajoDetener: 'Atajo para detener',
      pulseAtajo: 'Pulse las teclas…',
      cambiar: 'Cambiar',
      atajoAyuda: 'El atajo solo está registrado mientras se graba; al terminar se libera.',
      topeDuracion: 'Duración máxima',
      minutos: 'min',
      topeTamano: 'Tamaño máximo',
      privacidad:
        'Se grabará todo lo que aparezca en la pantalla elegida, incluidas contraseñas, mensajes y notificaciones. Cierre lo que no quiera mostrar antes de empezar.',
      iniciar: 'Iniciar grabación…',
      formatoNota:
        'Se guarda en WebM (VP9 o VP8 con audio Opus). Convertirlo a MP4 necesita ffmpeg, que todavía no está en el catálogo de WolfCore Dev; por eso no se convierte ni se descarga nada.',
      alternativaTitulo: 'Alternativa: la grabadora de su sistema',
      confirmarTitulo: '¿Empezar a grabar?',
      confirmarTexto:
        'Revise lo que se va a grabar. Solo empezará cuando usted pulse «Empezar a grabar».',
      si: 'Sí',
      no: 'No',
      confirmarDetener: 'Cómo detener',
      confirmarDetenerValor: (atajo: string) => `Botón Detener del indicador o ${atajo}`,
      confirmarLimite: 'Se detiene sola al llegar a',
      confirmarLimiteValor: (minutos: number, mb: number) => `${minutos} min o ${mb} MB`,
      empezar: 'Empezar a grabar',
      cancelar: 'Cancelar',
      enCursoTitulo: 'Grabación en curso',
      grabando: 'Grabando',
      enPausa: 'En pausa',
      guardando: 'Guardando…',
      preparando: 'Preparando…',
      pausar: 'Pausar',
      reanudar: 'Reanudar',
      detener: 'Detener',
      cercaDuracion: 'Está por llegar al límite de duración: se detendrá sola.',
      cercaTamano: 'Está por llegar al límite de tamaño: se detendrá sola.',
      atajoEnCurso: (atajo: string) => `Atajo para detener: ${atajo}`,
      atajoOcupado: 'Otro programa usa el atajo; use el botón Detener.',
      terminadaTitulo: 'Grabación terminada',
      recuperadaTitulo: 'Grabación recuperada de la sesión anterior',
      guardadaEn: 'Guardada en',
      sinGuardar: 'Todavía no está guardada: está en una carpeta temporal.',
      verVista: 'Ver la vista previa',
      guardar: 'Guardar como…',
      descartar: 'Descartar',
      nueva: 'Nueva grabación',
    },
    guiaArea: 'Arrastre para elegir el área que se grabará. Esc cancela.',
    guiaTexto: 'Arrastre para elegir el área cuyo texto quiere leer. Esc cancela.',
    errorArea: 'Esa área es demasiado pequeña. Elija otra.',
    realce: {
      titulo: 'Realce del texto',
      ninguno: 'Sin realce',
      contorno: 'Contorno',
      sombra: 'Sombra',
    },
    barra: 'Herramientas de dibujo',
    herramientas: {
      recuadro: 'Recuadro',
      flecha: 'Flecha',
      linea: 'Línea',
      resaltador: 'Resaltador',
      texto: 'Texto',
      pixelar: 'Pixelar',
      pixelarAyuda: 'Pixelar (no es seguro para datos sensibles: use Ocultar)',
      ocultar: 'Ocultar',
      ocultarAyuda: 'Ocultar con un relleno sólido (recomendado para datos sensibles)',
    },
    deshacer: 'Deshacer',
    rehacer: 'Rehacer',
    copiar: 'Copiar',
    copiarAyuda:
      'Copiar al portapapeles. El portapapeles de Windows puede guardarlo en su historial o sincronizarlo con otros equipos.',
    guardar: 'Guardar…',
    alConversor: 'Enviar al conversor de imágenes',
    cerrar: 'Cancelar (Esc)',
    nuevaSeleccion: 'Nueva selección',
    color: 'Color',
    grosor: 'Grosor',
    formato: 'Formato',
    cargando: 'Preparando la captura…',
    guiaRegion: 'Arrastre para elegir la zona. Esc cancela.',
    guiaVentana: 'Elija la ventana que quiere capturar. Esc cancela.',
    sinVentanas: 'No hay ventanas que se puedan capturar.',
    textoPlaceholder: 'Escriba y pulse Intro',
    copiada: 'Copiada al portapapeles',
    guardada: (archivo: string) => `Guardada en ${archivo}`,
    errorCargar: 'No se pudo abrir la captura.',
    errorCopiar: 'No se pudo copiar la imagen.',
    errorGuardar: 'No se pudo guardar la imagen.',
    errorConversor: 'No se pudo enviar la imagen al conversor.',
    errorVentana: 'No se pudo capturar esa ventana.',
    dimensiones: (ancho: number, alto: number) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `Se capturará TODA la pantalla en ${segundos} s, con todo lo que se vea en ese momento (también otros programas).`,
      pestanas: 'Captura o grabación',
      pestanaCaptura: 'Captura',
      pestanaGrabacion: 'Grabación',
      ayuda:
        'Todo ocurre en este equipo: la captura no se sube a ningún servicio y no se guarda en disco hasta que usted la guarda. Las ventanas de WolfCore Dev se ocultan un instante para no salir en la imagen.',
      region: 'Región',
      regionAyuda: 'Arrastre sobre la pantalla para elegir la zona.',
      ventana: 'Ventana',
      ventanaAyuda: 'Elija una de las ventanas abiertas.',
      pantalla: 'Pantalla completa',
      pantallaAyuda: 'La pantalla donde está el cursor.',
      atajoActivo: (atajo: string) => `Atajo global activo: ${atajo} (región).`,
      atajoInactivo: 'No hay atajo global. Se activa en Ajustes.',
      noDisponible: 'La captura de pantalla no está disponible en este equipo.',
      permisoDenegado:
        'Falta el permiso de grabación de pantalla. Actívelo para WolfCore Dev en los ajustes del sistema.',
      ocupada: 'Ya hay una captura en curso.',
    },
    ajustes: {
      titulo: 'Captura de pantalla',
      descripcion:
        'Región, ventana o pantalla completa con un editor rápido. Es 100 % local: nada se sube ni se guarda hasta que usted lo decide.',
      activar: 'Atajo global',
      activarAyuda:
        'Desactivado por defecto. Al activarlo se registra solo si ningún otro programa lo usa, y se libera al cerrar WolfCore Dev.',
      atajo: 'Combinación',
      grabar: 'Cambiar',
      grabando: 'Pulse la combinación…',
      grabandoAyuda:
        'Use Ctrl o Super con otro modificador (por ejemplo Ctrl+Alt+Mayús) y una letra, un número o una tecla F. Evite los atajos comunes como Ctrl+C.',
      formato: 'Formato al guardar',
      activado: (atajo: string) => `Atajo ${atajo} activado.`,
      desactivado: 'Atajo desactivado.',
      ocupado: (atajo: string) =>
        `El atajo ${atajo} ya lo usa otro programa y no se cambió nada. Pruebe con otra combinación.`,
      ocupadoInicio:
        'El atajo guardado ya lo usa otro programa y no se registró. Elija otra combinación.',
      sinPermiso:
        'En macOS hace falta el permiso de grabación de pantalla; se le pedirá la primera vez que capture.',
      formatoGuardado: 'Formato guardado.',
    },
  },

  herramientas: {
    analizadorUrl: {
      copiarConClave: 'Copiar (incluye la contraseña)',
      copiarSinClave: 'Copiar sin contraseña',
      avisoSinTls:
        'Usa un esquema sin cifrado (http, ws o ftp): lo que viaje por la red puede leerse y modificarse.',
      avisoCredenciales:
        'La URL trae usuario o contraseña. No la comparta ni la deje en lugares visibles: quien la vea puede usarlas.',
      avisoHomografo:
        'El nombre mezcla alfabetos o usa letras que imitan a las latinas ({etiquetas}): podría ser un homógrafo que imita a otro sitio.',
      avisoRastreo: 'Parece un enlace de rastreo: {claves}.',
      avisoEsquema: 'No traía esquema: se asumió https://.',
      quitarRastreo: 'Quitar rastreo',
      resultado: 'URL resultante',
      componente: 'Codificar o decodificar un componente',
      componenteAyuda:
        'Útil para un valor de parámetro o un segmento de la ruta (codificación porcentual: espacio = %20).',
      codificar: 'Codificar',
      decodificar: 'Decodificar',
      decodificarMal: 'No es una secuencia % válida: no se puede decodificar.',
      ayuda:
        'Pegue una URL para verla por partes, editar sus parámetros y detectar rastreo o enlaces sospechosos. Todo se hace en este equipo: no se envía ninguna petición de red.',
      entrada: 'URL a analizar',
      limpiar: 'Limpiar',
      invalida: 'Eso no parece una URL válida.',
      larga: 'La URL es demasiado larga (máximo {maximo} caracteres).',
      esquema: 'Esquema',
      usuario: 'Usuario',
      clave: 'Contraseña',
      host: 'Servidor (host)',
      hostUnicode: 'En Unicode',
      puerto: 'Puerto',
      puertoDefecto: '{puerto} (el del esquema)',
      ninguno: '(ninguno)',
      ruta: 'Ruta',
      segmentos: 'Segmentos (decodificados)',
      fragmento: 'Fragmento',
      parametros: 'Parámetros de consulta',
      colClave: 'Clave',
      colValor: 'Valor',
      anadir: 'Añadir parámetro',
      quitar: 'Quitar el parámetro {clave}',
    },
    areaJuego: {
      abrirArchivo: 'Abrir archivo…',
      guardarArchivo: 'Guardar como…',
      guardado: 'Guardado en {archivo}.',
      salida: 'Salida estándar',
      salidaError: 'Salida de error',
      sinSalida: '(vacía)',
      truncada: 'Se recortó a {tope}: hay más salida de la que se muestra.',
      codigoSalida: 'Código de salida',
      tiempo: 'Tiempo',
      finPlazo: 'Se cortó al pasar el plazo de {segundos} s.',
      finDetenido: 'Se detuvo antes de terminar.',
      senal: 'Terminó por la señal {senal}.',
      vacio: 'Escriba algo de código para ejecutar.',
      editorAria: 'Código del fragmento',
      ayuda:
        'Escriba un fragmento, elija el lenguaje y pulse Ejecutar. Sirve para practicar y probar lo que sabe, sin crear un proyecto.',
      aviso:
        'El código se ejecuta en SU equipo, con sus permisos: puede leer, cambiar o borrar sus archivos y usar la red. No es un entorno aislado (no es un sandbox). Ejecute solo código que entienda.',
      nota: 'Cada ejecución usa una carpeta temporal propia que se borra al terminar, un entorno mínimo (sin variables ni claves de WolfCore Dev) y corre un solo fragmento a la vez.',
      lenguaje: 'Lenguaje',
      version: 'Versión',
      predeterminada: '{version} (predeterminada)',
      sinRuntime: 'No hay ninguna versión de {lenguaje} instalada.',
      irVersiones: 'Ir a Versiones',
      ejecutar: 'Ejecutar',
      ejecutando: 'Ejecutando…',
      detener: 'Detener',
      atajo: 'Ctrl+Intro para ejecutar',
      plazo: 'Plazo (segundos)',
      entrada: 'Entrada estándar (opcional)',
      entradaAyuda: 'Texto que el programa recibe por la entrada estándar.',
      ejemplo: 'Ejemplo',
      ejemploHola: 'Hola mundo',
      ejemploBucle: 'Bucle',
      ejemploFuncion: 'Función',
      modos: 'Modo del área de juego',
      modoEditor: 'Editor',
      modoRetos: 'Retos',
      retos: {
        titulo: 'Retos de aprendizaje',
        intro:
          'Preguntas cortas para practicar: elija la respuesta y lea la explicación. No se ejecuta nada ni se usa internet.',
        lenguaje: 'Lenguaje',
        nivel: 'Nivel',
        niveles: {
          todos: 'Todos',
          facil: 'Fácil',
          medio: 'Medio',
          dificil: 'Difícil',
        },
        tipos: {
          imprime: '¿Qué imprime?',
          completa: 'Complete el hueco (___)',
          error: '¿En qué línea está el error?',
          orden: 'Elija la orden correcta',
        },
        puntos: 'Puntos',
        racha: 'Racha',
        aciertos: 'Aciertos',
        record: 'Récord',
        recordValor: (puntos: number, racha: number) => `${puntos} pts · racha ${racha}`,
        progreso: (n: number, total: number) => `Reto ${n} de ${total}`,
        tabla: (nombre: string) => `Tabla ${nombre}`,
        debeImprimir: 'Debe imprimir:',
        linea: (numero: string) => `Línea ${numero}`,
        sinFilas: '(ninguna fila)',
        correcto: (puntos: number) => `¡Correcto! +${puntos} puntos`,
        incorrecto: (respuesta: string) => `No es esa. La respuesta correcta es: ${respuesta}`,
        siguiente: 'Siguiente reto',
        terminado: (n: number, total: number, puntos: number) =>
          `Terminó esta tanda: ${n} de ${total} aciertos y ${puntos} puntos.`,
        otraVez: 'Jugar otra vez',
        nota: 'El récord se guarda solo en este equipo. Las explicaciones están en español y en inglés.',
      },
    },
    vozATexto: {
      ayuda:
        'Transcriba un audio o su propia voz con whisper.cpp. Todo ocurre en este equipo: el audio y el texto no salen de aquí.',
      avisoTiempo:
        'Sin una tarjeta gráfica compatible, la transcripción usa el procesador y puede tardar varias veces la duración del audio, sobre todo con el modelo pequeño. El modelo mínimo es mucho más rápido, pero se equivoca más.',
      fuente: 'Audio a transcribir',
      zona: 'Suelte o elija un archivo de audio',
      formatos:
        'Formatos admitidos: {formatos}. M4A, AAC y vídeo habría que convertirlos antes: esta versión no incluye un conversor de audio.',
      elegir: 'Elegir audio…',
      cambiar: 'Cambiar…',
      indicador: '● GRABANDO: el micrófono está encendido',
      grabacionLista: 'Grabación lista ({t}). Pulse «Transcribir».',
      sinMicrofono:
        'No se pudo usar el micrófono. Compruebe que Windows permite el acceso en Configuración › Privacidad › Micrófono y que hay uno conectado.',
      muyCorta: 'La grabación es demasiado corta: mantenga pulsado el botón mientras habla.',
      modelo: 'Modelo',
      idioma: 'Idioma del audio',
      automatico: 'Detectar automáticamente',
      sinMotor: 'Para transcribir, instale primero el programa y al menos un modelo.',
      transcribir: 'Transcribir',
      transcribiendo: 'Transcribiendo…',
      resultado: 'Texto transcrito (puede corregirlo)',
      vacio: 'No se detectó voz en el audio.',
      info: 'Tardó {segundos} s',
      detectado: 'Idioma detectado: {idioma}',
      copiar: 'Copiar',
      copiado: 'Texto copiado.',
      guardarTxt: 'Guardar como .txt…',
      guardarSrt: 'Guardar subtítulos .srt…',
      guardado: 'Guardado en {ruta}.',
      motorTitulo: 'Programa whisper.cpp',
      motorBloqueado:
        'Este programa no tiene una huella oficial que se pueda comprobar y por eso no se instala.',
      modelosTitulo: 'Modelos: instale al menos uno',
      modelosAyuda:
        'El modelo mínimo es el más rápido y el que más se equivoca; el pequeño es más preciso, pero pesa más y tarda más. Cada modelo se descarga solo si usted lo pide.',
      primeroPrograma: 'Instale primero el programa whisper.cpp para poder usar los modelos.',
      descripciones: {
        tiny: 'Mínimo: el más rápido, para notas cortas y equipos modestos.',
        base: 'Base: equilibrio entre velocidad y precisión para el día a día.',
        small: 'Pequeño: más preciso, para dictados largos y varios idiomas.',
        'medium-q5_0': 'Mediano: muy preciso con menos memoria (comprimido).',
        'large-v3-turbo-q5_0':
          'Turbo comprimido: casi la precisión de un modelo grande; para equipos con 16 GB de RAM o más.',
        'large-v3-turbo': 'Turbo completo: la máxima precisión; pesa mucho y pide más memoria.',
      },
      niveles: {
        rapido: 'Rápido',
        equilibrado: 'Equilibrado',
        preciso: 'Preciso',
        muyPreciso: 'Muy preciso',
      },
      recomendado: 'Recomendado para este equipo',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: 'Mínimo (tiny)',
        base: 'Base',
        small: 'Pequeño (small)',
      },
      empezarGrabar: 'Pulsar para grabar',
      detenerGrabar: 'Detener',
      tope: 'máximo {m} min; Esc también detiene',
      privacidad:
        'El micrófono solo se usa entre «Pulsar para grabar» y «Detener» (o la tecla Esc). La grabación queda en la memoria de la ventana: no se guarda ni sale del equipo.',
    },
    textoAVoz: {
      ayuda:
        'Convierta texto en voz con voces neuronales (Kokoro y Piper, que ejecuta sherpa-onnx). Todo ocurre en este equipo: el texto no sale de aquí.',
      voz: 'Voz',
      sinVoz: 'Instale una voz, más abajo, para empezar.',
      texto: 'Texto',
      placeholder: 'Escriba o pegue el texto que quiere escuchar…',
      contador: '{n} de {max} caracteres',
      velocidad: 'Velocidad: {v}×',
      escuchar: 'Escuchar',
      generando: 'Generando…',
      detener: 'Detener',
      guardarWav: 'Guardar como .wav…',
      guardado: 'Guardado en {ruta}.',
      duracion: 'Audio de {segundos} s',
      noSuena: 'No se pudo reproducir el audio en esta ventana.',
      motorTitulo: 'Programa de voz (sherpa-onnx)',
      vocesTitulo: 'Voces: instale al menos una',
      vocesAyuda:
        'Kokoro suena más natural; las voces de Piper pesan menos. Cada voz se descarga solo si usted lo pide.',
      calidad: 'Calidad {q}',
      probar: 'Probar voz',
      primeroPrograma:
        'Instale primero el programa de voz (sherpa-onnx) para poder usar las voces.',
      calidades: {
        x_low: 'muy baja',
        low: 'baja',
        medium: 'media',
        high: 'alta',
      },
    },
    imagenATexto: {
      capturar: 'Capturar un área de la pantalla',
      capturaPermiso: 'Falta el permiso para capturar la pantalla.',
      capturaOcupada: 'Ya hay una captura abierta.',
      capturaNoDisponible: 'No se pudo abrir la captura de pantalla.',
      modo: 'Qué hay en la imagen',
      modos: {
        texto: 'Texto',
        codigo: 'Código o serial',
        tabla: 'Tabla o columnas',
        linea: 'Una línea',
      },
      modosAyuda: {
        texto: 'Párrafos, documentos y capturas de pantalla.',
        codigo:
          'Claves de producto, números de serie y códigos: sin diccionario y solo con los caracteres permitidos.',
        tabla: 'Conserva las columnas alineadas con espacios.',
        linea: 'Una sola línea de texto, como un título o un campo.',
      },
      listaBlanca: 'Caracteres permitidos',
      listaBlancaAyuda:
        'Rangos como A-Z o 0-9 y caracteres sueltos; un guion al final es un guion.',
      patron: 'Qué se espera',
      patrones: {
        alfanumerico: 'Letras y números',
        digitos: 'Solo números',
        letras: 'Solo letras',
      },
      corregir: 'Corregir confusiones típicas (0/O, 1/I/l, 5/S, 8/B)',
      corregido: 'confusiones típicas corregidas',
      preprocesar: 'Mejorar la imagen antes de leer',
      preprocesarAyuda:
        'Amplía el texto pequeño, endereza la imagen, quita el ruido y convierte el texto claro sobre fondo oscuro.',
      verProcesada: 'Ver imagen procesada',
      ocultarProcesada: 'Ocultar imagen procesada',
      preparando: 'Preparando la imagen…',
      procesado: {
        escala: 'ampliada ×{n}',
        sinEscala: 'tamaño original',
        invertida: 'colores invertidos',
        girada: 'enderezada {grados}°',
        sinRuido: 'sin ruido',
        noDisponible: 'Esta imagen no se puede mejorar (es demasiado grande): se leerá tal cual.',
      },
      codigos: 'Leer también códigos QR y de barras',
      copiarAuto: 'Copiar el texto al portapapeles al terminar',
      copiadoAuto: 'Texto leído y copiado al portapapeles.',
      dudosas: 'Resaltar las palabras dudosas ({n})',
      resaltar: 'Texto con las palabras dudosas resaltadas',
      confianzaPalabra: 'Confianza: {confianza} %',
      codigosTitulo: 'Códigos leídos',
      enlacesTitulo: 'Enlaces y contactos encontrados',
      tipos: {
        url: 'Enlace',
        correo: 'Correo',
        telefono: 'Teléfono',
      },
      abrir: 'Abrir',
      historial: 'Últimas lecturas',
      historialAyuda:
        'Solo en la memoria de esta sesión: no se guarda en disco y se borra al cerrar la app.',
      borrarHistorial: 'Borrar historial',
      restaurar: 'Ver y copiar',
      atajo: 'Atajo global «capturar y leer»',
      atajoAyuda:
        'Con {atajo} elige un área de la pantalla desde cualquier programa y su texto se lee aquí. Solo se registra si lo activa.',
      atajoOcupado: 'Otro programa ya usa {atajo}: no se activó.',
      atajoActivado: 'Atajo activado.',
      atajoDesactivado: 'Atajo desactivado.',
      ayuda:
        'Lea el texto de una imagen o de una captura con Tesseract. Todo ocurre en este equipo: la imagen no sale de aquí.',
      zona: 'Suelte, elija o pegue una imagen (Ctrl+V)',
      elegir: 'Elegir imagen…',
      cambiar: 'Cambiar…',
      pegar: 'Pegar del portapapeles',
      sinImagenPortapapeles: 'No hay una imagen en el portapapeles.',
      nombrePegada: 'Imagen pegada',
      nombreCaptura: 'Captura de pantalla',
      idiomas: 'Idiomas del texto (hasta tres)',
      sinIdiomas: 'Instale al menos un idioma (en «Datos de idioma», arriba) para poder leer.',
      leer: 'Leer texto',
      leyendo: 'Leyendo…',
      cancelar: 'Cancelar',
      consejo:
        'Se lee mejor el texto nítido, recto y con buen contraste; las fotos torcidas o borrosas fallan más.',
      resultado: 'Texto leído (puede corregirlo)',
      vacio: 'No se encontró texto en la imagen.',
      info: 'Confianza media: {confianza} % · {segundos} s',
      copiar: 'Copiar',
      copiado: 'Texto copiado.',
      guardar: 'Guardar como .txt…',
      guardado: 'Guardado en {ruta}.',
      datosTitulo: 'Datos de idioma (instale al menos uno)',
      datosAyuda:
        'Cada idioma es una descarga pequeña y opcional, comprobada con la huella que publica su fuente oficial. Nada se descarga si no lo pide.',
    },
    motoresLocales: {
      instalar: 'Instalar',
      quitar: 'Quitar',
      instalado: 'Instalado',
      instaladoVersion: 'Instalado (versión {version})',
      bloqueado: 'Bloqueado: sin huella oficial',
      preparando: 'Preparando…',
      descargando: 'Descargando y verificando… {pct} %',
      cancelar: 'Cancelar descarga',
      confirmarTitulo: 'Descargar {nombre}',
      confirmarTexto:
        'Se descargarán {tam} desde la fuente oficial y se comprobarán con su huella antes de instalarlos. Es opcional: no se descarga nada más y nada de lo que haga después sale de su equipo.',
      confirmarSi: 'Descargar',
      quitarTitulo: 'Quitar {nombre}',
      quitarTexto: 'Se borrará de este equipo. Podrá volver a instalarlo cuando quiera.',
      quitarSi: 'Quitar',
      listo: '{nombre} instalado.',
      quitado: '{nombre} quitado.',
    },
    promptWsl: {
      titulo: 'En WSL (Linux dentro de Windows)',
      intro: p12Es.wsl.intro,
      sinWsl:
        'WSL todavía no está listo en este equipo: prepárelo primero con la herramienta «WSL».',
      sinDistros: 'WSL no tiene ninguna distribución instalada todavía.',
      distro: 'Distribución',
      programa: 'Programa',
      usuario: 'Usuario de Linux',
      porDefecto: 'predeterminada',
      necesarios: 'Programas necesarios',
      hay: 'Hay',
      falta: 'Falta',
      faltan: (l: string) =>
        `Faltan en la distribución: ${l}. Instálelos en una terminal de WSL (piden su contraseña de Linux) y vuelva aquí:`,
      instalado: (n: string) => `${n} está instalado para este usuario.`,
      noInstalado: (n: string) => `${n} no está instalado para este usuario.`,
      comandoOficial: 'Comando oficial que se ejecutará dentro de la distribución:',
      aplicar: 'Aplicar en WSL',
      confirmarTitulo: (n: string, d: string) => `Instalar ${n} en ${d}`,
      confirmarTexto:
        'Se ejecutará el instalador oficial de arriba dentro de la distribución, sin permisos de administrador. Descarga el programa desde GitHub y, si ya tiene un archivo de configuración del shell, el propio instalador guarda una copia antes de crear el nuevo. Puede tardar un par de minutos.',
      confirmarSi: 'Sí, instalar',
      instalando: 'Instalando… (puede tardar unos minutos)',
      instaladoOk: 'Instalado. Ya puede elegir un tema.',
      yaEstaba: 'Ya estaba instalado.',
      temas: 'Tema',
      sinTemas: 'Los temas aparecen cuando el programa está instalado.',
      temaAyuda: 'Algunos temas (agnoster, por ejemplo) necesitan una Nerd Font en la terminal.',
      elegirTema: 'Elija un tema',
      temaEnUso: (n: string) => `Tema en uso: ${n}`,
      quitar: 'Quitar el tema',
      abrirTerminal: 'Abrir terminal nueva en esta distribución',
      sinUsuarios: 'No se encontró ningún usuario en /home de esta distribución.',
    },
    fuenteTerm: {
      titulo: 'Usar la fuente en sus terminales',
      ayuda:
        'Las terminales no cambian de fuente solas. Aquí se la pone a Windows Terminal y a VS Code cambiando una sola clave de su configuración; lo demás no se toca.',
      fuente: 'Fuente a usar',
      sinFuentes: 'Instale primero una Nerd Font en la lista de arriba.',
      sinArchivo:
        'No se encontró su configuración (el programa no está instalado o nunca se abrió).',
      noEditable:
        'Ese archivo no se puede editar con seguridad (¿una coma o una llave rota?). No se escribe nada: revíselo a mano.',
      actual: (f: string) => `Fuente actual: ${f}`,
      sinFuente: 'Sin fuente definida',
      usar: (n: string) => `Usar en ${n}`,
      propias: (n: number) => `Perfiles con su propia fuente: ${n}. Esos no tomarán el cambio.`,
      yaUsa: 'Ya usa esta fuente.',
      notaVsCode: 'En VS Code la fuente nueva va primero y las que tenía quedan de respaldo.',
    },
    temasOmp: {
      titulo: 'Tema',
      ayuda:
        'Elija un tema oficial de Oh My Posh. La vista previa es aproximada: los iconos reales los dibuja su fuente Nerd Font.',
      buscar: 'Buscar un tema',
      porOmision: 'Tema por omisión',
      enUso: (n: string) => `Tema en uso en este perfil: ${n}`,
      elegido: (n: string) => `Tema elegido: ${n}`,
      sinResultados: 'Ningún tema coincide.',
      faltan:
        'Los temas oficiales aún no se han descargado (unos 150 KB del mismo lanzamiento oficial, con su huella comprobada).',
      descargar: 'Descargar los temas',
      descargando: 'Descargando…',
      alterados:
        'Los temas descargados cambiaron desde que se bajaron, así que no se usan. Vuelva a descargarlos.',
      descargados: 'Temas descargados.',
      siguiente:
        'Después de elegir un tema, pulse «Vista previa del perfil» para ver exactamente qué se escribirá.',
      lista: 'Temas disponibles',
      aproximada: 'Vista aproximada',
      sinPrograma: 'Instale primero Oh My Posh para elegir un tema.',
    },
    archivoAjeno: {
      vistaPrevia: 'Vista previa del cambio',
      leyenda:
        'Las líneas con − se quitan y las que llevan + se agregan; todo lo demás queda igual.',
      sinCambios: 'Ya está así: no hay nada que cambiar.',
      escribir: 'Escribir el cambio',
      deshacer: 'Deshacer',
      deshacerAviso: (c: string) =>
        `Vuelve TODO el archivo a su última copia (${c}): lo que haya cambiado después también se revierte, como muestra la vista previa.`,
      volverCopia: 'Volver a la copia',
      hecho: 'Listo.',
      hechoCopia: (c: string) => `Listo. Copia de seguridad: ${c}`,
      hechoDeshacer: 'Listo: el archivo volvió a su última copia.',
      nuevaTerminal:
        'Abra una terminal nueva para ver el cambio: las que ya están abiertas no lo toman.',
      abrirNueva: 'Abrir terminal nueva',
      archivo: 'Archivo',
      diffEtiqueta: 'Diferencias del archivo',
    },
    descomprimir: {
      estados: {
        enlace: 'no se crea (enlace)',
        especial: 'no se crea (especial)',
        cifrada: 'con contraseña',
        metodo: 'método no admitido',
        ruta: 'ruta peligrosa',
        duplicada: 'nombre repetido',
      },
      bloqueos: {
        ruta: 'El archivo trae rutas peligrosas (absolutas, con «..», de red, nombres reservados de Windows o flujos «:»). Está manipulado: no se extraerá nada.',
        duplicada:
          'Hay nombres repetidos (sin distinguir mayúsculas): sirve para pisar archivos al extraer. No se extraerá nada.',
        cifrada: 'Trae archivos protegidos con contraseña, que esta herramienta no puede abrir.',
        metodo: 'Usa un método de compresión que esta herramienta no admite.',
        entradas: 'Tiene más entradas que el tope configurado (Avanzado).',
        bytes: 'Descomprimido pesaría más que el tope configurado (Avanzado).',
        proporcion:
          'La proporción descomprimido/comprimido es sospechosa: parece una bomba de compresión.',
      },
      ayuda:
        'Elija un archivo comprimido (ZIP, 7z, RAR, tar.gz, tar.bz2 o tar.xz) o suéltelo aquí. Antes de extraer se ve todo su contenido con tamaños. Nada se escribe fuera de la carpeta de destino y nada se pisa sin su confirmación.',
      zona: 'Suelte aquí el archivo comprimido',
      elegir: 'Elegir archivo…',
      cambiar: 'Cambiar…',
      destino: 'Destino',
      destinoNueva: 'Carpeta nueva junto al archivo: {nombre}',
      elegirCarpeta: 'Elegir otra carpeta…',
      usarNueva: 'Usar carpeta nueva',
      contenido: 'Contenido',
      resumen: '{archivos} archivos y {carpetas} carpetas',
      omitidos: 'Enlaces simbólicos o archivos especiales que no se crearán: {n}.',
      colNombre: 'Nombre',
      colTam: 'Tamaño',
      mas: 'Y {n} más que no se muestran.',
      pisaTitulo: 'Se sobrescribirían {n} archivos',
      pisaTexto:
        'Estos archivos ya existen en la carpeta de destino y el archivo comprimido trae otros con el mismo nombre.',
      pisaConfirmar: 'Sí, sobrescribir esos {n} archivos',
      avanzado: 'Avanzado: topes de seguridad',
      limitesAyuda:
        'Protegen de «bombas» de compresión: un archivo pequeño que ocupa gigas al abrirlo. Suba los valores solo si confía en el archivo.',
      limiteMb: 'Tamaño total máximo (MB)',
      limiteEntradas: 'Máximo de entradas',
      limiteProporcion: 'Proporción máxima (descomprimido / comprimido)',
      extraer: 'Extraer',
      extrayendo: 'Extrayendo…',
      cancelar: 'Cancelar',
      progreso: '{hechos} de {total} archivos · {bytes}',
      listo: 'Extraído en {ruta}: {archivos} archivos ({bytes}).',
      cancelado: 'Cancelado. Lo ya extraído quedó en {ruta} ({archivos} archivos, {bytes}).',
      formatos:
        'Se abren ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 y tar.xz. Los ZIP los lee la propia aplicación; los demás, el programa «tar» que trae Windows (en versiones antiguas de Windows 10 puede no leer 7z ni RAR: si es su caso, se le avisa).',
      contrasena:
        'Los archivos con contraseña no se pueden abrir aquí. Quite la contraseña con el programa que los creó.',
    },
    registroPasos: {
      titulo: 'Qué se ejecutó',
      ok: 'Bien',
      fallo: 'Falló',
      noEjecutado: 'No se ejecutó',
      desconocido: 'Se desconoce',
    },
    promptTerminal: {
      intro:
        'Un «prompt» es la línea donde escribe sus comandos. Con Oh My Posh, Oh My Zsh u Oh My Bash se ve con colores, iconos y datos de Git. Elija su sistema y siga los pasos: los comandos son los oficiales y usted los pega en su terminal. En Windows también puede hacerlo desde WolfCore Dev, con vista previa y confirmación.',
      sistema: 'Su sistema',
      detectar: 'Detectar mi sistema',
      detectarAyuda:
        'Detecta el sistema operativo de este equipo, el que está usando ahora, y lo elige por usted.',
      detectado: (n: string) => `Sistema detectado: ${n}`,
      esteEquipo: 'Este equipo',
      notaWsl:
        'Si usa WSL, elija «Linux» y siga los pasos dentro de su distribución (por ejemplo, Ubuntu).',
      shell: 'Su shell',
      shellAyuda:
        '¿No sabe cuál usa? Ejecute «echo $SHELL» en su terminal: la respuesta termina en zsh o en bash.',
      hacerloAqui: 'Hacerlo desde WolfCore Dev',
      hacerloMano: 'Paso a paso con comandos',
      requisitosTitulo: '1. Compruebe lo necesario',
      reqWin:
        'Necesita winget, que viene con Windows 10 y 11 actualizados. Para comprobarlo, ejecute:',
      reqMac:
        'Necesita Zsh y Git. En macOS ya vienen incluidos (Git se instala con las herramientas de línea de comandos de Xcode). Compruébelo con:',
      reqZshLinux:
        'Necesita Zsh, Git, curl y unzip. Instálelos con la línea de su distribución (apt: Debian y Ubuntu; dnf: Fedora):',
      reqBash:
        'Necesita Bash 4 o superior, Git, curl y unzip. Compruebe la versión y, si falta algo, instálelo con la línea de su distribución (apt: Debian y Ubuntu; dnf: Fedora):',
      instalarTitulo: '2. Instálelo',
      instWin: 'Instale Oh My Posh con winget, el instalador oficial de Windows:',
      instZsh:
        'Ejecute el instalador oficial de Oh My Zsh. Descarga y ejecuta un script del proyecto y guarda una copia de su .zshrc actual. Si prefiere revisarlo antes, léalo en la página oficial.',
      instBash:
        'Ejecute el instalador oficial de Oh My Bash. Descarga y ejecuta un script del proyecto y guarda una copia de su .bashrc actual. Si prefiere revisarlo antes, léalo en la página oficial.',
      fuenteTitulo: '3. Instale una fuente Nerd Font',
      fuenteTexto:
        'Los iconos del prompt necesitan una fuente Nerd Font, por ejemplo Meslo. Sin ella verá cuadros en lugar de iconos. Después de instalarla, elíjala en la configuración de su terminal.',
      fuenteWin: 'En Windows, con Oh My Posh ya instalado (sin administrador):',
      fuenteMac: 'En macOS, con Homebrew:',
      fuenteLinux:
        'En Linux, descargue Meslo del proyecto Nerd Fonts, instálela solo para su usuario y actualice la caché de fuentes:',
      activarTitulo: '4. Actívelo y elija un tema',
      actWin:
        'Abra su perfil de PowerShell, añada esta línea al final, guarde y abra una terminal nueva:',
      actZsh:
        'Abra «~/.zshrc», cambie la línea ZSH_THEME por la del tema que prefiera (los temas están en la página oficial) y abra una terminal nueva:',
      actBash:
        'Abra «~/.bashrc», cambie la línea OSH_THEME por la del tema que prefiera (los temas están en la página oficial) y abra una terminal nueva:',
      volverTitulo: '5. Cómo volver atrás',
      volWin:
        'Quite la línea de oh-my-posh de su perfil (o use «Quitar el bloque» en el panel de arriba) y, si quiere, desinstálelo:',
      volZsh:
        'Este comando quita Oh My Zsh y restaura su .zshrc anterior. Abra una terminal nueva después:',
      volBash:
        'Este comando quita Oh My Bash y restaura su .bashrc anterior. Abra una terminal nueva después:',
      volShell: 'Si el instalador cambió su shell a Zsh y quiere volver a Bash:',
      oficial: 'Páginas oficiales',
      aviso:
        'Los comandos de la guía se ejecutan en su terminal, no en WolfCore Dev: léalos antes de pegarlos, porque algunos descargan y ejecutan un script del proyecto oficial. Los botones de WolfCore Dev (solo en Windows) escriben siempre con vista previa y su confirmación.',
      pasoFuente: '1. Fuente (Nerd Font)',
      pasoTema: '2. Tema de Oh My Posh',
      pasoApariencia: '3. Apariencia de Windows Terminal',
    },
    fuentesNerd: {
      titulo: 'Elegir una Nerd Font',
      ayuda:
        'Se descarga del release oficial de Nerd Fonts, se verifica su huella SHA-256 y se instala solo para su usuario (sin administrador). Después, elíjala en la configuración de su terminal o de su editor.',
      vistaPrevia: 'Vista previa',
      sinVistaPrevia:
        'La vista previa real aparece al instalarla; mientras tanto se muestra con la fuente monoespaciada del sistema.',
      instalada: 'Instalada',
      delSistema: 'Instalada en el sistema',
      noInstalada: 'No instalada',
      instalar: 'Instalar',
      instalando: 'Descargando e instalando…',
      quitar: 'Quitar',
      quitarTitulo: (nombre: string) => `¿Quitar ${nombre}?`,
      quitarTexto:
        'Se quita solo la copia de su usuario (su valor del registro y su carpeta de fuentes). No se toca nada del sistema. Si una terminal la está usando, el cambio se verá al reiniciarla.',
      instaladaOk: (nombre: string) =>
        `${nombre} instalada. Elíjala en la configuración de su terminal.`,
      quitadaOk: (nombre: string) => `${nombre} quitada.`,
      soloUsuario: 'Las instaladas en el sistema no se pueden quitar desde aquí.',
      buscar: 'Buscar una fuente…',
      filtro: 'Qué fuentes mostrar',
      todas: (n: number) => `Todas (${n})`,
      soloInstaladas: 'Instaladas',
      sinResultados: 'Ninguna fuente coincide con la búsqueda.',
      peso: 'Cada fuente indica cuánto pesa su descarga.',
      quitarVariantes:
        'En esta fuente también se quitan sus variantes Mono y Propo instaladas para su usuario.',
    },
    descripcion: 'Utilidades para el día a día. Funcionan sin conexión y sin servicios externos.',
    buscar: 'Buscar herramienta…',
    sinResultados: 'Ninguna herramienta coincide con la búsqueda.',
    abrir: 'Abrir',
    procesar: 'Procesando…',
    copiar: 'Copiar',
    copiado: 'Copiado al portapapeles',
    limpiar: 'Limpiar',
    pendienteApi: 'Pendiente: el núcleo todavía no expone esta información a la interfaz.',
    chmod: {
      permisos: 'Permisos',
      propietario: 'Propietario',
      grupo: 'Grupo',
      otros: 'Otros',
      leer: 'Leer (r)',
      escribir: 'Escribir (w)',
      ejecutar: 'Ejecutar (x)',
      especiales: 'Bits especiales',
      setuid: 'setuid: se ejecuta con los permisos del propietario',
      setgid:
        'setgid: se ejecuta con los permisos del grupo; en una carpeta, lo que se cree dentro hereda el grupo',
      sticky: 'sticky: solo el dueño puede borrar dentro de la carpeta',
      habituales: 'Valores habituales',
      octal: 'Octal',
      simbolico: 'Simbólico',
      octalInvalido: 'Escriba 3 o 4 dígitos del 0 al 7 (por ejemplo 755).',
      simbolicoInvalido: 'Escriba 9 caracteres como rwxr-xr-x.',
      ejemplo: 'Ejemplo',
      archivo: 'Nombre del archivo',
      archivoPorDefecto: 'archivo',
      nota: 'En Windows no aplica; sirve para servidores Linux y macOS.',
      avisoOtros:
        'Cualquier usuario del servidor podría modificarlo: evite dar escritura a «otros».',
    },
    wsl: {
      comprobando: 'Comprobando…',
      noSePudoComprobar: 'No se pudo comprobar',
      rebHora: 'Hora prevista del reinicio:',
      dlgComando: 'Comando que se ejecutará:',
      comprobar: 'Comprobar de nuevo',
      rebTitulo: 'Hace falta reiniciar',
      rebTexto:
        'Windows necesita reiniciar para terminar de activar WSL. Guarde su trabajo antes. WolfCore Dev no reinicia nada por su cuenta.',
      rebMasTarde: 'Reiniciar más tarde',
      rebAhora: 'Reiniciar ahora…',
      rebRecordatorio: 'De acuerdo: reinicie cuando pueda. WSL no funcionará hasta entonces.',
      rebDlgTitulo: 'Reiniciar el equipo',
      rebDlgTexto:
        'El equipo se reiniciará en 60 segundos y Windows cerrará las aplicaciones sin guardar los cambios. Guarde y cierre su trabajo ahora. Mientras tanto puede cancelarlo desde aquí.',
      rebDlgBoton: 'Reiniciar en 60 segundos',
      rebProgramado: 'Reinicio programado en 60 segundos.',
      rebCancelar: 'Cancelar reinicio',
      rebCancelado: 'Reinicio cancelado.',
      listoTitulo: 'WSL listo',
      listoTexto:
        'WSL está instalado y funciona. Puede abrir una terminal dentro de una distribución.',
      listoSinDistro:
        'WSL funciona, pero no tiene ninguna distribución. Elija una en el paso 2 y pulse «Instalar WSL…».',
      listoPrimera:
        'Si acaba de instalar una distribución y no aparece en la lista, ábrala una vez desde el menú Inicio (por ejemplo «Ubuntu») para terminar su configuración con un usuario y una contraseña.',
      paso2Intro:
        'Elija qué instalar. Solo después de que usted lo confirme, WolfCore Dev ejecuta «wsl.exe --install» con permisos de administrador. También puede activar las características usted mismo desde Windows.',
      queInstalar: 'Qué instalar',
      soloMotor: 'Solo WSL, sin distribución (la elijo después)',
      abrirCaracteristicas: 'Abrir Características de Windows',
      instalar: 'Instalar WSL…',
      dlgTitulo: 'Instalar WSL',
      dlgInstalara: 'Se instalará:',
      dlgEfecto:
        'Se activarán las características de Windows que WSL necesita y se descargará lo elegido. Puede tardar varios minutos y necesita conexión a internet.',
      dlgUac:
        'Windows le pedirá permisos de administrador (UAC). Con ellos solo se ejecuta wsl.exe, de la carpeta System32 de Windows, con el argumento «--install».',
      dlgReinicio:
        'Es probable que haga falta reiniciar al terminar. WolfCore Dev nunca reinicia el equipo por su cuenta: usted decide cuándo.',
      dlgEntiendo:
        'Entiendo que se piden permisos de administrador y que puede hacer falta reiniciar',
      dlgBoton: 'Instalar con permisos de administrador',
      resInstalado: 'Instalación terminada. Si Windows lo necesita, reinicie para completar WSL.',
      resCancelado: 'Se canceló el permiso de administrador: no se instaló nada.',
      resTiempo:
        'Se agotó el tiempo de espera. No se sabe hasta dónde llegó; pulse «Comprobar de nuevo».',
      resFallo: 'La instalación no terminó bien. Revise el registro de abajo.',
      etapaNoInstalado: 'WSL todavía no está instalado',
      etapaVirtualizacionApagada: 'Falta activar la virtualización',
      etapaReinicioPendiente: 'Falta reiniciar el equipo',
      etapaSinDistribucion: 'WSL está instalado, pero sin ninguna distribución',
      etapaListo: 'WSL listo',
      paso1: '1. Comprobar requisitos',
      paso2: '2. Instalar WSL',
      paso3: '3. Reiniciar el equipo',
      paso4: '4. Usar WSL',
      reqArchivo: 'Programa wsl.exe',
      reqMotor: 'Motor de WSL',
      reqMaquinaVirtual: 'Plataforma de máquina virtual',
      reqSubsistema: 'Subsistema de Windows para Linux',
      reqVirtualizacion: 'Virtualización en el firmware (BIOS/UEFI)',
      reqReinicio: 'Reinicio pendiente en Windows',
      valEncontrado: 'Encontrado',
      valNoEncontrado: 'No encontrado',
      valResponde: 'Responde',
      valNoResponde: 'No responde',
      valActivada: 'Activada',
      valDesactivada: 'Desactivada',
      valSi: 'Sí',
      valNo: 'No',
      valDesconocido: 'Desconocido',
      reqNota:
        'Lo que aparece como «Desconocido» no se pudo leer sin permisos de administrador; no significa que haya un problema.',
      virtApagada:
        'La virtualización está desactivada en el firmware (BIOS/UEFI) y WSL no puede funcionar así. Eso no se cambia desde Windows: reinicie, entre en la configuración del firmware (suele ser con Supr, F2 o F10 al encender) y active «Intel Virtualization Technology» o «SVM Mode» (AMD).',
      intro:
        'WSL permite usar Linux dentro de Windows. Esta guía le acompaña paso a paso y no cambia nada en su equipo sin que usted lo confirme.',
      noDisponible: 'WSL no está disponible en este equipo.',
      sinDistribuciones: 'WSL no tiene ninguna distribución instalada.',
      distribucion: 'Distribución',
      estado: 'Estado',
      version: 'Versión',
      porDefecto: 'Predeterminada',
      interna: 'Interna de Docker Desktop: no se abre',
      abrirTerminal: 'Abrir terminal',
      puertos:
        'WSL publica por sí mismo los puertos de una distribución en 127.0.0.1; WolfCore Dev no abre ni reenvía puertos.',
      abierta: 'Terminal abierta.',
      windowsTitulo: 'Opciones de Windows',
      windowsTexto:
        'Siempre a mano, esté como esté WSL: abrir la ventana de Características de Windows o instalar WSL con PowerShell como administrador (Windows le pedirá el permiso; antes se confirma aquí).',
      instalarPs: 'Instalar WSL con PowerShell (administrador)…',
      comandoPs: 'Orden equivalente, para ejecutarla usted en PowerShell como administrador:',
      caracteristicasNo:
        'No se pudo abrir Características de Windows. Ábralas usted: pulse Inicio, escriba «características de Windows» y elija «Activar o desactivar las características de Windows».',
    },
    edicionWindows: {
      puntoDlgTitulo: 'Crear un punto de restauración',
      puntoDlgTexto:
        'Windows pedirá permisos de administrador (UAC) para crear un punto de restauración con Checkpoint-Computer. No cambia nada más; si la Protección del sistema está desactivada, no se crea.',
      puntoDlgBoton: 'Crear con permisos de administrador',
      dlgTitulo: 'Pasar de Windows Home a Pro',
      dlgPasos: 'Con un único permiso de administrador (UAC) se ejecutará, en este orden:',
      dlgClave:
        'La clave es la genérica pública de Microsoft para actualizar de edición; no es una licencia y no activa Windows.',
      dlgReinicio:
        'El cambio termina con un reinicio que hace el propio Windows (changepk.exe), no WolfCore Dev, y puede ocurrir en cuanto acabe. Guarde su trabajo ANTES de confirmar.',
      dlgEntiendo: 'Entiendo que Windows quedará sin activar hasta comprar una licencia',
      dlgBoton: 'Pasar a Pro con permisos de administrador',
      resHecho:
        'Se ejecutaron los pasos. Windows reiniciará el equipo o le pedirá reiniciar para terminar: guarde su trabajo.',
      resCancelado: 'Se canceló el permiso de administrador: no se cambió nada.',
      resTiempo:
        'Se agotó el tiempo de espera. No se sabe hasta dónde llegó el cambio; compruebe la edición.',
      resFallo: 'El cambio no terminó bien. Revise el registro de abajo.',
      aviso:
        'Esto cambia la edición a Pro con la clave genérica pública de Microsoft para actualizar de edición (no es una licencia). Windows quedará en Pro SIN ACTIVAR hasta que compre e introduzca una licencia original de Windows Pro.',
      antesTitulo: 'Antes de empezar',
      antesTexto:
        'Guarde y cierre su trabajo: Windows se reinicia durante el cambio. Le recomendamos crear antes un punto de restauración.',
      puntoBoton: 'Crear punto de restauración',
      puntoAyuda:
        'Pide permisos de administrador. Solo funciona si la Protección del sistema está activada en la unidad de Windows.',
      puntoCreado: 'Punto de restauración creado.',
      puntoApagada:
        'No se pudo crear: la Protección del sistema parece estar desactivada. Puede activarla en «Protección del sistema», o continuar sin punto de restauración bajo su responsabilidad.',
      puntoCancelado:
        'Se canceló el permiso de administrador: no se creó el punto de restauración.',
      puntoTiempo:
        'Se agotó el tiempo de espera: no se sabe si se creó. Compruébelo en «Protección del sistema».',
      puntoFallo: 'No se pudo crear el punto de restauración.',
      cambiar: 'Pasar a Windows Pro…',
      releer: 'Comprobar la edición de nuevo',
      intro:
        'Muestra la edición de Windows de este equipo y, si es Home, le guía para pasar a Pro. Leer la edición no pide permisos de administrador.',
      edicion: 'Edición',
      home: 'Windows Home',
      pro: 'Pro o superior',
      otra: 'Otra edición',
      noLeida: 'No se pudo leer la edición de Windows.',
      guiaHome:
        'Este equipo tiene Windows Home. Puede pasar a Pro desde aquí, pero lea primero lo que significa.',
      pasos:
        'Cuando termine y el equipo reinicie, Windows quedará en Pro sin activar. Para activarlo, compre e introduzca una licencia original de Windows Pro en Configuración › Activación.',
      abrir: 'Comprar o introducir una licencia (Activación)',
      noAbrio: 'No se pudo abrir. Abra Configuración › Sistema › Activación.',
      yaPro: 'Este equipo ya tiene una edición Pro o superior.',
      sinClaves:
        'WolfCore Dev no incluye activadores ni herramientas de terceros y nunca pide ni guarda claves de producto. Solo usa la clave genérica pública de Microsoft para cambiar de edición, que no es una licencia.',
      version: 'Versión',
      compilacion: (c: string) => `compilación ${c}`,
      soloIdiomaTitulo: 'Windows Home Single Language: el cambio a Pro suele fallar',
      soloIdiomaTexto:
        'Esta edición (Home Single Language) viene de fábrica en muchos portátiles. Con la clave genérica de Windows Pro, Windows suele rechazar el cambio con un error, porque esa edición no admite la actualización por clave genérica. Opciones, sin que ninguna sea obligatoria:',
      soloIdiomaOpciones: [
        'Intentarlo igualmente: no daña nada si falla, y en algunas versiones funciona.',
        'Comprar una licencia de Windows Pro e introducirla en Configuración › Activación: Windows hace la actualización con esa licencia.',
        'Seguir con Home si no necesita funciones de Pro: WSL 2 y Docker Desktop funcionan en Home.',
      ],
      proteccionTitulo: 'Protección del sistema',
      proteccionQue:
        'La Protección del sistema es la función de Windows que guarda copias del estado del sistema (puntos de restauración). Si el cambio de edición sale mal, esa copia permite volver atrás.',
      proteccionPorque:
        'Es importante activarla antes de cambiar de edición: sin ella no se puede crear el punto de restauración y, si algo falla, no habrá copia a la que volver.',
      proteccionEstado: 'Estado',
      proteccionActiva: 'Activada',
      proteccionApagada: 'Desactivada',
      proteccionDesconocida: 'No se pudo comprobar',
      proteccionReleer: 'Volver a comprobar',
      proteccionDirectiva:
        'Una directiva de este equipo (de su organización o del administrador) la tiene desactivada: no se puede activar desde la ventana de Windows.',
      proteccionPasosTitulo: 'Cómo activarla',
      proteccionPasos: [
        'Pulse Win + R, escriba SystemPropertiesProtection y pulse Intro (o use el botón de abajo).',
        'En «Configuración de protección» elija la unidad C: (Sistema).',
        'Pulse «Configurar…».',
        'Marque «Activar protección del sistema».',
        'En «Uso máximo» deje entre un 5 % y un 10 % del disco.',
        'Pulse «Aceptar» y cierre la ventana. Después pulse «Volver a comprobar».',
      ],
      proteccionAbrir: 'Abrir Protección del sistema',
      proteccionNoAbrio:
        'No se pudo abrir. Pulse Win + R, escriba SystemPropertiesProtection y pulse Intro.',
      puntoTitulo: 'Punto de restauración',
      puntoNecesitaProteccion:
        'Active primero la Protección del sistema (arriba): con ella apagada no se puede crear el punto y no se pide ningún permiso.',
      puntoReciente:
        'Ya existe un punto reciente; Windows solo crea uno cada 24 h. Ese punto le sirve para volver atrás, puede continuar.',
    },
    ohMyPosh: {
      politicaRebaja:
        'Atención: su política actual es más estricta que la de fábrica (AllSigned o definida expresamente). Cambiarla a RemoteSigned REBAJA la seguridad de su usuario: ya no se exigirá firma a los scripts locales.',
      politica: 'Política de ejecución de PowerShell',
      politicaBloquea: (politica: string) =>
        `PowerShell no deja ejecutar su perfil (política actual: ${politica}), así que Oh My Posh no aparece.`,
      politicaDirectiva:
        'Una directiva de su organización fija esta política: WolfCore Dev no puede cambiarla.',
      politicaCorregir: 'Permitir mi perfil (RemoteSigned, solo mi usuario)',
      politicaExplica:
        'Se cambiará la política a RemoteSigned solo para su usuario (sin administrador): sus propios scripts, como el perfil, podrán ejecutarse y los scripts descargados de internet seguirán exigiendo firma. No se toca nada del equipo ni de otros usuarios.',
      politicaSi: 'Sí, cambiarla para mi usuario',
      politicaHecha:
        'Listo: PowerShell ya puede ejecutar su perfil. Abra una terminal nueva para comprobarlo.',
      politicaSigue:
        'La política sigue bloqueando el perfil: puede que otra regla del equipo la fije. Pruebe en una terminal nueva.',
      fuenteInstalar: 'Instalar fuente Meslo',
      fuenteInstalando: 'Instalando fuente…',
      fuenteInstalada:
        'Fuente instalada. Elija «MesloLGM Nerd Font» en la configuración de su terminal y abra una terminal nueva.',
      fuenteAviso:
        'El botón descarga la fuente Meslo (Nerd Font) desde GitHub, del proyecto oficial Nerd Fonts, con el propio Oh My Posh, y la instala solo para su usuario, sin administrador. Necesita internet.',
      fuenteSitio: 'Abrir nerdfonts.com',
      abrirTerminal: 'Abrir terminal',
      intro:
        'Oh My Posh muestra un prompt con colores y datos de Git en PowerShell. WolfCore Dev lo descarga de su release oficial (con huella verificada) y solo escribe un bloque marcado en su perfil, con vista previa y copia.',
      programa: 'Programa',
      instalado: (version: string) => `Instalado (versión ${version})`,
      noInstalado: 'Sin instalar',
      alterado: 'El archivo cambió desde que se instaló: no se usará. Vuelva a instalarlo.',
      instalar: 'Instalar Oh My Posh',
      instalando: 'Instalando…',
      perfil: 'Perfil de PowerShell',
      perfilNoInstalado: 'no instalado',
      vistaPrevia: 'Vista previa del perfil',
      sinCambios: 'Sin cambios: el perfil ya está así.',
      poner: 'Escribir en el perfil',
      quitar: 'Quitar el bloque',
      aplicado: 'Perfil actualizado. Abra una terminal nueva para verlo.',
      copia: (ruta: string) => `Copia del perfil anterior: ${ruta}`,
      fuente: 'Fuente Nerd Font',
      fuenteDetectada: 'Hay una Nerd Font instalada en este equipo.',
      fuenteNo:
        'No se detectó ninguna Nerd Font: sin ella, los iconos de Oh My Posh salen como cuadros.',
      fuenteGuia:
        'Si prefiere hacerlo a mano, ejecute este comando en PowerShell (sin administrador) o descargue una fuente de nerdfonts.com. Después elíjala en la configuración de su terminal.',
      nota: 'WolfCore Dev nunca ejecuta su perfil: solo escribe el bloque entre las marcas de WolfCore Dev y lo demás queda igual.',
      hayBloque: 'Este perfil ya tiene el bloque de WolfCore Dev.',
    },
    lista: {
      ...p8Es.lista,
      terminalRemota: terminalRemotaEs.lista,
      grabadorTerminal: r21Es.terminal.lista,
      grabadorVoz: r21Es.voz.lista,
      agenda: agendaEs.lista.agenda,
      reloj: agendaEs.lista.reloj,
      editorPdf: editoresEs.lista,
      utilidadesTerminal: piezasTerminalEs.lista,
      github: r19Es.githubFicha,
      editarIa: r19Es.editarIaFicha,
      crearImagenes: r19Es.crearImagenesFicha,
      revisarProyecto: r19Es.revisarFicha,
      saludDiscos: {
        nombre: 'Salud de discos',
        descripcion: 'Estado de cada disco, sus eventos y cómo se decide el veredicto.',
      },
      analizadorUrl: {
        nombre: 'Analizador de URL',
        descripcion:
          'Descomponga una URL, edite sus parámetros y detecte rastreo y enlaces sospechosos, sin salir de este equipo.',
      },
      areaJuego: {
        nombre: 'Área de juego de código',
        descripcion: p11eEs.juego.descripcion,
      },
      vozATexto: {
        nombre: 'Voz a texto',
        descripcion:
          'Transcribir un audio o su voz con whisper.cpp, sin enviar nada fuera de este equipo.',
      },
      textoAVoz: {
        nombre: 'Texto a voz',
        descripcion:
          'Escuchar un texto con voces neuronales naturales que funcionan en este equipo, con sherpa-onnx.',
      },
      imagenATexto: {
        nombre: 'Imagen a texto (OCR)',
        descripcion:
          'Leer el texto de una imagen o captura con Tesseract, sin enviar nada fuera de este equipo.',
      },
      descomprimir: {
        nombre: 'Descomprimir',
        descripcion:
          'Abrir un archivo comprimido (ZIP, 7z, RAR, tar.gz…), ver su contenido y extraerlo con protecciones contra archivos maliciosos.',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Distribuciones de Linux y una terminal dentro de ellas.',
      },
      portapapeles: r21Es.portapapeles.lista,
      windowsSandbox: {
        nombre: 'Máquina de pruebas',
        descripcion:
          'Probar algo en una máquina desechable que se borra al cerrarla. En Windows usa Windows Sandbox; en Linux, QEMU; en macOS, UTM o QEMU.',
      },
      edicionWindows: {
        nombre: 'Home a Pro',
        descripcion: 'Edición de Windows y guía oficial para pasar a Pro.',
      },
      ohMyPosh: {
        nombre: 'Personalizar terminal',
        descripcion:
          'Fuente Nerd Font, tema de Oh My Posh y apariencia de Windows Terminal; guía para Linux y macOS.',
      },
      chmod: {
        nombre: 'Permisos chmod',
        descripcion: 'Casillas, octal y simbólico, para servidores Linux y macOS.',
      },
      qr: { nombre: 'Generador de QR', descripcion: 'De un texto o del enlace de un túnel; PNG.' },
      json: { nombre: 'JSON', descripcion: 'Formatear, validar y minificar, con árbol.' },
      regex: {
        nombre: 'Expresiones regulares',
        descripcion: 'Probador con coincidencias, grupos y referencia.',
      },
      diff: {
        nombre: 'Comparar textos',
        descripcion: 'Diferencias lado a lado, también de archivos.',
      },
      tiempo: { nombre: 'Tiempo', descripcion: 'Timestamp ↔ fecha, con zona horaria.' },
      puertos: {
        nombre: 'Puertos y procesos',
        descripcion: 'Qué escucha en cada puerto y finalizar el proceso.',
      },
      bom: { nombre: 'Limpieza BOM UTF-8', descripcion: 'Quita el BOM de archivos o carpetas.' },
      certificados: {
        nombre: 'Certificados',
        descripcion: 'Emitir con la CA de WolfCore Dev para cualquier nombre.',
      },
      wireguard: r28Es.ficha,
      optimizarWindows: r29Es.ficha,
      inicioWindows: r29Es.fichaInicio,
      appsWindows: r29Es.fichaApps,
      servidoresDns: r29Es.fichaServidoresDns,
      cripto: {
        nombre: 'Cripto',
        descripcion: 'Hash, base64, URL, UUID, contraseñas y JWT.',
      },
      markdown: { nombre: 'Vista previa de Markdown', descripcion: 'Escriba y vea el resultado.' },
      entorno: { nombre: 'Entorno del sistema', descripcion: 'PATH, versiones y variables.' },
      buscar: {
        nombre: 'Buscar',
        descripcion: 'Texto en nombres y contenido de un proyecto, carpeta o archivo.',
      },
      infoArchivo: {
        nombre: 'Información de archivo',
        descripcion: 'Tamaño, tipo y hashes de un archivo.',
      },
      inspectorHttp: {
        nombre: 'Inspector de webhooks',
        descripcion: 'Recibir y examinar peticiones HTTP y webhooks en una dirección local.',
      },
      clienteHttp: {
        nombre: 'Cliente HTTP',
        descripcion: 'Probar APIs: peticiones, entornos, colecciones e historial.',
      },
      websocket: { nombre: 'Cliente WebSocket', descripcion: 'Conectar, enviar y ver mensajes.' },
      contrasenas: {
        nombre: 'Contraseñas',
        descripcion:
          'Generar contraseñas seguras y medir la fortaleza de una contraseña, sin salir del equipo.',
      },
      qrWifi: {
        nombre: 'QR de Wi-Fi',
        descripcion: 'Código QR para que otros se conecten a su red.',
      },
      imagenes: {
        nombre: 'Imágenes',
        descripcion:
          'Convertir entre formatos (PNG, JPEG, WebP, GIF, BMP, ICO…), comprimir, redimensionar, vectorizar a SVG y mejorar con IA.',
      },
      comprimir: {
        nombre: 'ZIP y PDF',
        descripcion: 'Comprimir archivos y carpetas a ZIP y optimizar PDF.',
      },
      conversor: {
        nombre: 'Conversor de documentos',
        descripcion: 'Convertir Word, Excel, PDF, CSV y Markdown sin salir de este equipo.',
      },
      captura: {
        nombre: 'Captura de pantalla',
        descripcion:
          'Capture una región, una ventana o la pantalla, con editor rápido, o grábela en vídeo.',
      },
      guiaTuneles: {
        nombre: 'Guía de túneles',
        descripcion: 'Cloudflare y ngrok paso a paso, con comandos para copiar.',
      },
      guiaHttp: {
        nombre: 'Guía HTTP',
        descripcion: 'Códigos de estado y métodos, con buscador y ejemplos.',
      },
      guiaGit: {
        nombre: 'Guía de Git y GitHub',
        descripcion: 'Comandos y flujos de trabajo, con un laboratorio para practicar sin riesgo.',
      },
      limpiezaDisco: {
        nombre: 'Limpieza de disco',
        descripcion:
          'Analiza y borra temporales y cachés regenerables, con lista previa y confirmación.',
      },
      editor: {
        nombre: 'Editor de código',
        descripcion: 'Edita archivos de texto con resaltado, copia previa y guardado confirmado.',
      },
      compartir: {
        nombre: 'Compartir carpeta o archivo',
        descripcion:
          'Publica una carpeta o un archivo con un enlace temporal en internet, de solo lectura.',
      },
      miRed: {
        nombre: 'Mi red',
        descripcion:
          'Carpetas que comparte este equipo, equipos de la red local y prueba de velocidad. Sin control remoto.',
      },
      usoDisco: {
        nombre: 'Uso del disco',
        descripcion:
          'Qué ocupa espacio en una unidad o carpeta: árbol, mayores archivos y carpetas, por extensión.',
      },
      diffCarpetas: {
        nombre: 'Diff de carpetas',
        descripcion:
          'Compara dos carpetas: solo en una, solo en la otra y distintos, con el diff de cada archivo.',
      },
      nit: {
        nombre: 'Dígito de verificación del NIT',
        descripcion: 'Calcular el DV de un NIT de Colombia (DIAN) y copiar el NIT completo.',
      },
      listaComas: {
        nombre: 'Lista ↔ comas',
        descripcion:
          'Convertir una lista (una por línea, como una columna de Excel) en valores separados por comas para SQL, y al revés.',
      },
    },
    secciones: {
      codigo: 'Código',
      red: 'Red',
      seguridad: 'Seguridad',
      archivos: 'Archivos y medios',
      sistema: 'Sistema',
    },
    tarjetas: {
      ...p8Es.tarjetas,
      clienteHttp: {
        nombre: 'Cliente HTTP',
        descripcion:
          'Probar APIs y recibir webhooks: peticiones, colecciones, historial e inspector.',
      },
      comparar: {
        nombre: 'Comparar',
        descripcion: 'Textos y carpetas: las diferencias lado a lado.',
      },
      qr: {
        nombre: 'QR',
        descripcion: 'De un texto o enlace, o para que otros se conecten a su Wi-Fi.',
      },
      guias: {
        nombre: 'Guías',
        descripcion: 'HTTP, túneles y Git, con ejemplos y comandos para copiar.',
      },
    },
    pestanas: {
      ...p8Es.pestanas,
      diff: 'Textos',
      diffCarpetas: 'Carpetas',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: 'Cliente',
      inspectorHttp: 'Inspector de webhooks',
      guiaHttp: 'HTTP',
      guiaTuneles: 'Túneles',
      guiaGit: 'Git',
      optimizarWindows: 'Ajustes',
      inicioWindows: 'Programas de inicio',
      appsWindows: 'Aplicaciones de Windows',
      servidoresDns: 'Servidores DNS',
    },
    grabar: {
      ayuda:
        'WolfCore Dev no tiene grabadora propia: abre la que ya trae su sistema. El video queda donde esa herramienta lo guarde.',
      abrir: 'Abrir la grabadora',
      abierta: 'Se abrió Recortes. Elija el área de la pantalla y pulse Iniciar.',
      noSePudo: 'No se pudo abrir Recortes desde aquí. Use uno de los atajos de la guía.',
      guiaTitulo: 'Cómo grabar en su sistema',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Pulse Win + Shift + R para grabar con Recortes.',
            'Si no tiene Recortes actualizado, pulse Win + Alt + R para grabar con la Xbox Game Bar.',
            'Detenga la grabación con el botón de la barra que aparece arriba.',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Pulse Cmd + Shift + 5 para abrir la barra de captura.',
            'Elija grabar la pantalla completa o una parte seleccionada.',
            'Pulse Grabar y, para terminar, el botón de detener de la barra de menús.',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            'Cada escritorio trae su grabadora: en GNOME, Ctrl + Alt + Shift + R; en KDE, Spectacle.',
            'Si no tiene ninguna, instale OBS Studio o SimpleScreenRecorder desde su gestor de paquetes.',
          ],
        },
      },
    },
    errores: {
      jsonVacio: 'Escriba o pegue un JSON.',
      jsonInvalido: (linea: number, columna: number) =>
        `JSON no válido: revise la línea ${linea}, columna ${columna}.`,
      banderas: 'Banderas no válidas: use solo d, g, i, m, s, u, v o y, sin repetir.',
      regex: (detalle: string | null) =>
        detalle ? `Expresión no válida: ${detalle}` : 'Expresión no válida.',
      regexDetalle: {
        corchete: 'falta cerrar un corchete «[».',
        parentesis: 'falta cerrar un paréntesis «(».',
        parentesisSobra: 'hay un paréntesis de cierre «)» sin su apertura.',
        nadaQueRepetir: 'un cuantificador («*», «+», «?» o «{}») no tiene nada que repetir.',
        barraAlFinal: 'el patrón no puede terminar en una barra invertida.',
        rangoInvertido: 'un rango de una clase de caracteres está al revés (por ejemplo «z-a»).',
        cuantificador: 'el cuantificador «{}» está incompleto o tiene los números al revés.',
        grupo: 'el nombre o la forma de un grupo no es válido.',
        escape: 'una secuencia de escape con barra invertida no es válida.',
      },
      trabajador: 'No se pudo ejecutar la operación en segundo plano.',
      diffLento: 'Los textos son demasiado distintos para compararlos a tiempo.',
      base64: 'Base64 no válido.',
      utf8: 'El contenido decodificado no es texto UTF-8.',
      url: 'Secuencia de URL no válida.',
      coste: (max: number) => `El coste de bcrypt debe estar entre 4 y ${max}.`,
      jwtPartes: 'El JWT debe tener tres partes separadas por punto.',
      jwtCabecera: 'No se pudo leer la cabecera del JWT.',
      jwtCarga: 'No se pudo leer la carga del JWT.',
      longitud: 'La longitud debe estar entre 4 y 256.',
      sinConjuntos: 'Elija al menos un tipo de carácter.',
      sinDominios: 'Escriba al menos un nombre o IP.',
      muchosDominios: (max: number) => `Como máximo ${max} nombres por certificado.`,
    },
    qr: {
      texto: 'Texto o URL',
      textoAyuda: 'El QR se genera en el equipo; nada sale a la red.',
      tunel: 'Enlace de túnel de un proyecto',
      sinTuneles: 'No hay túneles activos',
      descargar: 'Descargar PNG',
      vacio: 'Escriba algo para generar el código.',
      largo: 'El texto es demasiado largo para un QR.',
    },
    json: {
      entrada: 'JSON',
      formatear: 'Formatear',
      minificar: 'Minificar',
      validar: 'Validar',
      valido: 'JSON válido.',
      resultado: 'Resultado',
      arbol: 'Árbol',
      mas: (n: number) => `… ${n} más`,
    },
    regex: {
      recortado: 'Solo se prueban los primeros 200 000 caracteres del texto.',
      patron: 'Patrón',
      banderas: 'Banderas',
      texto: 'Texto de prueba',
      coincidencias: (n: number, truncado: boolean) =>
        `${n} ${n === 1 ? 'coincidencia' : 'coincidencias'}${truncado ? ' (se muestran las primeras)' : ''}`,
      sinCoincidencias: 'Sin coincidencias.',
      tiempo: 'La expresión tardó demasiado y se detuvo (posible retroceso catastrófico).',
      grupo: (n: number) => `Grupo ${n}`,
      referencia: 'Referencia rápida',
      tabla: [
        ['.', 'Cualquier carácter (salvo salto de línea sin s)'],
        ['\\d \\w \\s', 'Dígito, letra/número/_ y espacio'],
        ['\\D \\W \\S', 'Lo contrario de los anteriores'],
        ['[abc] [^abc]', 'Uno de la lista / ninguno de la lista'],
        ['^ $', 'Inicio y fin (de línea con m)'],
        ['\\b', 'Límite de palabra'],
        ['* + ?', 'Cero o más, uno o más, opcional'],
        ['{n,m}', 'Entre n y m repeticiones'],
        ['*? +?', 'Versión perezosa'],
        ['(…) (?<nombre>…)', 'Grupo de captura y con nombre'],
        ['(?:…)', 'Grupo sin captura'],
        ['(?=…) (?!…)', 'Seguido de / no seguido de'],
        ['a|b', 'Alternativa'],
        ['g i m s u y', 'Global, sin mayúsculas, multilínea, punto total, Unicode, fijo'],
      ] as [string, string][],
    },
    diff: {
      vacio: 'Escriba o cargue algún texto para comparar.',
      original: 'Original',
      modificado: 'Modificado',
      cargarArchivo: 'Cargar archivo',
      comparar: 'Comparar',
      resumen: (mas: number, menos: number) => `+${mas} · −${menos} líneas`,
      iguales: 'Los textos son iguales.',
      soloFinal: 'Difieren solo en el salto de línea final.',
      archivoGrande: 'El archivo supera 5 MB; elija uno más pequeño.',
      textoGrande: 'Cada texto puede tener como máximo 5 MB.',
      truncado: (mostradas: number, total: number) =>
        `Se muestran las primeras ${mostradas} de ${total} filas.`,
    },
    tiempo: {
      timestamp: 'Timestamp (segundos o milisegundos)',
      fecha: 'Fecha (AAAA-MM-DD HH:mm:ss)',
      zona: 'Zona horaria',
      ahora: 'Ahora',
      segundos: 'Segundos',
      milisegundos: 'Milisegundos',
      iso: 'ISO 8601 (UTC)',
      enZona: 'En la zona elegida',
      desplazamiento: 'Desplazamiento',
      relativo: 'Relativo',
      detectado: (unidad: 's' | 'ms' | 'us' | 'ns'): string =>
        ({
          s: 'Leído en segundos',
          ms: 'Leído en milisegundos',
          us: 'Leído en microsegundos',
          ns: 'Leído en nanosegundos',
        })[unidad],
      timestampInvalido: 'Escriba solo cifras (puede llevar signo).',
      fechaInvalida: 'Use el formato AAAA-MM-DD HH:mm[:ss] con una fecha real.',
      zonaInvalida: 'Zona horaria desconocida.',
    },
    puertos: {
      filtro: 'Filtrar por puerto, PID o nombre',
      actualizar: 'Actualizar',
      columnas: {
        puerto: 'Puerto',
        protocolo: 'Protocolo',
        proceso: 'Proceso',
        pid: 'PID',
        direcciones: 'Direcciones',
        acciones: 'Acciones',
      },
      propio: 'WolfCore Dev',
      sistema: 'Sistema',
      finalizar: 'Finalizar',
      noFinalizable: 'Los procesos del sistema y los de WolfCore Dev no se finalizan desde aquí.',
      confirmarTitulo: 'Finalizar proceso',
      confirmarTexto: (nombre: string, pid: number) =>
        `Se cerrará "${nombre}" (PID ${pid}) sin guardar. Para confirmar, escriba el nombre del proceso:`,
      finalizado: (nombre: string) => `Se finalizó ${nombre}.`,
      vacio: 'No hay puertos en uso o no se pudieron leer.',
    },
    bom: {
      ocupado: 'El archivo es de solo lectura o está abierto en otro programa. No se modificó.',
      explicacionResumen: 'Muestra qué archivos tienen BOM y guarda una copia antes de limpiar',
      explicacion:
        'Primero se muestra qué archivos tienen BOM; al limpiar se guarda una copia .bak-bom de cada uno. Se omiten node_modules, vendor, .git y binarios.',
      elegirArchivos: 'Elegir archivos',
      elegirCarpeta: 'Elegir carpeta',
      seleccion: (n: number) => `${n} ${n === 1 ? 'ruta elegida' : 'rutas elegidas'}`,
      analizar: 'Analizar',
      limpiar: 'Quitar BOM',
      confirmar: (n: number) =>
        `Se quitará el BOM de ${n} ${n === 1 ? 'archivo' : 'archivos'} (con copia). ¿Continuar?`,
      conBom: (n: number) => `${n} ${n === 1 ? 'archivo con BOM' : 'archivos con BOM'}`,
      sinBom: 'Ningún archivo tiene BOM.',
      limpiados: (n: number) => `Se limpiaron ${n} ${n === 1 ? 'archivo' : 'archivos'}.`,
      copia: 'Copia',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `«${nombre}» no es un nombre ni una IP válidos: use letras sin tildes ni eñes, números y guiones (sin espacios ni signos).`,
      comodinInvalido: (nombre: string): string =>
        `«${nombre}» no es un comodín válido: use *. al principio y un dominio de dos partes o más (por ejemplo *.misitio.test).`,
      ipInvalida: (nombre: string): string =>
        `«${nombre}» no es una IP válida: cada número va de 0 a 255.`,
      demasiadoLargo: (nombre: string): string =>
        `«${nombre}» es demasiado largo: máximo 253 caracteres en total y 63 por cada parte entre puntos.`,
      sinCa:
        'Falta la autoridad de certificados (CA) de WolfCore Dev: instálela para poder emitir certificados.',
      instalarCa: 'Instalar la CA',
      explicacionResumen: 'Firma un certificado con la CA local de WolfCore Dev',
      explicacion:
        'Firma un certificado con la CA local de WolfCore Dev. El .crt se guarda donde elija y la clave (.key) junto a él; la clave nunca pasa por la interfaz.',
      dominios: 'Nombres o IP (separados por espacio, coma o línea)',
      ejemplo: 'miapp.test, *.miapp.test, 127.0.0.1',
      emitir: 'Emitir y guardar',
      guardado: 'Certificado guardado',
      certificado: 'Certificado',
      clave: 'Clave',
    },
    cripto: {
      texto: 'Texto',
      hash: 'Hash',
      calcular: 'Calcular',
      bcrypt: 'bcrypt',
      bcryptCoste: 'Coste de bcrypt',
      bcryptTrunca: 'bcrypt solo usa los primeros 72 bytes del texto.',
      bcryptVerificar: 'Hash bcrypt para verificar',
      verificar: 'Verificar',
      coincide: 'El texto coincide con el hash.',
      noCoincide: 'El texto no coincide con el hash.',
      base64: 'Base64',
      base64Url: 'Variante URL',
      codificar: 'Codificar',
      decodificar: 'Decodificar',
      url: 'Codificar URL',
      decodificarUrl: 'Decodificar URL',
      codificarBase64: 'Codificar base64',
      decodificarBase64: 'Decodificar base64',
      pestanaCodificar: 'Base64 / URL',
      pestanaGenerar: 'UUID y contraseñas',
      uuid: 'UUID v4',
      generar: 'Generar',
      generarDiez: 'Generar 10',
      contrasena: 'Contraseña aleatoria',
      longitud: 'Longitud',
      mayusculas: 'A-Z',
      minusculas: 'a-z',
      numeros: '0-9',
      simbolos: 'Símbolos',
      jwt: 'Decodificar JWT',
      jwtVence: (fecha: string) => 'Vence: ' + fecha,
      jwtEmitido: (fecha: string) => 'Emitido: ' + fecha,
      jwtToken: 'Token',
      cabecera: 'Cabecera',
      carga: 'Carga',
      firmaNoVerificada:
        'Firma no verificada: el contenido se muestra tal cual y puede estar alterado.',
      vencido: 'El token está vencido (exp).',
      vigente: 'El token no ha vencido (exp).',
      salida: 'Resultado',
    },
    markdown: {
      copiarHtml: 'Copiar HTML',
      entrada: 'Markdown',
      vista: 'Vista previa',
      ejemplo:
        '# Título\n\nTexto con **negrita**, _cursiva_ y un [enlace](https://example.com).\n\n- Uno\n- Dos\n\n```\ncódigo\n```\n',
      seguro:
        'El HTML crudo se muestra como texto, los enlaces peligrosos se descartan y las imágenes no se cargan.',
      imagenOmitida: (alt: string) => `[imagen${alt ? `: ${alt}` : ''}]`,
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'Esta carpeta la puede modificar un programa sin permisos de administrador; añadirla al PATH del sistema es arriesgado.',
        abrirRespaldo: 'Abrir la copia como propuesta',
        respaldoAjeno:
          'Esa copia es de una sesión anterior: ábrala como propuesta y guárdela por el camino normal (vista previa, «Sí» y permiso de administrador).',
        rutaRealDe: 'Ruta real: {ruta}',
        deshacerVista: 'Esto es lo que quedará guardado si lo confirma:',
        razones: {
          vacia: 'vacía',
          punto_y_coma: 'contiene «;»',
          comillas: 'lleva comillas',
          control: 'lleva caracteres de control',
          caracteres: 'lleva caracteres no válidos (< > | ? *)',
          porcentaje: 'un «%» sin pareja',
          larga: 'es demasiado larga',
        },
        ayuda:
          'Cada fila es una carpeta del PATH. «Valor» es lo guardado (con %VARIABLES%) y «Ruta real» es lo que resulta al expandirlo. Los cambios no se guardan hasta pulsar «Guardar».',
        ambitoUsuario: 'De usuario',
        ambitoSistema: 'Del sistema',
        sistemaAviso:
          'El PATH del sistema afecta a todos los usuarios de este equipo. Aquí solo se puede ver: para cambiarlo hace falta pulsar «Editar» y, al guardar, confirmar con «Sí» y aceptar el permiso de administrador de Windows.',
        editarSistema: 'Editar',
        colValor: 'Valor',
        colReal: 'Ruta real',
        colEstado: 'Estado',
        noExiste: 'No existe',
        repetida: 'Repetida',
        sinVariable: 'Variable sin definir',
        red: 'Ruta de red (no se comprueba)',
        subir: 'Subir',
        bajar: 'Bajar',
        editar: 'Editar',
        borrar: 'Quitar',
        aceptar: 'Aceptar',
        anadirCarpeta: 'Añadir carpeta…',
        anadirEscrita: 'O escriba una ruta o %VARIABLE%\\carpeta',
        anadir: 'Añadir',
        quitarInexistentes: 'Quitar inexistentes ({n})',
        quitarRepetidas: 'Quitar repetidas ({n})',
        recargar: 'Recargar',
        abrirVariables: 'Abrir Variables de entorno',
        resultado: 'Resultado',
        longitud: '{n} de {max} caracteres',
        longitudAviso: 'Pasa de {n} caracteres: algunos programas antiguos lo recortan.',
        excede: 'Pasa el máximo de {n} caracteres: no se puede guardar. Quite entradas.',
        cambios: 'Cambios',
        agregada: 'Agregada',
        quitada: 'Quitada',
        movida: 'Movida',
        sinCambios: 'No hay cambios sin guardar.',
        invalida: 'Entrada no válida: {razon}',
        guardar: 'Guardar',
        cancelar: 'Cancelar',
        deshacer: 'Deshacer el último guardado',
        respaldoFecha: 'Última copia de seguridad: {fecha}',
        guardado: 'Guardado. Se hizo una copia de seguridad con fecha del valor anterior.',
        terminales:
          'Las terminales que ya están abiertas no ven el cambio: abra una terminal nueva.',
        sistemaTitulo: '¿Cambiar el PATH del SISTEMA?',
        sistemaTexto:
          'Afecta a todos los usuarios de este equipo. Windows pedirá el permiso de administrador. Antes se guarda una copia con fecha del valor actual y podrá deshacerlo desde aquí.',
        sistemaSi: 'Sí, cambiar el PATH del sistema',
        deshacerTitulo: '¿Deshacer el último guardado?',
        deshacerTexto:
          'Se volverá al valor de la copia del {fecha}. El valor actual también queda respaldado, así que puede deshacerlo otra vez.',
        deshacerSi: 'Sí, deshacer',
        vacio: 'El PATH está vacío.',
      },
      discos: {
        repuestoValor: '{n} % (alarma del fabricante: {u} %)',
        ficha: {
          estimadoWolf: 'Estimación de WolfCore',
          estados: {
            ok: 'Correcto',
            atencion: 'Atención',
            critico: 'Crítico',
            sinDato: 'Sin dato',
          },
          recomendacion: {
            excelente: 'No hace falta hacer nada. Mantenga su copia de seguridad habitual.',
            buena:
              'Siga haciendo copias de seguridad de lo importante y revise esta pantalla de vez en cuando.',
            regular: 'Haga una copia de seguridad pronto y revise este disco con más frecuencia.',
            mala: 'Haga una copia de seguridad ahora de todo lo importante y prepare su sustitución.',
            noDisponible:
              'Sin datos no se puede recomendar nada concreto; haga copias de seguridad como siempre.',
          },
          explicacion: {
            excelente:
              'El disco está en muy buen estado: Windows no ve problemas y no hay señales de desgaste.',
            buena:
              'El disco funciona bien. Hay algo de desgaste normal por el uso, pero nada preocupante.',
            regular:
              'El disco tiene avisos (desgaste, temperatura o errores). Aún funciona, pero conviene vigilarlo.',
            mala: 'El disco muestra señales serias de fallo. Puede dejar de funcionar en cualquier momento.',
            noDisponible:
              'Windows no dio datos suficientes para valorar este disco. Puede probar la lectura con permisos de administrador.',
          },
          niveles: {
            excelente: 'Excelente',
            buena: 'Buena',
            regular: 'Regular',
            mala: 'Mala',
            noDisponible: 'No disponible',
          },
          salud: 'Salud',
          rendimiento: 'Rendimiento',
          estimado: 'Estimado',
          tiempoEncendido: 'Tiempo encendido (días)',
          escrito: 'Datos escritos en total',
          escritoMotivo:
            'Windows no entrega este dato sin un programa de lectura S.M.A.R.T. completo. Esta herramienta no instala nada ni pide más permisos para obtenerlo.',
          vidaRestante: 'Vida restante estimada (años)',
          vidaAgotada: 'Agotada',
          vidaSinBase: 'Todavía no se puede estimar: el desgaste medido es 0 % o faltan datos.',
          vidaHdd: 'No aplica: un disco duro no informa de desgaste.',
          vidaUsada: 'Vida útil gastada',
          estimacion:
            'La salud y el rendimiento son estimaciones orientativas calculadas con lo que Windows entrega (estado, temperatura, errores y desgaste). No son la cifra de ningún fabricante ni una prueba de velocidad.',
          rendimientoSin: 'Sin temperatura ni errores leídos no hay base para estimarlo.',
          atributos: 'Atributos que Windows entrega (tipo S.M.A.R.T.)',
          colAtributo: 'Atributo',
          colValor: 'Valor',
          colEstado: 'Estado',
        },
        titulo: 'Salud de los discos',
        intro:
          'Estado de cada disco según Windows, sin instalar nada. Solo lectura: no se cambia nada en los discos.',
        actualizar: 'Actualizar',
        leerAdmin: 'Leer con permisos de administrador',
        leerAdminAyuda:
          'Windows pedirá su permiso (UAC) solo al pulsar este botón. Solo lee datos y nunca se hace por su cuenta.',
        sinDiscos: 'Windows no informó de ningún disco físico.',
        numeroDisco: 'Disco {n}',
        unidades: 'Unidades: {u}',
        sinUnidades: 'Sin letra de unidad',
        formato: {
          particion: 'Tabla de particiones',
          sistemaArchivos: 'Sistema de archivos',
          ayuda: {
            gpt: 'GPT es el formato moderno: admite discos de más de 2 TB y muchas particiones, y es el que usan los equipos con arranque UEFI.',
            mbr: 'MBR es el formato antiguo: solo aprovecha hasta 2 TB y 4 particiones principales; lo usan los equipos con arranque BIOS clásico.',
            raw: 'RAW: el disco no está inicializado (aún no tiene tabla de particiones).',
          },
        },
        datosWolf: 'Datos de WolfCore Dev',
        proyectos: 'Proyectos',
        tipoDesconocido: 'Tipo no indicado',
        veredictos: {
          bien: 'Bien',
          atencion: 'Atención',
          critico: 'Crítico',
          no_disponible: 'No disponible',
        },
        motivos: {
          repuesto_bajo:
            'El repuesto disponible del NVMe bajó a {repuesto} % (el fabricante da la alarma en {umbralRepuesto} %).',
          errores_medio: 'El disco NVMe registra {medio} errores de medio e integridad de datos.',
          aviso_nvme:
            'El disco NVMe activó su propio aviso crítico (repuesto bajo, temperatura, fiabilidad degradada o solo lectura).',
          estado_warning: 'Windows informa el estado «Warning» (advertencia).',
          estado_unhealthy: 'Windows informa el estado «Unhealthy» (con fallos).',
          estado_operacional: 'El estado operativo indica un fallo ({estado}).',
          errores_sin_corregir:
            'Hay errores sin corregir (lectura: {lectura}, escritura: {escritura}).',
          prediccion_fallo: 'El disco predice un fallo (SMART).',
          desgaste: 'Desgaste del {desgaste} % (umbral: {umbral} %).',
          temperatura: 'Temperatura de {temperatura} °C (límite: {limite} °C).',
          errores_corregidos_suben:
            'Los errores de lectura corregidos subieron respecto de la lectura anterior ({cantidad} en total).',
        },
        contadores: {
          repuesto: 'Repuesto disponible (NVMe)',
          usoVida: 'Vida útil usada (NVMe)',
          erroresMedio: 'Errores de medio e integridad (NVMe)',
          datosLeidos: 'Datos leídos en total (NVMe)',
          apagados: 'Apagados inseguros (NVMe)',
          temperatura: 'Temperatura',
          desgaste: 'Desgaste',
          lecturaCorregidos: 'Errores de lectura corregidos',
          lecturaNoCorregidos: 'Errores de lectura sin corregir',
          escrituraCorregidos: 'Errores de escritura corregidos',
          escrituraNoCorregidos: 'Errores de escritura sin corregir',
          horas: 'Horas encendido',
          prediccion: 'Predicción de fallo',
        },
        noDisponible: 'No disponible',
        noDisponibleMotivo: 'No disponible ({motivo})',
        motivoSin: {
          admin: 'requiere permisos de administrador',
          bus: 'este tipo de conexión (USB o RAID) no expone contadores',
          no_soportado: 'el disco o su controlador no los admite',
          no_leidos: 'Windows no devolvió valores',
        },
        prediccionSin: {
          sin_acceso: 'requiere permisos de administrador',
          no_disponible: 'este equipo no la ofrece',
        },
        prediccionSinFallo: 'Sin fallo previsto',
        prediccionFallo: 'Fallo previsto',
        bienSoloEstado: 'Bien (solo el estado que informa Windows)',
        noAplicaHdd: 'No aplica (HDD)',
        ultimoDatoAdmin: 'Último dato con permisos de administrador: {fecha}',
        ultimoDatoContadores: 'Último dato de los contadores: {fecha}',
        horasValor: '{n} h',
        criterios: {
          titulo: '¿Cómo se decide el veredicto?',
          critico:
            'Crítico: Windows informa el estado Warning o Unhealthy o un fallo operativo, hay errores sin corregir o el disco predice un fallo.',
          atencion:
            'Atención: desgaste de {desgaste} % o más, temperatura por encima del máximo del fabricante (sin él, {ssd} °C o más en SSD y NVMe, {hdd} °C o más en HDD) o errores de lectura corregidos que suben respecto de la lectura anterior.',
          bien: 'Bien: estado Healthy y nada de lo anterior.',
          noDisponible: 'No disponible: Windows no dio datos suficientes de ese disco.',
        },
        sinAdmin: {
          titulo: 'Faltan datos que solo ve un administrador',
          texto:
            'Windows entrega la temperatura, las horas de uso y los errores de lectura únicamente a un programa con permisos de administrador. Por eso «Rendimiento» y otros datos aparecen como «No disponible». No es un fallo del disco.',
          conocido:
            'Sin esos permisos sí se conoce: modelo, tipo, conexión, tamaño, particiones y estado de salud (arriba).',
        },
        leidoAdmin: 'Datos leídos con permisos de administrador.',
        requiereAdminAviso:
          'Algunos datos requieren permisos de administrador. Puede leerlos con el botón de arriba: Windows pedirá su permiso solo entonces.',
        nota: 'Esta lectura orienta, no garantiza nada: una buena señal no evita un fallo. Mantenga respaldos de lo importante.',
        privacidad: 'No se leen ni se muestran números de serie ni identificadores únicos.',
      },
      eventosDisco: {
        titulo: 'Eventos del disco',
        intro:
          'Avisos del registro System de Windows sobre los discos en los últimos {dias} días. Solo lectura.',
        actualizar: 'Actualizar eventos',
        copiar: 'Copiar eventos',
        copiado: 'Eventos copiados',
        vacio: 'No hay eventos de disco en los últimos {dias} días.',
        sinDisco: 'Disco no indicado',
        disco: 'Disco {n}',
        unidad: 'Unidad {u}',
        gravedad: {
          info: 'Informativo',
          aviso: 'Aviso',
          critico: 'Crítico',
        },
        explicaciones: {
          disco_7: 'El disco tiene un bloque defectuoso.',
          disco_11: 'El controlador detectó un error en el disco.',
          disco_51: 'Hubo un error en el disco durante una operación de paginación.',
          disco_52: 'El disco predice que va a fallar.',
          disco_55: 'Se detectó corrupción en el sistema de archivos de una unidad.',
          disco_129: 'Windows tuvo que reiniciar el controlador del disco porque no respondía.',
          disco_98: 'Windows comprobó el volumen y está en buen estado.',
          disco_140:
            'El sistema no pudo guardar datos en el registro de transacciones del volumen; podría haber corrupción.',
          disco_153: 'Una operación del disco falló y se reintentó.',
          disco_157: 'El disco se desconectó de forma inesperada.',
        },
        tope: 'Se muestran como máximo {n} eventos.',
        cabeceraCopia: 'Eventos del disco (últimos {dias} días)',
      },
      equipo: {
        titulo: 'Mi equipo',
        copiarResumen: 'Copiar resumen',
        resumenCopiado: 'Resumen copiado',
        privacidad: 'El resumen no incluye números de serie ni identificadores únicos.',
        desconocido: 'desconocido',
        sinGpu: 'No se detectó ninguna',
        so: 'Sistema operativo',
        cpu: 'Procesador',
        ram: 'Memoria RAM',
        gpu: 'Tarjeta gráfica',
        placa: 'Placa base',
        disco: 'Disco {u}',
        compilacion: 'compilación {n}',
        nucleosHilos: '{n} núcleos, {h} hilos',
        ramDetalle: '{total} en total, {libre} libres',
        vram: '{v} de VRAM',
        discoDetalle: '{libre} libres de {total}',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'Resumen del equipo · WolfCore Dev {v}',
        resumenTituloSinVersion: 'Resumen del equipo · WolfCore Dev',
      },
      aplicacion: 'Versión de WolfCore Dev',
      navegador: 'Motor de la interfaz',
      plataforma: 'Plataforma',
      idioma: 'Idioma',
      zona: 'Zona horaria',
      nucleos: 'Núcleos lógicos',
      actualizar: 'Actualizar',
      path: 'PATH',
      pathVacio: 'El PATH está vacío.',
      herramientas: 'Herramientas de WolfCore Dev',
      noInstalada: 'No instalada',
      sinRespuesta: 'No respondió a tiempo',
      variables: 'Variables de entorno',
      filtro: 'Filtrar variables',
      enmascarada: 'Valor oculto: el nombre parece de un secreto.',
    },
    busqueda: {
      explicacion:
        'Busca en nombres y en contenido, sin seguir enlaces y sin leer binarios. Por defecto salta node_modules, vendor y .git.',
      origen: 'Dónde buscar',
      proyecto: 'Proyecto',
      elegirCarpeta: 'Elegir carpeta',
      elegirArchivo: 'Elegir archivo',
      sinOrigen: 'Elija un proyecto, una carpeta o un archivo.',
      consulta: 'Texto a buscar',
      modoNombre: 'Nombres',
      modoContenido: 'Contenido',
      modoAmbos: 'Ambos',
      regex: 'Expresión regular',
      mayusculas: 'Distinguir mayúsculas',
      incluir: 'Solo archivos (separe con comas, p. ej. *.php)',
      excluir: 'Saltar además (separe con comas)',
      buscar: 'Buscar',
      cancelar: 'Cancelar',
      buscando: 'Buscando…',
      sinResultados: 'Sin coincidencias.',
      truncado: 'Hay más resultados de los que se muestran: afine la búsqueda.',
      cancelada: 'Búsqueda cancelada.',
      abrir: 'Abrir en el editor',
      incluirPesadas: 'Incluir carpetas pesadas (node_modules, vendor, .git…)',
      contexto: 'Líneas de contexto',
      grupoNombres: (n: number) => `Por nombre (${n})`,
      grupoContenido: (n: number) => `Por contenido (${n})`,
      carpeta: 'carpeta',
      listaAria: 'Resultados de la búsqueda',
      atajos:
        '↑ ↓ para moverse, Enter para abrir en el editor, Esc para cancelar o volver al texto.',
      sensible: (n: number) =>
        `Archivo sensible: coincidencia en la línea ${n} (no se muestra su contenido).`,
      mostrarMas: (n: number) => `Mostrar ${n} más`,
      linea: (n: number) => `línea ${n}`,
      sinGrupo: 'Sin resultados en este grupo.',
      topeBytes: 'Se alcanzó el tope de lectura: afine la búsqueda.',
      coincidencias: (n: number) => `${n} ${n === 1 ? 'coincidencia' : 'coincidencias'}`,
      resumen: (archivos: number, examinados: number) =>
        `en ${archivos} ${archivos === 1 ? 'archivo' : 'archivos'} (${examinados} revisados)`,
    },
    compartir: {
      instaladores:
        'Los programas e instaladores (.exe, .msi) también se comparten aunque pasen de 8 MB, si de verdad lo son por su contenido.',
      navegadorBloquea:
        'Chrome, Edge y SmartScreen pueden avisar o bloquear la descarga de programas (.exe, .msi) desde direcciones poco conocidas: es una protección del navegador de quien descarga, no un fallo. Quien descargue puede elegir «Conservar», o usted puede enviar el programa dentro de un .zip.',
      clave: {
        pedir: 'Pedir usuario y contraseña además del enlace',
        usuario: 'Usuario',
        clave: 'Contraseña',
        generar: 'Generar otra',
        copiar: 'Copiar contraseña',
        ayuda:
          'Quien abra el enlace verá un cuadro del navegador que pide estos datos. Viajan cifrados por el túnel (HTTPS) y WolfCore Dev nunca los escribe en el registro. Compártalos por otro medio, no junto al enlace.',
      },
      explicacionResumen:
        'Publica una carpeta o archivo en internet, de solo lectura y con enlace temporal',
      explicacion:
        'Publica en internet, con un enlace temporal, una carpeta o un archivo de este equipo. Es de solo lectura: quien tenga el enlace puede ver y descargar, no subir ni cambiar nada. El enlace lleva un código secreto, vence a la hora que elija y se cierra al salir de WolfCore Dev. Nunca se comparten archivos .env, claves, la carpeta .git ni sitios con datos reales.',
      eleccion: 'Qué compartir',
      elegirCarpeta: 'Elegir carpeta…',
      elegirArchivo: 'Elegir archivo…',
      elegido: 'Elegido',
      duracion: 'Dejar de compartir en',
      duraciones: { m15: '15 minutos', h1: '1 hora', h4: '4 horas', h24: '24 horas', d7: '7 días' },
      recibir: {
        subcarpeta:
          'Se guardará en una subcarpeta nueva y vacía («Recibidos» con la fecha y la hora) dentro de esta, nunca junto a lo que ya contiene.',
        neutralizado: 'Renombrado a .txt',
        neutralizadoAyuda:
          'Windows lo abriría o lo interpretaría solo al mirar la carpeta (accesos directos, desktop.ini…): se le añadió .txt para que no haga nada.',
        sinEspacio:
          'Una subida se rechazó porque el disco no tiene espacio libre suficiente (se deja siempre 1 GB o el 5 % libre).',
        avisoTunel:
          'El túnel puede limitar el tamaño de cada envío: con Cloudflare rápido, los archivos de más de unos 100 MB pueden fallar aunque el tope sea mayor.',
        resumen: 'Publica una carpeta o archivo con enlace temporal, o recibe archivos de otros',
        explicacion:
          'Con «Recibir archivos» el enlace abre en cambio una página de subida: quien lo tenga puede enviarle archivos a la carpeta que usted elija, hasta los topes que fije. Los nombres se sanean, nada se sobrescribe, cada archivo queda marcado como llegado de internet (Windows lo trata con la cautela de una descarga) y los tipos ejecutables se señalan. La recepción también vence y se cierra al salir de WolfCore Dev.',
        duracion: 'Dejar de recibir en',
        dejar: 'Dejar de recibir',
        cierreAyuda:
          'Se cierra sola al vencer o al llenarse el tope total. Si queda espacio pero el siguiente archivo no cabe, sigue abierta hasta que venza o usted la cierre.',
        sinMarca: 'Sin marca de internet',
        activar: 'Recibir archivos en vez de compartir',
        aviso:
          'Quien tenga el enlace podrá subir archivos a la carpeta que elija, hasta los topes que fije. Lo que llegue puede traer virus: no abra nada que no esperaba, y menos lo marcado como ejecutable.',
        destino: 'Carpeta de destino',
        elegirDestino: 'Elegir carpeta de destino…',
        topeArchivo: 'Tope por archivo (MB)',
        topeTotal: 'Tope total (MB)',
        topesAyuda:
          'Al llegar al tope total, o a la hora de vencimiento, la recepción se cierra sola. Los nombres se sanean y nada se sobrescribe: si ya existe, se añade (1), (2)…',
        topeInvalido: 'El tope por archivo no puede ser mayor que el total.',
        iniciar: 'Recibir…',
        vacioTitulo: 'No está recibiendo archivos',
        vacioTexto:
          'Elija la carpeta donde se guardará lo que le envíen. Nada se abre hasta que lo confirme.',
        confirmarTitulo: 'Recibir archivos desde internet',
        confirmarPregunta: '¿Abrir una página de subida en internet?',
        confirmarAviso: (dur: string, total: string) =>
          `Durante ${dur} desde que el enlace esté listo, cualquiera que tenga el enlace podrá subir hasta ${total} a esta carpeta.`,
        confirmarBoton: 'Abrir la página de subida',
        activa: 'Recibiendo archivos',
        contador: (archivos: number, recibido: string, total: string) =>
          `Archivos: ${archivos} · ${recibido} de ${total}`,
        porArchivo: (max: string) => `hasta ${max} por archivo`,
        abrirCarpeta: 'Abrir carpeta',
        recibidos: 'Archivos recibidos',
        vacioRecibidos: 'Aún no ha llegado nada.',
        ejecutable: 'Ejecutable',
        ejecutableAyuda:
          'Los marcados como ejecutables pueden ejecutar código al abrirlos: ábralos solo si los esperaba y confía en quien los envió.',
        col: { hora: 'Hora', nombre: 'Nombre', tamano: 'Tamaño' },
        finTope: 'Se llegó al tope: se cerraron la página de subida y el túnel.',
        venceFecha: (cuando: string, restan: string) => `Vence el ${cuando} (${restan})`,
      },
      tunel: 'Túnel',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare (rápido, sin cuenta)',
        ngrok: 'ngrok (con su token)',
      },
      ngrokSinToken: 'ngrok necesita su token: guárdelo en las opciones del túnel de un sitio.',
      compartir: 'Compartir…',
      modo: {
        enlace: 'Enlace (túnel)',
        ftp: 'Red local por FTP',
        activo: 'Activo',
        irFtp: 'Compartir en la red local por FTP',
      },
      ftp: {
        avisoTitulo: 'El FTP va sin cifrar',
        aviso:
          'El usuario, la contraseña y los archivos viajan en claro por la red: cualquiera en ella podría verlos. Úselo solo en redes de confianza (su casa u oficina). Para internet o redes públicas use el enlace con túnel.',
        explicacion:
          'Abre un servidor FTP solo mientras comparte, con un usuario y una contraseña nuevos para esta vez. Los equipos de su red local entran con un cliente FTP (FileZilla, WinSCP o el Explorador de archivos).',
        soloLectura:
          'Por omisión es de solo lectura: se puede ver y descargar, pero no cambiar ni borrar nada.',
        permitirSubir: 'Permitir subir archivos',
        permitirSubirAyuda:
          'Lo que suban va a una subcarpeta nueva «Recibidos …» dentro de la carpeta compartida: con nombres seguros, sin pisar nada, marcado como llegado de otro equipo y con estos topes. Nada se borra ni se renombra.',
        subirSoloCarpeta: 'Para permitir subir, comparta una carpeta.',
        iniciar: 'Compartir por FTP…',
        abriendo: 'Abriendo el FTP…',
        activa: 'Compartido en la red local por FTP',
        direccion: 'Dirección',
        copiarDireccion: 'Copiar la dirección FTP',
        usuario: 'Usuario',
        clave: 'Contraseña',
        mostrarClave: 'Mostrar',
        ocultarClave: 'Ocultar',
        qr: 'Código QR de la dirección FTP',
        qrAviso: 'Solo lleva la dirección: la contraseña se escribe al conectarse.',
        ayudaCliente:
          'En el otro equipo, abra la dirección en el Explorador de archivos o en un cliente FTP (modo pasivo) y escriba el usuario y la contraseña. Si Windows pregunta por el cortafuegos, permita solo las redes privadas.',
        subidaEn: (carpeta: string) => `Se puede subir a la carpeta «${carpeta}».`,
        confirmarTitulo: '¿Compartir en la red local por FTP?',
        confirmarPregunta: 'Los equipos de su red local podrán ver y descargar esto:',
        confirmarAviso: (duracion: string) =>
          `Quien tenga el usuario y la contraseña podrá entrar durante ${duracion}. El FTP va sin cifrar: úselo solo en una red de confianza. Puede dejar de compartir antes.`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `Quien tenga el usuario y la contraseña podrá entrar durante ${duracion} y subir hasta ${total}. El FTP va sin cifrar: úselo solo en una red de confianza. Puede dejar de compartir antes.`,
        confirmarBoton: 'Compartir por FTP',
        fin: {
          vencio: 'El FTP se cerró: venció el tiempo.',
          tope: 'El FTP se cerró: se llegó al tope de lo que se podía recibir.',
        },
        finRed:
          'El FTP se cerró: el equipo cambió de red (otra IP local) y la dirección ya no era válida. Vuelva a compartir para obtener la nueva.',
        entradaBloqueada: 'Dirección bloqueada 15 min por demasiados intentos',
        intrusoPasv: 'Otro equipo intentó usar el canal de datos (cortado)',
        posibleIncompleto:
          'Por FTP no se conoce el tamaño total: si el otro equipo se cortó a mitad, el archivo puede estar incompleto. Compare el tamaño con el del original.',
        registroAyuda:
          'Entradas, descargas y subidas de los equipos de su red (nunca la contraseña).',
        registroVacio: 'Nadie se conectó todavía.',
        entrada: 'Entrada',
        entradaFallida: 'Entrada rechazada',
        vacio: {
          titulo: 'Nada compartido por FTP',
          texto: 'Elija una carpeta o un archivo para compartirlo con los equipos de su red local.',
        },
      },
      sinFtp: 'El FTP no se comparte por túnel: va sin cifrar y el túnel solo deja pasar HTTP.',
      vacio: {
        titulo: 'No hay nada compartido',
        texto:
          'Elija una carpeta o un archivo para obtener un enlace público temporal. Nada se publica hasta que lo confirme.',
      },
      grandes:
        'Los archivos de texto o de tipo desconocido de más de 8 MB no se comparten, porque no se pueden revisar por completo; las imágenes, el audio, el vídeo y los paquetes (zip, 7z, gz, pdf) sí. En el listado aparecen marcados.',
      comprimidos:
        'Un archivo comprimido (.zip, .7z, .gz) se comparte tal cual, sin mirar lo que lleva dentro: si dentro hay un .env o claves, se publican.',
      confirmar: {
        titulo: 'Compartir en internet',
        pregunta: '¿Publicar esto en internet?',
        rutaReal: 'Ruta real (con los enlaces resueltos)',
        ruta: 'Ruta exacta',
        aviso: (dur: string) =>
          `Quedará público en internet durante ${dur} desde que el enlace esté listo. Cualquiera que tenga el enlace podrá ver y descargar lo compartido.`,
        boton: 'Compartir en internet',
      },
      abriendo: 'Abriendo el túnel…',
      activa: 'Compartiendo',
      enlace: 'Enlace público',
      copiar: 'Copiar enlace',
      qr: 'Código QR del enlace',
      vence: (hasta: string, restan: string) => `Vence a las ${hasta} (${restan})`,
      restan: (min: number) => (min <= 1 ? 'menos de 1 minuto' : `${min} min`),
      dejar: 'Dejar de compartir',
      fin: {
        vencio: 'El tiempo terminó: se cerraron el servidor y el túnel.',
        tunel: 'El túnel se cerró y se dejó de compartir.',
      },
      registro: {
        titulo: 'Accesos',
        ayuda: 'Los últimos 200, solo en memoria. Nunca muestran el código secreto del enlace.',
        vacioTitulo: 'Aún no hay accesos',
        vacioTexto: 'Cada vez que alguien abra el enlace aparecerá aquí.',
        col: { hora: 'Hora', ip: 'IP', ruta: 'Ruta', codigo: 'Código' },
        sinPermiso: '(sin el código correcto)',
      },
    },
    miRed: {
      conexion: {
        titulo: 'Su conexión',
        ayuda: 'Cómo sale este equipo a la red. Se lee de este equipo sin enviar nada a la red.',
        leyendo: 'Leyendo la conexión…',
        sinConexion: 'Sin conexión: ningún adaptador tiene salida a la red.',
        tipos: { wifi: 'Wi-Fi', ethernet: 'Ethernet', vpn: 'VPN o túnel', otro: 'Otra conexión' },
        enUso: 'En uso',
        copiarIp: 'Copiar IP',
        velocidad: 'Velocidad de enlace',
        redWifi: 'Red Wi-Fi',
        red: 'Red',
        mascara: 'Máscara',
        ipv6Local: 'IPv6 de vínculo local',
        puerta: 'Puerta de enlace',
        dns: 'Servidores DNS',
        asignacion: 'Asignación',
        dhcp: 'Automática (DHCP)',
        fija: 'Fija (manual)',
        vence: (fecha: string) => `concesión hasta el ${fecha}`,
        perfil: 'Perfil de red',
        masDetalles: 'Más detalles',
        adaptador: 'Adaptador',
        mac: 'Dirección MAC',
        servidorDhcp: 'Servidor DHCP',
        obtenida: 'Concesión obtenida',
        otras: (cantidad: number) => `Otras conexiones activas (${cantidad})`,
        sinSalida: 'Sin salida a la red por este adaptador',
        ipPublica: 'IP pública',
        verIpPublica: 'Ver IP pública',
        ayudaIpPublica:
          'Al pulsar, se consulta un servicio externo (api.ipify.org) para saber con qué IP se le ve en internet. No se guarda.',
      },
      explicacionResumen: 'Vea su red sin controlar ningún equipo: solo lee y consulta',
      explicacion:
        'Vea su red sin controlar ningún equipo: las carpetas que este equipo comparte, los equipos de la red local y una prueba de velocidad. Solo lee y consulta: no hay control remoto, escritorio remoto ni ejecución en otros equipos.',
      carpetas: {
        titulo: 'Carpetas compartidas de este equipo',
        ayuda:
          'Lo que otros equipos de la red pueden abrir de este equipo. Las administrativas de Windows (C$, ADMIN$, IPC$) se ocultan y no se pueden quitar desde aquí.',
        mostrarAdministrativas: 'Mostrar las administrativas',
        administrativa: 'Administrativa',
        col: {
          nombre: 'Nombre',
          ruta: 'Carpeta',
          descripcion: 'Descripción',
          usuarios: 'Conexiones',
          acciones: 'Acciones',
        },
        dejar: 'Dejar de compartir',
        vacioTitulo: 'No comparte ninguna carpeta',
        vacioTexto: 'Ninguna carpeta de este equipo está compartida en la red.',
        confirmar: {
          titulo: 'Dejar de compartir una carpeta',
          pregunta: (nombre: string) => `¿Dejar de compartir «${nombre}»?`,
          efecto:
            'Los demás equipos dejarán de ver esta carpeta. Sus archivos no se borran ni se mueven.',
          uac: 'Requiere permisos de administrador: Windows mostrará un aviso de control de cuentas (UAC) que usted debe aceptar. Si lo cancela o no lo responde a tiempo, no se cambia nada.',
          entiendo:
            'Entiendo que se pedirán permisos de administrador y que la carpeta dejará de estar compartida.',
          boton: 'Continuar',
        },
        resultado: {
          quitada: (nombre: string) => `«${nombre}» ya no está compartida.`,
          cancelado: 'Se canceló el aviso de Windows: no se cambió nada.',
          tiempo: 'Se acabó el tiempo para aceptar el aviso de Windows: no se cambió nada.',
        },
      },
      equipos: {
        copiarIp: 'Copiar IP',
        origen: {
          dns: 'Nombre por DNS inverso',
          netbios: 'Nombre por NetBIOS',
          mdns: 'Nombre por mDNS',
          este_equipo: 'Nombre de este equipo',
        },
        estado: {
          enLinea: 'En línea',
          soloArp: 'Visto en la tabla ARP',
          esteEquipo: 'Este equipo',
          puerta: 'Puerta de enlace',
          desconocido: 'Desconocido',
          suyo: 'Suyo',
          ayudaSoloArp:
            'Este equipo habló con él hace poco, pero no respondió al ping: puede estar apagado o no contestar.',
        },
        titulo: 'Equipos de la red local',
        ayuda:
          'La lectura usa la tabla ARP de este equipo (los equipos con los que ya se comunicó): es inmediata y no envía nada a la red.',
        leer: 'Leer la red',
        redActiva: 'Red activa',
        perfil: {
          privado: 'red privada',
          publico: 'red pública',
          dominio: 'red de dominio',
          desconocido: 'perfil desconocido',
        },
        publica:
          'En redes públicas no se exploran otros equipos. Para cambiar la red a Privada en Windows: Configuración › Red e Internet › Propiedades › Perfil de red.',
        tunel: 'La red activa es una VPN o un túnel, así que no se exploran otros equipos.',
        ipEsteEquipo: 'IP de este equipo',
        perfilDesconocido:
          'No se pudo comprobar si la red es privada o pública, así que no se exploran otros equipos.',
        sinRed: 'No hay una red privada activa que explorar.',
        escanear: 'Buscar equipos',
        progreso: (hechos: number, total: number) => `Revisadas ${hechos} de ${total} direcciones…`,
        escaneoListo: (cantidad: number, red: string) =>
          `Búsqueda terminada en ${red}: ${cantidad} equipos en la lista.`,
        escaneoCancelado: (hechos: number, total: number) =>
          `Búsqueda cancelada tras revisar ${hechos} de ${total} direcciones.`,
        vacioTitulo: 'No hay equipos que mostrar',
        vacioTexto:
          'Pulse «Leer la red» para ver los equipos que este equipo ya conoce, sin enviar nada a la red. Si ya la leyó, pruebe «Buscar equipos».',
        col: {
          estado: 'Estado',
          ip: 'Dirección IP',
          nombre: 'Nombre',
          mac: 'MAC',
          fabricante: 'Fabricante',
        },
        ping: 'Hacer ping',
        verCarpetas: 'Ver carpetas',
        ayudaDesconocido: 'No lo ha marcado como suyo: podría ser un intruso en su red.',
        esMio: 'Es mío',
        quitarConocido: 'Quitar de mis equipos',
        alias: 'Alias',
        aliasTitulo: 'Ponerle un nombre a este equipo',
        aliasAyuda:
          'Un nombre para reconocerlo en la lista (p. ej. «Teléfono de Ana» o «TV del salón»). Solo lo ve usted, en este equipo.',
        bloquear: 'Bloquear en mi router',
        guiaBloqueo: {
          titulo: 'Bloquear este equipo en su router',
          intro:
            'La forma fiable de sacar a un intruso es desde el panel de su router, que es suyo: así queda fuera de verdad, no solo mientras su equipo esté encendido. WolfCore Dev no corta la conexión de otros equipos (eso sería un ataque); el bloqueo real lo hace el router.',
          pasos: [
            'Copie la dirección MAC del equipo con el botón de abajo.',
            'Abra el panel de su router. Suele pedir usuario y contraseña, que vienen en una pegatina del propio router.',
            'Busque «Control de acceso», «Filtrado MAC» o la lista de dispositivos conectados.',
            'Añada esa MAC a la lista de bloqueo, o cambie la contraseña del Wi-Fi (WPA2/WPA3) para que los equipos desconocidos dejen de entrar.',
          ],
          abrir: 'Abrir el router',
          copiarMac: 'Copiar la MAC',
          sinRouter: 'No se ve el router de esta red en la lista. Lea la red otra vez.',
          cerrar: 'Entendido',
        },
        confirmar: {
          nombres:
            'Para averiguar los nombres se hace una consulta de nombre (DNS, NetBIOS y mDNS) solo a los equipos encontrados. Va de 16 en 16 y como máximo 40 direcciones por segundo.',
          titulo: 'Buscar equipos en su red',
          texto: (red: string, cantidad: number) =>
            `Se enviará un ping a cada una de las ${cantidad} direcciones de ${red}, una tras otra y con límite de velocidad, para encontrar equipos.`,
          adaptador: (nombre: string) => `Adaptador de red: ${nombre}.`,
          limites:
            'Solo se explora su red privada activa (como mucho 254 direcciones). No se prueban puertos ni se entra en ningún equipo. Puede cancelar en cualquier momento.',
          boton: 'Buscar equipos',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${recibidos} de ${enviados} respuestas · media ${media} ms`,
        sinRespuesta: (enviados: number) => `0 de ${enviados} · sin respuesta`,
      },
      recursos: {
        titulo: (ip: string) => `Carpetas compartidas de ${ip}`,
        vacio: 'Este equipo no comparte carpetas visibles.',
        ayuda:
          'Se abren en el Explorador de archivos. Si el equipo pide usuario y contraseña, los pide Windows, no esta aplicación.',
        abrir: 'Abrir',
        fallo: {
          denegado: 'El equipo no deja ver sus carpetas sin credenciales.',
          inaccesible: 'No se pudo conectar con el equipo.',
          error: 'No se pudieron consultar las carpetas de ese equipo.',
        },
      },
      velocidad: {
        titulo: 'Prueba de velocidad',
        ayuda: (mb: number) =>
          `Mide la latencia, la bajada y la subida de su conexión a internet. Usa unos ${mb} MB de datos.`,
        nota: 'Esta prueba mide la velocidad real de su conexión en este momento, contra Cloudflare. Puede ser menor que la que contrató con su proveedor (50, 100 o 200 Mb): influyen el Wi-Fi, la hora del día y otros dispositivos conectados. Para comparar, conecte el equipo por cable.',
        medir: 'Medir velocidad',
        fases: {
          latencia: 'Midiendo la latencia…',
          bajada: 'Midiendo la bajada…',
          subida: 'Midiendo la subida…',
        },
        latencia: 'Latencia',
        bajada: 'Bajada',
        subida: 'Subida',
        cancelada: 'Medición cancelada: se muestra lo medido hasta ese momento.',
        incompleta: 'Una de las mediciones llegó a su plazo: ese valor es aproximado.',
        confirmar: {
          titulo: 'Medir la velocidad',
          texto: (bajada: number, subida: number, total: number) =>
            `Se descargarán unos ${bajada} MB y se subirán unos ${subida} MB a Cloudflare (speed.cloudflare.com): unos ${total} MB de datos en total. Si su conexión tiene límite de datos, tenga en cuenta este consumo.`,
          privacidad:
            'No se envía ningún dato suyo: lo que se sube son ceros. Puede cancelar en cualquier momento.',
          boton: 'Medir',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          'Cada bloque es una carpeta o un archivo y su superficie es proporcional a lo que ocupa. Pulse una carpeta para entrar en ella y use «Subir un nivel» o la ruta de arriba para volver. Los colores indican el tipo de archivo.',
        subir: 'Subir un nivel',
        entrar: 'Entrar en esta carpeta',
        camino: 'Dónde está',
        sinBloques:
          'Aquí no hay nada que dibujar: la carpeta está vacía o todo lo que contiene pesa muy poco.',
        tipos: 'Colores por tipo de archivo',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano} (${delActual} de la carpeta actual, ${deTotal} del total)`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen: 'Qué ocupa espacio: solo lee nombres y tamaños, no cambia nada',
      explicacion:
        'Muestra qué ocupa espacio en una unidad o en una carpeta. Solo lee nombres y tamaños (nunca el contenido), no sigue enlaces ni uniones y trabaja en un proceso aparte. No borra, mueve ni cambia nada.',
      unidades: 'Unidades',
      unidad: (ruta: string, etiqueta: string) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre: string, total: string) => `${libre} libres de ${total}`,
      sinUnidades: 'No se pudo leer la lista de unidades. Puede elegir una carpeta.',
      elegirCarpeta: 'Elegir carpeta…',
      analizando: 'Analizando…',
      leyendo: 'Leyendo',
      progreso: (archivos: string, carpetas: string, bytes: string) =>
        `${archivos} archivos · ${carpetas} carpetas · ${bytes}`,
      cancelar: 'Cancelar',
      cancelado: 'Análisis cancelado.',
      resumen: (total: string, archivos: string, carpetas: string) =>
        `${total} en ${archivos} archivos y ${carpetas} carpetas`,
      duracion: (segundos: string) => `Tardó ${segundos} s.`,
      vistas: {
        mapa: 'Mapa',
        arbol: 'Árbol',
        carpetas: 'Carpetas',
        archivos: 'Archivos',
        extensiones: 'Extensiones',
        barras: 'Barras',
      },
      arbolAyuda:
        'Ordenado por tamaño. Solo se ven las carpetas y los archivos que pesan al menos el 0,5 % del total; el resto se resume en «Otros».',
      carpetasAyuda:
        'Las 50 carpetas con más peso propio: lo que pesan los archivos que tienen directamente, sin contar sus subcarpetas.',
      archivosAyuda: 'Los 50 archivos más grandes.',
      extensionesAyuda: 'Las 20 extensiones que más ocupan; el resto va a «Otras extensiones».',
      col: {
        tipo: 'Tipo',
        uso: 'Uso del espacio',
        nombre: 'Nombre',
        tamano: 'Tamaño',
        porcentaje: 'Del total',
        archivos: 'Archivos',
        ruta: 'Ruta',
        extension: 'Extensión',
      },
      otros: (n: string) => `Otros (${n} archivos pequeños)`,
      sinExtension: '(sin extensión)',
      otrasExtensiones: 'Otras extensiones',
      expandir: (nombre: string) => `Expandir ${nombre}`,
      contraer: (nombre: string) => `Contraer ${nombre}`,
      abrir: 'Abrir en el Explorador',
      copiar: 'Copiar ruta',
      denegada: 'No se pudo leer',
      avisos: {
        enlaces: (n: number) =>
          `${n} ${n === 1 ? 'enlace o unión no se siguió' : 'enlaces o uniones no se siguieron'} y ${n === 1 ? 'cuenta' : 'cuentan'} 0.`,
        denegados: (n: number) =>
          `${n} ${n === 1 ? 'elemento no se pudo leer' : 'elementos no se pudieron leer'} (sin permiso o cambiaron durante el análisis). Sin permisos de administrador no se leen algunas carpetas del sistema: esta herramienta no los pide.`,
        enlacesDuros: (n: number) =>
          `${n} ${n === 1 ? 'nombre extra' : 'nombres extra'} de archivos con enlaces duros no se contaron dos veces.`,
        enlacesDurosIncompleto:
          'Había tantos enlaces duros que el registro se llenó: el total puede contar algún archivo dos veces.',
        truncado: 'Se alcanzó la profundidad máxima: hay carpetas sin contar.',
        tamanoLogico:
          'Los tamaños son lógicos (lo que dice cada archivo), no el espacio ocupado en el disco: los archivos de OneDrive solo en línea, los comprimidos o los dispersos pueden diferir.',
        verEnlaces: 'Ver los enlaces que no se siguieron',
      },
      limpieza: {
        titulo: 'Liberar espacio',
        texto:
          'Esta herramienta solo mide. Para borrar temporales y cachés que se regeneran, o versiones de servicios sin uso, use lo que ya existe:',
        temporales: 'Limpieza de disco',
        versiones: 'Versiones sin uso (Servicios)',
      },
      vacio: {
        titulo: 'Sin análisis todavía',
        texto: 'Elija una unidad o una carpeta para ver qué ocupa espacio. No se cambia nada.',
      },
      sinContenido: {
        titulo: 'Nada que contar',
        texto: 'Esa carpeta no tiene archivos que se puedan leer.',
      },
      barras: {
        ayuda:
          'Cada fila es una carpeta o un archivo de la carpeta que se ve, de mayor a menor, con su porcentaje y su tamaño. Pulse una carpeta (las que llevan ›) para entrar en ella y use «Subir un nivel» o la ruta de arriba para volver. La dona solo resume el reparto.',
        resto: (n: string, total: string) => `Y ${n} elementos más pequeños (${total} en total)`,
      },
    },
    diffCarpetas: {
      explicacionResumen: 'Compara dos carpetas sin cambiar nada en ellas',
      explicacion:
        'Compara dos carpetas sin cambiar nada en ellas: lo que solo está en una, lo que solo está en la otra y lo que es distinto. No sigue enlaces y trabaja en un proceso aparte.',
      carpetaA: 'Carpeta A',
      carpetaB: 'Carpeta B',
      elegir: 'Elegir carpeta',
      sinElegir: 'Sin elegir',
      comparar: 'Comparar',
      comparando: 'Comparando…',
      cancelar: 'Cancelar',
      cancelada: 'Comparación cancelada.',
      iguales: 'Las dos carpetas son iguales.',
      grupoSoloA: 'Solo en A',
      grupoSoloB: 'Solo en B',
      grupoDistintos: 'Distintos',
      grupo: (nombre: string, n: number) => `${nombre} (${n})`,
      vacio: 'Ninguno',
      resumen: (a: number, b: number, iguales: number) =>
        `A: ${a} archivos · B: ${b} archivos · ${iguales} iguales`,
      truncado: 'Se alcanzó un tope (archivos, profundidad o tamaño): la lista no está completa.',
      recortado: (mostrados: number, total: number) =>
        `Hay más archivos de los que se muestran (${mostrados} de ${total}).`,
      sinComparar: (n: number) =>
        `${n} archivos grandes con el mismo tamaño no se compararon por contenido.`,
      omitidos: (n: number) => `${n} enlaces, uniones o elementos especiales se saltaron.`,
      motivoTamano: 'distinto tamaño',
      motivoContenido: 'mismo tamaño, distinto contenido',
      tamano: (a: string, b: string) => `A: ${a} · B: ${b}`,
      elegirArchivo: 'Elija un archivo «distinto» de la lista para ver su diferencia.',
      soloEnUno: (lado: string) => `Este archivo solo existe en ${lado}.`,
      cargando: 'Leyendo los archivos…',
      binario: 'Los archivos son distintos, pero no son de texto: no se muestra el diff.',
      sensible:
        'Archivo sensible (.env, claves o datos reales): es distinto, pero no se muestra su contenido. Puede abrirlo en el editor, que pide una confirmación reforzada.',
      tope: (kb: number) =>
        `Los archivos son distintos, pero pasan de ${kb} KB: no se muestra el diff de texto.`,
      demasiadoDistinto: 'Los archivos son tan distintos que no se muestra el diff línea a línea.',
      saltos: {
        lf: 'LF',
        crlf: 'CRLF',
        mixto: 'saltos mezclados',
        ninguno: 'sin saltos de línea',
      },
      saltosDistintos: (a: string, b: string) => `Saltos de línea: A usa ${a} y B usa ${b}.`,
      soloSaltos:
        'El texto de las líneas es el mismo: solo cambian los saltos de línea (incluido el del final del archivo) o el BOM.',
      resumenArchivo: (agregadas: number, quitadas: number) =>
        `${agregadas} líneas agregadas, ${quitadas} quitadas`,
      truncadoArchivo: 'Se muestran solo las primeras filas.',
      lineasIguales: (n: number) => `… ${n} líneas iguales …`,
      abrirA: 'Abrir A en el editor',
      abrirB: 'Abrir B en el editor',
      atajos: '↑ ↓ para moverse, Enter para ver la diferencia, Esc para cancelar.',
      listaAria: (grupo: string) => `Archivos: ${grupo}`,
      detalleAria: 'Diferencias del archivo',
    },
    infoArchivo: {
      tipos: {
        excel: 'Hoja de cálculo',
        word: 'Documento de texto',
        powerpoint: 'Presentación',
        pdf: 'Documento PDF',
        imagen: 'Imagen',
        audio: 'Audio',
        video: 'Vídeo',
        comprimido: 'Archivo comprimido',
        codigo: 'Código',
        texto: 'Texto',
        ejecutable: 'Programa o script',
        basedatos: 'Base de datos',
        carpeta: 'Carpeta',
        otro: 'Archivo',
      },
      cambiar: 'Cambiar de archivo',
      sueltaOtro: 'O suelte aquí otro archivo o carpeta.',
      elegir: 'Elegir archivo',
      ayuda: 'Se lee en el equipo para calcular los hashes (máximo 200 MB).',
      nombre: 'Nombre',
      tamano: 'Tamaño',
      tipo: 'Tipo',
      modificado: 'Modificado',
      sinTipo: 'Desconocido',
      grande: 'El archivo supera 200 MB: se muestran los datos sin hashes.',
      calculando: 'Calculando hashes…',
      zona: 'Suelte aquí un archivo o una carpeta para ver su información. Solo se lee: no se modifica nada.',
      soltarEnVentana: 'Suelte para ver su información',
      ruta: 'Ruta',
      mime: 'Tipo MIME',
      creado: 'Creado',
      accedido: 'Último acceso',
      atributos: 'Atributos',
      soloLectura: 'Solo lectura',
      oculto: 'Oculto',
      ninguno: 'Ninguno',
      dimensiones: 'Dimensiones',
      sensible: 'Archivo sensible: se muestran sus datos, nunca su contenido.',
      esArchivo: 'Archivo',
      esCarpeta: 'Carpeta',
      tamanoTotal: 'Tamaño total',
      archivos: 'Archivos',
      carpetas: 'Subcarpetas',
      analizando: 'Analizando la carpeta…',
      cancelar: 'Cancelar',
      cancelado: 'Análisis cancelado.',
      abrirDisco: 'Abrir en Uso del disco',
      incompleto:
        'Algunos elementos no se contaron: enlaces, accesos denegados o carpetas demasiado grandes.',
      raizUnidadTitulo: '¿Analizar la unidad completa?',
      raizUnidadTexto:
        'Va a analizar {ruta}, una unidad entera. Puede tardar mucho y recorre todo su contenido. ¿Continuar?',
      raizUnidadAnalizar: 'Analizar',
    },
    clienteHttp: {
      mas: 'Más',
      pestanas: {
        etiqueta: 'Secciones del cliente HTTP',
        peticion: 'Petición',
        coleccion: 'Colección',
        historial: 'Historial',
        entornos: 'Entornos',
      },
      entorno: 'Entorno',
      sinEntorno: 'Sin entorno',
      metodo: 'Método',
      url: 'URL',
      urlPlaceholder: 'https://api.ejemplo.test/ruta o {{base}}/ruta',
      enviar: 'Enviar',
      enviarAtajo: 'Enviar (Ctrl+Enter)',
      cancelar: 'Cancelar',
      nueva: 'Nueva',
      guardar: 'Guardar en la colección',
      nombre: 'Nombre',
      nombrePlaceholder: 'Nombre de la petición',
      guardada: 'Petición guardada',
      ayudaVariables: 'Use {{variable}} para tomar valores del entorno elegido.',
      secciones: {
        params: 'Parámetros',
        cabeceras: 'Cabeceras',
        cuerpo: 'Cuerpo',
        auth: 'Autenticación',
        opciones: 'Opciones',
      },
      par: {
        clave: 'Nombre',
        valor: 'Valor',
        agregar: 'Agregar fila',
        quitar: 'Quitar fila',
        activa: 'Fila activa',
        falta: 'Falta el secreto: escríbalo para poder enviar.',
      },
      cuerpo: {
        tipo: 'Tipo de cuerpo',
        ninguno: 'Ninguno',
        json: 'JSON',
        form: 'Formulario (urlencoded)',
        multipart: 'Multipart (solo texto)',
        raw: 'Texto sin formato',
        tipoContenido: 'Content-Type',
        texto: 'Contenido',
        multipartAyuda: 'Solo campos de texto: no se envían archivos del disco.',
      },
      auth: {
        tipo: 'Tipo',
        ninguna: 'Ninguna',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API key',
        token: 'Token',
        usuario: 'Usuario',
        clave: 'Contraseña',
        nombre: 'Nombre de la cabecera o del parámetro',
        en: 'Enviar en',
        cabecera: 'Cabecera',
        query: 'Consulta (query)',
        ayuda:
          'El valor se guarda cifrado por el sistema; la colección, el historial y los entornos solo guardan una referencia.',
      },
      secreto: {
        guardado: 'Guardado (cifrado). Escriba para reemplazarlo.',
        mostrar: 'Mostrar',
        ocultar: 'Ocultar',
        quitar: 'Quitar',
        valor: 'Valor guardado',
        porNombre: 'Se guardará cifrado porque el nombre parece un secreto.',
      },
      opciones: {
        plazo: 'Plazo (segundos)',
        plazoAyuda: 'De 1 a 120 segundos.',
        ignorarCert: 'Ignorar errores de certificado en esta petición',
        ignorarAviso:
          'Peligroso: la conexión deja de estar verificada. Solo vale para esta petición y su host. Los sitios .test de WolfCore ya se validan con su propia CA.',
        limites:
          'Respuesta de hasta 10 MB y 10 redirecciones como máximo. Sin cookies guardadas ni proxy del sistema.',
      },
      respuesta: {
        enviando: 'Enviando…',
        estado: 'Estado',
        tiempo: 'Tiempo',
        tamano: 'Tamaño',
        cuerpo: 'Cuerpo',
        cabeceras: 'Cabeceras',
        redirecciones: 'Redirecciones',
        vacioTitulo: 'Todavía no hay respuesta',
        vacioTexto: 'Escriba una URL y pulse Enviar. La petición sale desde WolfCore Dev.',
        binario: (bytes: number, tipo: string) =>
          `Binario de ${bytes} bytes, tipo ${tipo || 'desconocido'}.`,
        sinCuerpo: 'La respuesta no trae cuerpo.',
        truncada: 'La respuesta pasó de 10 MB: se cortó y está incompleta.',
        parcial: (mostrados: number) => `Se muestran los primeros ${mostrados} caracteres.`,
        sinRedirecciones: 'No hubo redirecciones.',
        salto: (n: number) => `Salto ${n}`,
        urlFinal: 'URL final',
        certIgnorado: 'Se ignoraron los errores de certificado en esta petición.',
        caWolf: 'Verificado con la CA de WolfCore Dev.',
        copiar: 'Copiar el cuerpo',
        copiado: 'Cuerpo copiado',
        formato: 'JSON con formato',
        crudo: 'Texto original',
      },
      curl: {
        copiar: 'Copiar como curl',
        incluir: 'Incluir credenciales',
        incluirAyuda:
          'Desmarcado, los valores secretos salen como <secreto>. Marcado, el comando lleva las credenciales reales.',
        copiado: 'Comando curl copiado',
        importar: 'Importar curl',
        importarTitulo: 'Importar un comando curl',
        importarAyuda:
          'Pegue un comando curl. Solo se lee como texto: no se ejecuta nada. Las credenciales pasan al almacén cifrado.',
        importarPlaceholder:
          "curl -X POST https://api.ejemplo.test/ruta -H 'Accept: application/json'",
        importarBoton: 'Importar',
        importada: 'Petición importada a la colección',
        avisos: {
          opcion_ignorada: (d: string) => `Opción ignorada: ${d}`,
          archivo_ignorado: (d: string) => `No se leen archivos del disco: ${d}`,
          inseguro_ignorado:
            'Se ignoró -k/--insecure. Si lo necesita, active a mano «Ignorar errores de certificado».',
          comando_cortado: 'Se ignoró lo que sigue a un operador del shell (|, ;, &, >).',
          sin_evaluar:
            'El texto tenía $(…), comillas invertidas o variables de shell: no se evalúan y quedan como texto.',
          url_sin_esquema: 'La URL no tenía esquema: se usó http://.',
          varias_urls: (d: string) => `Se ignoró un argumento adicional: ${d}`,
          cabecera_invalida: (d: string) => `Se ignoró una cabecera no válida: ${d}`,
          secretos_guardados:
            'Las credenciales importadas se guardaron cifradas; la colección solo guarda su referencia.',
        },
      },
      coleccion: {
        vacioTitulo: 'La colección está vacía',
        vacioTexto: 'Guarde una petición o importe un comando curl para tenerla a mano.',
        abrir: 'Abrir',
        borrar: 'Borrar',
        borrada: 'Petición borrada',
      },
      historial: {
        vacioTitulo: 'Sin historial',
        vacioTexto:
          'Aquí quedan las últimas 100 peticiones, sin credenciales: las cabeceras sensibles salen como ***.',
        abrir: 'Abrir',
        limpiar: 'Limpiar historial',
        sinRespuesta: 'Sin respuesta',
      },
      entornos: {
        vacioTitulo: 'Sin entornos',
        vacioTexto:
          'Un entorno define variables como {{base}} o {{token}}. Las marcadas como secretas se guardan cifradas.',
        nuevo: 'Nuevo entorno',
        nombre: 'Nombre del entorno',
        variable: 'Variable',
        valor: 'Valor',
        secreta: 'Secreta',
        agregar: 'Agregar variable',
        quitar: 'Quitar variable',
        guardar: 'Guardar entorno',
        guardado: 'Entorno guardado',
        borrar: 'Borrar entorno',
        borrado: 'Entorno borrado',
        usar: 'Usar este entorno',
        activo: 'Activo',
        sinNombre: 'Escriba un nombre para el entorno.',
      },
    },
    websocket: {
      url: 'URL (ws:// o wss://)',
      conectar: 'Conectar',
      desconectar: 'Desconectar',
      mensaje: 'Mensaje',
      enviar: 'Enviar',
      urlInvalida: 'Escriba una URL que empiece por ws:// o wss://.',
      conectando: 'Conectando…',
      conectado: 'Conectado',
      desconectado: 'Desconectado',
      error: 'Error de conexión',
      cerrado: (codigo: number, motivo: string) =>
        `Cerrado (${codigo}${motivo ? `: ${motivo}` : ''})`,
      enviado: 'Enviado',
      recibido: 'Recibido',
      binario: (n: number) => `[binario, ${n} bytes]`,
      vacio: 'Sin mensajes todavía.',
      tope: 'Se guardan los últimos 500 mensajes; cada uno se muestra hasta 10 KB.',
    },
    qrWifi: {
      ssid: 'Nombre de la red (SSID)',
      clave: 'Contraseña',
      seguridad: 'Seguridad',
      segWpa: 'WPA / WPA2 / WPA3',
      segWep: 'WEP',
      segNinguna: 'Sin contraseña',
      oculta: 'Red oculta',
      mostrar: 'Mostrar',
      ocultar: 'Ocultar',
      aviso:
        'El código QR contiene la contraseña tal cual: quien lo vea o lo fotografíe puede conectarse a su red. Se genera aquí, no se guarda y se borra al cerrar este panel.',
      avisoPng:
        'El PNG que se descarga también lleva la contraseña dentro del código: guárdelo donde solo usted lo vea.',
      escribala:
        'La contraseña la escribe usted: WolfCore Dev nunca lee las contraseñas de Wi-Fi guardadas en el sistema.',
      errorSsid: 'Escriba el nombre de la red (hasta 32 caracteres).',
      errorClave: 'Escriba la contraseña.',
      errorClaveWpa: 'Una contraseña WPA tiene entre 8 y 63 caracteres.',
      vacio: 'Complete los datos para ver el código.',
      alt: 'Código QR para conectarse a la red Wi-Fi',
      descargar: 'Descargar PNG',
      largo: 'Los datos son demasiado largos para un QR.',
    },
    imagenes: {
      accionRedimensionar: 'Redimensionar',
      accionVectorizar: 'Vectorizar a SVG',
      accionMejorar: 'Mejorar con IA',
      redimModo: 'Cómo cambiar el tamaño',
      porPixeles: 'Por píxeles',
      porPorcentaje: 'Por porcentaje',
      porDpi: 'Por DPI',
      anchoPx: 'Ancho (px)',
      altoPx: 'Alto (px)',
      mantener: 'Mantener la proporción',
      porcentajeEtiqueta: 'Porcentaje',
      dpiOrigen: 'DPI de origen',
      dpiDestino: 'DPI de destino',
      sufijoEtiqueta: 'Sufijo de la copia',
      copiaAviso: (s: string) =>
        `Se guarda una copia junto al original con el sufijo «${s}». El original nunca se modifica ni se sobrescribe; si el nombre ya existe, se añade (1).`,
      tamanoResultado: (a: number, b: number) => `Resultado: ${a}×${b} px`,
      redimensionar: 'Redimensionar',
      redimensionando: 'Redimensionando…',
      elegirLote: 'Elegir varias imágenes…',
      loteElegidas: (n: number) => (n === 1 ? '1 imagen elegida' : `${n} imágenes elegidas`),
      loteProgreso: (h: number, total: number) => `Imagen ${h} de ${total}`,
      loteResumen: (ok: number, mal: number) => {
        const c = ok === 1 ? 'Listo: 1 copia creada' : `Listo: ${ok} copias creadas`;
        return mal === 0 ? `${c}.` : `${c} y ${mal} con error.`;
      },
      detener: 'Detener',
      copiaCreada: (archivo: string) => `Copia creada: ${archivo}`,
      midiendo: 'Midiendo la velocidad de este equipo…',
      tiempoEstimado: (d: string) => `Tiempo estimado: ${d}`,
      colores: 'Colores',
      detalle: 'Detalle',
      detalleBajo: 'Bajo',
      detalleMedio: 'Medio',
      detalleAlto: 'Alto',
      vectorizar: 'Vectorizar',
      vectorizando: 'Trazando…',
      vectorAviso:
        'La imagen se reduce a 1200 px de lado antes de trazar. Funciona bien con logotipos, dibujos y capturas de pocos colores; una fotografía sale poco fiel y el archivo puede pesar mucho.',
      trazados: (n: number) => `${n} trazados`,
      guardarSvg: 'Guardar SVG',
      errorVectorizar: 'No se pudo vectorizar esta imagen (puede tener demasiado detalle).',
      sufijoVectorizada: '-vector',
      mejoraFactor: 'Factor',
      mejoraTipo: 'Tipo de imagen',
      tipoFoto: 'Foto',
      tipoDibujo: 'Dibujo',
      mejoraConIa: (gpu: string) =>
        `Se usará la IA en su tarjeta gráfica (${gpu}). Nada sale de este equipo.`,
      avisoNoInstalada:
        'El programa de mejora con IA no está instalado. Mientras tanto se usa el método clásico (Lanczos): agranda la imagen, pero NO es IA y no inventa detalle nuevo.',
      avisoSinGpu:
        'No se encontró una tarjeta gráfica compatible con Vulkan. Se usa el método clásico (Lanczos): agranda la imagen, pero NO es IA y no inventa detalle nuevo.',
      avisoAlterada:
        'El programa de mejora cambió después de instalarse y no se usa. Se usa el método clásico (Lanczos): agranda la imagen, pero NO es IA.',
      mejoraDescarga:
        'Descarga opcional del programa oficial (release de GitHub del proyecto), verificada con su huella SHA-256. Pesa pocos MB y sus imágenes no salen del equipo.',
      instalarMejora: 'Instalar el programa de mejora',
      instalandoMejora: 'Instalando…',
      mejoraHonesta:
        'La IA añade detalle plausible; no recupera lo que la imagen no tenía. En texto pequeño o rostros puede inventar rasgos: revise el resultado.',
      mejorar: 'Mejorar',
      mejorando: 'Mejorando…',
      cancelarMejora: 'Cancelar',
      mejoraCancelada: 'Mejora cancelada.',
      resultadoIa: (s: number) => `Mejorada con IA en ${s} s.`,
      resultadoClasico: 'Ampliada con el método clásico (Lanczos). No es IA.',
      sufijoMejorada: '-mejorada',
      elegir: 'Elegir imagen',
      ayuda:
        'Se procesa en este equipo (hasta 30 MB y 12000 px por lado). El original no se modifica: el resultado es un archivo nuevo.',
      original: 'Original',
      accion: 'Qué hacer',
      aIco: 'Convertir a ICO',
      convertir: {
        accion: 'Convertir formato',
        ayuda:
          'Cambie el formato de una o varias imágenes (PNG, JPEG, GIF, WebP, BMP, AVIF, ICO o SVG). Se crea una copia con la nueva extensión; el original no se toca y nada sale de este equipo.',
        formato: 'Formato de salida',
        sinPerdida: 'Sin pérdida (más grande, idéntica al original)',
        bmp32: 'BMP de 32 bits (conserva la transparencia)',
        fondo: 'Fondo para lo transparente',
        ladoSvg: 'Tamaño del SVG al rasterizarlo (lado mayor, px)',
        destino: 'Guardar',
        junto: 'Junto al original',
        otraCarpeta: 'En otra carpeta…',
        nombre: (nombre: string) => `Nombre de la copia: ${nombre} (si ya existe, se añade «(1)»).`,
        boton: 'Convertir',
        convirtiendo: 'Convirtiendo…',
        archivo: 'Archivo creado',
        notas: 'Notas',
        avisos: {
          vectorial: 'El SVG se convierte en una imagen de píxeles del tamaño elegido.',
          animacion: 'De un GIF animado solo se convierte el primer fotograma.',
          transparencia:
            'Este formato no tiene transparencia: lo transparente se rellena con el color de fondo.',
          calidad: 'Compresión con pérdida: a menor calidad, archivo más pequeño y menos detalle.',
          paleta: 'GIF admite 256 colores como mucho y una transparencia de todo o nada.',
        },
        avisosCortos: {
          vectorial: 'rasterizado',
          animacion: 'solo el primer fotograma',
          transparencia: 'transparencia sobre el fondo',
          calidad: 'con pérdida',
          paleta: '256 colores',
        },
      },
      comprimir: 'Comprimir',
      tamanos: 'Tamaños del ICO',
      formato: 'Formato',
      calidad: 'Calidad',
      ladoMax: 'Lado máximo en px (vacío = el original)',
      procesar: 'Procesar',
      procesando: 'Procesando…',
      guardar: 'Guardar como…',
      antes: 'Antes',
      despues: 'Después',
      sinMejora: 'El resultado no pesa menos que el original: pruebe con otra calidad o formato.',
      errorAbrir: 'No se pudo abrir la imagen en este equipo.',
      errorProcesar: 'No se pudo procesar la imagen.',
      sufijoComprimida: '-comprimida',
      nombreCaptura: 'captura-de-pantalla',
      dimensiones: (ancho: number, alto: number) => `${ancho}×${alto} px`,
      ahorro: (porcentaje: number) =>
        porcentaje > 0
          ? `${porcentaje} % menos`
          : porcentaje < 0
            ? `${-porcentaje} % más`
            : 'sin cambio',
      guardado: (archivo: string) => `Guardado en ${archivo}`,
    },
    comprimir: {
      zip: 'Comprimir a ZIP',
      zipAyuda:
        'Elija archivos o carpetas. No se siguen enlaces y el ZIP es un archivo nuevo: nunca se sobrescribe uno existente.',
      agregarArchivos: 'Agregar archivos',
      agregarCarpeta: 'Agregar carpeta',
      quitar: 'Quitar',
      vacio: 'Aún no hay nada elegido.',
      crearZip: 'Crear ZIP…',
      creando: 'Creando…',
      pdf: 'Optimizar PDF',
      pdfAyuda:
        'Se vuelve a guardar con flujos de objetos, en un hilo aparte. Solo se crea el archivo si pesa menos; no se abren PDF protegidos con contraseña. El original no se toca. Ojo: al re-guardar se pierden las firmas digitales y el cumplimiento de PDF/A.',
      elegirPdf: 'Elegir PDF',
      optimizar: 'Optimizar…',
      optimizando: 'Optimizando…',
      antes: 'Antes',
      despues: 'Después',
      sinMejora: 'El PDF no pesaría menos al optimizarlo: no se creó ningún archivo.',
      sufijoOptimizado: '-optimizado',
      omitidos: (n: number) =>
        `${n} ${n === 1 ? 'enlace, carpeta ilegible o archivo especial no se incluyó' : 'enlaces, carpetas ilegibles o archivos especiales no se incluyeron'}.`,
      archivos: (n: number) => `${n} ${n === 1 ? 'archivo' : 'archivos'}`,
      ahorro: (porcentaje: number) =>
        porcentaje > 0
          ? `${porcentaje} % menos`
          : porcentaje < 0
            ? `${-porcentaje} % más`
            : 'sin cambio',
      guardado: (archivo: string) => `Guardado en ${archivo}`,
    },
    conversor: {
      motorAyudaResumen: 'Qué convierte WolfCore Dev solo y qué suma LibreOffice',
      necesitaMotor: 'Necesita LibreOffice',
      aproximada: 'El diseño puede cambiar',
      variasPaginas: 'Un PDF de varias páginas se guarda como un .zip con una imagen por página.',
      avisoMotor:
        'Esta conversión necesita LibreOffice. Descárguelo más abajo (motor opcional) o elija otra conversión.',
      cancelar: 'Cancelar conversión',
      pdfTitulo: 'Operaciones de PDF',
      pdfAyuda:
        'Todo se hace en este equipo y siempre se crea un archivo nuevo: los originales no se tocan.',
      unir: 'Unir PDF',
      unirAyuda: 'Junta varios PDF en uno, en el orden de la lista.',
      dividir: 'Dividir PDF',
      dividirAyuda: 'Separa un PDF por páginas o rangos; si salen varias partes, van en un .zip.',
      comprimir: 'Comprimir PDF',
      comprimirAyuda: 'Lo vuelve a guardar más liviano; si no pesa menos, no crea nada.',
      rotar: 'Girar PDF',
      rotarAyuda: 'Gira todas las páginas o solo las que indique.',
      agregarPdf: 'Agregar PDF',
      subir: 'Subir',
      bajar: 'Bajar',
      paginas: 'Páginas (opcional)',
      paginasAyuda:
        'Por ejemplo 1-3, 5. Vacío: todas las páginas (en Dividir, una parte por página).',
      grados: 'Giro',
      unirBoton: 'Unir y guardar…',
      dividirBoton: 'Dividir y guardar…',
      rotarBoton: 'Girar y guardar…',
      motorTitulo: 'Motor LibreOffice (opcional)',
      motorSistema: 'Usando el LibreOffice instalado en este equipo.',
      motorPropio: (v: string) => `Usando el LibreOffice que descargó WolfCore Dev (${v}).`,
      motorNinguno:
        'No hay un motor de LibreOffice: solo están las conversiones que WolfCore Dev hace por sí solo.',
      motorAyuda:
        'Sin el motor, WolfCore Dev convierte por sí solo: Word a HTML, Markdown y texto; Excel y CSV entre sí; Markdown y HTML a PDF; PDF a texto, JPG y PNG; e imágenes entre sí. Con LibreOffice se suman Word a PDF y ODT, Excel a PDF, ODS y HTML, PowerPoint a PDF, ODS a Excel, PDF y CSV, y PDF a Word (el diseño puede cambiar).',
      motorOficial:
        'Se descarga el MSI oficial de The Document Foundation, se verifica su huella SHA-256 y se extrae sin instalarlo (sin administrador).',
      motorDescargar: (mb: number) => `Descargar LibreOffice (${mb} MB)`,
      motorDescargando: 'Descargando y preparando… puede tardar varios minutos.',
      motorQuitar: 'Quitar el motor descargado',
      motorListo: 'LibreOffice listo para convertir.',
      motorQuitado: 'Motor quitado.',
      cuadriculaGrados90: '90° a la derecha',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '90° a la izquierda',
      avisoLibreOfficeResumen: 'Esta conversión usa el LibreOffice ya instalado',
      ayuda:
        'Se convierte en este equipo: el documento no se sube a ningún sitio. El original no se modifica; el resultado es un archivo nuevo y nunca se sobrescribe uno existente.',
      elegir: 'Elegir documento',
      tipoNoSoportado:
        'No hay conversiones para ese tipo de archivo. Se admiten docx, xlsx, csv, md, html y pdf (y odt, pptx y doc con LibreOffice).',
      convertirA: 'Convertir a',
      convertir: 'Convertir…',
      convirtiendo: 'Convirtiendo…',
      avisoLibreOffice:
        'Esta conversión usa LibreOffice, que ya está instalado en este equipo. WolfCore Dev no lo instala ni lo descarga: lo abre sin ventana y con un perfil temporal.',
      sinLibreOffice:
        'Si instala LibreOffice también podrá convertir odt, pptx y doc (WolfCore Dev no lo instala).',
      limites:
        'Por seguridad hay límites: hasta 50 MB (10 MB para md y html), 120 s, 200 000 filas, 1000 columnas y 5 millones de celdas; los archivos que parecen un ZIP bomba o traen entidades XML se rechazan.',
      guardado: (archivo: string) => `Guardado en ${archivo}`,
    },
    contrasenas: {
      pestanaFortaleza: 'Fortaleza',
      fortaleza: {
        etiqueta: 'Contraseña a medir',
        marcador: 'Escriba una contraseña',
        privacidad: 'Se mide aquí mismo: nada sale de su equipo ni se guarda.',
        mostrar: 'Mostrar',
        ocultar: 'Ocultar',
        niveles: ['Muy débil', 'Débil', 'Regular', 'Fuerte', 'Muy fuerte'],
        sinAvisos: 'Sin observaciones.',
        estimacion: 'Es una estimación, no una garantía.',
        avisos: {
          straightRow: 'Una fila de teclas seguidas es fácil de adivinar.',
          keyPattern: 'Los patrones de teclado cortos son fáciles de adivinar.',
          simpleRepeat: 'Repetir un carácter o un grupo apenas la refuerza.',
          extendedRepeat: 'Los grupos repetidos son fáciles de adivinar.',
          sequences: 'Las secuencias como abc o 6543 son fáciles de adivinar.',
          recentYears: 'Evite años recientes y fechas ligadas a usted.',
          dates: 'Evite fechas: son fáciles de adivinar.',
          topTen: 'Está entre las diez contraseñas más usadas.',
          topHundred: 'Está entre las cien contraseñas más usadas.',
          common: 'Es una contraseña muy usada.',
          similarToCommon: 'Se parece a una contraseña muy usada.',
          wordByItself: 'Una palabra suelta es fácil de adivinar.',
          namesByThemselves: 'Un nombre o apellido suelto es fácil de adivinar.',
          commonNames: 'Los nombres y apellidos comunes son fáciles de adivinar.',
          userInputs: 'No use datos que otros conozcan de usted.',
          l33t: 'Cambiar letras por símbolos previsibles (@ por a) ayuda poco.',
          reverseWords: 'Escribir las palabras al revés ayuda poco.',
          allUppercase: 'Poner todo en mayúsculas ayuda poco.',
          capitalization: 'Poner la primera letra en mayúscula ayuda poco.',
          associatedYears: 'Evite años asociados a usted.',
          repeated: 'Evite palabras y caracteres repetidos.',
          longerKeyboardPattern: 'Use un patrón de teclado más largo y cambie de dirección.',
          anotherWord: 'Añada una o dos palabras más; las poco comunes ayudan.',
          useWords: 'Varias palabras al azar forman una buena contraseña.',
          noNeed: 'Se puede ser seguro sin símbolos ni números: lo que cuenta es el largo.',
        },
      },
      pestanaGenerar: 'Generar',
    },
    nit: {
      explicacionResumen: 'Cómo se calcula el dígito de verificación',
      explicacion:
        'La DIAN multiplica cada cifra del NIT, de derecha a izquierda, por 3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67 y 71, suma los productos y divide entre 11. Si el residuo es 0 o 1, ese es el dígito; si no, el dígito es 11 menos el residuo. Se calcula aquí mismo: no se consulta el RUT.',
      etiqueta: 'NIT (sin el dígito de verificación)',
      marcador: 'Ej.: 800.197.268',
      formatos:
        'Puede escribirlo con puntos, comas o espacios. Si añade un guion y un dígito (800197268-4), se comprueba ese dígito.',
      dv: 'Dígito de verificación',
      completo: 'NIT completo',
      copiar: 'Copiar NIT',
      copiarSinPuntos: (nit: string) => `Copiar ${nit}`,
      dvCorrecto: (dv: string) => `El dígito escrito (${dv}) es correcto.`,
      dvIncorrecto: (escrito: string, correcto: string) =>
        `El dígito escrito (${escrito}) no coincide: el correcto es ${correcto}.`,
      errores: {
        caracteres:
          'Escriba solo cifras (se admiten puntos, comas, espacios y un guion antes del dígito).',
        largo: 'Un NIT tiene como mucho 15 cifras.',
        dv: 'Después del guion va un solo dígito.',
      },
      calculoTitulo: 'Ver el cálculo',
      calculo: (productos: string, suma: string, residuo: string, dv: string) =>
        `${productos} = ${suma}. ${suma} entre 11 deja un residuo de ${residuo}, así que el dígito es ${dv}.`,
      cedulaTitulo: 'La cédula no tiene dígito de verificación.',
      cedula:
        'El DV solo existe para el NIT. Aunque una persona natural use su número de cédula como NIT, el dígito es del NIT (se ve en el RUT), no de la cédula.',
      privacidad: 'Nada de lo que escribe sale del equipo ni se guarda.',
    },
    listaComas: {
      explicacionResumen: 'Para qué sirve',
      explicacion:
        'Pegue una columna de Excel (una por línea) y obtendrá los valores separados por comas, listos para una consulta SQL (WHERE id IN (…)) o para una celda. Si pega un texto separado por comas, punto y coma o tabuladores, lo vuelve una lista, uno por línea. La dirección se detecta sola y todo se convierte aquí mismo, sin conexión.',
      ejemplo:
        'Ejemplo: una columna con 101, 102 y 103 se convierte en «101,102,103»; con «Envolver en IN ( … )», en «IN (101,102,103)», listo para pegar en un WHERE.',
      probarEjemplo: 'Probar con un ejemplo',
      entrada: 'Texto de entrada',
      marcador: 'Pegue aquí una columna de Excel o un texto separado por comas',
      salida: 'Resultado',
      formas: {
        lineas: 'una por línea',
        tabulador: 'separado por tabuladores',
        puntoComa: 'separado por punto y coma',
        punto: 'separado por puntos',
        coma: 'separado por comas',
        uno: 'un solo elemento',
        vacio: 'vacío',
      },
      direcciones: {
        aComas: 'lista → separado por comas',
        aLista: 'separado → lista (una por línea)',
      },
      estado: (forma: string, direccion: string) => `Entrada: ${forma}. Conversión: ${direccion}.`,
      forzada: '(elegida a mano)',
      invertir: 'Invertir dirección',
      automatica: 'Dirección automática',
      intercambiar: 'Intercambiar',
      opciones: {
        separador: 'Separador',
        comillas: 'Comillas',
        escapar: "Escapar comillas internas (O'Brien → 'O''Brien')",
        quitarDuplicados: 'Quitar duplicados',
        quitarVacios: 'Quitar vacíos',
        recortar: 'Recortar espacios',
        ordenar: 'Ordenar',
        envolverIn: 'Envolver en IN ( … ) para SQL',
      },
      separadores: {
        coma: 'Coma (,)',
        comaEspacio: 'Coma y espacio (, )',
        puntoComa: 'Punto y coma (;)',
        punto: 'Punto (.)',
        tabulador: 'Tabulador',
        saltoLinea: 'Salto de línea',
      },
      comillasOpciones: {
        auto: 'Automáticas',
        ninguna: 'Ninguna',
        simples: "Simples ('SQL')",
        dobles: 'Dobles (")',
      },
      numeros:
        'Todos los elementos son números: con «Automáticas» y en modo SQL van sin comillas. Elija «Simples» si la columna es de texto.',
      elementos: (n: number) => (n === 1 ? '1 elemento' : `${n} elementos`),
      duplicados: (n: number) => `Duplicados quitados: ${n}`,
      vacios: (n: number) => `Vacíos quitados: ${n}`,
      copiar: 'Copiar resultado',
      sinResultado: 'Escriba o pegue un texto arriba.',
      privacidad: 'Todo se convierte en el equipo: nada sale ni se guarda.',
    },
    aparienciaTerm: {
      titulo: 'Efecto acrílico y opacidad',
      ayuda:
        'Se cambia en los valores por defecto de todos los perfiles de Windows Terminal (useAcrylic y opacity). Verá el cambio antes de escribir, se guarda una copia con fecha y solo se tocan esas dos claves.',
      sinTerminal:
        'No se encontró la configuración de Windows Terminal: instálelo desde Microsoft Store y ábralo una vez.',
      acrilico: 'Efecto acrílico (fondo translúcido y desenfocado)',
      opacidad: (n: number) => `Opacidad: ${n} %`,
      muestraNota:
        'Muestra aproximada: la terminal real depende de Windows y de su fondo de escritorio.',
      actual: (acrilico: string, opacidad: string) =>
        `Ahora: acrílico ${acrilico}, opacidad ${opacidad} %`,
      si: 'sí',
      no: 'no',
      sinArchivo: 'No está instalado o nunca se abrió.',
      noEditable: 'Su settings.json no se puede editar con seguridad: no se modifica.',
      aplicar: (nombre: string) => `Aplicar en ${nombre}`,
    },
  },
  doctor: {
    revisandoLento: (s: number): string =>
      `Revisando desde hace ${s} s. El cortafuegos y el antivirus pueden tardar hasta 15 segundos.`,
    perfilesFirewall: {
      Private: 'privado',
      Public: 'público',
      Domain: 'de dominio',
      Any: 'cualquiera',
    },
    descripcion:
      'Busca problemas habituales (puertos ocupados, certificados, el archivo hosts, el antivirus…) y le propone cómo arreglarlos.',
    revisarAhora: 'Revisar ahora',
    revisando: 'Revisando…',
    sinRevision: 'Todavía no hay una revisión. Pulse «Revisar ahora».',
    sinHallazgos: 'Todo en orden: no se encontraron problemas.',
    gravedades: { error: 'Errores', aviso: 'Avisos', info: 'Información' },
    evidencia: 'Lo que se vio',
    evidencias: {
      proceso_aislado: 'Paquete: {paquete}',
      copia_aislada: 'Copia aislada: {ruta}',
      texto: '{texto}',
      puerto_dueno: 'Puerto {puerto}: {proceso} (PID {pid})',
      puerto_dueno_exe: 'Puerto {puerto}: {proceso} (PID {pid}) — {ejecutable}',
      rango_reservado: 'Rango reservado {desde}-{hasta} (incluye {puerto})',
      ca_vencida: 'La CA venció hace {dias} días',
      ca_por_vencer: 'La CA vence en {dias} días',
      certificado_vencido: 'El certificado de {dominio} venció hace {dias} días',
      certificado_por_vencer: 'El certificado de {dominio} vence en {dias} días',
      firefox_perfiles: 'Perfiles de Firefox sin la confianza:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil} (abierto)',
      firefox_perfil_fuera: '{perfil} (fuera de la carpeta de Firefox)',
      hosts_ilegible: '{ruta}: no se pudo leer ({motivo})',
      hosts_codificacion: '{ruta}: codificación {codificacion}',
      hosts_bloques: '{ruta}: {bloques} bloques de WolfCore Dev',
      hosts_sin_cierre: '{ruta}: un bloque de WolfCore Dev no tiene su marca de cierre',
      hosts_faltan: 'Faltan en hosts: {dominios}',
      hosts_solo_lectura: '{ruta}: atributo de solo lectura',
      path_repetidas: 'Repetidas: {entradas}',
      path_delante:
        '{entrada} está antes que las herramientas de WolfCore Dev y también tiene {programa}',
      antivirus_sin_leer:
        'El antivirus está activo; no se pudieron leer sus exclusiones (hace falta administrador).',
      antivirus_sin_exclusion:
        'El antivirus está activo y la carpeta de datos de WolfCore Dev no está excluida.',
      enlazador_ausente: 'No se encontraron las herramientas de C++ de Visual Studio Build Tools.',
      disco_modelo: '{modelo} (disco {numero})',
      disco_estado: 'Windows informa el estado {estado}.',
      disco_operacional: 'Estado operativo: {estado}.',
      disco_errores: 'Errores sin corregir: {lectura} de lectura y {escritura} de escritura.',
      disco_prediccion: 'El disco predice un fallo (SMART).',
      disco_desgaste: 'Desgaste del {desgaste} % (umbral: {umbral} %).',
      disco_temperatura: 'Temperatura de {temperatura} °C (límite: {limite} °C).',
      disco_corregidos: 'Los errores de lectura corregidos subieron ({cantidad} en total).',
      disco_repuesto:
        'El repuesto disponible del NVMe bajó a {repuesto} % (el fabricante da la alarma en {umbralRepuesto} %).',
      disco_medio: 'El disco NVMe registra {medio} errores de medio e integridad de datos.',
      disco_nvme:
        'El disco NVMe activó su propio aviso crítico (repuesto bajo, temperatura, fiabilidad degradada o solo lectura).',
      vcredist_ausente: 'No está instalado Microsoft Visual C++ 2015-2022 (x64).',
      firewall_no_comprobado:
        'No se pudieron leer las reglas del cortafuegos (puede hacer falta administrador).',
      firewall_reglas: 'WolfCore Dev: {propias} · Restos de pruebas de WolfCore: {pruebas}',
      firewall_acotadas: 'Reglas acotadas a la red local:',
      firewall_ajenas: 'Reglas de otros programas:',
      firewall_quitadas: 'Reglas quitadas que se pueden restaurar:',
    },
    requiereAdmin: 'Pide permiso de administrador',
    comandoManual: 'Comando para una consola de administrador (no se ejecuta solo):',
    copiar: 'Copiar comando',
    copiado: 'Comando copiado.',
    reparar: 'Corregir',
    ver: 'Ver',
    verPuertos: 'Ver puertos',
    detalle: {
      encontrado: 'Qué se encontró',
      significa: 'Qué significa',
      arreglo: 'Cómo arreglarlo',
      sinDetalle: 'El diagnóstico no guardó más detalle que el aviso de arriba.',
      accesos: 'Accesos directos',
    },
    guia: {
      puertoOcupado: {
        significa:
          'Otro programa ya escucha en el puerto que usa este servicio de WolfCore Dev, así que el servicio no puede usar ese puerto.',
        arreglo:
          'Cierre ese programa si no lo necesita o, si lo necesita, mueva el puerto de WolfCore Dev a uno libre con la reparación de este aviso (el otro programa no se toca).',
      },
      proyecto: {
        significa:
          'El proyecto pide una versión que no está instalada o uno de sus procesos se detuvo con un error, así que no abre en el navegador.',
        arreglo:
          'Use la reparación: WolfCore Dev instala la versión con su huella oficial, enciende lo que el proyecto necesita, inicia sus procesos y comprueba que abre. Si algo sigue fallando, el acceso al proyecto le lleva a su tarjeta.',
      },
      puertoHuerfano: {
        significa:
          'Un proceso de WolfCore Dev (de su propia carpeta de datos) siguió abierto tras un cierre brusco y retiene el puerto, así que el servicio no puede usarlo.',
        arreglo:
          'Pulse Reparar: WolfCore Dev cierra ese proceso suelto y vuelve a encender el servicio.',
      },
      puertoMismo: {
        significa:
          'El servicio ya está abierto fuera de WolfCore Dev (lo inició usted u otra herramienta): funciona, pero WolfCore Dev no lo gestiona. No es una avería.',
        arreglo: 'Puede usarlo tal cual o cerrarlo para que lo gestione WolfCore Dev.',
      },
      puertoReservado: {
        significa:
          'Windows reservó un rango de puertos (Hyper-V, WSL o Docker) y el puerto de este servicio cae dentro: ningún programa puede usarlo mientras dure la reserva.',
        arreglo:
          'Mueva el puerto de WolfCore Dev fuera del rango con la reparación de este aviso; liberar el rango lo decide usted con el comando que se muestra.',
      },
      ca: {
        significa:
          'La autoridad de certificados de WolfCore Dev firma los certificados HTTPS de sus sitios locales: si vence, los navegadores dejan de confiar en ellos.',
        arreglo:
          'Use la reparación para crear una autoridad nueva, confiarla en Windows y volver a emitir los certificados (antes se guarda una copia).',
      },
      certificado: {
        significa:
          'El certificado HTTPS de un sitio local vence o ya venció: el navegador mostrará una advertencia de seguridad al abrirlo.',
        arreglo:
          'Use la reparación para volver a emitir los certificados de los sitios y recargar Nginx.',
      },
      hosts: {
        significa:
          'WolfCore Dev registra los dominios de sus sitios en el archivo hosts de Windows para que el navegador los encuentre: si el bloque falta, está dañado o no se puede escribir, esos dominios dejan de abrirse.',
        arreglo:
          'Use la reparación, si aparece: reescribe solo el bloque de WolfCore Dev, con una copia previa, y no toca las líneas ajenas.',
      },
      firefox: {
        significa:
          'Firefox usa su propio almacén de certificados y no confía en la autoridad de WolfCore Dev, así que mostrará una advertencia en los sitios HTTPS.',
        arreglo:
          'Active la confianza en los perfiles de Firefox con la reparación de este aviso; cierre Firefox antes, porque los perfiles abiertos se saltan.',
      },
      pathDuplicados: {
        significa:
          'El PATH del usuario repite entradas de WolfCore Dev: no rompe nada, pero lo desordena.',
        arreglo:
          'Use la reparación: quita solo las entradas repetidas de WolfCore Dev, con una copia del valor anterior; las de otros programas no se tocan.',
      },
      pathAjeno: {
        significa:
          'Otra carpeta con el mismo programa está antes que la de WolfCore Dev en el PATH, así que las terminales usan esa versión y no la de WolfCore Dev.',
        arreglo:
          'WolfCore Dev no cambia esto por su cuenta: si prefiere la suya, mueva o quite esa entrada en las variables de entorno de Windows.',
      },
      disco: {
        significa:
          'Windows o el propio disco informan señales de fallo o de desgaste (estado, errores sin corregir, predicción de fallo, desgaste o temperatura). WolfCore Dev solo informa: nunca toca el disco.',
        arreglo:
          'Haga un respaldo de lo importante cuanto antes, sobre todo si el estado es crítico, y revise cada señal en la herramienta de salud de discos. WolfCore Dev no repara discos.',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev se ejecuta dentro de una copia aislada (paquete MSIX), por ejemplo lanzado desde la terminal de otra aplicación: sus datos se guardan en esa copia y no en la carpeta real.',
        arreglo: 'Ciérrelo y ábralo desde el menú Inicio de Windows.',
      },
      copiaAislada: {
        significa:
          'Quedó una copia aislada de los datos de WolfCore Dev, de una vez que se ejecutó dentro de un paquete MSIX: no es la carpeta real y puede traer datos viejos.',
        arreglo:
          'Revise la carpeta indicada arriba y bórrela a mano si no la necesita; WolfCore Dev no la borra por su cuenta.',
      },
      vcredist: {
        significa:
          'Falta Microsoft Visual C++ 2015-2022 (x64), que PHP y otros servicios necesitan para arrancar.',
        arreglo:
          'Use la reparación para instalarlo con winget (el instalador de Microsoft pide su propio permiso) o instálelo a mano desde la página de Microsoft.',
      },
      enlazador: {
        significa:
          'Rust está instalado, pero faltan las herramientas de C++ de Visual Studio Build Tools (enlazador MSVC): cargo no podrá enlazar los programas que compile.',
        arreglo:
          'Instale las Build Tools con las herramientas de C++ usando el comando que se muestra; pesan varios GB y piden permiso de administrador, por eso lo decide usted.',
      },
      antivirus: {
        significa:
          'El antivirus revisa cada archivo que PHP y los servicios leen en la carpeta de datos de WolfCore Dev, y por eso pueden arrancar más lento.',
        arreglo:
          'Agregue la carpeta de datos a las exclusiones del antivirus con el comando que se muestra; WolfCore Dev no lo hace por su cuenta.',
      },
      fwReglas: {
        significa:
          'Windows creó reglas que dejan entrar desde la red a programas de WolfCore Dev (nginx, PHP o bases de datos) cuando se aceptó su aviso del cortafuegos: esos programas quedan abiertos a otros equipos.',
        arreglo:
          'Use la reparación para quitar las reglas que marque, una por una; se guarda una copia protegida para recrearlas y las de otros programas nunca se tocan. Pide permiso de administrador.',
      },
      fwNoComprobado: {
        significa:
          'No se pudieron leer las reglas del cortafuegos de Windows, así que no se sabe si algún programa de WolfCore Dev está abierto a la red.',
        arreglo:
          'Vuelva a revisar; si sigue igual, puede hacer falta permiso de administrador para leerlas. Mientras tanto, puede verlas en el Firewall de Windows con seguridad avanzada.',
      },
      fwAjenas: {
        significa:
          'Hay reglas de entrada de otros programas (FlyEnv, Laragon, XAMPP u otros) con nginx, PHP o bases de datos: no son de WolfCore Dev.',
        arreglo:
          'Solo se muestran: WolfCore Dev nunca las quita. Si no las necesita, quítelas usted desde el Firewall de Windows con seguridad avanzada.',
      },
      fwAcotadas: {
        significa:
          'Estas reglas de WolfCore Dev están limitadas a la red local (perfil privado, subred local y puertos concretos), como las que la aplicación recomienda para compartir un sitio.',
        arreglo:
          'No hace falta hacer nada: solo se muestran. Para dejar de compartir, use la herramienta de compartir.',
      },
      fwQuitadas: {
        significa:
          'WolfCore Dev quitó antes reglas del cortafuegos y guardó una copia protegida: si un programa dejó de recibir conexiones de la red, puede ser por eso.',
        arreglo:
          'Use la reparación para volver a crear solo las reglas que marque, con los mismos datos que se muestran; si todo funciona, no hace falta hacer nada.',
      },
      servicio: {
        significa: 'El servicio se detuvo con un error y no está atendiendo a sus proyectos.',
        arreglo:
          'Use la reparación para volver a iniciarlo; si falla otra vez, el final de su registro (arriba y en la pantalla de registros) dice por qué, por ejemplo un puerto ocupado.',
      },
    },
    alternativa: 'Mover el puerto de WolfCore Dev',
    soloInforma: 'WolfCore Dev no cambia esto por su cuenta: siga las indicaciones.',
    dialogo: {
      titulo: 'Confirmar la reparación',
      queHara: 'Esto es lo que se hará:',
      admin: 'Windows le pedirá permiso de administrador.',
      reglas: 'Reglas afectadas: desmarque las que no quiera tocar.',
      sinSeleccion: 'Marque al menos una regla para continuar.',
      reglasNota:
        'Nada cambia sin su confirmación y el permiso de administrador. Si una regla cambió desde que se mostró, se salta.',
      puerto: (p: string | number) => `El nuevo puerto será ${p}.`,
      aplicar: 'Aplicar',
      cancelar: 'Cancelar',
    },
    estados: {
      aplicando: 'Aplicando…',
      hecha: 'Reparación aplicada.',
      fallida: 'No se pudo reparar.',
    },
    revisiones: {
      virtualizacion: 'Entorno aislado',
      puertos: 'Puertos',
      'rangos-reservados': 'Rangos reservados',
      ca: 'Autoridad de certificados',
      certificados: 'Certificados',
      confianza: 'Confianza de la CA',
      hosts: 'Archivo hosts',
      path: 'PATH del usuario',
      vcredist: 'Visual C++',
      discos: 'Salud de los discos',
      proyectos: 'Proyectos',
      'enlazador-msvc': 'Enlazador de C++',
      antivirus: 'Antivirus',
      firewall: 'Cortafuegos',
      servicios: 'Servicios',
    },
    reparaciones: {
      cerrar_huerfano:
        'Cerrar ese proceso suelto de WolfCore Dev y volver a encender el servicio. Ningún programa ajeno se toca.',
      cambiar_puerto: 'Cambiar el puerto de WolfCore Dev a uno libre. El otro programa no se toca.',
      puerto_manual:
        'Mover el puerto de WolfCore Dev fuera del rango reservado. Liberar el rango lo decide usted con el comando que se muestra.',
      detener_iis:
        'Detener el servicio de IIS (W3SVC) para liberar el puerto. No se deshabilita: vuelve a arrancar al reiniciar Windows.',
      regenerar_ca:
        'Crear una autoridad de certificados nueva, confiarla en Windows (le pedirá confirmación), volver a emitir los certificados y quitar la anterior. Antes se guarda una copia.',
      regenerar_certificados: 'Volver a emitir los certificados de los sitios y recargar Nginx.',
      hosts_reescribir:
        'Reescribir el bloque de WolfCore Dev en el archivo hosts en UTF-8, con una copia previa. Las líneas ajenas no se tocan.',
      hosts_solo_lectura: 'Quitar el atributo de solo lectura del archivo hosts.',
      path_duplicados:
        'Quitar las entradas repetidas de WolfCore Dev del PATH del usuario, con copia del valor anterior. Las ajenas no se tocan.',
      path_ajeno:
        'Otra herramienta está antes en el PATH. WolfCore Dev no la quita: cámbiela de lugar si lo necesita.',
      instalar_vcredist:
        'Instalar Visual C++ 2015+ x64 con winget. El instalador de Microsoft pide su propio permiso.',
      instalar_build_tools_auto:
        'Instalar las Build Tools de Visual Studio con las herramientas de C++ (con winget): pesan varios GB y Windows pedirá permiso de administrador.',
      instalar_build_tools:
        'Instale las Build Tools de Visual Studio (con las herramientas de C++) con el comando que se muestra: pesan varios GB y piden permiso de administrador, así que lo decide usted.',
      antivirus:
        'Agregar la carpeta de datos a las exclusiones del antivirus lo decide usted, con el comando que se muestra.',
      firewall:
        'Quitar esas reglas de entrada del cortafuegos, una por una y por su nombre exacto. Antes se guarda una copia en el registro protegido HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos para poder recrearlas. Las reglas de otros programas nunca se tocan.',
      firewall_restaurar:
        'Volver a crear las reglas que marque, con los mismos programa, perfil, protocolo, puertos y direcciones que se muestran, a partir de la copia protegida (no del archivo de etc/). Esos programas volverán a poder recibir conexiones de la red.',
      reparar_proyecto:
        'Reparar el proyecto: instalar lo que falta, encender lo que necesita y comprobar que abre.',
      reintentar_servicio: 'Volver a iniciar el servicio.',
      firefox_confianza:
        'Agregar en el user.js de cada perfil de Firefox la preferencia que confía en la autoridad de Windows, con una copia previa. prefs.js no se toca y los perfiles abiertos se saltan.',
    },
    confianza: {
      titulo: 'Confianza de la CA',
      texto:
        'Windows ya confía en la autoridad de WolfCore Dev; Node, Python y Firefox usan su propio almacén.',
      sinCa:
        'Todavía no hay un certificado raíz de WolfCore Dev para HTTPS. Créelo en Ajustes › HTTPS para usar esta sección.',
      node: {
        titulo: 'Node',
        proyectos:
          'Los procesos de proyecto y la Terminal reciben NODE_EXTRA_CA_CERTS con la autoridad.',
        ajena: 'Ya tiene su propia NODE_EXTRA_CA_CERTS: WolfCore Dev no la reemplaza.',
        global: 'También como variable del usuario (para otras terminales y programas)',
        confirmarActivar:
          'Se fijará NODE_EXTRA_CA_CERTS como variable de su usuario. Afecta a los programas que abra después; se quita al desactivar esta opción.',
        confirmarDesactivar: 'Se quitará la variable NODE_EXTRA_CA_CERTS que puso WolfCore Dev.',
      },
      python: {
        titulo: 'Python',
        texto:
          'Los proyectos con .venv reciben REQUESTS_CA_BUNDLE y SSL_CERT_FILE con las raíces de certifi (o las de Windows) más la autoridad. Nunca solo la autoridad.',
      },
      firefox: {
        titulo: 'Firefox',
        sinPerfiles: 'No se encontraron perfiles de Firefox.',
        activo: 'Confía',
        inactivo: 'No confía',
        abierto: 'Abierto',
        fuera: 'Fuera de la carpeta de Firefox',
        avisoFuera: (lista: string) =>
          `Estos perfiles están fuera de la carpeta de Firefox y no se tocan salvo que lo marque: ${lista}.`,
        incluirFuera: 'Cambiar también los perfiles fuera de la carpeta de Firefox',
        resultadoFuera: (n: number) =>
          `${plural(n, 'perfil fuera de la carpeta de Firefox no se tocó', 'perfiles fuera de la carpeta de Firefox no se tocaron')}.`,
        activar: 'Activar en Firefox',
        quitar: 'Quitar de Firefox',
        confirmarActivar:
          'Se agregará security.enterprise_roots.enabled en el user.js de cada perfil, entre marcas de WolfCore Dev y con una copia previa en etc/respaldos. prefs.js no se toca. Los perfiles con Firefox abierto se saltan: ciérrelo antes.',
        confirmarQuitar:
          'Se quitará el bloque de WolfCore Dev del user.js de cada perfil (con copia previa). Sus otras preferencias quedan igual.',
        resultadoOk: (n: number) => `Listo en ${plural(n, 'perfil', 'perfiles')}.`,
        resultadoAbiertos: (n: number) =>
          `${plural(n, 'perfil se saltó', 'perfiles se saltaron')} porque Firefox está abierto. Ciérrelo y vuelva a intentarlo.`,
        resultadoError: (n: number) =>
          `${plural(n, 'perfil no se pudo', 'perfiles no se pudieron')} cambiar.`,
      },
      confirmar: 'Confiar',
      cancelar: 'Cancelar',
    },
  },
  php: {
    descripcion:
      'php.ini y extensiones de cada versión de PHP instalada. Antes de guardar se muestra el diff, se prueba con php -v y se guarda una copia con fecha; si PHP no vuelve a arrancar, se restaura el anterior.',
    rama: 'Versión de PHP',
    sinPhp: 'Todavía no hay PHP. Instálelo en la pestaña Versiones.',
    pestanas: { ini: 'php.ini', extensiones: 'Extensiones', xdebug: 'Xdebug' },
    xdebugRama: {
      ayuda:
        'Activa Xdebug en el php.ini de esta versión: lo usan todos los sitios con este PHP que no tienen un PHP propio. Al cambiarlo se prueba el php.ini, se guarda una copia con fecha y se reinician sus php-cgi.',
      cargando: 'Leyendo Xdebug…',
      titulo: (rama: string) => `Xdebug en PHP ${rama}`,
      interruptor: (rama: string) => `Activar Xdebug en PHP ${rama}`,
      activo: 'Activo: los sitios de esta versión se pueden depurar.',
      apagado: 'Apagado.',
      aMano: 'Escrito a mano en el php.ini',
      rendimientoTitulo: 'PHP va más lento con Xdebug',
      expuestosTitulo: 'Sitios de esta versión a la vista de otros',
      expuestos: (lista: string) =>
        `${lista} tiene un túnel abierto o se comparte en la red local: con Xdebug activo, cualquier visitante puede abrir una sesión de depuración en su editor. Apague Xdebug o deje de compartirlo mientras depura.`,
      expuestosYes: 'Con «En cada petición» basta con visitar cualquier página.',
      rendimiento: (rama: string) =>
        `Con Xdebug activo, cada petición de PHP ${rama} tarda más (sobre todo con «develop», «profile» o «trace»). Apáguelo cuando termine de depurar.`,
      sinHuellaTitulo: 'No hay una DLL oficial verificable',
      sinHuella: (rama: string) =>
        `xdebug.org no publica una DLL con huella SHA-256 para esta compilación de PHP ${rama}, así que WolfCore Dev no la descarga. Si copia usted php_xdebug.dll en la carpeta ext de esta versión, el interruptor funcionará.`,
      descarga: (version: string) =>
        `Al activarlo se descargará Xdebug ${version} de xdebug.org y se comprobará su huella SHA-256 publicada.`,
      descargaDesconocida:
        'Al activarlo se comprobará cómo está compilado PHP para elegir la DLL oficial.',
      apagadaRama: (rama: string) =>
        `PHP ${rama} está apagado: el cambio se aplicará al encenderlo.`,
      ajustesTitulo: 'Ajustes',
      modo: 'Modos (xdebug.mode)',
      inicio: 'Inicio de la depuración',
      puerto: 'Puerto del editor (xdebug.client_port)',
      ajustesAyuda:
        'Xdebug solo se conecta a 127.0.0.1. Con XDEBUG_TRIGGER, inicie la depuración con la extensión del navegador o con ?XDEBUG_TRIGGER=1.',
      aplicarAjustes: 'Aplicar ajustes',
      ajustesAplicados: 'Ajustes de Xdebug aplicados.',
      activado: (rama: string) => `Xdebug activado en PHP ${rama}.`,
      desactivado: (rama: string) => `Xdebug desactivado en PHP ${rama}.`,
      copiarLaunch: 'Copiar launch.json de VS Code',
      launchCopiado: 'launch.json copiado al portapapeles.',
      launchAyuda: 'Péguelo en .vscode/launch.json del proyecto (necesita la extensión PHP Debug).',
    },
    rapidosTitulo: 'Valores rápidos',
    rapidosAyuda: 'Se aplican al texto de abajo; nada se guarda hasta confirmar el diff.',
    aplicarRapidos: 'Aplicar al texto',
    sinValor: 'sin definir',
    rapidos: {
      memory_limit: 'Memoria por script (memory_limit)',
      upload_max_filesize: 'Tamaño máximo de subida (upload_max_filesize)',
      post_max_size: 'Tamaño máximo de POST (post_max_size)',
      max_execution_time: 'Tiempo máximo en segundos (max_execution_time)',
      display_errors: 'Mostrar errores (display_errors)',
      error_reporting: 'Nivel de errores (error_reporting)',
      'date.timezone': 'Zona horaria (date.timezone)',
      'opcache.enable': 'OPcache (opcache.enable)',
    },
    editorTitulo: 'php.ini',
    editorAyuda: 'Las líneas que empiezan con ; son comentarios.',
    sinCambios: 'No hay cambios respecto de lo guardado.',
    descartar: 'Descartar cambios',
    revisar: 'Revisar y guardar',
    diffTitulo: (rama: string) => `Cambios en el php.ini de PHP ${rama}`,
    diffAyuda:
      'Se guardará una copia con fecha, se probará con php -v y, si PHP está encendido, se reiniciará.',
    guardar: 'Guardar y aplicar',
    cancelar: 'Cancelar',
    guardado: (respaldo: string) => `php.ini guardado. Copia previa: ${respaldo}`,
    respaldosTitulo: 'Copias con fecha',
    sinRespaldos: 'Todavía no hay copias.',
    restaurar: 'Restaurar',
    confirmarRestaurar: (nombre: string) =>
      `¿Restaurar ${nombre}? El php.ini actual se guarda antes como otra copia.`,
    restaurado: 'Copia restaurada.',
    recargar: 'Volver a leer',
    extensiones: {
      ayuda:
        'Solo se activan las extensiones que trae esta compilación en ext/. Las de terceros se instalan del catálogo (variante de esta compilación y huella SHA-256 verificada).',
      activa: 'Activa',
      inactiva: 'Inactiva',
      falta: 'Falta el archivo',
      catalogo: 'Catálogo',
      instalar: 'Instalar',
      instalada: (nombre: string) => `${nombre} instalada y activada.`,
      cambiada: (nombre: string, activa: boolean) =>
        activa ? `${nombre} activada.` : `${nombre} desactivada.`,
      buscar: 'Buscar extensión',
      vacio: 'No hay extensiones que coincidan.',
    },
  },
  asistentes: {
    soloConfiguracion: 'Configuración encontrada; programa no detectado',
    conectadoPuente:
      'Conectado por el puente wolf mcp: funciona mientras WolfCore Dev esté abierto',
    motivoSinCli:
      'Necesita el comando wolf: agréguelo al PATH desde Ajustes (sección del comando wolf) y vuelva a detectar.',
    notaPuente:
      'Se conecta por el puente «wolf mcp»: el archivo solo lleva el comando que lo lanza, nunca el token, y funciona aunque abra el programa por fuera. WolfCore Dev debe estar abierto, con el servidor MCP encendido.',
    pestana: 'Conectar asistentes',
    explicacion:
      'Conectar permite que su asistente de IA (Claude, Codex…) vea y maneje sus servicios de WolfCore Dev; lo delicado siempre pide su confirmación.',
    alcance:
      'WolfCore Dev solo añade o quita su propia entrada «wolfcore» en la configuración de cada programa, guarda antes una copia con fecha y nunca escribe su token en esos archivos.',
    notaVariable:
      'Para que funcione, abra el asistente desde WolfCore Dev (IA › Agentes › Abrir en un proyecto).',
    recargar: 'Volver a detectar',
    conectado: 'Conectado: ábralo desde WolfCore Dev (IA › Agentes)',
    conectadoAppGrafica: 'Ábralo desde WolfCore Dev (IA › Agentes) para que pueda conectarse',
    noSePudoLeer: 'No se pudo leer',
    instalado: 'Instalado, sin conectar',
    noInstalado: 'No instalado',
    noCompatible: 'No compatible todavía',
    motivoLocales: 'Obligaría a guardar el token en claro; llegará con un puente seguro.',
    motivoAppGrafica:
      'Es una aplicación gráfica y IA › Agentes todavía no sabe abrirla con el token: «Conectar» queda desactivado hasta que pueda.',
    motivoIlegible: {
      invalido:
        'Su configuración no es válida; WolfCore Dev no la toca. Corríjala o restáurela desde una copia.',
      demasiado_grande:
        'El archivo supera los 5 MB y no parece una configuración; WolfCore Dev no lo toca.',
      sin_acceso: 'No se pudo abrir el archivo (permisos, o no es un archivo normal).',
    },
    conectar: 'Conectar',
    quitar: 'Desconectar',
    copiar: 'Copiar configuración',
    carpeta: 'Abrir carpeta de configuración',
    archivo: 'Archivo de configuración',
    cambios: 'Esto es lo que cambiará en el archivo:',
    omitidas: (n: number) => `… ${n} líneas sin cambios …`,
    titulo: (n: string) => `Conectar ${n}`,
    tituloQuitar: (n: string) => `Quitar la conexión de ${n}`,
    aceptarConectar: 'Conectar',
    aceptarQuitar: 'Quitar conexión',
    preparando: 'Preparando la vista previa…',
    archivoNuevo: 'El archivo todavía no existe: se creará.',
    sinCambios: 'No hay nada que cambiar: ya está así.',
    copiaPrevia:
      'Antes de escribir se guarda una copia con fecha junto al archivo (se conservan las últimas 5).',
    comentarios:
      'Atención: se perderán los comentarios que haya dentro de la entrada «wolfcore». El resto del archivo no cambia.',
    finalesMezclados:
      'Atención: el archivo mezcla finales de línea (CRLF y LF) y, al reescribirse entero, quedarán unificados.',
    hConectado: (n: string) => `${n} conectado.`,
    hQuitado: (n: string) => `Conexión quitada de ${n}.`,
    hSinCambios: 'No cambió nada.',
    hCopia: (n: string) => `Copia guardada: ${n}`,
    hTokenEscrito:
      'El archivo tenía el token escrito en claro: la copia lo oculta y el archivo ya no lo tiene.',
    hTokenSigue: (donde: string) =>
      `El token sigue escrito en claro en otra parte del archivo («${donde}») y no se tocó: bórrelo a mano. La copia previa lo guarda enmascarado (***).`,
    hCopiada: 'Configuración copiada (sin el token).',
  },
  agentes: {
    conectado: 'Conectado',
    desconectar: 'Desconectar',
    descripcion:
      'Claude Code, Codex CLI, Hermes Agent, Opencode, Gemini CLI, Qwen Code, GitHub Copilot CLI y Antigravity CLI: detéctelos o instálelos y ábralos en un proyecto. Los que lo permiten se conectan al MCP de WolfCore Dev. Ninguno se abre solo.',
    recargar: 'Volver a detectar',
    notaMcp:
      'El MCP registrado solo autentica cuando el agente se abre desde WolfCore Dev ("Abrir en un proyecto"): el token va en la variable WOLFCORE_MCP_TOKEN de esa terminal y nunca queda escrito en la configuración del agente. Abierto por fuera, el agente ve la entrada «wolfcore» pero no puede conectarse.',
    sitioElegido: (nombre: string) => `Elija un agente para abrirlo en ${nombre}.`,
    instalado: 'Instalado',
    noInstalado: 'No instalado',
    version: (v: string) => `v${v}`,
    versionDesconocida: 'Versión desconocida',
    verVersion: 'Ver versión',
    verVersionAyuda: 'Ejecuta el programa con --version (no se hace solo al abrir la pantalla).',
    origen: {
      propio: 'Instalado por WolfCore Dev',
      'npm-usuario': 'npm global del usuario',
      ejecutable: 'Programa del sistema',
    },
    mcpRegistrado: 'MCP registrado',
    mcpSinRegistrar: 'MCP sin registrar',
    conectadoSinPrograma: 'MCP registrado, pero el programa no está instalado en este equipo',
    mcpNoSoportado:
      'Su documentación no permite tomar el token de una variable de entorno: WolfCore Dev no le registra el MCP (el token nunca se escribe en archivos).',
    instalar: 'Instalar',
    instalando: 'Instalando…',
    guia: 'Guía de instalación',
    soloGuia:
      'WolfCore Dev no lo instala (su instalador no tiene huella fija): siga la guía oficial.',
    abrir: 'Abrir en un proyecto',
    conectarEn: 'Conectar al MCP',
    confirmarInstalar: {
      titulo: (nombre: string) => `¿Instalar ${nombre}?`,
      texto: (paquete: string) =>
        `Se instala la última versión publicada de ${paquete} desde registry.npmjs.org, con el Node de WolfCore Dev y en su carpeta de datos.`,
      aislado: 'No usa su configuración de npm ni toca su npm global. Puede tardar varios minutos.',
      aceptar: 'Instalar',
      hecho: (nombre: string) => `${nombre} quedó instalado.`,
    },
    dialogoAbrir: {
      titulo: (nombre: string) => `Abrir ${nombre}`,
      proyecto: 'Proyecto',
      sinProyectos: 'Todavía no hay proyectos.',
      proveedor: 'Proveedor de IA',
      proveedorPropio: 'El que el agente tenga configurado',
      proveedorAyuda:
        'Con un proveedor, su clave va solo en el entorno de esa terminal: no se escribe en archivos ni en la línea de órdenes.',
      aceptar: 'Abrir terminal',
      hecho: (nombre: string) => `${nombre} se abrió en una terminal nueva.`,
    },
    costo: {
      titulo: 'Antes de abrir un agente',
      texto:
        'Un agente de IA trabaja con su cuenta del proveedor: cada pedido consume tokens y puede costar dinero. También puede leer y cambiar los archivos del proyecto y ejecutar comandos.',
      nunca:
        'WolfCore Dev nunca abre un agente por su cuenta: siempre lo pide usted. Este aviso se muestra una sola vez.',
      aceptar: 'Entendido, abrir',
    },
    notaMcpTitulo: 'Cómo se autentica el MCP de los agentes',
  },
  depuracion: {
    elegirPhp: (dominio: string): string => `Elegir PHP de ${dominio} →`,
    descripcion:
      'Vea aquí los dump(), dd() y wd() de sus sitios PHP y los wolfdump de sus procesos Python, con archivo y línea. Su sitio no se detiene ni se ralentiza.',
    receptor: 'Recibir volcados',
    escuchando: (direccion: string, puerto: number) => `Escuchando en ${direccion}:${puerto}`,
    apagado: 'Apagada',
    memoria:
      'Los volcados quedan solo en memoria (los últimos 500) y se pierden al cerrar. Pueden llevar datos sensibles: al copiar se enmascaran las claves conocidas.',
    sitios: 'Sitios',
    sinSitios: 'No hay sitios PHP ni FastAPI.',
    sinPhp: 'Elija una versión de PHP en el sitio primero.',
    php: 'PHP',
    python: 'Python',
    reiniciarProcesos: 'Reinicie los procesos del sitio para que tomen wolfdump.',
    confirmarTitulo: (sitio: string) => `Activar la captura en ${sitio}`,
    confirmarPhp:
      'El PHP de este sitio cargará antes de cada petición un archivo de WolfCore Dev (auto_prepend_file, solo en este sitio) que define dump(), dd() y wd() si el proyecto no los define. Si sus archivos declaran su propia función dump() o dd() sin comprobar function_exists, PHP mostrará un error: desactive la captura en ese caso. El sitio pasa a usar su propio PHP.',
    usoPhp:
      'Laravel y Symfony: dump($x) y dd($x) como siempre. CodeIgniter 3 y otros: wd($x) envía sin mostrar nada en la página.',
    confirmarPython:
      'Los procesos de este sitio tendrán el módulo wolfdump en su PYTHONPATH (no se escribe nada en el proyecto). Vale desde el próximo arranque de sus procesos.',
    usoPython: 'from wolfdump import dump  →  dump(valor)',
    activar: 'Activar captura',
    cancelar: 'Cancelar',
    filtroSitio: 'Todos los sitios',
    filtroOrigen: 'Todos los orígenes',
    buscar: 'Buscar en el texto, archivo o URL',
    limpiar: 'Limpiar',
    confirmarLimpiar: '¿Borrar todos los volcados de la memoria?',
    vacio: 'Todavía no llegó ningún volcado.',
    vacioApagado: 'Active la captura y encienda un sitio para empezar.',
    elegir: 'Elija un volcado de la lista.',
    copiar: 'Copiar',
    copiado: 'Copiado (con las claves enmascaradas)',
    sinSitio: 'sin sitio',
    total: (n: number) => `${n} en memoria`,
    archivo: 'Archivo',
    url: 'URL',
    pestanaVolcados: 'Volcados',
    pestanaErrores: 'Errores',
    erroresDescripcion:
      'Errores de los registros de PHP, Nginx, laravel.log, CodeIgniter 3 y Python, agrupados: el mismo error repetido aparece una vez con su contador.',
    erroresVacio: 'Sin errores en los registros. Aparecen aquí en cuanto se escriben.',
    erroresElegir: 'Elija un error de la lista.',
    actualizar: 'Actualizar',
    abrirEditor: 'Abrir en el editor',
    abrirEditorSinSitio: 'Solo se abren archivos de la carpeta de un sitio.',
    veces: (n: number) => (n === 1 ? '1 vez' : `${n} veces`),
    primera: 'Primera vez',
    ultima: 'Última vez',
    fuente: 'Registro',
    traza: 'Traza (última vez)',
    sinTraza: 'Sin traza.',
  },
  contenedores: {
    errorDetectar: 'No se pudo comprobar si hay Docker o Podman',
    compose: {
      avisoMontajeFuera:
        'El archivo monta una carpeta de su equipo que está fuera de la carpeta del proyecto: el contenedor podrá leer y cambiar esos archivos.',
      avisoCapAdd:
        'El archivo añade capacidades del sistema (cap_add): el contenedor tendrá permisos extra sobre su equipo.',
      avisoDispositivos: 'El archivo da acceso a dispositivos de su equipo (devices).',
      avisoSecurityOpt:
        'El archivo desactiva protecciones del contenedor (security_opt: unconfined, AppArmor o seccomp).',
      avisoIpcHost: 'El archivo comparte la memoria entre procesos de su equipo (ipc: host).',
      avisoUsernsHost:
        'El archivo usa los usuarios de su equipo (userns_mode: host): el contenedor no queda aislado de ellos.',
      avisoBuildSsh: 'La construcción usa su agente SSH (build.ssh): podría usar sus claves.',
      avisoBuildFuera:
        'La construcción usa archivos de fuera de la carpeta del proyecto (build.context o contextos adicionales).',
      avisoArchivoFuera:
        'El archivo lee env_file, secretos o configuraciones que están fuera de la carpeta del proyecto.',
      bloqueadoProveedor:
        'Este archivo declara un proveedor (provider): Compose ejecutaría en su equipo un programa de la carpeta del proyecto. Por seguridad no se levanta ni se baja desde aquí.',
      explicacion:
        'Docker Compose levanta varios contenedores a la vez a partir del archivo compose.yaml o docker-compose.yml de la carpeta de un proyecto. «Bajar» detiene y quita esos contenedores, pero nunca borra los volúmenes (sus datos).',
      vacioTitulo: 'Ningún proyecto usa Compose',
      vacioTexto:
        'Aquí aparecen los proyectos de WolfCore Dev que tengan un archivo compose.yaml o docker-compose.yml en su carpeta.',
      servicios: 'Servicios',
      estadoCorriendo: 'En marcha',
      estadoDetenido: 'Detenido',
      estadoSinCrear: 'Sin crear',
      resumen: (en: number, total: number) => `${en} de ${total} en marcha`,
      levantar: 'Levantar',
      bajar: 'Bajar',
      registros: 'Registros',
      archivo: (a: string) => `Archivo: ${a}`,
      sinCompose: (m: string) =>
        `${m} no tiene Compose disponible. Instale el complemento de Compose del motor (Docker Desktop ya lo incluye).`,
      errorArchivo: 'Compose no pudo leer el archivo:',
      confirmarLevantarTitulo: '¿Levantar el proyecto?',
      confirmarLevantar: (n: string, a: string) =>
        `Se ejecutará «docker compose up -d» con el archivo ${a} del proyecto «${n}». Hará lo que ese archivo indique: puede descargar imágenes de Internet y crear contenedores. Revise el archivo si no lo escribió usted.`,
      confirmarBajarTitulo: '¿Bajar el proyecto?',
      confirmarBajar: (n: string) =>
        `Se detendrán y quitarán los contenedores del proyecto «${n}» («docker compose down»). Los volúmenes y las imágenes no se borran: los datos se conservan.`,
      avisoSocket:
        'El archivo monta el socket de Docker o Podman: ese contenedor podrá controlar todos los demás.',
      avisoPrivilegiado:
        'El archivo pide un contenedor privilegiado (privileged): tendrá casi los mismos permisos que su equipo.',
      avisoRedHost:
        'El archivo usa la red de su equipo (network_mode: host): el contenedor no queda aislado de la red.',
      avisoPidHost:
        'El archivo comparte los procesos de su equipo (pid: host): el contenedor puede ver los demás procesos.',
      hechoLevantar: (n: string) => `Proyecto «${n}» levantado.`,
      hechoBajar: (n: string) => `Proyecto «${n}» bajado.`,
    },
    volumenes: {
      aviso:
        'Los volúmenes guardan los datos de los contenedores (por ejemplo, una base de datos). Aquí solo se listan: WolfCore Dev no los borra, para que no pierda datos sin querer.',
      vacio: 'No hay volúmenes.',
      columnaNombre: 'Nombre',
      columnaDriver: 'Controlador',
    },
    imagenes: {
      vacioTitulo: 'No hay imágenes',
      vacioTexto:
        'Las imágenes son las plantillas de las que nacen los contenedores. Aparecen aquí cuando Docker o Podman descargan o construyen una.',
      columnaNombre: 'Nombre',
      columnaEtiqueta: 'Etiqueta',
      columnaTamano: 'Tamaño',
      columnaEstado: 'Uso',
      enUso: 'En uso',
      sinUso: 'Sin uso',
      sinNombre: '(sin nombre)',
      quitar: 'Quitar',
      quitarEnUso: 'Un contenedor la usa: no se puede quitar',
      confirmarTitulo: '¿Quitar la imagen?',
      confirmar: (n: string) =>
        `Se quitará la imagen «${n}» de este equipo. Si la necesita de nuevo, habrá que descargarla otra vez. Los contenedores y volúmenes no se tocan.`,
      hecho: (n: string) => `Imagen «${n}» quitada.`,
    },
    queSon:
      'Un contenedor es una aplicación empaquetada que corre aislada en su equipo (una base de datos, un servidor de pruebas…). Para usarlos hace falta Docker o Podman.',
    pestanaContenedores: 'Contenedores',
    pestanaImagenes: 'Imágenes',
    pestanaVolumenes: 'Volúmenes',
    pestanaCompose: 'Compose',
    abrir: 'Abrir',
    abrirEn: (u: string) => `Abrir ${u} en el navegador`,
    columnaUso: 'CPU y memoria',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: 'Borrar',
    borrarSoloDetenido: 'Solo se puede borrar un contenedor detenido',
    confirmarBorrarTitulo: '¿Borrar el contenedor?',
    confirmarBorrar: (n: string) =>
      `Se borrará el contenedor «${n}». Los volúmenes (los datos guardados) no se tocan. No se puede deshacer.`,
    hechoBorrado: (n: string) => `«${n}» borrado.`,
    registroPausar: 'Pausar',
    registroSeguir: 'Seguir',
    registroCopiar: 'Copiar',
    registroCopiado: 'Registro copiado.',
    registroPausado: (n: number) => `En pausa: ${n} líneas nuevas esperan.`,
    registroTope: (n: number) => `Se muestran como mucho las últimas ${n} líneas.`,
    descripcion:
      'Vea y controle los contenedores de Docker o Podman de este equipo, sus imágenes y los proyectos con Compose. WolfCore Dev no crea contenedores sueltos ni borra volúmenes, y nunca instala Docker o Podman por su cuenta.',
    motor: 'Motor',
    refrescar: 'Refrescar',
    detectando: 'Buscando Docker y Podman…',
    sinMotorTitulo: 'No hay Docker ni Podman',
    sinMotor:
      'No se encontró Docker ni Podman en este equipo. WolfCore Dev no los instala: si los necesita, instale uno desde su página oficial y pulse Refrescar.',
    instalarDocker: 'Instalar Docker',
    instalarPodman: 'Instalar Podman',
    apagadoTitulo: (m: string) => `${m} no responde`,
    apagado: (m: string) =>
      `${m} está instalado, pero su motor no responde. Abra Docker Desktop (o inicie la máquina de Podman con «podman machine start») y pulse Refrescar.`,
    remoto:
      'Se ignoró una conexión remota (DOCKER_HOST, CONTAINER_HOST, un contexto o una conexión predeterminada): WolfCore Dev solo usa el motor de este equipo.',
    desdePath: 'Encontrado en el PATH, no en la carpeta de instalación habitual.',
    version: (v: string) => `Versión ${v}`,
    vacio: 'No hay contenedores.',
    columnas: {
      nombre: 'Nombre',
      imagen: 'Imagen',
      estado: 'Estado',
      puertos: 'Puertos',
      compose: 'Compose',
      acciones: 'Acciones',
    },
    estados: {
      corriendo: 'En marcha',
      detenido: 'Detenido',
      pausado: 'En pausa',
      otro: 'Otro',
    },
    codigoSalida: (n: number) => `código ${n}`,
    iniciar: 'Iniciar',
    detener: 'Detener',
    reiniciar: 'Reiniciar',
    registros: 'Registros',
    confirmarDetenerTitulo: '¿Detener el contenedor?',
    confirmarDetener: (n: string) =>
      `Se detendrá «${n}». Lo que corre dentro se corta (el motor espera unos segundos a que termine). No se borra nada.`,
    confirmarReiniciarTitulo: '¿Reiniciar el contenedor?',
    confirmarReiniciar: (n: string) =>
      `Se reiniciará «${n}». Lo que corre dentro se corta y vuelve a arrancar. No se borra nada.`,
    confirmar: 'Confirmar',
    cancelar: 'Cancelar',
    hecho: {
      iniciar: (n: string) => `«${n}» iniciado.`,
      detener: (n: string) => `«${n}» detenido.`,
      reiniciar: (n: string) => `«${n}» reiniciado.`,
    },
    registroTitulo: (n: string) => `Registros de «${n}»`,
    registroEsperando: 'Esperando líneas…',
    registroFin: 'El registro terminó (el contenedor se detuvo o el motor cortó).',
    cerrar: 'Cerrar',
  },
  versiones: {
    soloUltima: 'Composer se instala siempre en su última versión.',
    pestana: 'Versiones',
    avisoMaven:
      'WolfCore Dev lanza Maven directamente con el JDK y, por seguridad, no lee .mvn/jvm.config ni la variable MAVEN_OPTS. Si su proyecto las necesita, ejecute Maven desde una terminal.',
    avisoRuby:
      'Ruby se instala sin Devkit (MSYS2) y sin tocar el PATH ni el registro de Windows: no hay instalador. Las gemas con extensiones nativas que no traen binario precompilado necesitan el Devkit. Es un paso manual: abra una terminal desde el proyecto y ejecute «ridk install» (instala MSYS2 en su equipo y descarga de Internet).',
    avisoJdk:
      'Maven y Gradle se ejecutan con un JDK de WolfCore Dev y todavía no hay ninguno instalado. Instale Java (Temurin) desde la lista de servicios.',
    avisoMeilisearch:
      'Cada versión menor de Meilisearch tiene sus propios datos. Si cambia a otra versión menor (por ejemplo, de 1.58 a 1.59), sus índices y la MEILISEARCH_KEY serán nuevos: tendrá que reindexar y actualizar el .env de sus proyectos.',
    pestanaServicios: 'Servicios',
    elegirServicio: 'Servicio',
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
        'Cada versión principal (8.4, 17…) tiene su instancia, con su carpeta de datos y su puerto: puede encender varias a la vez. La estrella marca la que usan los proyectos nuevos.',
      pool: 'Cada versión de PHP encendida tiene su propio PHP; la estrella marca la de los proyectos nuevos.',
      unica:
        'Puede instalar varias versiones, pero solo una queda encendida: encender otra cambia la activa.',
      ninguno:
        'No hay nada que encender: los proyectos usan la versión que piden o la predeterminada (estrella).',
    },
    filtroRama: 'Versión',
    todasRamas: 'Todas las versiones',
    rama: (r: string) => r,
    cabecera: (servicio: string, r: string) => `${servicio} ${r}`,
    mostrarTodas: 'Mostrar todas',
    anteriores: (n: number) => `Parches anteriores (${n})`,
    origen: {
      vivo: 'En línea',
      cache: (h: number) => (h < 1 ? 'Caché de hace menos de 1 h' : `Caché de hace ${h} h`),
      fija: 'Lista sin conexión',
    },
    actualizarLista: 'Actualizar lista',
    errorCarga: 'No se pudo leer la lista de versiones',
    vacio: 'No hay versiones para mostrar.',
    soporte: { lts: 'LTS', actual: 'Actual', fin: 'Sin soporte', preview: 'Preview' },
    finSoporte: (f: string) => `Soporte hasta ${f}`,
    finSoportePasado: (f: string) => `Sin soporte desde ${f}`,
    marcas: {
      instalada: 'Instalada',
      encendida: 'Encendida',
      actualizacion: (v: string) => `Actualización: ${v}`,
      bloqueada: 'Bloqueada',
      sinHuella: 'Sin huella publicada',
      huellaDebil: 'Solo huella MD5',
      firmada: 'Con firma PGP',
    },
    ayudaFirmada:
      'La fuente oficial firma esta descarga con PGP: WolfCore Dev comprueba la firma con las claves fijadas en la app antes de instalar.',
    ayudaSinHuella:
      'La fuente oficial no publica una huella fuerte (SHA-256 o SHA-512): la descarga no se puede verificar.',
    instalar: 'Instalar',
    desinstalar: 'Desinstalar',
    encender: 'Encender',
    apagar: 'Apagar',
    actualizar: 'Actualizar',
    usarEsta: 'Usar esta versión',
    usarEstaAyuda: (id: string) =>
      `${id} usa otra versión de este servicio: se cambia con respaldo previo de sus datos.`,
    predeterminada: 'Predeterminada para proyectos nuevos',
    hacerPredeterminada: 'Usar para proyectos nuevos',
    predeterminadaHecha: (v: string) => `${v} queda como predeterminada.`,
    puerto: 'Puerto',
    puertoDe: (id: string) => `Puerto de ${id}`,
    cambiarPuerto: 'Cambiar',
    puertoCambiado: (p: number) => `Puerto cambiado a ${p}.`,
    puertoProyectosTitulo: 'Proyectos con el puerto anterior',
    puertoProyectos: (viejo: number, nuevo: number, lista: string) =>
      `Estos proyectos todavía usan el puerto ${viejo} en su .env (no se cambiaron): ${lista}. Cámbielo a ${nuevo}.`,
    resolver: 'Resolver',
    instalada: (v: string) => `${v} instalado.`,
    selector: { etiqueta: 'Instancia', predeterminada: 'predeterminada', apagada: 'apagada' },
    dialogoSinHuella: {
      titulo: (v: string) => `Instalar ${v} sin huella`,
      riesgo:
        'Esta versión no tiene huella publicada por su fuente oficial: WolfCore Dev no puede comprobar que el archivo descargado sea el original.',
      explicacion:
        'La descarga sigue siendo por HTTPS desde el sitio oficial, pero si ese sitio o la conexión estuvieran comprometidos, no se notaría. Instálela solo si la necesita.',
      alternativa: (v: string) => `Hay una versión verificada del mismo servicio: ${v}.`,
      casilla: 'Entiendo el riesgo y quiero instalarla sin verificar',
      instalarVerificada: (v: string) => `Instalar ${v} (verificada)`,
      instalarIgual: 'Instalar sin verificar',
    },
    parchePhp: {
      noBorrada: (version: string) =>
        `No se pudo borrar la copia ${version} (quizá un archivo en uso): sigue ocupando espacio en la carpeta de parches.`,
      titulo: (rama: string, nueva: string) => `Actualizar PHP ${rama} a ${nueva}`,
      tituloVolver: (rama: string) => `PHP ${rama}: volver a la versión anterior`,
      cargando: 'Comprobando el parche…',
      fallaPlan: 'No se pudo comprobar el parche de PHP',
      versiones: (actual: string, nueva: string) =>
        `Versión actual ${actual}; disponible ${nueva}.`,
      preparaTexto:
        'Se descarga con la huella verificada y se deja al lado. No cambia nada todavía.',
      preparar: 'Preparar',
      prepararFallo: 'No se pudo preparar el parche',
      preparado: (actual: string) =>
        `Parche preparado al lado. Sus sitios siguen usando PHP ${actual} hasta que usted confirme el cambio.`,
      copiaHecha:
        'Se hizo una copia de su php.ini y de sus extensiones antes de preparar la actualización.',
      extensionesCopiadas: (lista: string) =>
        `Extensiones de terceros trasladadas al parche: ${lista}.`,
      avisosTitulo: 'Extensiones que pueden no cargar',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} está compilada para ${api} y este PHP es ${apiPhp}: puede no cargar. No se activa ni se desactiva nada por su cuenta.`,
      sitiosAfectados: (rama: string, n: number) =>
        `Estos sitios usan PHP ${rama} y se reiniciarán: ${n}`,
      sitiosMas: (n: number) => `y ${n} más`,
      sinSitios: (rama: string) => `Ningún sitio usa PHP ${rama}.`,
      enUso: 'PHP en uso: se detendrá y volverá a arrancar.',
      noEnUso: 'PHP está apagado: no hay nada que reiniciar.',
      comprobacion:
        'Antes de cambiar se comprueba que no quede en marcha ningún php.exe ni php-cgi.exe de esta versión, ni siquiera de un proyecto; si queda alguno, no se cambia nada.',
      unaAnterior: (version: string) =>
        `Solo se conserva una versión anterior: al cambiar se borra la copia ${version}.`,
      cambiar: (nueva: string) => `Cambiar a ${nueva}`,
      confirmarCambio: 'Confirmar el cambio',
      deshacer: 'Si algo falla a mitad, se deshace todo y la versión actual sigue funcionando.',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} ahora es ${nueva}.`,
      volver: (anterior: string) => `Volver a la versión anterior (${anterior})`,
      confirmarVolver: 'Confirmar la vuelta atrás',
      cambioFallo: 'No se pudo cambiar PHP',
      seccionTitulo: 'Volver a la versión anterior de PHP',
      seccionFila: (rama: string, actual: string) => `PHP ${rama} (actual ${actual})`,
    },
    dialogoActualizar: {
      titulo: (n: string) => `Actualizar ${n}`,
      tituloRama: (v: string) => `Versión nueva: ${v}`,
      ninguna: 'ninguna',
      instancia: (id: string) => `Se actualiza la instancia ${id}. Antes de cambiar nada:`,
      pasoInstalar: (v: string) => `se instala ${v} junto a la versión actual (que no se borra);`,
      pasoVolcados: 'se vuelca cada base de datos con la versión actual;',
      pasoCopia: 'se detiene y se copia la carpeta de datos completa (copia en frío);',
      pasoArrancar: 'se arranca con la versión nueva y se comprueba que responda;',
      pasoVuelta:
        'si no arranca, vuelve a la versión anterior con sus datos y la copia queda guardada.',
      datos: 'Datos:',
      respaldo: 'Copia en:',
      espacio: 'Espacio:',
      espacioLibre: (libres: string, necesarios: string) =>
        `${libres} libres; hacen falta ${necesarios}`,
      datosQuedan:
        'Los datos anteriores nunca se borran: la copia y los volcados quedan en Respaldos de las actualizaciones hasta que los borre.',
      sinEspacio: 'No hay espacio suficiente para la copia: libere espacio y vuelva a intentarlo.',
      alLado: (v: string) =>
        `Se instala ${v}. Las demás versiones instaladas no se tocan; los proyectos que fijan otra versión la siguen usando.`,
      ramaExplicacion:
        'Una versión principal nueva no reemplaza a la anterior: se crea una instancia nueva con su propia carpeta de datos y su puerto. La instancia actual sigue igual.',
      copiarDesdeTitulo: 'Datos de la instancia nueva',
      copiarDesde: (id: string) =>
        `Copiar datos desde ${id} (se vuelcan y se restauran; el original no se toca)`,
      vacia: 'Empezar vacía',
      ramaNota:
        'Los usuarios de la base de datos no se copian; los proyectos deben apuntar al puerto de la instancia nueva.',
      crearInstancia: 'Crear instancia nueva',
      confirmar: 'Actualizar con respaldo',
      hecho: (v: string) => `${v} actualizado.`,
      fallo: 'No se pudo actualizar',
      ramaCreada: (id: string) => `Instancia ${id} creada.`,
      copiadas: (l: string) => `Copiadas: ${l}.`,
      noCopiada: (b: string, m: string) => `No se copió ${b}: ${m}`,
    },
    limpieza: {
      boton: 'Limpiar versiones sin uso…',
      titulo: 'Limpiar versiones sin uso',
      intro:
        'Se quitan solo los programas de versiones que ninguna parte usa (la carpeta bin). Nunca se tocan los datos de las bases, las instancias ni sus proyectos.',
      cargando: 'Buscando versiones…',
      vacia: 'No hay versiones instaladas.',
      sinLibres: 'Todas las versiones instaladas están en uso: no hay nada que limpiar.',
      fallo: 'No se pudo limpiar',
      fallaLista: 'No se pudo leer la lista de versiones',
      bloqueada: 'No se puede marcar',
      marcadas: (n: number, tam: string) => `${n} ${n === 1 ? 'versión' : 'versiones'} · ${tam}`,
      destinoTitulo: 'Qué hacer con ellas',
      papelera: 'Mover a la papelera: se conservan 7 días y siguen ocupando disco hasta entonces',
      definitivo: 'Borrar de forma definitiva: libera el espacio ahora y no se puede deshacer',
      avisoDefinitivo:
        'Borrado definitivo: para volver a tener estas versiones habrá que descargarlas otra vez.',
      instantanea:
        'Si elige el borrado definitivo, antes se guarda una copia de la configuración del entorno; en la papelera se pueden recuperar.',
      entiendo: 'Entiendo que no se puede deshacer',
      confirmar: (n: number) => `Quitar ${n} ${n === 1 ? 'versión' : 'versiones'}`,
      motivos: {
        predeterminada: 'Es la predeterminada',
        encendida: 'Está encendida o en ejecución',
        sitio: 'La usa un proyecto',
        instancia: 'La usa una instancia (aunque esté apagada)',
        plantilla: 'La usa una plantilla',
        workspace: 'La usa un grupo',
        runtime: 'La usa un proyecto',
        tarea: 'La usa un proyecto con tareas programadas',
        duda: 'No se pudo comprobar: no se toca',
        datos: 'Tiene datos que solo esta versión puede abrir',
        herramienta: 'La usa phpMyAdmin o Adminer',
      },
      resultadoTitulo: 'Resultado',
      liberadas: (tam: string) => `Se liberaron ${tam}.`,
      enPapelera: (tam: string) => `${tam} están en la papelera (se purgan a los 7 días).`,
      saltada: (v: string, motivo: string) => `${v}: ${motivo}`,
      pendientes: (n: number) =>
        `${n} ${n === 1 ? 'versión ya está fuera de bin pero quedaron restos' : 'versiones ya están fuera de bin pero quedaron restos'} que se reintentarán al abrir la aplicación.`,
      instantaneaGuardada: 'Copia del entorno guardada antes de borrar.',
      ajeno: (lista: string) =>
        `Trae lo que usted instaló dentro: ${lista}. Al quitarla se pierde.`,
      incluirAjeno: 'Quitarla aunque se pierda eso',
      sinCatalogo: 'Ya no está en el catálogo: si la quita, no podrá volver a descargarla.',
      papeleraTitulo: 'En la papelera',
      recuperar: 'Recuperar',
      recuperada: (v: string) => `${v} recuperada.`,
      borradaEl: (f: string) => `Borrada el ${f}`,
      fallaRecuperar: 'No se pudo recuperar',
    },
    dialogoDesinstalar: {
      titulo: (v: string) => `Desinstalar ${v}`,
      binario: 'Se quitan solo los programas de esta versión.',
      instancia: (id: string) =>
        `La usa la instancia ${id}: se detiene y se quita de la lista de instancias.`,
      datosQuedan:
        'Sus datos quedan en disco: si vuelve a instalar esta versión, la instancia los vuelve a abrir.',
      borrarDatos: 'Borrar también los datos',
      borrarAviso: (id: string) =>
        `Se borrará la carpeta de datos de ${id} con todas sus bases. No se puede deshacer. Escriba "${id}" para confirmar.`,
      escriba: (id: string) => `Escriba ${id} para confirmar`,
      desinstalar: 'Desinstalar',
      desinstalarYBorrar: 'Desinstalar y borrar datos',
      unica:
        'Es la versión activa: si es la única instalada se puede quitar con el servicio apagado (queda sin instalar); si hay otras, elija antes otra como activa (estrella).',
      predeterminada: (id: string) =>
        `${id} es la instancia predeterminada: Bases de datos, el bloque .env y las herramientas que usan el motor pasarán a otra instancia (con otro puerto).`,
      hecho: (v: string) => `${v} desinstalado.`,
    },
    dialogoDesbloquear: {
      titulo: (id: string) => `Resolver ${id}`,
      explicacion:
        'Una actualización falló y no se pudieron devolver los datos de esta instancia, así que no se enciende hasta que usted elija qué hacer. Nada se borra.',
      fallida: 'Datos tocados:',
      respaldo: 'Respaldo:',
      opciones: 'Qué hacer',
      devolver: (sello: string, tam: string) =>
        `Devolver el respaldo ${sello} (${tam}); la carpeta actual se aparta, no se borra`,
      usarActual: 'Usar la carpeta de datos actual tal como está',
      notaActual:
        'Solo si la carpeta actual tiene datos completos; si no los tiene, elija un respaldo.',
      notaDevolver: 'Se copia el respaldo, se comprueba y solo entonces se pone en su sitio.',
      escriba: (id: string) => `Escriba ${id} para confirmar`,
      elegirVersion:
        'La marca de bloqueo no se pudo leer: elija con qué versión se abrirán los datos (la de antes de la actualización).',
      version: 'Versión',
      confirmar: 'Resolver',
      hecho: (id: string) => `${id} desbloqueada. Ya puede encenderla.`,
    },
    respaldos: {
      titulo: 'Respaldos de las actualizaciones',
      descripcion:
        'Copias que dejaron las actualizaciones y las versiones nuevas. La carpeta de datos que usa cada instancia nunca aparece aquí.',
      vacio: 'No hay copias.',
      tipos: {
        respaldo: 'Copia en frío',
        volcados: 'Volcados de las bases',
        fallida: 'Datos de una versión que falló',
        restaurando: 'Devolución a medias',
        copia: 'Volcados para una versión nueva',
      },
      archivos: (n: number) => (n === 1 ? '1 archivo' : `${n} archivos`),
      borrar: 'Borrar',
      borrarDe: (n: string) => `Borrar ${n}`,
      confirmarTitulo: 'Borrar copia',
      confirmar: (n: string, tam: string) =>
        `Se borrará ${n} (${tam}). No se puede deshacer. Los datos que usan las instancias no se tocan.`,
      borrado: 'Copia borrada.',
    },
  },
  navGrupos: {
    trabajo: 'Trabajo',
    entorno: 'Entorno',
    utilidades: 'Utilidades',
  },
  avisos: {
    verSaludDiscos: 'Ver salud de discos',
    hacerRespaldo: 'Hacer respaldo ahora',
    campana: 'Avisos',
    campanaConNuevos: (n: number) => `Avisos: ${n} sin leer`,
    titulo: 'Centro de avisos',
    vacio:
      'No hay avisos. Aquí aparecerán las caídas de servicios, los puertos ocupados y los certificados por vencer.',
    marcarTodos: 'Marcar todo como leído',
    limpiar: 'Limpiar historial',
    limpiarConfirmar:
      '¿Borrar los avisos de la lista? No se puede deshacer; los avisos nuevos seguirán llegando.',
    ver: 'Ver',
    actualizar: 'Actualizar',
    verVersiones: 'Ver versiones',
    cerrar: 'Cerrar',
    niveles: { info: 'Información', aviso: 'Aviso', error: 'Error' },
    sinLeer: 'Sin leer',
  },
  memoria: {
    subtitulos: {
      liviano: 'Solo WolfCore Dev y sus servicios',
      moderado: 'También los programas abiertos que no son críticos',
      profundo: 'Además, la caché de archivos de Windows',
    },
    etiqueta: 'Liberar memoria',
    tituloEtiqueta: 'Liberar memoria RAM',
    liberando: 'Liberando…',
    niveles: {
      liviano: 'Liviano',
      moderado: 'Moderado',
      profundo: 'Profundo',
    },
    queHace: {
      liviano:
        'Recorta la memoria de trabajo de WolfCore Dev y sus servicios; Windows la recarga cuando haga falta.',
      moderado:
        'Lo anterior, y además la de los programas abiertos que no son críticos; Windows la recarga cuando haga falta. No cierra ninguno.',
      profundo: 'Lo anterior, y además vacía la caché de archivos y la lista de espera de Windows.',
    },
    requiereAdmin: 'Pide permiso de administrador',
    calculando: 'Calculando…',
    noDisponible: 'No disponible',
    sugerencia: 'Pase el ratón por un nivel o enfóquelo para ver qué hace y cuánto liberaría.',
    liberaria: (cantidad: string) => `Liberaría ≈ ${cantidad}`,
    liberariaHasta: (cantidad: string) => `Liberaría hasta ≈ ${cantidad}`,
    procesosCifra: (cantidad: string) => `≈ ${cantidad} de procesos`,
    procesosCifraHasta: (cantidad: string) => `Hasta ≈ ${cantidad} de procesos`,
    listaEsperaCifra: (cantidad: string) => `La lista de espera (${cantidad}) pasa a memoria libre`,
    avisoPantallaTitulo: 'Pantalla completa detectada',
    avisoPantalla:
      'Hay un juego o una aplicación a pantalla completa: liberar memoria puede causar tirones.',
    notaEstimacion:
      'Es una estimación con la memoria de este momento: lo real puede variar. No se cierra ningún programa ni se pierde nada.',
    notaProfundo:
      'Los programas pueden tardar un instante más la próxima vez que se usen, mientras vuelven a cargar lo que necesitan.',
    profundoTitulo: 'Liberar memoria en modo Profundo',
    profundoTexto:
      'Se vaciará la memoria de los procesos, la lista de espera y la caché de archivos de Windows. No se cierra ningún programa y no se pierde nada.',
    confirmarUac:
      'Windows mostrará una ventana de permiso de administrador (UAC) que deberá aceptar para continuar. Si la cancela, solo se vaciarán los procesos.',
    continuar: 'Continuar',
    cancelar: 'Cancelar',
    aumentoTitulo: 'Aumento medido ahora',
    nivelAplicado: (nivel: string) => `Nivel aplicado: ${nivel}.`,
    antes: 'Memoria disponible antes',
    despues: 'Memoria disponible después',
    aumentoDisponible: 'Aumento de la memoria disponible',
    aumentoLibre: 'Aumento de la memoria libre',
    procesos: (vaciados: number, omitidos: number) =>
      `Procesos vaciados: ${vaciados}. Omitidos: ${omitidos}.`,
    purga: {
      hecha: 'La lista de espera y la caché de archivos se vaciaron.',
      cancelada: 'Se canceló el permiso de administrador: solo se vaciaron los procesos.',
      tiempo:
        'No hubo respuesta al permiso de administrador a tiempo: solo se vaciaron los procesos.',
      sinCache: 'La lista de espera se vació, pero Windows no pudo vaciar la caché de archivos.',
      error: 'No se pudo vaciar la lista de espera: solo se vaciaron los procesos.',
    },
    notaResultado:
      '«Disponible» es la memoria libre más la lista de espera de Windows. Es lo medido ahora: Windows reutiliza esa memoria enseguida, así que puede volver a bajar en cuanto otro programa la pida.',
    cerrar: 'Cerrar',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'Quien tenga el enlace verá todo lo de la carpeta. No comparta nada con contraseñas, claves o archivos .env. Para algo seguro y con vencimiento use Herramientas › Compartir.',
      ftpTitulo: 'Exponer un servidor FTP (TCP)',
      ftpTcp:
        'FTP no es web: funciona sobre TCP. El túnel gratuito de cloudflared (trycloudflare.com) solo reenvía HTTP, así que NO sirve para FTP. Con ngrok hace falta una cuenta con TCP habilitado (puede pedir una tarjeta de verificación). Con cloudflared haría falta un túnel con su propio dominio y, en el otro extremo, cloudflared access tcp.',
      ftpClaro:
        'FTP va sin cifrar: el usuario y la contraseña viajan en claro por Internet. Use una cuenta de prueba que borre después, nunca la de su servidor real.',
      ftpPasivo:
        'Además FTP abre puertos de datos aparte (modo pasivo): un solo puerto por el túnel casi nunca basta. Si puede, use SFTP o comparta la carpeta por la web.',
      ftpEjemplo: 'Ejemplo con ngrok (puerto 2121 de su FTP de prueba):',
      titulo: 'Túneles a mano: órdenes por herramienta',
      intro:
        'Para lo que WolfCore Dev no abre por usted, elija la herramienta y copie la orden del caso que necesita. Cada orden publica algo de su equipo en Internet: úsela solo el tiempo necesario y ciérrela al terminar. WolfCore Dev no ejecuta ninguna.',
      datos: 'Datos de las órdenes',
      puerto: 'Puerto local',
      sitio: 'Sitio (.test)',
      carpeta: 'Carpeta',
      herramienta: 'Herramienta de túnel',
      herramientas: {
        cloudflared:
          'cloudflared (Cloudflare): gratis y sin cuenta para un túnel rápido; la dirección cambia cada vez.',
        ngrok:
          'ngrok 3: necesita una cuenta gratuita y su token; trae inspector de peticiones y servidor de archivos.',
        expose:
          'Expose (Beyond Code): pensado para sitios .test de PHP y Laravel; necesita cuenta.',
        tailscale:
          'Tailscale: «serve» comparte solo con los equipos de su red privada; «funnel» lo publica en Internet.',
      },
      casos: {
        puerto: {
          titulo: 'Compartir un puerto local',
          texto:
            'Una aplicación que ya escucha en 127.0.0.1 (Vite, Laravel con artisan serve, Node…).',
        },
        sitio: {
          titulo: 'Compartir un sitio .test',
          texto:
            'Un sitio de Apache o Nginx con su dominio .test: el servidor necesita recibir la cabecera Host con ese nombre.',
        },
        carpeta: {
          titulo: 'Compartir una carpeta o un archivo',
          texto:
            'Para dejar descargar archivos. Para algo con vencimiento y solo lectura use Herramientas › Compartir.',
        },
        clave: {
          titulo: 'Con contraseña',
          texto: 'Que quien abra el enlace tenga que identificarse antes.',
        },
        prueba: {
          titulo: 'Abrir un puerto de prueba rápido',
          texto: 'Un servidor mínimo para comprobar que el túnel funciona, y su túnel.',
        },
        estado: {
          titulo: 'Ver el estado o el inspector',
          texto: 'Qué túneles hay abiertos y qué peticiones llegan.',
        },
        cerrar: {
          titulo: 'Cerrar',
          texto: 'Al terminar, cierre el túnel para que deje de estar accesible.',
        },
      },
      notas: {
        cfUrl: 'Imprime una dirección *.trycloudflare.com que cambia en cada arranque.',
        cfHost:
          '--http-host-header reescribe la cabecera Host para que Apache o Nginx sirvan ese sitio.',
        servidorLocal:
          '1. Sirva la carpeta en un puerto local (solo en 127.0.0.1; necesita Node.js). 2. Abra el túnel a ese puerto:',
        cfCorreo:
          'cloudflared no tiene contraseña básica: con --allowed-mail pide al visitante un código que recibe en ese correo.',
        claveServidor: 'O ponga la contraseña en el propio servidor local: el navegador la pedirá.',
        servidorPrueba: 'Servidor mínimo con Python (sirve la carpeta actual en ese puerto):',
        cfHola: 'O el servidor de prueba que trae cloudflared:',
        cfMetricas: 'Métricas en http://127.0.0.1:20241/metrics mientras el túnel está abierto.',
        cfNombre: 'Para túneles con nombre (los de su cuenta de Cloudflare):',
        ctrlC: 'Pulse en la consola donde corre:',
        ngrokToken: 'Una sola vez: guarde su token de ngrok (lo ve en dashboard.ngrok.com).',
        ngrokArchivoPolitica: 'Guarde esto en un archivo .yml (política de tráfico de ngrok):',
        ngrokPolitica:
          'Y abra el túnel con esa política (ngrok 3 marca como obsoletos --host-header y --basic-auth):',
        ngrokArchivos:
          'ngrok trae servidor de archivos: ruta absoluta con dos barras tras «file:».',
        ngrokInspector:
          'Abre el inspector web de ngrok: cada petición, con su respuesta, y «Replay» para repetirla.',
        exposeInstalar: 'Una sola vez: inicie sesión con su cuenta de Expose.',
        exposeSitio: 'Expose comparte el sitio .test por su nombre.',
        exposeClave: 'Contraseña básica de Expose (usuario:clave):',
        exposePanel:
          'Abre el panel de Expose con las peticiones (usa el puerto 4040, el mismo que ngrok).',
        tsFunnel:
          'Público en https://<equipo>.<red>.ts.net (Funnel solo usa los puertos 443, 8443 y 10000).',
        tsServe: 'Solo para los equipos de su red de Tailscale:',
        tsHost:
          'Tailscale no reescribe la cabecera Host: añada el nombre *.ts.net como alias del sitio en Apache o Nginx, o use un puerto propio para ese sitio.',
        tsArchivos:
          'En una consola de administrador y con ruta absoluta; una carpeta muestra su listado.',
        tsSinClave:
          'Funnel es público y no tiene contraseña: compártalo solo dentro de su red con serve…',
        tsEstado: 'Qué se está publicando:',
        tsCerrar:
          'Con --bg sigue activo tras reiniciar: apáguelo con reset (o repitiendo la orden con off).',
      },
      probar: (url: string) => `Probar ${url} en el Cliente HTTP`,
      nota: 'Órdenes comprobadas en la documentación oficial de cloudflared, ngrok, Expose y Tailscale en diciembre de 2026. Si algo no funciona, consulte su documentación: pueden cambiar.',
      avisoPuerto:
        'El puerto debe ser un número entero de 1 a 65535: las órdenes usan 8080 hasta que lo corrija.',
      avisoSitio:
        'El sitio solo puede tener letras, cifras, puntos y guiones (por ejemplo, miapp.test): las órdenes usan miapp.test hasta que lo corrija.',
      avisoCarpeta:
        'La carpeta debe ser una ruta como C:\\ruta\\carpeta, sin comillas ni los caracteres $ ` % ! & | ; < > ^: las órdenes usan la ruta de ejemplo hasta que la corrija.',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          'Aviso: mientras el túnel esté abierto, ese puerto queda accesible desde internet. Ciérrelo en cuanto termine.',
        httpTitulo: 'Página web (HTTP)',
        http: 'Es lo que WolfCore Dev hace por usted: abra su sitio y use «Compartir». Sirve cualquier proveedor; Cloudflare rápido es el más sencillo.',
        tcpTitulo: 'Un puerto cualquiera (TCP)',
        tcp: 'Para un servicio propio que no es web. Solo lo ofrecen los proveedores con túneles TCP (ngrok con cuenta verificada, según su plan; Tailscale en su red privada). Cambie 8080 por su puerto.',
        ftpTitulo: 'FTP de prueba',
        ftp: 'FTP usa un segundo canal para los datos: por un túnel TCP solo funciona en modo pasivo y con un puerto de datos fijo, y la contraseña viaja sin cifrar. Para pruebas, use un sitio vacío; si puede, prefiera SFTP (SSH).',
        bdTitulo: 'Base de datos',
        bd: 'Útil para enseñar datos a alguien de confianza un rato. Una base abierta a internet recibe intentos de acceso enseguida: use una contraseña fuerte, un usuario de solo lectura y cierre el túnel al terminar. Mejor aún, una red privada.',
        sshTitulo: 'SSH',
        ssh: 'Permite entrar a este equipo desde fuera. Úselo solo con claves o contraseñas fuertes y cierre el túnel al acabar. En Cloudflare, quien se conecta necesita cloudflared; en ngrok, el TCP pide cuenta verificada.',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare rápido: solo HTTP/HTTPS y sin cuenta. La dirección cambia en cada uso y no hay garantía de disponibilidad. No sirve para TCP, FTP, bases de datos ni SSH.',
        cloudflareNombre:
          'Cloudflare con nombre: necesita cuenta y un dominio en Cloudflare. Publica HTTP; para SSH o TCP, quien se conecta debe usar cloudflared (o WARP) con Cloudflare Access: no es un puerto público que abra cualquier cliente.',
        ngrok:
          'ngrok: HTTP funciona con la cuenta gratuita. Los túneles TCP (SSH, base de datos, FTP) piden una cuenta verificada y sus límites dependen del plan. La dirección y el puerto pueden cambiar.',
        expose:
          'Expose: HTTP funciona con su cuenta. Los túneles TCP dependen del plan: compruebe su documentación antes de contar con ellos.',
        tailscale:
          'Tailscale: Serve comparte solo con los equipos de su red privada (vale para SSH, bases de datos y FTP si el otro equipo también tiene Tailscale). Funnel publica en internet y está pensado sobre todo para HTTPS.',
      },
      valores: {
        si: 'Sí',
        no: 'No',
        cond: 'Con condiciones',
      },
      titulo: 'Compartir algo que no es una página web',
      ahora:
        'Hoy WolfCore Dev abre túneles HTTP de sus sitios. Para TCP, FTP, bases de datos y SSH, esta guía le da el comando que usted ejecuta en su terminal: WolfCore Dev no lo ejecuta ni abre ningún puerto por usted.',
      matrizTitulo: '¿Qué permite cada proveedor?',
      colProveedor: 'Proveedor',
      colBd: 'Base de datos',
      leyenda:
        'Con condiciones: depende de su plan o cuenta, o de que quien se conecta use también un programa o esté en su red privada. Lea la nota de cada proveedor.',
      comandoNota: 'Ejecútelo usted en su terminal; WolfCore Dev no lo lanza.',
      seguridad:
        'No comparta una base de datos, SSH o FTP en internet sin contraseñas fuertes ni lo deje abierto: ciérrelo al terminar. Si puede, use una red privada como Tailscale.',
    },
    tuneles: { titulo: 'Guía de túneles', copiar: 'Copiar el comando' },
    http: {
      buscar: 'Buscar por número, nombre o texto',
      familia: 'Familia',
      todas: 'Todas',
      verMetodos: 'Métodos',
      verCodigos: 'Códigos de estado',
      resultados: (n: number) => `${n} ${n === 1 ? 'resultado' : 'resultados'}`,
      vacio: 'Nada coincide con la búsqueda.',
      seguro: 'Seguro',
      noSeguro: 'No seguro',
      idempotente: 'Idempotente',
      noIdempotente: 'No idempotente',
      noEstandar: 'No estándar',
      broma: 'Código de broma (RFC 2324)',
      causas: 'Causas comunes',
      solucion: 'Cómo solucionarlo',
      ejemplo: 'Ejemplo',
      copiarEjemplo: 'Copiar el ejemplo',
      probar: 'Probar',
      probarTitulo: 'Probar este ejemplo en el cliente HTTP (no se envía hasta que pulse Enviar)',
      servidorActivo: (puerto: number) =>
        `Servidor de ejemplo activo en 127.0.0.1:${puerto} mientras use la guía o el cliente HTTP. Solo se puede acceder desde este equipo; se apaga al salir o tras 10 min sin uso.`,
      sinTraduccion: 'Sin traducción a este idioma: se muestra en inglés.',
      familias: {
        '1xx': '1xx Informativos',
        '2xx': '2xx Éxito',
        '3xx': '3xx Redirección',
        '4xx': '4xx Error del cliente',
        '5xx': '5xx Error del servidor',
      },
    },
    git: {
      sim: {
        retos: {
          init: 'Cree un repositorio vacío.',
          primerCommit:
            'Haga su primer commit: cree un archivo, prepárelo con git add y guárdelo con git commit -m.',
          rama: 'Cree una rama nueva y cámbiese a ella.',
          commitEnRama:
            'Haga un commit en la rama nueva (cree otro archivo, prepárelo y confírmelo).',
          fusionar: 'Vuelva a main y fusione la rama nueva con git merge.',
          deshacer:
            'Deshaga el último commit de main conservando sus cambios (git reset --soft HEAD~1).',
        },
        intro:
          'Practique git sin riesgo: este simulador vive solo en memoria y no toca ningún repositorio ni archivo de su equipo. Escriba un comando y vea cómo cambia el diagrama.',
        prompt: 'Escriba un comando, por ejemplo: git init',
        ejecutar: 'Ejecutar',
        reiniciar: 'Empezar de cero',
        terminal: 'Terminal de práctica',
        salidaVacia: 'Aquí aparecerá lo que imprimiría git. Pruebe con git init.',
        ayudaTitulo: 'Comandos que entiende',
        ayudaTexto:
          'git init, add, commit, branch, switch, checkout, merge, log, status y reset; y touch, echo texto > archivo, cat, ls y rm para tener archivos con los que trabajar. Escriba help para ver la lista.',
        diagrama: 'Diagrama de commits y ramas',
        diagramaVacio:
          'Todavía no hay commits. Cree un archivo, prepárelo con git add y haga su primer commit.',
        diagramaAyuda:
          'Cada círculo es un commit; las etiquetas muestran las ramas y dónde está HEAD (el punto en el que trabaja).',
        retosTitulo: 'Retos guiados',
        retoNumero: 'Reto {n} de {total}',
        retoHecho: '¡Reto superado!',
        todosHechos:
          '¡Ha completado todos los retos! Siga probando por su cuenta o empiece de cero.',
        verPista: 'Ver la pista',
        ocultarPista: 'Ocultar la pista',
        saltar: 'Saltar este reto',
      },
      verSimulador: 'Simulador',
      buscar: 'Buscar un tema o comando',
      verGuia: 'Guía',
      verLaboratorio: 'Laboratorio',
      todos: 'Todos',
      grupos: {
        basico: 'Lo básico',
        ramas: 'Ramas',
        deshacer: 'Deshacer',
        remotos: 'Remotos y etiquetas',
        github: 'GitHub',
      },
      resultados: (n: number) => `${n} ${n === 1 ? 'tema' : 'temas'}`,
      vacio: 'Nada coincide con la búsqueda.',
      ejemplo: 'Ejemplo',
      errores: 'Errores comunes',
      copiarEjemplo: 'Copiar el ejemplo',
      peligroso: 'Peligroso',
      sinTraduccion: 'Sin traducción a este idioma: se muestra en inglés.',
      avisoGithub:
        'Esta parte es solo explicación: WolfCore Dev no crea cuentas, no inicia sesión en GitHub ni usa tokens desde esta guía. Los nombres y valores de los ejemplos son inventados.',
      irLaboratorio: 'Practicar en el laboratorio',
      lab: {
        intro:
          'Un repositorio de práctica y un «remoto» local, en una carpeta propia de WolfCore Dev. No usa internet ni GitHub y no toca sus proyectos ni su configuración de git.',
        sinGit: {
          titulo: 'Git no está instalado',
          texto:
            'El laboratorio usa el git de su sistema. Instálelo con el botón (winget, solo para su usuario) y se detectará sin reiniciar WolfCore Dev.',
        },
        cargando: 'Preparando el laboratorio…',
        reiniciar: 'Reiniciar laboratorio',
        reiniciarAyuda: 'Borra solo la carpeta de práctica y la deja como nueva.',
        reiniciado: 'Laboratorio reiniciado.',
        version: (v: string) => `git ${v}`,
        ordenes: 'Órdenes',
        mensaje: 'Mensaje del commit',
        mensajePorDefecto: 'Cambio de práctica',
        rama: 'Rama',
        etiqueta: 'Etiqueta',
        archivo: 'Archivo',
        descripciones: {
          init: 'crea el repositorio',
          status: 'muestra qué cambió',
          add: 'prepara ese archivo para el commit',
          addTodo: 'prepara todos los cambios',
          commit: 'guarda lo preparado con su mensaje',
          log: 'muestra el historial en forma de árbol',
          diff: 'muestra los cambios aún sin preparar',
          diffStaged: 'muestra los cambios ya preparados',
          branch: 'lista las ramas',
          branchN: 'crea una rama sin cambiarse a ella',
          switch: 'cambia a esa rama',
          switchC: 'crea la rama y cambia a ella',
          merge: 'une esa rama con la actual',
          mergeAbort: 'cancela la fusión en curso',
          stash: 'aparta los cambios sin guardarlos',
          stashList: 'lista lo apartado',
          stashPop: 'recupera lo último apartado',
          restore: 'descarta los cambios de ese archivo',
          restoreStaged: 'saca el archivo de lo preparado',
          resetSoft: 'deshace el último commit y conserva los cambios',
          revert: 'crea un commit que anula el último',
          remoteAdd: 'conecta el remoto local «origin»',
          remoteV: 'muestra los remotos configurados',
          fetch: 'descarga novedades sin mezclarlas',
          pull: 'descarga y une las novedades',
          push: 'sube la rama al remoto',
          pushTags: 'sube las etiquetas al remoto',
          tag: 'lista las etiquetas',
          tagN: 'marca el commit actual con esa etiqueta',
        },
        grupos: {
          basico: 'Lo básico',
          ramas: 'Ramas',
          guardar: 'Guardar y deshacer',
          remoto: 'Remoto local',
        },
        archivos: {
          titulo: 'Archivos de práctica',
          ayuda: 'Solo se pueden editar estos archivos, con texto de hasta 2000 caracteres.',
          guardar: 'Guardar archivo',
          guardado: 'Archivo guardado.',
          areaTexto: (n: string) => `Contenido de ${n}`,
        },
        salida: 'Salida',
        salidaVacia: 'Pulse una orden para ver aquí lo que responde git.',
        codigo: (n: number) => (n === 0 ? 'Terminó bien' : `Terminó con el código ${n}`),
        truncada: 'La salida se recortó.',
        historial: 'Historial',
        historialVacio: 'Todavía no hay commits: haga git init, git add y git commit.',
        conflicto: {
          titulo: 'Ejercicio guiado: un conflicto',
          intro:
            'Dos ramas cambian la misma línea. Verá cómo aparece el conflicto y cómo resolverlo.',
          paso: (n: number, total: number) => `Paso ${n} de ${total}`,
          ejecutar: 'Ejecutar este paso',
          hecho: 'Hecho',
          reempezar: 'Empezar de nuevo',
          esperado: 'Git avisó del conflicto: es lo esperado en este paso.',
          elegir: {
            mia: 'Quedarme con la de main (verde)',
            otra: 'Quedarme con la de rama-a (rojo)',
            ambas: 'Quedarme con las dos',
          },
          final: 'Listo: resolvió un conflicto. Mire el historial.',
          pasos: [
            {
              titulo: 'Preparar el laboratorio',
              texto:
                'Se reinicia el laboratorio y se crea el primer commit con colores.txt («color: azul»).',
            },
            {
              titulo: 'Cambiar la línea en rama-a',
              texto: 'Se crea la rama rama-a, la línea pasa a «color: rojo» y se hace commit.',
            },
            {
              titulo: 'Cambiar la misma línea en main',
              texto: 'Se vuelve a main, la línea pasa a «color: verde» y se hace commit.',
            },
            {
              titulo: 'Intentar el merge',
              texto:
                'Se fusiona rama-a en main. Git no sabe qué línea conservar y deja un conflicto.',
            },
            {
              titulo: 'Elegir una versión',
              texto:
                'Elija con qué versión de la línea se queda. colores.txt tiene ahora las marcas del conflicto.',
            },
            {
              titulo: 'Confirmar la resolución',
              texto: 'Se prepara colores.txt (add) y se hace el commit que cierra el merge.',
            },
          ],
          progreso: (n: number, total: number) => `${n} de ${total} pasos hechos`,
          queHace: 'Qué hace',
          porQueTitulo: 'Por qué',
          porQue: [
            'Para practicar hace falta un repositorio con al menos un commit: es el punto de partida común de las dos ramas.',
            'Una rama es una línea de trabajo aparte: lo que cambie aquí no toca main hasta que se fusione.',
            'Mientras tanto main también avanza y cambia la MISMA línea: así se prepara el choque.',
            'git merge intenta juntar las dos historias. Como las dos cambiaron la misma línea, no puede decidir solo y se detiene.',
            'Resolver un conflicto es editar el archivo y dejar el texto final: quitar las marcas <<<<<<<, ======= y >>>>>>>.',
            'git add marca el conflicto como resuelto y el commit termina el merge: el historial muestra las dos ramas unidas.',
          ],
          ordenes: 'Órdenes de este paso',
          escribe: (archivo: string, texto: string) => `Escribe en ${archivo}: «${texto}»`,
          reinicia: 'Reinicia el laboratorio (borra solo la carpeta de práctica)',
          eligeAntes: 'Elija primero una versión de la línea.',
          resultado: 'Lo que respondió git',
          sinResultado:
            'Pulse «Ejecutar este paso» y verá aquí, junto al paso, lo que responde git.',
          fallo: 'Una orden falló de forma inesperada: lea la salida y pruebe «Empezar de nuevo».',
          anterior: 'Anterior',
          siguiente: 'Siguiente',
        },
        modos: 'Modo del laboratorio',
        modoGuiado: 'Ejercicio guiado',
        modoLibre: 'Práctica libre',
      },
    },
    exportar: {
      boton: 'Exportar',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'Preparando el documento…',
      hecho: 'Guía exportada',
      tituloHttp: 'Guía de códigos y métodos HTTP',
      tituloGit: 'Guía de Git y GitHub',
    },
  },
  editorCodigo: {
    intro: (mb: number) =>
      `Editor ligero con resaltado para archivos de texto de hasta ${mb} MB. Elija el archivo en el diálogo del sistema; guardar siempre pide confirmación y deja antes una copia en la carpeta de datos de WolfCore Dev.`,
    abrir: 'Abrir archivo…',
    abriendo: 'Abriendo…',
    guardar: 'Guardar',
    guardando: 'Guardando…',
    recargar: 'Recargar del disco',
    vacio: 'Abra un archivo para empezar a editar.',
    sinCambios: 'Sin cambios',
    conCambios: 'Cambios sin guardar',
    posicion: (linea: number, columna: number) => `Línea ${linea}, columna ${columna}`,
    areaTexto: (nombre: string) => `Editor de código: ${nombre}`,
    salirTeclado: 'Para salir del editor con el teclado, pulse Esc y después Tab.',
    guardado: 'Archivo guardado.',
    copiaPrevia: (ruta: string) => `Copia previa: ${ruta}`,
    cancelar: 'Cancelar',
    enlaceDuro:
      'Este archivo tiene más de un nombre en el disco (enlace duro). Guardarlo rompe ese enlace: los otros nombres seguirán con el contenido anterior.',
    saltosMixtos: {
      aviso: 'Este archivo mezcla saltos de línea. Al guardar se normalizan todos a LF.',
      aceptar: 'Acepto normalizar los saltos de línea',
    },
    envGestor: {
      aviso:
        'Los archivos .env se editan en las variables del proyecto, con su flujo de secretos. El botón abre el .env de la raíz del proyecto, que puede no ser el archivo que intentó abrir.',
      boton: 'Abrir el .env de la raíz del proyecto',
    },
    huellaPerdida: 'Guardado, pero no se pudo leer la huella nueva: se recargó el archivo.',
    confirmarGuardar: {
      titulo: 'Guardar cambios',
      texto: (nombre: string) =>
        `Se va a escribir ${nombre}. Antes se guarda una copia del contenido actual del disco en la carpeta de datos de WolfCore Dev.`,
      boton: 'Guardar con copia previa',
    },
    refuerzo: {
      abrirTitulo: 'Archivo delicado',
      guardarTitulo: 'Guardar un archivo delicado',
      secreto:
        'Este archivo parece contener secretos (claves privadas, tokens o credenciales). Su contenido se mostrará en pantalla.',
      datosReales:
        'Este archivo es de un sitio marcado con datos reales. Un cambio equivocado puede afectar a información de verdad.',
      instruccion: (nombre: string) => `Para continuar, escribe el nombre del archivo: ${nombre}`,
      etiqueta: 'Nombre del archivo',
      abrirBoton: 'Abrir de todos modos',
      guardarBoton: 'Guardar de todos modos',
    },
    cambioExterno: {
      titulo: 'El archivo cambió fuera del editor',
      texto:
        'Otro programa lo modificó desde que lo abrió, así que no se guardó nada. Puede recargarlo (se pierden sus cambios) o sobrescribirlo con lo que tiene aquí.',
      recargar: 'Recargar y descartar mis cambios',
      sobrescribir: 'Sobrescribir…',
      sobrescribirTitulo: 'Sobrescribir el archivo',
      sobrescribirTexto:
        'Se perderán los cambios que hizo el otro programa. Su contenido actual quedará en la copia previa.',
      sobrescribirBoton: 'Sí, sobrescribir',
      volver: 'Volver',
    },
    descartar: {
      titulo: 'Cambios sin guardar',
      texto: 'Hay cambios sin guardar en el editor. Si continúa, se pierden.',
      confirmar: 'Descartar cambios',
      seguir: 'Seguir editando',
    },
    cm: {
      'Control character': 'Carácter de control',
      'Selection deleted': 'Selección eliminada',
      'Go to line': 'Ir a la línea',
      go: 'ir',
      Find: 'Buscar',
      Replace: 'Reemplazar',
      next: 'siguiente',
      previous: 'anterior',
      all: 'todas',
      'match case': 'distinguir mayúsculas',
      regexp: 'expresión regular',
      'by word': 'palabra completa',
      replace: 'reemplazar',
      'replace all': 'reemplazar todo',
      close: 'cerrar',
      'current match': 'coincidencia actual',
      'on line': 'en la línea',
      'replaced match on line $': 'coincidencia reemplazada en la línea $',
      'replaced $ matches': '$ coincidencias reemplazadas',
      'folded code': 'código plegado',
      unfold: 'desplegar',
      to: 'a',
    },
  },
  limpiezaDisco: {
    analizandoLargo:
      'Analizando el disco: puede tardar medio minuto. Puede cancelar cuando quiera.',
    nadaQueLiberar: 'Lo marcado no libera espacio (0 B): no hay nada que limpiar ahí.',
    intro:
      'Primero se analiza y se ve cuánto ocupa cada cosa. No se borra nada hasta que usted lo confirme, y nunca corre sola ni en segundo plano.',
    analizar: 'Analizar',
    analizando: 'Analizando…',
    cancelarAnalisis: 'Cancelar',
    analisisCancelado:
      'Análisis cancelado: solo se muestran las categorías que llegaron a terminar.',
    ilegibles: (n: number) =>
      n === 1
        ? '1 elemento no se pudo leer (sin permiso o en uso): se saltó.'
        : `${n} elementos no se pudieron leer (sin permiso o en uso): se saltaron.`,
    vacio: 'No hay nada que limpiar.',
    categorias: {
      temp: {
        nombre: 'Archivos temporales',
        ayuda:
          'Los de su carpeta TEMP con más de 24 horas. Se borran definitivamente; se regeneran solos.',
      },
      'cache-chrome': {
        nombre: 'Caché de Google Chrome',
        ayuda:
          'Solo las carpetas de caché de cada perfil; nunca cookies, contraseñas ni historial.',
      },
      'cache-edge': {
        nombre: 'Caché de Microsoft Edge',
        ayuda:
          'Solo las carpetas de caché de cada perfil; nunca cookies, contraseñas ni historial.',
      },
      'cache-brave': {
        nombre: 'Caché de Brave',
        ayuda:
          'Solo las carpetas de caché de cada perfil; nunca cookies, contraseñas ni historial.',
      },
      'cache-firefox': {
        nombre: 'Caché de Firefox',
        ayuda: 'Solo la carpeta cache2 de cada perfil; nunca cookies, contraseñas ni historial.',
      },
      'wolfcore-descargas': {
        nombre: 'Descargas en caché de WolfCore Dev',
        ayuda: 'Paquetes comprimidos sueltos que ya no se usan. Van a la papelera.',
      },
      'wolfcore-registros': {
        nombre: 'Registros de WolfCore Dev',
        ayuda: 'Registros con más de 30 días. Van a la papelera.',
      },
      prefetch: {
        nombre: 'Prefetch de Windows',
        ayuda:
          'Opcional. Windows lo regenera, pero necesita ejecutar WolfCore Dev como administrador.',
      },
      papelera: {
        nombre: 'Papelera de reciclaje',
        ayuda: 'Vacía la Papelera de reciclaje de todas las unidades. No se puede deshacer.',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'Navegador abierto o en segundo plano: ciérrelo del todo para limpiar su caché (en Edge, desactive también el inicio rápido y las extensiones en segundo plano)',
      'requiere-admin': 'Requiere ejecutar WolfCore Dev como administrador',
      'ruta-vetada': 'Ruta protegida: no se limpia',
      'temp-no-seguro':
        'La variable TEMP apunta a una carpeta que no es la temporal del usuario (Documentos, una unidad entera, una ruta de red…): no se limpia',
    },
    borradoDefinitivo: 'Se borran definitivamente (se regeneran solas)',
    borradoPapeleraVaciar: 'Se borran definitivamente: no se pueden recuperar',
    borradoPapelera: 'Van a la papelera del sistema',
    archivos: (n: number) => (n === 1 ? '1 archivo' : `${n} archivos`),
    carpetas: 'Por carpeta',
    truncado:
      'El análisis se cortó en un tope (de archivos, de carpetas recorridas o de tiempo) para no tardar demasiado: hay más de lo que se muestra.',
    marcadas: (n: number, t: number) => `${n} de ${t} categorías marcadas`,
    total: (b: string) => `Se liberarían unos ${b}`,
    limpiando: 'Limpiando…',
    progresoArchivos: (a: number, b: number) => `Procesados ${a} de ${b} archivos`,
    progresoBytes: (a: string, b: string) => `Liberados ${a} de unos ${b}`,
    limpiar: 'Limpiar lo marcado',
    confirmarTitulo: '¿Limpiar estas categorías?',
    confirmarTexto: (n: number) => `Se limpiarán ${n} categorías.`,
    vaciarPapeleraAviso: 'Vaciar la Papelera de reciclaje no se puede deshacer.',
    confirmarDefinitivo: 'Lo de TEMP y las cachés se borra definitivamente (se regenera solo).',
    confirmarPapelera: 'Los registros y descargas de WolfCore Dev van a la papelera.',
    confirmarPrefetch:
      'Prefetch: Windows lo regenera, pero las primeras aperturas de programas pueden ser algo más lentas.',
    confirmar: 'Sí, limpiar',
    cancelar: 'Cancelar',
    detener: 'Detener la limpieza',
    resultadoTitulo: 'Resultado',
    liberado: (b: string) => `Liberado: ${b}`,
    enPapelera: (b: string) =>
      `De ello, ${b} están en la papelera (el espacio vuelve al vaciarla).`,
    saltados: (n: number) => `Archivos saltados: ${n}`,
    cancelado: 'Limpieza cancelada: lo ya borrado se queda borrado.',
    topeEjecucion:
      'Se llegó a un tope de esta ejecución (de archivos o de tiempo): analice y limpie de nuevo para seguir.',
    registroFallido:
      'No se pudo seguir escribiendo el registro de la limpieza, así que se paró: lo ya borrado está anotado hasta ese punto.',
    motivos: {
      'en-uso': 'En uso',
      enlace: 'Enlace o punto de reanálisis (no se sigue)',
      protegido: 'Protegido (.env, FlyEnv o similar)',
      cambio: 'Cambió desde el análisis',
      'sin-papelera': 'No hay papelera disponible',
      ilegible: 'No se pudo leer',
      error: 'Error al borrar',
    },
    verRegistros: 'Ver los registros',
    registroEn: (r: string) => `Registro de esta limpieza: ${r}`,
    otraVez: 'Volver a empezar',
    protegidas:
      'Nunca se toca: datos, respaldos, proyectos, bases ni archivos .env. Tampoco se siguen enlaces ni se sale de las rutas de esta lista.',
    analizandoProgreso: (hechas: number, total: number) =>
      `Categorías analizadas: ${hechas} de ${total}. Cada una aparece abajo en cuanto termina.`,
  },
  barra: {
    contraerBuscador: 'Contraer el buscador a la lupa',
    expandirBuscador: 'Mostrar el buscador completo',
    plegarMenu: 'Plegar menú',
    desplegarMenu: 'Desplegar menú',
    memoriaAyuda: 'Elija cuánto: liviano, moderado o profundo',
    discoEtiqueta: 'Liberar espacio en disco',
    discoAyuda:
      'Busca temporales y cachés que se pueden borrar; le enseña la lista antes de borrar nada',
    atras: 'Atrás (Alt+←)',
    adelante: 'Adelante (Alt+→)',
    volverA: (pantalla: string) => `Volver a ${pantalla}`,
    paleta: 'Buscar o ejecutar un comando',
    atajoPaleta: 'Ctrl+K',
    tema: 'Cambiar tema',
    idioma: 'Cambiar idioma',
  },
  temasUi: {
    modo: 'Cómo se elige el tema',
    modoFijo: 'Elegir un tema',
    modoSistema: 'Seguir al sistema',
    modoSistemaAyuda:
      'El tema cambia con el modo claro u oscuro de su sistema. Pulse un tema claro para el modo claro y uno oscuro para el modo oscuro.',
    paraClaro: 'Modo claro',
    paraOscuro: 'Modo oscuro',
    buscar: 'Buscar un tema',
    sinResultados: 'Ningún tema coincide con la búsqueda.',
    grupos: { claro: 'Claros', oscuro: 'Oscuros', degradado: 'Con degradado' },
    grupoDegradadoAyuda:
      'Un degradado suave en el fondo y tarjetas sólidas encima, para que el texto se lea nítido.',
    nombres: {
      claro: 'WolfCore claro',
      oscuro: 'WolfCore oscuro',
      aurora: 'Aurora',
      atardecer: 'Atardecer',
      oceano: 'Océano',
      bosque: 'Bosque',
      lavanda: 'Lavanda',
      medianoche: 'Medianoche',
    },
    elegir: (nombre: string) => `Usar el tema ${nombre}`,
    activo: 'En uso',
    origen: (nombre: string, licencia: string) => `Paleta ${nombre} · ${licencia}`,
    propio: 'Tema de WolfCore',
    acentoDelTema: 'Del tema',
    cristalSoloWolfcore: 'Solo está disponible en los temas WolfCore claro y oscuro.',
    masTemas: 'Más temas…',
    personalizar: 'Personalizar lista',
    personalizarAyuda:
      'Marque los temas que quiere ver. Los ocultos desaparecen de la galería y de los menús; puede volver a mostrarlos cuando quiera.',
    listo: 'Listo',
    conteo: (visibles: number, total: number) => `${visibles} de ${total} visibles`,
    mostrarTodos: 'Mostrar todos',
    enLista: (nombre: string) => `Mostrar el tema ${nombre} en la lista`,
    oculto: 'Oculto',
    fijo: 'Fijo',
    fijoBase: 'Los temas base de WolfCore siempre se muestran.',
    fijoActivo: 'Es el tema en uso: no se puede ocultar.',
    fijoSistema: 'Se usa con «Seguir al sistema»: no se puede ocultar.',
  },
  grabacionExtra: {
    resolucion: 'Resolución de salida',
    resoluciones: {
      original: 'Original',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: {
      'inf-der': 'Abajo a la derecha',
      'inf-izq': 'Abajo a la izquierda',
      'sup-der': 'Arriba a la derecha',
      'sup-izq': 'Arriba a la izquierda',
    },
    tamanos: { pequena: 'Pequeña', mediana: 'Mediana', grande: 'Grande' },
    agrandar: 'Agrandar si el origen es más pequeño',
    agrandarAyuda:
      'Sin esto, un origen más pequeño que la resolución elegida se graba a su tamaño (agrandar no añade detalle).',
    estimacionSinOrigen: 'Elija qué grabar para ver el tamaño estimado por minuto.',
    formato: 'Formato',
    mp4NoDisponible: 'MP4 no está disponible en este equipo: se graba en WebM.',
    formatoAyuda:
      'WebM (VP9 con Opus) funciona siempre. MP4 (H.264 con AAC) lo codifica la propia aplicación, sin programas externos, y se abre en casi cualquier reproductor.',
    camara: 'Cámara web superpuesta',
    camaraAyuda:
      'Usa la cámara predeterminada; el sistema puede pedir permiso. Solo se enciende mientras graba.',
    camaraEsquina: 'Esquina de la cámara',
    camaraTamano: 'Tamaño de la cámara',
    soloWindows: 'Solo Windows',
    windowsMac: 'Windows y macOS',
    clicsNota:
      'Resaltar los clics y mostrar las teclas no está disponible: fuera de la aplicación el sistema no deja leerlos de forma fiable sin un programa aparte.',
    formatoNota:
      'Se guarda en WebM o, si su equipo lo admite, en MP4. En la vista previa puede recortar el inicio y el final y exportar un GIF corto. Todo ocurre en este equipo: nada se sube.',
    alternativaNota: 'Si lo prefiere, su sistema también trae una grabadora propia:',
    editar: 'Recortar y exportar',
    inicio: 'Inicio (s)',
    fin: 'Fin (s)',
    marcarInicio: 'Inicio aquí',
    marcarFin: 'Fin aquí',
    rangoInvalido: 'Elija un inicio anterior al fin, con al menos medio segundo entre ambos.',
    recortar: 'Recortar',
    recortarAyuda:
      'Se vuelve a grabar el tramo elegido (tarda lo que dura) y reemplaza la grabación sin guardar.',
    recortada: 'Listo: la grabación quedó recortada.',
    cancelar: 'Cancelar',
    gif: 'GIF',
    gifFps: 'Cuadros por segundo',
    gifAncho: 'Ancho',
    gifExportar: 'Exportar GIF…',
    gifGuardado: 'GIF guardado en',
    errorEdicion: 'No se pudo completar. Pruebe con un tramo más corto.',
    vistaFormatoNota: 'WebM se abre en navegadores y en VLC; MP4, en casi cualquier reproductor.',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `Saldrá a ${ancho}×${alto} a ${fps} fps: unos ${tamano} por minuto.`,
    recortando: (pct: number) => `Recortando… ${pct} %`,
    gifAyuda: (max: number) => `Del tramo elegido, como mucho ${max} s y sin sonido.`,
    gifProgreso: (n: number, total: number) => `Cuadro ${n} de ${total}…`,
    gifRecortado: (max: number) =>
      `El tramo pasa de ${max} s: el GIF usa solo los primeros ${max} s.`,
  },
  preferencias: {
    efectoCristal: 'Efecto de cristal',
    efectoCristalAyuda:
      'Fondo con un degradado suave y superficies ligeramente translúcidas, sin desenfoque para que el texto se vea nítido. Se desactiva solo si su equipo pide menos transparencia.',
    titulo: 'Apariencia e idioma',
    descripcion: 'Los cambios se aplican al instante y se guardan en este equipo.',
    tema: 'Tema',
    temas: { sistema: 'Sistema', claro: 'Claro', oscuro: 'Oscuro' },
    idioma: 'Idioma',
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
    traduccionParcial: 'Traducción parcial',
    acento: 'Color de acento',
    acentos: {
      indigo: 'Índigo',
      azul: 'Azul',
      verde: 'Verde',
      violeta: 'Violeta',
      naranja: 'Naranja',
      rosa: 'Rosa',
    },
    acentoPropio: (color: string) => `Personalizado (${color})`,
    errorGuardar: 'No se pudo guardar la preferencia',
    asistente: 'Recorrido de bienvenida',
    asistenteAyuda:
      'Vuelva a ver el recorrido por las pantallas principales: servicios, proyectos, bases de datos, herramientas y Doctor.',
    asistenteAbrir: 'Ver el recorrido',
    avanzadas: 'Mostrar secciones avanzadas',
    avanzadasAyuda:
      'Añade a la barra lateral las pantallas que casi no se usan, como Contenedores. También se llega a ellas con Ctrl+K.',
    animacionInicio: 'Animación de inicio',
    animacionInicioAyuda:
      'Dibuja el logo con un trazo luminoso al abrir la aplicación. Se salta con un clic. Si Windows pide reducir el movimiento, solo se muestra un fundido corto.',
  },
  paleta: {
    titulo: 'Paleta de comandos',
    placeholder: 'Busque una pantalla, un servicio, un proyecto o una herramienta…',
    sinResultados: 'Ningún comando coincide con la búsqueda.',
    ayuda: '↑ ↓ para moverse · Enter para ejecutar · Esc para cerrar',
    grupos: {
      navegacion: 'Ir a',
      servicios: 'Servicios',
      proyectos: 'Proyectos',
      herramientas: 'Herramientas',
      github: 'GitHub',
      general: 'General',
    },
    irA: (pantalla: string) => `Ir a ${pantalla}`,
    encender: (servicio: string) => `Encender ${servicio}`,
    apagar: (servicio: string) => `Apagar ${servicio}`,
    iniciarTodo: 'Iniciar todos los servicios',
    detenerTodo: 'Detener todos los servicios',
    iniciarWorkspace: (n: string) => `Encender el grupo ${n}`,
    detenerWorkspace: (n: string) => `Apagar el grupo ${n}`,
    abrirSitio: (nombre: string) => `Abrir ${nombre} en el navegador`,
    traerCambios: (nombre: string) => `Traer cambios en ${nombre}`,
    irAServicio: (nombre: string) => `Ir al servicio ${nombre}`,
    irAProyecto: (nombre: string) => `Ir al proyecto ${nombre}`,
    versionesDe: (nombre: string) => `Versiones de ${nombre}`,
    abrirHerramienta: (nombre: string) => `Abrir ${nombre}`,
    clonar: 'Clonar un repositorio desde GitHub',
    agregarProyecto: 'Usar carpeta o repositorio existente',
    nuevoProyecto: 'Crear un proyecto nuevo',
    tema: (tema: string) => `Tema: ${tema}`,
    idioma: (idioma: string) => `Idioma: ${idioma}`,
    asistente: 'Ver el recorrido de bienvenida',
  },
  nuevoProyecto: {
    requisitos: {
      titulo: 'Lo que necesita este proyecto',
      comprobando: 'Comprobando lo que hace falta…',
      instalado: (v: string): string => (v ? `Instalado (${v})` : 'Instalado'),
      seInstalara: (v: string, tam: string | null): string =>
        `Falta: se instalará la versión ${v}${tam ? ` (${tam})` : ''}`,
      sinVersion:
        'Falta, y no se pudo consultar el catálogo de versiones (¿sin conexión a Internet?).',
      manual: 'Falta: instálelo desde Servicios › Versiones.',
      instalarFalta: 'Instalar lo que falta',
      explicacion: 'Se descarga de la fuente oficial y se verifica su huella antes de instalarlo.',
      reintentar: 'Reintentar',
      volverAComprobar: 'Volver a comprobar',
      todoListo: 'Todo listo: ya puede crear el proyecto.',
      faltanAntes: 'Instale lo que falta antes de crear el proyecto.',
      seInstalaraEnResumen: (n: string): string =>
        `${n} no está instalado: en el resumen podrá instalarlo en un solo paso, antes de crear el proyecto.`,
      errorComprobar: 'No se pudo comprobar lo que hace falta.',
    },
    final: {
      listoEn: (url: string): string => `Proyecto listo en ${url}`,
      abrirCarpeta: 'Abrir la carpeta',
    },
    terminal: {
      abrir: 'Abrir una terminal en la carpeta al terminar',
      cual: 'Terminal',
    },
    faltaRuntime: (n: string) =>
      `Falta ${n}: instálelo desde Servicios antes de crear el proyecto.`,
    categorias: {
      frontend: 'Frontend',
      backend: 'Backend',
      estatico: 'Estático',
    },
    titulo: 'Nuevo proyecto',
    boton: 'Crear proyecto nuevo',
    descripcion:
      'Cree un proyecto desde cero: la carpeta, el sitio con HTTPS, la base de datos y su conexión.',
    pasos: { tipo: 'Tipo', datos: 'Datos', resumen: 'Resumen', crear: 'Creando' },
    tipos: {
      php: { nombre: 'Página PHP', descripcion: 'Un index.php listo, sin descargas.' },
      node: { nombre: 'Node.js mínimo', descripcion: 'Un server.js sin paquetes que descargar.' },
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
        descripcion: 'Con Composer; clave de aplicación, base y migraciones.',
      },
      codeigniter4: { nombre: 'CodeIgniter 4', descripcion: 'Appstarter oficial con su .env.' },
      codeigniter3: {
        nombre: 'CodeIgniter 3',
        descripcion: 'Framework clásico con database.php configurado.',
      },
      symfony: {
        nombre: 'Symfony',
        descripcion: 'Esqueleto oficial (o webapp) con su .env.local.',
      },
      fastapi: {
        nombre: 'FastAPI',
        descripcion: 'Entorno virtual, requirements.txt y proceso uvicorn.',
      },
      wordpress: { nombre: 'WordPress', descripcion: 'Descarga oficial con wp-config.php listo.' },
      estatico: {
        nombre: 'Sitio estático',
        descripcion: 'HTML y CSS servidos por Nginx, sin base de datos.',
      },
    },
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `Se creará como «${nombre}» (sin tildes, en minúsculas y con guiones).`,
      irAVersiones: 'Ir a Versiones',
      nombre: 'Nombre del proyecto',
      nombrePlaceholder: 'mi-tienda',
      nombreAyuda: (dominio: string) => `Será ${dominio}: minúsculas, números y guiones.`,
      carpeta: 'Carpeta padre',
      elegirCarpeta: 'Elegir carpeta…',
      cambiarCarpeta: 'Cambiar carpeta…',
      carpetaAyuda:
        'El proyecto se crea en una carpeta nueva con su nombre dentro de esta. Debe estar vacía o no existir.',
      php: 'Versión de PHP',
      python: 'Versión de Python',
      sinInstalada: 'Ninguna instalada: instálela desde Servicios.',
      conBase: 'Crear una base de datos para el proyecto',
      sinBase: 'Sin base de datos',
      instancia: 'Servidor de la base',
      apagada: 'apagada',
      apagadaAyuda:
        'Ese servidor está apagado: enciéndalo en Servicios antes de crear el proyecto.',
      sinMotores: 'No hay ningún servidor de base de datos instalado para este tipo de proyecto.',
      nombreBase: 'Nombre de la base',
      starterKit: 'Starter kit',
      starterKits: { ninguno: 'Ninguno', react: 'React', vue: 'Vue', livewire: 'Livewire' },
      symfonyWebapp: 'Incluir los paquetes web (webapp)',
      pgvector: 'Activar pgvector (búsqueda por vectores)',
    },
    huella: {
      titulo: 'WordPress solo publica una huella débil',
      riesgo:
        'La huella publicada es SHA-1, un algoritmo que ya no se considera seguro, y viene del mismo sitio que el archivo.',
      explicacion:
        'Si ese sitio o la conexión estuvieran comprometidos, una descarga alterada pasaría la verificación. La descarga sigue siendo por HTTPS desde wordpress.org. Continúe solo si confía en esa fuente.',
      leyendo: 'Leyendo la huella publicada…',
      noDisponible:
        'No se pudo leer la huella ahora (sin conexión o la fuente no respondió); se leerá de nuevo al crear.',
      fuente: 'Origen: wordpress.org',
      casilla: 'Entiendo que la huella es débil y quiero crear el proyecto igual',
    },
    resumen: {
      titulo: 'Esto se va a crear',
      intro: 'Revise antes de empezar.',
      tipo: 'Tipo',
      carpeta: 'Carpeta',
      sitio: 'Sitio',
      dominio: 'Dominio',
      https: 'Dirección con HTTPS',
      php: 'PHP',
      python: 'Python',
      base: 'Base de datos',
      env: 'Conexión escrita en',
      nota: 'Si un paso falla no se borra nada: verá qué quedó creado y podrá reintentar.',
    },
    errores: {
      nombreVacio: 'Escriba un nombre para el proyecto.',
      nombreInvalido:
        'El nombre solo puede llevar minúsculas, números y guiones (hasta 40), sin empezar ni terminar en guion.',
      sinCarpeta: 'Elija la carpeta padre del proyecto.',
      sinPhp: 'Elija una versión de PHP (instálela desde Servicios si no hay ninguna).',
      sinPython: 'Elija una versión de Python (instálela desde Servicios si no hay ninguna).',
      sinInstancia: 'Elija el servidor donde crear la base de datos, o desmarque la base.',
      baseInvalida: 'El nombre de la base no es válido para este motor.',
      motorNoVale: 'WordPress necesita MySQL o MariaDB.',
      pgvectorMotor: 'pgvector necesita PostgreSQL.',
      huellaDebil: 'Confirme que entiende que la huella de WordPress es débil.',
    },
    acciones: {
      requisitos: 'Instalar lo que falta',
      cambiarCarpeta: 'Elegir otra carpeta',
      cambiarBase: 'Cambiar el nombre de la base',
      cambiarNombre: 'Cambiar el nombre',
      reintentarPaso: 'Reintentar el paso',
      servicios: 'Ir a Servicios',
      confirmarHuella: 'Revisar la confirmación',
    },
    botones: {
      siguiente: 'Siguiente',
      atras: 'Atrás',
      crear: 'Crear proyecto',
      creando: 'Creando…',
      cerrar: 'Cerrar',
      abrirEditor: 'Abrir en el editor',
      verSitio: 'Ver el sitio',
      verProyecto: 'Ver en Proyectos',
    },
    progreso: {
      titulo: 'Creando el proyecto',
      listo: 'Proyecto creado.',
      fallo: (paso: string) =>
        `El paso «${paso}» falló. Nada se borró: reintente el paso o arréglelo y vuelva a intentarlo.`,
      quedo: (partes: string) => `Esto quedó creado: ${partes}.`,
      quedoCarpeta: 'la carpeta',
      quedoBase: (nombre: string) => `la base ${nombre}`,
      quedoSitio: 'el proyecto',
      avisos: 'Avisos',
      sinUsuarioPropio:
        'El cifrado del sistema no está disponible: el proyecto usa la conexión del administrador de la base. Cuando lo esté, use "Usar usuario propio" en el gestor de .env.',
      editorFallo: 'No se pudo abrir el editor.',
    },
  },
  importar: {
    boton: 'Importar de otro programa',
    titulo: 'Importar desde otros programas',
    intro:
      'Los sitios se vinculan donde están: no se mueve, copia ni modifica ninguna carpeta. Si quiere, también se copian sus bases de datos. WolfCore Dev solo lee las instalaciones de los otros programas.',
    buscando: 'Buscando instalaciones…',
    nada: 'No se encontró Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay ni EnvKit en las carpetas habituales.',
    errorVista: 'No se pudo buscar lo que se puede importar',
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
      titulo: 'Sitios',
      todos: 'Elegir todos',
      ninguno: 'Quitar todos',
      dominio: (d: string) => `Dominio ${d}`,
      dominioPropuesto: (d: string) => `Dominio ${d} (propuesto)`,
      php: (v: string) => `PHP ${v}`,
      phpSe: (de: string, a: string) => `PHP ${de} → ${a}`,
      sinPhp: 'PHP sin determinar',
      base: (nombre: string, motor: string) => `Base ${nombre} (${motor})`,
      yaVinculado: 'Ya es un sitio de WolfCore Dev',
      dominioEnUso: 'Otro sitio ya usa ese dominio',
    },
    avisos: {
      sin_dominio: 'No tiene dominio en el otro programa: se propone uno.',
      dominio_invalido: 'Su dominio no es válido: se propone uno.',
      sin_vhost: 'No tiene un host virtual propio: se propone un dominio.',
      php_desconocido: 'No se sabe qué versión de PHP usa: se elige una instalada.',
      base_no_local: 'Su base está en otro servidor: no se importa.',
      base_nombre_invalido: 'El nombre de su base no es válido: no se importa.',
      motor_no_soportado: 'Su base no es MySQL ni MariaDB: no se importa.',
    },
    problemas: {
      titulo: (n: number) => `${n} cosas se descartaron o no se pudieron leer`,
    },
    bases: {
      titulo: 'Bases de datos',
      importarBases: 'Importar también las bases de datos',
      ayuda:
        'Encienda el servidor de bases de datos del otro programa antes de seguir: WolfCore Dev no arranca ni detiene programas ajenos. La clave se usa solo en esta importación y no se guarda.',
      destino: 'Servidor de destino',
      apagada: 'apagado',
      sinMotores:
        'No hay MySQL ni MariaDB instalados: instálelos desde Servicios para importar bases.',
      puerto: 'Puerto del servidor de origen',
      usuario: 'Usuario',
      clave: 'Clave',
      claveAyuda: 'Déjela vacía si el usuario no tiene clave (como root en Laragon o XAMPP).',
      existe: 'ya existe en el destino',
      reemplazar: 'Reemplazar (se hace una copia antes)',
      noSeToca: 'No se toca si no la marca.',
    },
    pasos: { elegir: 'Elegir', confirmar: 'Confirmar' },
    continuar: 'Continuar',
    volver: 'Volver',
    cancelar: 'Cancelar',
    importar: 'Importar',
    cerrar: 'Cerrar',
    sinSeleccion: 'Elija al menos un sitio.',
    origenIncompleto: 'Indique el puerto y el usuario del servidor de origen.',
    confirmar: {
      titulo: 'Confirme la importación',
      sitios: (n: number) =>
        `Se vincularán ${n} ${n === 1 ? 'sitio' : 'sitios'} en su carpeta actual. No se mueve, copia ni modifica ningún archivo.`,
      sinConfianza: p12Es.confianza.importados,
      hosts:
        'Se actualizarán Nginx y el archivo hosts (Windows puede pedir permiso de administrador).',
      basesNuevas: (nombres: string) => `Se copiarán las bases: ${nombres}.`,
      basesReemplazo: (nombres: string) =>
        `Se reemplazarán estas bases, que ya existen: ${nombres}. Antes se guarda una copia de cada una.`,
      basesSinTocar: (nombres: string) => `No se tocarán estas bases, que ya existen: ${nombres}.`,
      origen: (puerto: number, usuario: string) =>
        `Se volcarán del servidor del otro programa (127.0.0.1:${puerto}, usuario ${usuario}). Se lee sin modificarlo.`,
      sinBases: 'No se importará ninguna base de datos.',
      proteccion:
        'La estructura de cada base se revisa antes y los datos entran con un usuario limitado: si algo falla, la base queda como estaba.',
    },
    resultado: {
      titulo: 'Resultado de la importación',
      importando: 'Importando…',
      cancelar: 'Cancelar importación',
      restaurada: 'La base original se volvió a poner sola desde su copia: quedó como estaba.',
      sitioOk: 'Importado',
      sitioFallo: 'No se importó',
      baseOk: (n: string) => `Base ${n} importada`,
      baseFallo: (n: string) => `Base ${n} no importada`,
      copiaPrevia: (ruta: string) => `Copia de la base anterior: ${ruta}`,
      phpDistinto: (v: string) => `Se usó PHP ${v} (no estaba instalada la versión original).`,
      sinAplicar:
        'Nginx o el archivo hosts no quedaron al día: revise el aviso en Proyectos y reintente.',
      resumen: (s: number, b: number) =>
        `${s} ${s === 1 ? 'sitio importado' : 'sitios importados'}, ${b} ${b === 1 ? 'base importada' : 'bases importadas'}.`,
      errorImportar: 'No se pudo importar',
    },
  },
  plantillas: {
    renombrar: {
      titulo: 'Cambiar el nombre de la plantilla',
      hecha: (nombre: string) => `Plantilla renombrada a «${nombre}».`,
      error: 'No se pudo cambiar el nombre de la plantilla',
    },
    carpeta: {
      titulo: 'Plantilla desde una carpeta',
      intro:
        'Elija la carpeta de un proyecto: se guarda una copia de sus archivos como plantilla para empezar proyectos nuevos. Nunca se incluyen .env, vendor, node_modules, .git, claves ni archivos que parezcan contener un secreto.',
      elegir: 'Elegir carpeta',
      cambiar: 'Cambiar carpeta',
      sinElegir: 'Aún no eligió ninguna carpeta.',
    },
    guardarComo: 'Guardar como plantilla…',
    dialogo: {
      titulo: (nombre: string) => `Guardar «${nombre}» como plantilla`,
      intro:
        'La plantilla guarda la receta, los ajustes de PHP y Nginx, las extensiones y el esquema de la base (solo la estructura, sin ninguna fila). Nunca guarda contraseñas, claves ni datos de la base.',
      nombre: 'Nombre de la plantilla',
      nombrePlaceholder: 'Mi proyecto base',
      conArchivos: 'Incluir también los archivos del proyecto',
      conArchivosAyuda: 'Sin esto solo se guardan la receta, los ajustes y el esquema.',
      siempre: 'Siempre se dejan fuera',
      siempreLista:
        '.env y .env.*, vendor, node_modules, .git, .venv, registros, volcados y bases de archivo (*.sql, *.dump, *.sqlite), claves y certificados (*.pem, *.key, *.crt…), wp-config.php y wolfcore.yml. Un archivo que contenga una clave o una contraseña también se deja fuera.',
      extra: 'Excluir además (una por línea)',
      extraAyuda: 'Nombres o rutas relativas al proyecto, por ejemplo uploads o public/build.',
      vista: 'Qué se guardará',
      calculando: 'Calculando…',
      resumen: (archivos: number, tamano: string) => `${archivos} archivos · ${tamano}`,
      fuera: (n: number) => `${n} dejados fuera`,
      sinArchivos: 'Solo se guardarán la receta, los ajustes y el esquema; ningún archivo.',
      baseVolcado: (nombre: string, servidor: string) =>
        `Se guardará solo la estructura de la base ${nombre} (servidor ${servidor}), sin ninguna fila.`,
      sinBase: 'El proyecto no declara una base de datos: no se guardará ningún esquema.',
      avisoMongodb: 'Este proyecto usa MongoDB: su esquema (colecciones e índices) no se guarda.',
      incluirDeTodosModos: 'Incluir de todos modos',
      avisoIncluir: 'Si ese archivo trae una clave de verdad, quedará dentro de la plantilla.',
      guardar: 'Guardar plantilla',
      guardada: (nombre: string) => `Plantilla «${nombre}» guardada.`,
      errorGuardar: 'No se pudo guardar la plantilla',
      errorVista: 'No se pudo calcular la vista previa',
      cancelar: 'Cancelar',
    },
    lista: {
      desdeCarpeta: 'Crear desde una carpeta',
      editarEtiqueta: (nombre: string) => `Cambiar el nombre de la plantilla ${nombre}`,
      titulo: 'Mis plantillas',
      ayuda:
        'Empiece un proyecto nuevo con la receta, los ajustes y el esquema (sin datos) de uno que ya tiene.',
      vacia:
        'Aún no hay plantillas. Cree una desde una carpeta o guarde un proyecto desde el menú de su tarjeta.',
      conArchivosEtiqueta: 'con archivos',
      soloEsquema: 'receta y esquema',
      conBase: (motor: string) => `base ${motor} sin datos`,
      borrarEtiqueta: (nombre: string) => `Borrar la plantilla ${nombre}`,
      borrarTitulo: (nombre: string) => `¿Borrar la plantilla ${nombre}?`,
      borrarTexto:
        'Solo se borra la plantilla. Los proyectos creados con ella y el proyecto original no se tocan.',
      borrada: 'Plantilla borrada.',
      errorBorrar: 'No se pudo borrar la plantilla',
      errorLista: 'No se pudieron leer las plantillas',
      desde: (nombre: string) => `Plantilla: ${nombre}`,
      avisoSinBase: 'Esta plantilla no trae base de datos.',
      importadaEtiqueta: 'importada',
      avisoImportada:
        'La plantilla viene de un tercero: el proyecto se crea sin confianza y sin arrancar sus procesos, y abrir el sitio ejecuta su código. Revise sus archivos antes.',
      generadoresTitulo: 'Proyectos desde cero',
    },
  },
  env: {
    accion: 'Variables .env…',
    titulo: (nombre: string) => `.env de ${nombre}`,
    intro:
      'Los valores secretos se muestran enmascarados. Un valor completo solo aparece si usted pulsa «Mostrar» en esa variable y se vuelve a ocultar a los 30 segundos. Antes de guardar se hace una copia con fecha del .env actual.',
    noExiste: 'Este proyecto todavía no tiene un archivo .env: se creará al guardar.',
    tablaEtiqueta: 'Variables del .env',
    sinVariables: 'El .env no tiene variables.',
    secretaEtiqueta: 'secreta',
    duplicadaEtiqueta: 'repetida',
    duplicadaAyuda:
      'Esta variable aparece más de una vez en el .env: se muestra y se cambia la última.',
    soloLecturaEtiqueta: 'varias líneas',
    soloLecturaAyuda: 'Ocupa varias líneas: edítela a mano en el archivo.',
    seQuitara: 'Se quitará al guardar',
    valorNuevo: 'Valor nuevo',
    valorNuevoDe: (clave: string) => `Valor nuevo de ${clave}`,
    valorDe: (clave: string) => `Valor de ${clave}`,
    vacio: '(vacío)',
    mostrar: 'Mostrar',
    ocultar: 'Ocultar',
    mostrarEtiqueta: (clave: string) => `Mostrar el valor de ${clave}`,
    ocultarEtiqueta: (clave: string) => `Ocultar el valor de ${clave}`,
    cambiar: 'Cambiar',
    deshacer: 'Deshacer',
    deshacerEtiqueta: (clave: string) => `Deshacer el cambio de ${clave}`,
    quitar: 'Quitar',
    quitarEtiqueta: (clave: string) => `Quitar la variable ${clave}`,
    errorRevelar: 'No se pudo mostrar el valor',
    agregarTitulo: 'Agregar una variable',
    agregarNombre: 'NOMBRE',
    agregarValor: 'valor',
    agregar: 'Agregar',
    nombreInvalido:
      'Use letras, números, guion bajo y punto, sin empezar por un número; y que no exista ya.',
    comparar: {
      titulo: 'Comparar con el archivo de ejemplo',
      sinEjemplo: 'El proyecto no tiene .env.example para comparar.',
      alDia: 'El .env tiene las mismas variables que el ejemplo.',
      faltan: (n: number) => `Faltan ${n}:`,
      sobran: (n: number) => `Sobran ${n} (no están en el ejemplo):`,
      distintas: (n: number) => `${n} con un valor distinto del ejemplo:`,
      agregarFaltantes: 'Agregar las que faltan',
    },
    bloques: {
      titulo: 'Agregar un bloque de variables',
      ayuda:
        'Agrega solo las variables de ese tema que faltan en el .env (las que ya tiene no se tocan), sin contraseñas ni claves; complételas después en la tabla.',
      bd: 'Base de datos',
      correo: 'Correo',
      ia: 'IA',
      redis: 'Redis',
      meilisearch: 'Meilisearch (con su clave)',
    },
    usuarioPropio: {
      titulo: 'Usar usuario propio',
      ayuda:
        'Crea un usuario de la base solo para este proyecto (con permisos únicamente sobre su base, nunca de administrador) y lo escribe en el .env. Hoy funciona con MySQL y MariaDB de WolfCore Dev.',
      confirmarTitulo: '¿Usar un usuario propio para la base?',
      confirmarTexto:
        'Se crea un usuario nuevo con una clave aleatoria, con permisos solo sobre la base de este proyecto, y se cambian el usuario y la clave de la conexión en el .env. Antes se guarda una copia del .env actual; la clave nueva queda en el .env del proyecto y cifrada en WolfCore Dev.',
      confirmar: 'Crear y usar',
      hecho: (usuario: string) => `El proyecto ahora usa el usuario ${usuario}.`,
      compartirTitulo: '¿Compartir el usuario de otro proyecto?',
      compartirTexto: (base: string, proyecto: string) =>
        `La base ${base} también la usa ${proyecto}. ¿Compartir su usuario? Este proyecto usará el mismo usuario y la misma clave; la clave no cambia, así que ${proyecto} sigue conectado.`,
      compartir: 'Compartir el usuario',
      error: 'No se pudo cambiar el usuario de la base',
    },
    copias: {
      titulo: 'Volver a una copia',
      ninguna: 'Aún no hay copias de este .env.',
      volver: 'Volver a esta copia',
      confirmarTitulo: '¿Volver a una copia del .env?',
      confirmarTexto: (fecha: string) =>
        `El .env actual se reemplaza por la copia del ${fecha}. Antes se guarda otra copia del actual, así que también se puede deshacer.`,
      hecho: 'Se volvió a la copia.',
      error: 'No se pudo volver a la copia',
    },
    cambiosPendientes: (n: number) => `${n} cambios sin guardar`,
    descartar: 'Descartar cambios',
    guardar: 'Revisar y guardar…',
    cerrar: 'Cerrar',
    cerrarTitulo: '¿Cerrar sin guardar?',
    cerrarTexto: (n: number) => `Hay ${n} cambios sin guardar. Si cierra, se pierden.`,
    cerrarDescartar: 'Cerrar y descartar',
    seguirEditando: 'Seguir editando',
    confirmar: {
      titulo: 'Guardar los cambios del .env',
      texto:
        'Esto es lo que cambiará. Los valores secretos se muestran enmascarados. Se guarda una copia con fecha del .env actual y el archivo se escribe de una sola vez.',
      sinCambios: 'No hay cambios que guardar.',
      agregarGitignore: 'Agregar .env al .gitignore del proyecto',
      aceptarVersionado: 'Entiendo el riesgo y quiero guardar de todos modos',
      guardar: 'Guardar cambios',
      versionado:
        'Git ya sigue el .env de este proyecto: el próximo commit subiría sus valores aunque esté en .gitignore. Quítelo del índice con git rm --cached .env.',
      versionadoDesconocido:
        'No se pudo comprobar si git sigue el .env de este proyecto; confirme aparte para guardar.',
    },
    errorVistaPrevia: 'No se pudo preparar la vista previa',
    errorGuardar: 'No se pudo guardar el .env',
    guardado: 'El .env se guardó.',
    guardadoConCopia: 'El .env se guardó; la versión anterior quedó como copia.',
  },
  /** Estados vacíos que guían: qué es, por qué está vacío y la acción principal (D38b). */
  estadosVacios: {
    basesSinMotor: {
      titulo: 'Aún no hay un motor de bases de datos',
      texto:
        'Instale MySQL, MariaDB, PostgreSQL o MongoDB desde Servicios para crear y administrar las bases de sus proyectos.',
      accion: 'Ir a Servicios',
      externos: (n: string) =>
        `Su equipo ya tiene ${n} de otro programa, pero WolfCore Dev no administra motores externos. Instale uno propio desde Servicios para crear, respaldar y restaurar bases aquí.`,
    },
    serviciosVacio: {
      titulo: 'Todavía no hay servicios instalados',
      texto:
        'Los servicios (Nginx, PHP, bases de datos…) son lo que hace funcionar sus sitios. Empiece por Nginx y PHP, o por una base de datos.',
      accion: 'Instalar un servicio',
    },
    registrosSinFuentes: {
      titulo: 'Aún no hay registros',
      texto:
        'Los registros aparecen cuando un servicio, un sitio o un proceso escribe el primero. Encienda un servicio y vuelva aquí.',
      accion: 'Ir a Servicios',
    },
    registrosElegir: {
      titulo: 'Elija un registro',
      texto: 'Escoja una fuente en el selector de arriba para seguir sus líneas en vivo.',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'Todavía no llegó ningún volcado',
      texto:
        'Cuando un sitio ejecute dump(), dd() o wd(), el volcado aparece aquí al instante. Abra su sitio y ejecute ese código.',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'La captura está apagada',
      texto:
        'Con la captura encendida, los dump() y dd() de sus sitios llegan aquí sin tocar el navegador. Actívela y encienda un sitio.',
      accion: 'Activar captura',
    },
    depuracionElegir: {
      titulo: 'Elija un volcado',
      texto: 'Pulse un volcado de la lista para ver su contenido, el archivo y la URL de origen.',
      accion: '',
    },
    erroresVacio: {
      titulo: 'Sin errores en los registros',
      texto:
        'Aquí aparecen, agrupados, los errores de PHP, Nginx y de sus proyectos en cuanto se escriben. Que esté vacío es buena señal.',
      accion: '',
    },
    erroresElegir: {
      titulo: 'Elija un error',
      texto: 'Pulse un error de la lista para ver su traza y abrir el archivo en el editor.',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'Todavía no hay una revisión',
      texto:
        'El Doctor revisa puertos, hosts, certificados y versiones, y le dice cómo arreglar lo que falle. Lance la primera revisión.',
      accion: 'Revisar ahora',
    },
    doctorSinHallazgos: {
      titulo: 'Todo en orden',
      texto:
        'La última revisión no encontró problemas. Vuelva a revisar si algo deja de responder.',
      accion: 'Revisar de nuevo',
    },
    contenedoresVacio: {
      titulo: 'No hay contenedores',
      texto:
        'Aquí aparecen los contenedores de Docker o Podman de este equipo. Cree uno con docker run o docker compose y pulse Refrescar.',
      accion: 'Refrescar',
    },
    avisos: {
      titulo: 'No hay avisos',
      texto:
        'Aquí aparecerán las caídas de servicios, los puertos ocupados y los certificados por vencer.',
      accion: '',
    },
    instantaneas: {
      titulo: 'Todavía no hay instantáneas',
      texto:
        'Una instantánea guarda el estado de esta base para volver a él si algo sale mal. Tome la primera con el botón de arriba.',
      accion: '',
    },
    basesSinBases: {
      titulo: 'Este servidor no tiene bases propias',
      texto: 'Cree una base para su proyecto o importe un volcado existente.',
      accion: 'Crear base',
    },
    iaNube: {
      titulo: 'Aún no hay proveedores de IA',
      texto:
        'Un proveedor (OpenAI, Anthropic, OpenRouter y otros) permite usar modelos en la nube desde sus agentes. La clave se guarda cifrada en este equipo.',
      accion: 'Agregar proveedor propio',
    },
    iaSinModelos: {
      titulo: 'Todavía no hay modelos locales',
      texto: 'Descargue un modelo de la lista de más abajo para usarlo sin conexión.',
      accion: '',
    },
    versiones: {
      titulo: 'No hay versiones para mostrar',
      texto: 'La lista se descarga del catálogo oficial. Revise su conexión y actualice la lista.',
      accion: 'Actualizar lista',
    },
    buscar: {
      titulo: 'Sin coincidencias',
      texto:
        'Nada en la carpeta coincide con el texto buscado. Pruebe con otras palabras, desmarque «Distinguir mayúsculas» o revise los filtros de archivos.',
      accion: '',
    },
  },
  primerosPasos: {
    titulo: 'Asistente de primeros pasos',
    pasoDe: (n: number, total: number) => `Paso ${n} de ${total}`,
    etiquetas: {
      bienvenida: 'Bienvenida',
      empezar: 'Empezar',
      servidor: 'Servidor web',
      stack: 'Tecnología',
      https: 'HTTPS',
      sitio: 'Primer sitio',
    },
    hecho: 'Hecho',
    atras: 'Atrás',
    omitir: 'Omitir este paso',
    luego: 'Lo haré más tarde',
    continuar: 'Continuar',
    cerrar: 'Cerrar el asistente',
    recomendado: 'Recomendado',
    tardaMas: 'Tarda más',
    yaHecho: 'Ya está hecho',
    salir: {
      titulo: '¿Dejar el asistente?',
      texto: 'Lo ya instalado se queda. Puede volver a abrirlo desde Ajustes › General.',
      seguir: 'Seguir aquí',
      salir: 'Salir',
    },
    bienvenida: {
      titulo: 'Bienvenido a WolfCore Dev',
      texto:
        'En unos minutos tendrá un servidor web, su lenguaje y, si quiere, una base de datos, con su primer sitio en https://mi-sitio.test. Puede saltarse cualquier paso.',
      idioma: 'Idioma',
      tema: 'Tema',
      nota: 'Nada se instala ni cambia hasta que pulse el botón de cada paso.',
      empezar: 'Empezar',
    },
    empezar: {
      titulo: '¿Cómo quiere empezar?',
      texto:
        'Elija cómo poner en marcha su primer proyecto: desde cero, trayendo los de otro programa o restaurando un perfil.',
      cero: 'Empezar desde cero',
      ceroTexto: 'Instalamos solo lo que elija.',
      importar: 'Traer mis proyectos',
      importarTexto:
        'De Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay o EnvKit. Verá la lista antes de importar.',
      encontrado: (programa: string, n: number) =>
        `Encontrado: ${programa} · ${n} ${n === 1 ? 'proyecto' : 'proyectos'}`,
      ninguno:
        'No encontramos Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay ni EnvKit en este equipo.',
      abrirImportador: 'Abrir el importador',
      perfil: 'Restaurar un perfil',
      perfilTexto: 'Un archivo .wolfperfil exportado en otro equipo.',
      abrirPerfil: 'Elegir el perfil',
      otraPila: (programa: string) =>
        `${programa} puede usar los puertos 80 y 3306. WolfCore Dev no lo detendrá: ciérrelo usted o use otro puerto en el paso siguiente.`,
    },
    servidor: {
      titulo: 'Servidor web',
      texto: 'Sirve sus sitios .test. Solo escucha en este equipo (127.0.0.1).',
      nginx: 'Rápido y ligero. Sirve la mayoría de los proyectos.',
      apache: 'Para sitios con .htaccess. Va detrás de Nginx.',
      puertoOcupado: (puerto: number, programa: string) =>
        `El puerto ${puerto} lo usa ${programa}. WolfCore Dev no lo detendrá.`,
      usarOtroPuerto: 'Usar otro puerto',
      sinArreglo: 'No hay un arreglo automático: cierre ese programa o revíselo en Doctor.',
      puertoCambiado: 'Listo: WolfCore Dev usará otro puerto.',
      carpeta: 'Carpeta de proyectos',
      cambiar: 'Cambiar…',
      vigilar: 'Añadir solos los proyectos nuevos de esta carpeta',
      instalar: (nombre: string) => `Instalar ${nombre}`,
    },
    stack: {
      titulo: 'Elija su tecnología',
      texto: 'Un perfil marca lo habitual. Puede cambiar cualquier casilla.',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'Personalizado',
      },
      lenguajes: 'Lenguajes y herramientas',
      base: 'Base de datos',
      ninguna: 'Ninguna',
      componentes: {
        php: 'Laravel, WordPress y PHP',
        composer: 'Paquetes de PHP',
        node: 'JavaScript y TypeScript',
        python: 'Scripts, Django y FastAPI',
        go: 'Servidores y herramientas con Go',
        rust: 'Servidores rápidos y seguros con Rust',
        mailpit: 'Correo de prueba',
        redis: 'Caché y colas',
      },
      bases: {
        mysql: 'La más compatible (8.4 LTS)',
        mariadb: 'Compatible con MySQL',
        postgresql: 'Para datos complejos',
      },
      sinVersion: 'Sin versión con huella oficial: no se ofrece.',
      total: (tamano: string) =>
        `Se descargarán ≈ ${tamano} desde las fuentes oficiales. Cada archivo se verifica con su huella SHA-256.`,
      totalSinTamano:
        'Se descarga desde las fuentes oficiales. Cada archivo se verifica con su huella SHA-256.',
      nada: 'Todo lo marcado ya está instalado.',
      instalar: (n: number) => `Instalar (${n})`,
    },
    plan: {
      listo: 'Listo',
      seInstalara: 'Se instalará',
      cargando: 'Leyendo el catálogo…',
    },
    progreso: {
      fases: {
        esperando: 'En espera',
        descargando: 'Descargando',
        verificando: 'Verificando la huella',
        extrayendo: 'Extrayendo',
        compilando: 'Compilando',
        listo: 'Listo',
        error: 'Error',
        cancelado: 'Cancelado',
      },
      cancelar: 'Cancelar',
      reintentar: 'Reintentar',
      reintentarFallidos: 'Reintentar lo que falló',
      anuncio: (nombre: string, fase: string) => `${nombre}: ${fase}`,
    },
    https: {
      titulo: 'Dominios .test y HTTPS',
      texto:
        'WolfCore Dev crea una autoridad de certificados solo para este equipo, limitada a nombres .test.',
      instalada: 'De confianza en este equipo',
      noInstalada: 'Aún no es de confianza',
      instalar: 'Instalar autoridad local',
      confirmarTitulo: 'Instalar la autoridad local',
      confirmarTexto:
        'Windows le mostrará un aviso de seguridad: confirme que confía en «WolfCore Dev». Solo sirve para nombres .test.',
      firefox: 'También en Firefox (ciérrelo antes)',
      node: 'También en Node.js (todas las terminales)',
      hosts:
        'Cada sitio añade la línea «127.0.0.1 nombre.test» al archivo hosts. Windows pide permiso de administrador cuando cambia.',
      omitido:
        'Sin ella, los sitios abren con un aviso del navegador. Puede hacerlo luego en Ajustes › HTTPS.',
    },
    sitio: {
      titulo: 'Su primer sitio',
      texto: 'Lo creamos ahora y lo abrimos en su navegador.',
      opciones: {
        php: {
          titulo: 'Página PHP de inicio',
          texto: 'Un index.php que muestra la versión de PHP.',
          coste: 'Sin descargas · segundos',
        },
        laravel: {
          titulo: 'Laravel',
          texto: 'Una aplicación Laravel nueva.',
          coste: 'Descarga paquetes · unos minutos',
        },
        node: {
          titulo: 'Node.js',
          texto: 'Un servidor mínimo en server.js.',
          coste: 'Sin descargas · segundos',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Un proyecto React con Vite.',
          coste: 'Descarga paquetes · unos minutos',
        },
      },
      existente: 'Ya tengo un proyecto',
      existenteTexto: 'Elija su carpeta en Proyectos: se sirve donde está, no se copia nada.',
      elegirCarpeta: 'Elegir mi carpeta',
      nombre: 'Nombre',
      url: (url: string) => `Se abrirá en ${url}`,
      nombreInvalido: 'Use minúsculas, números y guiones (hasta 40).',
      nombreUsado: 'Ya hay un sitio con ese nombre.',
      antes: 'Antes de crear',
      sinCarpeta: 'Elija primero la carpeta de proyectos en el paso Servidor web.',
      crear: (dominio: string) => `Crear ${dominio}`,
      creando: 'Creando el sitio…',
      fallo: 'No se pudo crear el sitio.',
      deshacer: 'Deshacer lo creado',
      deshacerTitulo: 'Deshacer lo creado',
      deshacerTexto:
        'Se quitará el sitio y su línea del archivo hosts. Si la carpeta solo tiene lo que creó el asistente, irá a la Papelera de reciclaje.',
      deshecho: 'Se quitó el sitio.',
      deshechoCarpeta: 'Se quitó el sitio y su carpeta está en la Papelera de reciclaje.',
    },
    final: {
      titulo: 'Todo listo',
      comprobando: 'Comprobando el sitio…',
      ok: (url: string) => `${url} responde.`,
      abrir: 'Abrir en el navegador',
      irProyectos: 'Ir a Proyectos',
      bloqueado: 'Algo impide abrir el sitio:',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} está apagado.`,
        puerto: (puerto: number, programa: string) => `El puerto ${puerto} lo usa ${programa}.`,
        ca: 'El navegador aún no confía en la autoridad local.',
        noResponde: (puerto: number) => `Nada responde en el puerto ${puerto}.`,
      },
      encender: 'Encender',
      encenderTitulo: (nombre: string) => `Encender ${nombre}`,
      encenderTexto: 'Se enciende solo en este equipo (127.0.0.1).',
      comprobar: 'Volver a comprobar',
      sinSitio: 'No creó un sitio: puede hacerlo cuando quiera desde Proyectos.',
      cambios: 'Esto es lo que se cambió en su equipo',
      sinCambios: 'No se cambió nada en su equipo.',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}, en la carpeta de datos de WolfCore Dev`,
        phpDefecto: (rama: string) => `PHP ${rama} es el de la terminal`,
        carpeta: (ruta: string) => `Carpeta de proyectos: ${ruta}`,
        ca: 'Autoridad local en los certificados de su usuario',
        firefox: 'Firefox confía en la autoridad local',
        node: 'Variable NODE_EXTRA_CA_CERTS de su usuario',
        sitio: (dominio: string) => `Sitio ${dominio} y su línea en el archivo hosts`,
        puerto: 'Un puerto de WolfCore Dev cambió para no chocar con otro programa',
      },
      recorrido: '¿Le enseñamos dónde está cada cosa?',
      verRecorrido: 'Ver el recorrido (1 min)',
      terminar: 'Terminar',
    },
    reabrir: {
      ajustes: 'Asistente de primeros pasos',
      ajustesAyuda:
        'Prepara servidor web, lenguajes, HTTPS y un primer sitio. Marca lo que ya está hecho.',
      abrir: 'Abrir',
      paleta: 'Abrir el asistente de primeros pasos',
      vacio: '¿Primera vez? Prepare su entorno en unos minutos.',
      vacioBoton: 'Preparar mi entorno',
    },
  },
  asistenteInicio: {
    animacionNota:
      'Si no desea la animación del logo al abrir la aplicación, desactívela en Ajustes › Apariencia.',
    titulo: 'Recorrido de bienvenida',
    paso: (n: number, total: number) => `Paso ${n} de ${total}`,
    anterior: 'Anterior',
    siguiente: 'Siguiente',
    saltar: 'Saltar',
    terminar: 'Empezar',
    cerrar: 'Cerrar el recorrido',
    reabrir: 'Pulse Esc para salir. Puede volver a verlo desde Ajustes › Apariencia.',
    ir: (destino: string) => `Ir a ${destino}`,
    pasos: {
      bienvenida: {
        titulo: 'Bienvenido a WolfCore Dev',
        texto:
          'Su entorno de desarrollo local en una sola ventana: servicios, sitios .test con HTTPS, bases de datos, correo y herramientas. Este recorrido dura un minuto y no cambia nada en su equipo.',
      },
      servicios: {
        titulo: 'Servicios',
        texto:
          'Encienda aquí Nginx, PHP y las bases de datos con un interruptor. Si aún no están instalados, la pestaña Versiones los descarga con la huella verificada.',
      },
      proyectos: {
        titulo: 'Proyectos',
        texto:
          'Cree un proyecto nuevo o importe una carpeta o un repositorio. Cada sitio recibe su propia dirección .test con HTTPS.',
      },
      bases: {
        titulo: 'Bases de datos',
        texto:
          'Cree bases, importe y exporte volcados, y haga respaldos y restauraciones sin salir de la aplicación.',
      },
      herramientas: {
        titulo: 'Herramientas y Ctrl+K',
        texto:
          'Editor, buscador, comparador, contraseñas, imágenes y más, agrupadas por secciones. Pulse Ctrl+K en cualquier pantalla para saltar a lo que busque.',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'Revisa puertos, hosts, certificados y versiones, y le propone cómo arreglar lo que falle. Ábralo cuando algo no responda.',
      },
      listo: {
        titulo: 'Todo listo',
        texto:
          'Empiece por encender un servicio o por crear su primer proyecto. Puede volver a ver este recorrido desde Ajustes › Apariencia.',
      },
    },
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'Abrir en el Chat',
    abrirEnChatAyuda:
      'Zen-Pas solo contesta sobre WolfCore Dev. Puede hacer esta pregunta en el Chat, que no ve el programa ni sus proyectos.',
    fijas: {
      saludo:
        '¡Hola! Soy Zen-Pas, el asistente de WolfCore Dev. Puedo explicarle cómo usar la app, qué significa un error o un aviso, y sugerirle mejoras. ¿En qué le ayudo?',
      gracias: '¡Con gusto! Si necesita algo más sobre WolfCore Dev, aquí estoy.',
      despedida: '¡Hasta pronto! Cuando me necesite, ábrame desde el icono del lobo.',
      ayuda:
        'Soy Zen-Pas, el asistente de WolfCore Dev. Puede conversar conmigo de lo que quiera: la app, programación o cualquier duda. No tengo herramientas: no cambio ni ejecuto nada por mi cuenta, solo le explico cómo hacerlo.',
      sinModelo:
        'Para responder necesito un modelo de IA y ahora no hay ninguno disponible. Opción 1 (local y privada): encienda Ollama en Servicios e instale un modelo en IA › Modelos locales (por ejemplo, llama3.2). Opción 2: elija un proveedor de la nube en el selector de abajo.',
    },
    titulo: 'Asistente Zen-Pas',
    abrir: 'Abrir a Zen-Pas, el asistente',
    cerrar: 'Cerrar a Zen-Pas',
    ayudaMover: 'Arrástrelo o use las flechas para moverlo; Esc cierra el panel',
    soloLectura:
      'Solo lectura: Zen-Pas consulta el manual y el estado de la app, pero no cambia ni ejecuta nada.',
    conversacion: 'Conversación con Zen-Pas',
    vacio:
      'Pregúnteme lo que quiera: cómo usar WolfCore Dev, qué significa un error, una duda de programación o cualquier otra cosa.',
    rechazo: 'Solo puedo ayudarle con WolfCore Dev. Pruebe con una pregunta sobre la app.',
    irA: (pantalla: string) => `Ir a ${pantalla}`,
    fuentes: 'Fuentes del manual',
    viaLocal: (modelo: string) => `Respondió ${modelo} en este equipo`,
    viaNube: (nombre: string) => `Respondió ${nombre} (la pregunta salió del equipo)`,
    nuevaConversacion: 'Nueva conversación',
    ocultar: {
      boton: 'Ocultar el asistente',
      ayuda: 'Ocultar a Zen-Pas. Reaparece al pulsar «Pedir ayuda a Zen-Pas» o desde Ajustes.',
      mostrar: 'Mostrar el asistente Zen-Pas',
      descripcion:
        'El lobo flotante que explica la app y los errores. Si no quiere verlo, puede ocultarlo; vuelve al pedir ayuda a Zen-Pas o al activarlo aquí.',
    },
    pensando: 'Pensando…',
    dondeSeProcesa: 'Dónde se procesa',
    local: 'En este equipo (Ollama)',
    saleDelEquipo: 'sale del equipo',
    sinModeloLocal:
      'Ollama no tiene ningún modelo instalado: instale uno en IA › Modelos locales o elija un proveedor de la nube.',
    avisoNube: (nombre: string) =>
      `Su pregunta, algunos fragmentos del manual y un resumen del estado sin nombres saldrán de este equipo hacia ${nombre}. Zen-Pas nunca envía claves ni archivos .env.`,
    aceptoNube: 'Entiendo que mi pregunta sale de este equipo',
    pregunta: 'Su pregunta',
    ejemplo: 'Por ejemplo: ¿cómo creo una base de datos?',
    cancelar: 'Cancelar',
    preguntar: 'Preguntar',
    enmascarado: 'Se ocultó una parte de la respuesta porque parecía un secreto.',
  },
  /** «Nueva copia para un cliente» (1.0.2): un proyecto nuevo con el código de otro, base vacía y .env nuevo. */
  copiaCliente: {
    titulo: 'Nueva copia para un cliente',
    abrir: 'Nueva copia para un cliente',
    descripcion: (nombre: string): string =>
      `Crea un proyecto nuevo con el código de «${nombre}», con una base de datos vacía y un .env nuevo.`,
    origen: 'Proyecto de origen',
    avisoDatos:
      'Se copia solo el código. No viajan los datos, las subidas, los secretos ni el .env: el cliente empieza en blanco.',
    conBase: 'Crear una base de datos nueva y vacía',
    sinBase: 'Sin base de datos: configúrela luego en el gestor de .env.',
    instalarDependencias: 'Instalar las dependencias (Composer, npm) después de copiar',
    crear: 'Crear la copia',
    creando: 'Copiando…',
    errorSinProyecto: 'Elija un proyecto de origen.',
    publicarSubdominio: 'Publicar con subdominio…',
    corregir: 'Corregir',
    reanudar: 'Reanudar la copia',
    deshacer: {
      boton: 'Deshacer lo creado',
      titulo: '¿Deshacer la copia?',
      texto:
        'Se borrarán la carpeta, la base de datos y el proyecto que creó esta copia. El proyecto de origen no se toca. No se puede deshacer.',
      confirmar: 'Deshacer lo creado',
      hecho: 'Se deshizo la copia.',
    },
  },
  /** Copias de seguridad (G3d): Ajustes, asistente, restaurar y accesos. */
  copias: {
    titulo: 'Copias de seguridad',
    integra:
      'Copia íntegra: cada archivo coincide con su huella SHA-256. Sin cifrar, no se puede comprobar su origen.',
    sinCifrarTitulo: 'Copia sin cifrar',
    sinCifrarTexto:
      'Sin cifrar: no se puede comprobar su origen. Cualquiera que pueda escribir en el destino pudo dejarla ahí. Ábrala solo si sabe que es suya.',
    sinCifrarAbrir: 'Abrir de todos modos',
    soloNube: (n: number) =>
      n === 1
        ? '1 archivo solo en la nube no se copió (está en OneDrive sin descargar).'
        : `${n} archivos solo en la nube no se copiaron (están en OneDrive sin descargar).`,
    configuracion: 'Configuración',
    descripcion:
      'Copias de sus proyectos, de las bases de WolfCore Dev y de su configuración en una carpeta sincronizada (OneDrive, Google Drive, Dropbox) o en un almacenamiento compatible con S3. Nunca llevan .env, claves ni node_modules.',
    sinConfigurar:
      'Todavía no hay copias configuradas. Elija dónde guardarlas, qué incluir y cuándo hacerlas.',
    configurar: 'Configurar copias',
    estados: {
      ok: 'Al día',
      error: 'Falló la última',
      sin: 'Sin configurar',
      curso: 'Copiando…',
      nunca: 'Sin copias aún',
    },
    estado: 'Estado',
    ultima: 'Última copia',
    proxima: 'Próxima copia',
    nunca: 'Todavía ninguna',
    soloManual: 'Solo cuando usted la pida',
    correcta: 'Correcta',
    fallida: (motivo: string) => `Falló: ${motivo}`,
    hacerAhora: 'Hacer copia ahora',
    copiando: 'Haciendo la copia…',
    hecha: (n: number) =>
      n === 1
        ? 'Copia guardada. Se conserva 1 copia.'
        : `Copia guardada. Se conservan ${n} copias.`,
    omitidos: (n: number) =>
      n === 1
        ? '1 elemento no entró (por ejemplo, una base con su servicio apagado).'
        : `${n} elementos no entraron (por ejemplo, una base con su servicio apagado).`,
    destino: 'Destino',
    incluir: 'Qué incluir',
    cuando: 'Cuándo',
    cifrado: 'Cifrado',
    cambiar: 'Cambiar',
    probar: 'Probar conexión',
    probarOk: 'Conexión correcta: se puede escribir en el destino.',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: 'Otra carpeta',
      s3: 'Compatible con S3',
    },
    opciones: {
      proyectos: 'Proyectos',
      git: 'Carpeta .git de cada proyecto',
      bases: 'Bases de datos de WolfCore Dev',
      config: 'Configuración de WolfCore Dev',
    },
    ayudas: {
      proyectos: 'Sin node_modules ni vendor. Nunca .env ni archivos de claves.',
      git: 'El historial de Git de cada proyecto (ocupa más).',
      bases:
        'Volcados de las instancias de WolfCore Dev encendidas. Nunca se toca un MySQL o PostgreSQL de otro programa.',
      config: 'Sitios, versiones y ajustes, sin claves ni secretos.',
    },
    nadaIncluido: 'Nada elegido',
    frecuencias: { manual: 'Manual', diaria: 'Cada día', semanal: 'Cada semana' },
    frecuencia: 'Frecuencia',
    hora: 'Hora',
    dia: 'Día',
    dias: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    conservar: 'Copias que se conservan',
    conservarAyuda: 'Las más antiguas de este equipo se borran solas (de 1 a 100).',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} a las ${hora} · se conservan ${conservar}`,
    resumenManual: (conservar: number) => `Manual · se conservan ${conservar}`,
    programaAyuda:
      'La copia se hace con WolfCore Dev abierto; si a esa hora estaba cerrado, se hace al abrirlo.',
    cifrar: 'Cifrar con contraseña',
    cifrarAyuda:
      'AES-256-GCM con una clave derivada de su contraseña. Sin la contraseña no se puede restaurar: guárdela en un lugar seguro.',
    sinCifrar: 'Sin cifrar',
    cifradaRecordada: 'Cifradas · contraseña recordada en este equipo',
    cifradaSinRecordar: 'Cifradas · se pide la contraseña en cada copia',
    contrasena: 'Contraseña',
    contrasenaRepetir: 'Repita la contraseña',
    recordar: 'Recordar en este equipo (cifrada por el sistema)',
    recordarAyuda: 'Las copias programadas solo pueden hacerse con la contraseña recordada.',
    contrasenaGuardada: 'Contraseña recordada ✓',
    olvidar: 'Olvidar',
    problemaCorta: (n: number) => `La contraseña debe tener al menos ${n} caracteres.`,
    problemaDistinta: 'Las dos contraseñas no coinciden.',
    pedirTitulo: 'Contraseña de las copias',
    pedirTexto: 'Escriba la contraseña con la que se cifran las copias. Se usa solo esta vez.',
    continuar: 'Continuar',
    lista: 'Copias guardadas',
    listaVacia: 'Todavía no hay copias en este destino.',
    actualizar: 'Actualizar',
    alcances: { completa: 'Completa', proyecto: 'Proyecto', base: 'Base de datos' },
    cifradaEtiqueta: 'Cifrada',
    deOtroEquipo: 'De otro equipo',
    restaurar: 'Restaurar…',
    asistente: {
      titulo: 'Configurar copias de seguridad',
      pasos: ['Destino', 'Qué incluir', 'Cuándo y cifrado'],
      atras: 'Atrás',
      siguiente: 'Siguiente',
      guardar: 'Guardar',
      destinoAyuda:
        'WolfCore Dev escribe un archivo por copia en el destino; en una carpeta sincronizada, el programa de la nube lo sube.',
      detectadas: 'Carpetas sincronizadas de este equipo',
      otraCarpeta: 'Otra carpeta…',
      carpetaElegida: 'Carpeta elegida',
      s3: 'Almacenamiento compatible con S3',
      s3Ayuda: 'AWS S3, Cloudflare R2, Backblaze B2, Wasabi, MinIO… Solo con HTTPS.',
      endpoint: 'Endpoint',
      region: 'Región',
      bucket: 'Bucket',
      prefijo: 'Prefijo (opcional)',
      estiloRuta: 'Direcciones de estilo ruta',
      estiloRutaAyuda:
        'Déjelo activo para MinIO y la mayoría de servicios compatibles; desactívelo si su proveedor pide bucket.dominio.',
      clave: 'Clave de acceso',
      secreta: 'Clave secreta',
      guardada: 'Guardada ✓',
      clavesAyuda: 'Se guardan cifradas por el sistema y nunca vuelven a mostrarse.',
      ...r21Es.nube.asistente,
      elegirDestino: 'Elija un destino para seguir.',
      faltanClaves: 'Escriba la clave de acceso y la clave secreta.',
      incluirAyuda:
        'Lo que nunca entra: .env, claves privadas, credenciales de herramientas, node_modules y vendor.',
      guardado: 'Copias de seguridad configuradas.',
    },
    restaurarTitulo: (fecha: string) => `Restaurar la copia del ${fecha}`,
    abrir: 'Abrir la copia',
    abriendo: 'Descargando y verificando la copia…',
    contrasenaCopia: 'Esta copia está cifrada: escriba su contraseña.',
    verificada: 'Copia verificada: cada archivo coincide con su huella SHA-256.',
    proyectos: 'Proyectos',
    archivos: (n: number, tamano: string) =>
      n === 1 ? `1 archivo · ${tamano}` : `${n} archivos · ${tamano}`,
    bases: 'Bases de datos',
    baseReemplaza: 'Ya existe: se reemplaza (antes se guarda una instantánea).',
    baseNueva: 'Se crea en su instancia de WolfCore Dev.',
    baseApagada: 'Encienda su instancia de WolfCore Dev para restaurarla.',
    config: 'Configuración de WolfCore Dev',
    configAyuda:
      'Se guarda como un perfil .wolfperfil: impórtelo desde Perfiles para ver qué cambia antes de aplicarlo.',
    carpeta: 'Carpeta donde restaurar',
    elegirCarpeta: 'Elegir carpeta…',
    sinCarpeta: 'Ninguna carpeta elegida',
    carpetaAyuda: 'Cada proyecto va a una subcarpeta nueva: nunca se sobrescribe nada.',
    nadaElegido: 'Elija qué restaurar.',
    confirmarTitulo: '¿Restaurar ahora?',
    confirmarProyectos: (n: number) =>
      n === 1 ? '1 proyecto irá a una carpeta nueva.' : `${n} proyectos irán a carpetas nuevas.`,
    confirmarBases: (n: number) =>
      n === 1
        ? '1 base se restaura en su instancia de WolfCore Dev; si ya existe, se guarda antes una instantánea.'
        : `${n} bases se restauran en sus instancias de WolfCore Dev; las que ya existen guardan antes una instantánea.`,
    confirmarConfig: 'La configuración se guarda como un perfil para importarlo después.',
    confirmar: 'Restaurar',
    restaurado: 'Restauración terminada.',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `Base ${base} restaurada.`,
    restauradoConfig: (archivo: string) => `Perfil de configuración: ${archivo}`,
    inicio: {
      ok: (hace: string) => `Copias: última ${hace}`,
      error: (hace: string) => `Copias: falló la última (${hace})`,
      nunca: 'Copias: todavía ninguna',
      curso: 'Copias: haciendo una copia…',
      sin: 'Copias de seguridad sin configurar',
    },
    menuProyecto: 'Copia en la nube ahora',
    menuSinConfigurar: 'Primero configure las copias de seguridad en Ajustes.',
    menuHecha: (nombre: string) => `Copia de ${nombre} guardada en la nube.`,
    respaldarNube: 'Guardar también en la nube',
    respaldarNubeAyuda: (destino: string) => `Además, una copia de esta base en: ${destino}`,
    respaldarNubeHecha: 'Copia en la nube guardada.',
    respaldarNubeFallo: 'El respaldo local está hecho, pero la copia en la nube falló.',
  },
  respaldoNube: {
    titulo: 'Respaldo cifrado en la nube',
    descripcion:
      'WolfCore Dev guarda un archivo cifrado en una carpeta que sincroniza Google Drive, OneDrive o Dropbox. No inicia sesión en ninguna nube y no guarda su frase: sin ella nadie puede abrir el respaldo.',
    aviso: 'Guarde la frase en un lugar seguro. Si la pierde, el respaldo no se puede recuperar.',
    carpeta: 'Carpeta sincronizada',
    sinCarpeta: 'Aún no ha elegido ninguna carpeta.',
    elegir: 'Elegir carpeta…',
    sugeridas: 'Carpetas detectadas',
    copias: 'Copias que se conservan',
    incluirBases: 'Incluir las bases de datos',
    incluirCa: 'Incluir la CA y los certificados',
    frase: 'Frase de cifrado',
    fraseRepetida: 'Repita la frase',
    problemas: {
      frase_corta: (min: number) => `La frase debe tener al menos ${min} caracteres.`,
      distinta: 'Las dos frases no coinciden.',
    },
    respaldar: 'Respaldar ahora',
    hecho: (copias: number) => `Respaldo guardado y verificado. Copias en la carpeta: ${copias}.`,
    listaTitulo: 'Respaldos en la carpeta',
    vacia: 'No hay respaldos en esta carpeta.',
    verificar: 'Verificar',
    restaurar: 'Restaurar…',
    verificado: 'El respaldo se abre con esa frase y está íntegro.',
    pideFrase: 'Escriba la frase para verificar o restaurar.',
  },
  /** Resultado de importar o exportar un perfil (D26). */
  perfiles: {
    pantalla: {
      titulo: 'Respaldo y perfiles',
      descripcion:
        'Un perfil lleva su entorno a otro equipo: sitios, versiones, instancias, plantillas y ajustes. Nunca lleva claves, tokens ni contraseñas.',
      aislado: {
        titulo: 'Carpeta de prueba',
        texto: (ruta: string) =>
          `WolfCore Dev usa una carpeta de datos de prueba (${ruta}). Lo que haga aquí no toca su carpeta real ni su equipo: no se escribe el archivo hosts ni se instalan certificados.`,
      },
      exportar: {
        titulo: 'Exportar el entorno',
        texto:
          'Guarda un archivo .wolfperfil con sus sitios, versiones, instancias, plantillas y ajustes.',
        bases: 'Incluir las bases de datos',
        basesAyuda:
          'Los volcados completos (con los datos de sus clientes) viajan cifrados con la frase.',
        ca: 'Incluir la autoridad de certificación (CA)',
        caAyuda: 'Va cifrada con la frase. Impórtela solo en un equipo suyo.',
        certificados: 'Incluir los certificados de los sitios',
        certificadosAyuda: 'Solo viajan junto con la CA y cifrados con ella.',
        frase: 'Frase',
        fraseRepetir: 'Repetir la frase',
        fraseAyuda: (minimo: number) =>
          `Al menos ${minimo} caracteres. Sin ella no se pueden recuperar las bases ni la CA, y no se guarda en ningún sitio.`,
        problemas: {
          frase_corta: (minimo: number) => `La frase debe tener al menos ${minimo} caracteres.`,
          frase_distinta: 'Las dos frases no coinciden.',
          certificados_sin_ca: 'Los certificados solo viajan junto con la CA.',
        },
        exportar: 'Exportar perfil…',
        nota: 'El perfil nunca lleva claves, tokens ni contraseñas, ni las instantáneas, la papelera, los respaldos ni la carpeta data.',
        listo: 'Perfil exportado',
        guardado: (archivo: string, tamano: string) => `Guardado en ${archivo} (${tamano}).`,
      },
      importar: {
        titulo: 'Importar un perfil',
        texto:
          'Elija un archivo .wolfperfil. Antes de cambiar nada verá todo lo que se reemplaza, se quita o queda pendiente, y se guarda una copia de lo que se reemplaza.',
        boton: 'Importar perfil…',
      },
      instantaneas: {
        titulo: 'Instantáneas del entorno',
        texto:
          'Antes de actualizar PHP o Nginx y antes de importar un perfil, WolfCore Dev guarda una copia de su configuración, de Nginx y de los php.ini, sin claves ni datos y solo para usted. Se conservan las 10 últimas.',
        compartidas:
          'Las 10 se comparten entre todos los motivos: al tomar una nueva se reemplaza la más antigua, también si fue manual.',
        tomar: 'Tomar una ahora',
        tomada: 'Instantánea guardada.',
        sinNada: 'Todavía no hay nada que copiar.',
        vacia: 'Todavía no hay instantáneas.',
        motivos: {
          actualizar: 'Antes de actualizar',
          'importar-perfil': 'Antes de importar un perfil',
          'limpiar-versiones': 'Antes de limpiar versiones',
          manual: 'A mano',
        },
      },
    },
    reasignar: {
      titulo: 'Carpetas de los sitios',
      texto:
        'Estas carpetas vienen del otro equipo. Busque dónde están en este o importe el sitio como pendiente: queda sin carpeta hasta que la elija.',
      sitio: 'Sitio',
      origen: 'Carpeta en el perfil',
      destino: 'Carpeta en este equipo',
      existe: 'Existe',
      noExiste: 'No existe en este equipo',
      buscar: 'Buscar carpeta…',
      cambiar: 'Cambiar',
      comoPendiente: 'Importar igual como pendiente',
      prefijo: (viejo: string, nuevo: string) =>
        `Usar el mismo cambio para los demás (${viejo} → ${nuevo})`,
      omitido: 'No se importará',
    },
    asistente: {
      titulo: 'Importar un perfil',
      pasos: {
        archivo: 'Archivo',
        revisar: 'Revisar',
        confirmar: 'Confirmar',
        resultado: 'Resultado',
      },
      archivo: {
        texto:
          'Elija el archivo .wolfperfil. Todavía no se cambia nada: primero verá lo que se va a reemplazar, quitar o dejar pendiente.',
        elegir: 'Elegir archivo…',
        cambiar: 'Elegir otro',
        ninguno: 'Ningún archivo elegido',
        leyendo: 'Leyendo el perfil…',
        error: 'No se pudo leer el perfil',
      },
      origen: (fecha: string, sistema: string) => `Creado el ${fecha} en ${sistema}.`,
      ignoradas: (n: number) => `${n} entradas del archivo no son de un perfil y se ignoran.`,
      reemplaza: {
        titulo: 'Lo que se reemplaza',
        ninguno: 'No hay datos en esta carpeta: se importa sobre una instalación limpia.',
        copia:
          'Antes de reemplazar se copia en respaldos/pre-perfil-… y se toma una instantánea del entorno; cada base que se reemplaza tiene su propia instantánea. La carpeta data nunca se borra.',
        config: 'La configuración (config.json)',
        sitio: (id: string) => `El sitio ${id}`,
        base: (instancia: string, base: string) => `La base ${base} (${instancia})`,
        plantilla: (id: string) => `La plantilla ${id}`,
        ca: 'La autoridad de certificación (CA) de este equipo',
      },
      versiones: {
        titulo: 'Versiones',
        ninguna: 'El perfil no trae versiones.',
        instalada: 'Ya instalada',
        descargar: 'Se descargará con su huella verificada',
        pendienteDebil: 'Pendiente: sin huella fuerte, instálela a mano',
        sustituida: (v: string) => `Ya no está en el catálogo: se instalará ${v} en su lugar.`,
        pendienteFuera: 'Pendiente: ya no está en el catálogo',
        huellas: {
          fuerte: 'Huella SHA-256 o SHA-512',
          firmada: 'Firmada',
          debil: 'Huella débil',
          ninguna: 'Sin huella',
        },
        descargas: (n: number) =>
          `Se descargarán ${n} versiones de sitios oficiales, cada una con su huella o firma verificada.`,
      },
      instancias: {
        titulo: 'Instancias de bases de datos',
        existente: 'Ya existe: se conserva con su puerto y su versión',
        nueva: (puerto: number) => `Se crea con credenciales nuevas en el puerto ${puerto}`,
        reasignada: (de: number, a: number) => `El puerto ${de} está ocupado: usará el ${a}`,
      },
      bases: {
        titulo: 'Bases de datos',
        ninguna: 'El perfil no trae bases.',
        texto:
          'Se restauran con un usuario limitado a cada base y solo con sentencias permitidas. Las que ya existen se respaldan antes.',
        omitir: 'Importar sin las bases',
      },
      plantillas: {
        titulo: 'Plantillas',
        existe: 'Ya existe: se reemplaza',
        nueva: 'Nueva',
      },
      workspaces: {
        titulo: 'Grupos de arranque',
        texto:
          'Solo llevan referencias a bases de datos y servicios (los procesos de proyectos no viajan). Se validan contra lo que existe aquí y nunca arrancan solos.',
        existe: 'Ya tiene uno con el mismo id: se conserva el suyo',
        nuevo: 'Nuevo',
        elementos: (n: number) => (n === 1 ? '1 elemento' : `${n} elementos`),
        invalidos: (n: number) => `${n} del perfil no son válidos y no se importan.`,
      },
      quitado: {
        titulo: 'Lo que no se toma de la configuración',
        texto:
          'Esta carpeta de datos está limpia: del perfil no se toma lo que apunta fuera de este equipo.',
      },
      puertos: {
        titulo: 'Puertos ocupados',
        texto: (lista: string) =>
          `Estos puertos del perfil ya los usa otro programa en este equipo: ${lista}. Cámbielos desde Servicios después de importar.`,
      },
      ca: {
        titulo: 'Autoridad de certificación (CA)',
        texto:
          'El perfil trae una CA cifrada. Impórtela solo si es la suya: este equipo aceptaría los certificados que firme.',
        huella: 'Huella SHA-256 de la CA del perfil',
        comparar: 'Compárela con la de su equipo de origen antes de aceptarla.',
        importar: 'Importar la CA del perfil',
        noImportar: 'Sin importarla, este equipo usa su CA actual o crea una nueva.',
        ajena:
          'Esta CA tiene restricciones de nombre que no son las de WolfCore Dev: no se puede importar.',
        sinRestricciones:
          'Esta CA no tiene restricciones de nombre: puede firmar certificados de cualquier sitio web, también de bancos y correo. Impórtela solo si es la suya y la huella coincide.',
        aceptarSin: 'Entiendo el riesgo: es mi CA y la huella coincide',
        reemplazaLocal:
          'Este equipo ya tiene una CA. Importar la del perfil la reemplaza (queda una copia en el respaldo previo).',
        reemplazar: 'Reemplazar la CA de este equipo',
        noSeInstala: 'La CA no se instala sola en el almacén de certificados del sistema.',
      },
      frase: {
        titulo: 'Frase del perfil',
        texto: 'El perfil trae bases o la CA cifradas. Escriba la frase que eligió al exportarlo.',
        campo: 'Frase',
        omitirBases: 'Importar sin las bases',
        nota: 'La frase solo se usa en esta ventana: no se guarda y se borra al terminar o al cerrar.',
      },
      env: {
        titulo: 'Conexión de los proyectos',
        texto:
          'Marque los proyectos cuyo .env debe apuntar a un usuario propio nuevo de su base (con copia previa del .env). Los demás no se tocan y quedan informados.',
      },
      confirmar: {
        titulo: 'Confirmar la importación',
        resumen: (sitios: number, versiones: number, bases: number) =>
          `Se importarán ${sitios} sitios, ${versiones} versiones y ${bases} bases.`,
        importar: 'Importar',
        revisar: 'Revisar',
        volver: 'Volver',
        bloqueos: {
          sitios_sin_carpeta:
            'Elija la carpeta de cada sitio o márquelo para importarlo como pendiente.',
          frase_requerida: 'Escriba la frase del perfil o importe sin las bases.',
          ca_ajena: 'La CA del perfil no se puede importar.',
          ca_sin_restricciones: 'Confirme aparte que quiere importar una CA sin restricciones.',
          reemplazar_ca: 'Confirme aparte que quiere reemplazar la CA de este equipo.',
        },
      },
      progreso: 'Importando el perfil… No cierre la ventana: con bases o descargas puede tardar.',
      fases: {
        copia: 'Copiando lo que se reemplaza',
        versiones: 'Instalando versiones',
        configuracion: 'Guardando la configuración y los sitios',
        plantillas: 'Copiando plantillas',
        ca: 'Preparando la CA y los certificados',
        bases: 'Restaurando bases de datos',
        env: 'Reescribiendo los .env',
      },
      avance: (paso: number, de: number) => `Paso ${paso} de ${de}`,
      resultado: {
        titulo: 'Resultado de la importación',
        resumen: (importados: number, pendientes: number, omitidos: number, errores: number) =>
          `${importados} importados, ${pendientes} pendientes, ${omitidos} omitidos y ${errores} con error.`,
        respaldo: (ruta: string) => `Copia de lo que se reemplazó: ${ruta}`,
        pendientes: 'Lo que quedó pendiente se puede completar a mano.',
        error: 'No se pudo importar el perfil',
        secciones: {
          sitios: 'Sitios',
          versiones: 'Versiones',
          instancias: 'Instancias',
          bases: 'Bases',
          plantillas: 'Plantillas',
          workspaces: 'Grupos de arranque',
          env: 'Archivos .env',
          ca: 'CA',
        },
        estados: {
          importado: 'Importado',
          pendiente: 'Pendiente',
          omitido: 'Omitido',
          error: 'Error',
          instalada: 'Instalada',
          ya_instalada: 'Ya estaba',
          creada: 'Creada',
          existente: 'Ya existía',
          puerto_reasignado: 'Puerto reasignado',
          reescrito: 'Reescrito',
          sin_marcar: 'Sin marcar',
        },
        ca: {
          importada: 'CA importada',
          nueva: 'CA nueva generada',
          sin_cambios: 'La CA no cambió',
        },
        quitarCa: {
          boton: 'Quitar la CA anterior…',
          titulo: 'Quitar la CA anterior de la confianza',
          texto:
            'Se quitará del almacén de certificados del sistema la CA que este equipo tenía antes. Windows puede pedir confirmación. La CA nueva no se instala sola.',
          si: 'Quitar',
          hecho: 'CA anterior quitada de la confianza.',
        },
        descartadosWorkspace: (lista: string) => `No existe aquí y se quitó: ${lista}`,
        workspacesInvalidos: (n: number) => `${n} grupos no válidos no se importaron.`,
        sustituida: (v: string) => `Se instaló ${v} en lugar de la versión del perfil.`,
        puerto: (de: number, a: number) => `Puerto ${de} → ${a}`,
        copiaEnv: (ruta: string) => `Copia del .env: ${ruta}`,
      },
    },
    /** Aviso fuerte de la vista previa: la CA del perfil no tiene restricciones de nombre. */
    caSinRestricciones:
      'Esta CA puede firmar cualquier sitio web; impórtela solo si es la suya, compare la huella.',
    motivos: {
      procesos_quitados: 'Sus procesos (comandos de otro equipo) no se importaron.',
      subdominios_quitados:
        'Sus subdominios no viajan en un perfil: vuelva a activarlos en su tarjeta (se le pedirá confirmar el archivo hosts).',
      bajo_demanda_quitado:
        'Su arranque bajo demanda no viaja en un perfil: vuelva a configurarlo en su tarjeta.',
      tareas_quitadas:
        'Sus tareas programadas (comandos de otro equipo) no se importaron. Vuelva a crearlas o adóptelas desde wolfcore.yml.',
      tunel_con_nombre: 'Su túnel con nombre no viaja: vuelve al túnel rápido.',
      php_ini: 'Algunos ajustes de php.ini no se importaron.',
      xdebug: 'Su ajuste de Xdebug no era válido y se quitó.',
      nginx_desactivado:
        'Sus reglas de Nginx quedan guardadas pero sin aplicar: revíselas en el editor.',
      carpeta_no_existe: 'Su carpeta no existe en este equipo: búsquela.',
      correo_sin_proveedor: 'Su proveedor SMTP no se importó: usa el captador de correo.',
      sitio_invalido: 'El sitio no es válido.',
      dominio_invalido: 'Su dominio no es válido (debe terminar en .test).',
      ruta_protegida: 'Su carpeta es del sistema o de WolfCore Dev: no se importa.',
      dominio_en_uso: 'Otro sitio de este equipo ya usa ese dominio.',
      sitio_repetido: 'El sitio está repetido en el perfil.',
      no_disponible: 'Esa versión ya no está en el catálogo.',
      version_sustituida:
        'Esa versión ya no está en el catálogo: se instaló la más reciente de la misma versión menor (por ejemplo, 8.3).',
      huella_debil: 'Esa versión no tiene una huella fuerte: instálela a mano desde Versiones.',
      tope_descargas:
        'No se descargó para no hacer demasiadas descargas a la vez: instálela desde Versiones.',
      instancia_pendiente: 'Su instancia quedó pendiente.',
      motor_no_soportado: 'Ese motor no se importa desde un perfil.',
      version_pendiente: 'Su versión del motor quedó pendiente.',
      danada: 'Sus archivos en el perfil están dañados.',
      bases_omitidas: 'Se importó sin las bases.',
      instancia_apagada: 'Su instancia no se pudo encender.',
      sin_copia_previa: 'No se pudo tomar la instantánea previa: la base no se reemplazó.',
      sin_base: 'Su .env no apunta a una base local.',
      base_no_resuelta: 'No se supo de qué instancia es su base.',
      error_inesperado: 'Algo falló.',
    },
    avisos: {
      ca_reemplazada:
        'La CA anterior de este equipo sigue en el almacén de confianza del sistema y ya no se usa. Puede quitarla desde aquí.',
      instancia_no_incluida: p11cEs.ui.respaldo.instanciaNoIncluida,
      base_no_incluida: 'No se incluyó la base {base} ({instancia}).',
      sin_ca: 'No hay una CA en este equipo: el perfil va sin ella.',
      ca_no_importada: 'La CA del perfil no se importó: se usa la de este equipo o una nueva.',
      certificados: 'No se pudieron preparar los certificados: {detalle}',
      aplicar:
        'Los sitios importados no quedaron aplicados del todo (Nginx: {nginx}; hosts: {hosts}).',
    },
    quitado: {
      ia: 'Proveedor de IA {id}: usa una URL propia.',
      smtp: 'Proveedor SMTP {id}: su host no es de un proveedor conocido o falta su usuario.',
      puerto: 'Puerto de {id}: fuera de rango, vuelve al de siempre.',
      carpeta_vigilada: 'La carpeta vigilada es de otro equipo.',
    },
  },

  inspectorHttp: {
    intro:
      'Reciba webhooks y peticiones de prueba en una dirección de este equipo y véalas al instante. Todo queda en memoria: nada se escribe en disco salvo que lo exporte.',
    control: 'Control del inspector',
    escuchando: 'Escuchando solo en este equipo (127.0.0.1)',
    detenido: 'Detenido',
    puerto: 'Puerto',
    puertoAuto: 'Automático',
    iniciar: 'Iniciar',
    detener: 'Detener',
    urlCubo: 'Envíe a',
    copiarUrl: 'Copiar dirección',
    tunelActivo: 'Expuesto en internet:',
    tunel: 'Exponer con un túnel',
    respuestaBoton: (codigo: number) => `Respuesta: ${codigo}`,
    exportar: 'Exportar',
    exportarJson: 'JSON',
    exportarHar: 'HAR (herramientas del navegador)',
    exportado: 'Archivo guardado. Las cabeceras sensibles van ocultas.',
    limpiar: 'Limpiar',
    recuento: (n: number, tam: string) => `${n} ${n === 1 ? 'petición' : 'peticiones'} · ${tam}`,
    tope: 'Se guardan como mucho 200 peticiones o 20 MB (las más antiguas salen primero) y 1 MB de cuerpo por petición. Se detiene al cerrar la herramienta o la app.',
    vacioTitulo: 'Todavía no ha llegado nada',
    vacioTextoActivo: 'Envíe una petición a la dirección de arriba: aparecerá aquí al instante.',
    vacioTextoApagado: 'Pulse «Iniciar» para recibir peticiones en una dirección local.',
    ejemplo: 'Pruebe desde una terminal',
    lista: 'Peticiones recibidas',
    detalle: 'Detalle de la petición',
    seleccione: 'Elija una petición para ver su detalle.',
    desde: (ip: string, hora: string) => `desde ${ip} · ${hora}`,
    copiarCurl: 'Copiar como cURL',
    curlCopiado: 'cURL copiado; los valores sensibles van como <secreto>.',
    curlConSecretos: 'cURL copiado con los valores sensibles que usted mostró.',
    pestanas: {
      cuerpo: 'Cuerpo',
      cabeceras: 'Cabeceras',
      consulta: 'Consulta',
      firma: 'Firma',
      reenviar: 'Reenviar',
    },
    sinCuerpo: 'La petición no trae cuerpo.',
    sinConsulta: 'La petición no trae parámetros de consulta.',
    verComo: 'Ver como',
    vistas: { json: 'JSON', form: 'Formulario', texto: 'Texto', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) => `Cuerpo truncado: se guardó el primer MB de ${tam}.`,
    hexRecortado: (tam: string) => `Se muestran los primeros ${tam}.`,
    oculta: 'Oculta por ser sensible',
    mostrar: 'Mostrar',
    ocultar: 'Ocultar',
    firma: {
      esquema: 'Proveedor de la firma',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: 'Cabecera con la firma',
      secreto: 'Secreto del webhook',
      verificar: 'Verificar',
      ayuda:
        'GitHub firma en X-Hub-Signature-256 y Stripe en Stripe-Signature. El secreto solo se usa para esta comprobación: no se guarda ni se registra.',
      ok: 'Firma válida: el cuerpo no se alteró y lo envió quien conoce el secreto.',
      noCoincide: 'La firma no coincide con ese secreto.',
      sinCabecera: (c: string) => `La petición no trae la cabecera ${c}.`,
      truncado: 'No se puede comprobar: el cuerpo está truncado.',
      formato: 'La cabecera de la firma no tiene el formato esperado.',
      antigua: (s: number) =>
        `La marca de tiempo firmada tiene ${s} s: Stripe rechaza las de más de 300 s.`,
    },
    reenviarAyuda:
      'Se envía con el mismo método, cabeceras y cuerpo a la URL que escriba (solo http y https; 10 s como mucho).',
    incluirSensibles: (n: number) => `Incluir las cabeceras sensibles (${n})`,
    incluirSensiblesAviso:
      'Authorization, Cookie y las firmas viajarán tal cual a la URL de destino: hágalo solo si es suya.',
    cabeceraNoValida: (n: string) =>
      `Cabecera no válida: ${n}. El valor solo admite caracteres latinos (sin «€», «✓» ni emojis).`,
    noReenviable: 'Esta petición no se puede reenviar: su cuerpo está truncado o es binario.',
    urlDestino: 'URL de destino',
    urlDestinoEj: 'Ej.: http://localhost:8000/webhook',
    reenviar: 'Reenviar',
    respuestaTitulo: 'Respuesta para el emisor',
    respuestaAyuda:
      'Lo que recibe quien envía la petición: código, cabeceras y cuerpo (hasta 64 KB).',
    codigo: 'Código de estado',
    cabeceras: 'Cabeceras',
    cuerpo: 'Cuerpo',
    guardarRespuesta: 'Guardar respuesta',
    respuestaGuardada: 'Respuesta guardada.',
    tuneles: {
      titulo: 'Inspector de webhooks',
      inactivo:
        'El inspector no está escuchando. Inícielo en Herramientas › Cliente HTTP › Inspector y vuelva a pulsar «Exponer con un túnel».',
      texto: (p: number) =>
        `Escucha en el puerto ${p} de este equipo. Un túnel le da una dirección pública para recibir webhooks reales de GitHub, Stripe u otros servicios.`,
      puerto: 'Puerto local',
      publica: 'Dirección pública',
      proveedor: 'Proveedor',
      abrir: 'Abrir túnel',
      abriendo: 'Abriendo…',
      cerrar: 'Cerrar túnel',
      volver: 'Volver al inspector',
      detener: 'Detener inspector',
      nota: 'El túnel se cierra al detener el inspector o al cerrar la app.',
      confirmarTitulo: '¿Exponer el inspector en internet?',
      confirmarTexto: (p: number) =>
        `Cualquiera que tenga la dirección podrá enviar peticiones al puerto ${p} de este equipo y recibirá la respuesta configurada. Nada más del equipo queda expuesto.`,
    },
  },
  registroSql: {
    boton: 'Registro de consultas',
    titulo: (nombre: string) => `Registro de consultas · ${nombre}`,
    descripcion:
      'Anota todas las consultas que recibe el servidor para ver en vivo qué hace su aplicación. Es un cambio de todo el servidor y solo se puede usar en los que gestiona WolfCore Dev.',
    cargando: 'Leyendo el estado del registro…',
    estadoTitulo: 'Estado del registro',
    estadoActivo: 'Registrando todas las consultas',
    estadoApagado: 'Registro apagado',
    apagaEn: (min: number) => `Se apaga solo en ${min} min.`,
    fines: {
      usuario: 'Lo apagó usted.',
      plazo: 'Se apagó solo al cumplirse el tiempo.',
      tope: 'Se apagó solo al llegar al tope de tamaño.',
      arranque: 'Se apagó solo: había quedado encendido de una sesión anterior.',
      cierre: 'Se apagó al cerrar la app.',
    },
    noGestionada:
      'Este servidor no lo gestiona WolfCore Dev: encender su registro cambiaría la configuración de otro programa, así que aquí no se ofrece.',
    avisoSensible:
      'El registro guarda cada consulta con sus valores (correos, contraseñas cifradas, datos personales) y crece deprisa: úselo solo mientras lo necesite. Se apaga solo, tiene tope de tamaño y se guarda en la carpeta de registros de WolfCore Dev.',
    avisoSinValores:
      'Este servidor tiene bases con datos reales: las consultas se muestran sin sus valores. El registro se apaga solo y tiene tope de tamaño.',
    minutos: 'Apagar solo a los (min)',
    activar: 'Encender registro',
    desactivar: 'Apagar registro',
    borrar: 'Borrar registro',
    tamano: (actual: string, tope: string) => `Archivo: ${actual} de ${tope} como mucho`,
    confirmarTitulo: '¿Cambiar el registro de todo el servidor?',
    confirmarBorrarTitulo: '¿Borrar el archivo del registro?',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} anotará todas las consultas de todas sus bases durante ${min} min; después se apagará solo.`,
    confirmarDesactivar: (nombre: string) => `${nombre} dejará de anotar las consultas.`,
    confirmarBorrar: 'Se borrará el archivo con las consultas registradas. No se puede deshacer.',
    confirmarBorrarPg:
      'En PostgreSQL las consultas van al registro del propio servicio: se vaciará entero, también sus mensajes de arranque. No se puede deshacer.',
    confirmarBoton: 'Sí, cambiar',
    activado: 'Registro encendido.',
    desactivado: 'Registro apagado.',
    borrado: 'Archivo del registro borrado.',
    filtroTexto: 'Filtrar por texto',
    filtroBase: 'Base',
    filtroTipo: 'Tipo de sentencia',
    umbral: 'Lenta desde (ms)',
    pausar: 'Pausar',
    seguir: 'Seguir',
    limpiarVista: 'Limpiar vista',
    sinDuracion:
      'MySQL y MariaDB no anotan la duración en este registro: para las lentas, use Consultas lentas.',
    sinCoincidencias: 'Ninguna consulta coincide con el filtro',
    vacioTitulo: 'Todavía no hay consultas',
    vacioActivo: 'Use su aplicación: las consultas aparecerán aquí en unos segundos.',
    vacioApagado: 'Encienda el registro para ver las consultas en vivo.',
    columnas: { hora: 'Hora', base: 'Base', tipo: 'Tipo', duracion: 'Duración', sql: 'SQL' },
    tipos: {
      select: 'Lectura',
      insert: 'Inserción',
      update: 'Actualización',
      delete: 'Borrado',
      ddl: 'Estructura',
      transaccion: 'Transacción',
      otra: 'Otra',
    },
    lenta: 'Lenta',
    sqlOculto: 'SQL oculto (no se puede mostrar sin valores)',
  },
  consultasLentas: {
    boton: 'Consultas lentas',
    titulo: (motor: string) => `Consultas lentas de ${motor}`,
    descripcion:
      'Las consultas que tardan más que el tiempo que usted elija, de la más lenta a la más rápida.',
    cargando: 'Cargando consultas lentas…',
    estadoTitulo: 'Estado del registro',
    estadoActivo: (s: string) => `Registro activo: se anotan las consultas de más de ${s} s.`,
    estadoApagado: 'El registro está apagado.',
    noGestionada:
      'Este servidor no lo gestiona WolfCore Dev (por ejemplo, el de otro programa): aquí solo se puede ver, no cambiar.',
    umbral: 'Anotar consultas de más de (segundos)',
    activar: 'Activar el registro',
    aplicarUmbral: 'Cambiar el tiempo',
    desactivar: 'Desactivar el registro',
    actualizar: 'Volver a leer el registro',
    confirmarTitulo: 'Cambiar el registro de consultas lentas',
    confirmarActivar: (motor: string, s: string) =>
      `Se activará el registro en todo el servidor ${motor} (consultas de más de ${s} s) y quedará guardado en su configuración. Afecta a todas sus bases.`,
    confirmarDesactivar: (motor: string) =>
      `Se desactivará el registro en todo el servidor ${motor} y quedará guardado en su configuración. Lo ya anotado se conserva.`,
    confirmarBoton: 'Confirmar el cambio',
    cancelar: 'Cancelar',
    activado: 'Registro de consultas lentas activado',
    desactivado: 'Registro de consultas lentas desactivado',
    privacidad:
      'El SQL se muestra con los valores cambiados por «?», porque puede contener datos reales de clientes. Nada de esto sale de este equipo ni se escribe en los registros de la aplicación.',
    columnas: {
      duracion: 'Duración',
      filas: 'Filas examinadas',
      base: 'Base',
      fecha: 'Fecha',
      sql: 'Consulta',
      acciones: 'Acciones',
    },
    sinBase: 'Sin atribuir',
    verLiteral: 'Ver literal',
    ocultarLiteral: 'Ocultar literal',
    literalAviso: 'SQL tal cual, con sus valores',
    sqlOculto: 'SQL oculto',
    sqlOcultoAyuda:
      'No se puede mostrar esta consulta sin riesgo de enseñar datos: este servidor tiene bases con datos reales o la consulta no se puede atribuir con seguridad a una base.',
    copiar: 'Copiar',
    copiado: 'Consulta copiada',
    truncado: (n: number) =>
      `Se muestran como mucho las ${n} más lentas de la cola del registro (los últimos 5 MB).`,
    vacioTitulo: 'Todavía no hay consultas lentas anotadas',
    vacioTextoApagado:
      'Active el registro y use sus sitios: las consultas que tarden más que el tiempo elegido aparecerán aquí.',
    vacioTextoActivo:
      'Por ahora ninguna consulta superó el tiempo elegido. Use sus sitios y vuelva a leer el registro.',
  },
  esquemaBd: {
    boton: 'Ver esquema',
    titulo: (base: string) => `Esquema de ${base}`,
    descripcion:
      'Solo lectura: tablas, columnas, claves y relaciones. No se lee ningún dato de sus tablas.',
    cargando: 'Leyendo el esquema…',
    error: 'No se pudo leer el esquema de la base.',
    reintentar: 'Reintentar',
    buscar: 'Buscar una tabla',
    tablas: (n: number) => plural(n, 'tabla', 'tablas'),
    vista: 'vista',
    truncado: (n: number) => `La lista se recortó a ${n} tablas: hay más en la base.`,
    sinResultados: 'Ninguna tabla coincide con la búsqueda.',
    elegir: 'Elija una tabla de la lista para ver sus columnas, claves y relaciones.',
    columnas: 'Columnas',
    indices: 'Índices',
    sinIndices: 'Esta tabla no tiene índices.',
    relaciones: 'Relaciones',
    sinRelaciones: 'Esta tabla no tiene relaciones con otras.',
    salientes: 'Hace referencia a',
    entrantes: 'Es referenciada por',
    alBorrar: 'Al borrar:',
    alActualizar: 'Al actualizar:',
    irA: (tabla: string) => `Ir a la tabla ${tabla}`,
    col: {
      nombre: 'Columna',
      tipo: 'Tipo',
      nulo: 'Admite nulo',
      defecto: 'Por defecto',
      clave: 'Clave',
    },
    si: 'Sí',
    no: 'No',
    pk: 'PK',
    unico: 'único',
    vacioTitulo: 'Esta base no tiene tablas',
    vacioTexto:
      'Cuando cree tablas (por ejemplo, con las migraciones de su proyecto) aparecerán aquí.',
    volverAlDiagrama: 'Volver al diagrama',
  },
  diagramaBd: {
    boton: 'Ver diagrama',
    titulo: (base: string) => `Diagrama de ${base}`,
    descripcion:
      'Solo lectura: tablas, claves y relaciones dibujadas, con zoom y arrastre. No se lee ningún dato de sus tablas.',
    ayuda:
      'Arrastre el fondo para moverse y use la rueda del ratón para acercar o alejar. Pulse una tabla para resaltar sus relaciones.',
    calculando: 'Calculando el diagrama…',
    error: 'No se pudo dibujar el diagrama de la base.',
    recortado: (mostradas: number, total: number) =>
      `Se dibujan ${mostradas} de ${total} tablas: las más cercanas a la elegida. Elija otra tabla para verla con sus relaciones.`,
    fueraDeVista: (n: number) => `Relaciones con tablas fuera de la vista: ${n}`,
    enfocar: 'Tabla de enfoque',
    buscar: 'Buscar una tabla…',
    acercar: 'Acercar',
    alejar: 'Alejar',
    ajustar: 'Ajustar a la ventana',
    lienzo: 'Diagrama de las tablas de la base y sus relaciones',
    tabla: (nombre: string, columnas: number) => `Tabla ${nombre} (${columnas} columnas)`,
    otrasColumnas: (n: number) => `Otras columnas: ${n}`,
    fk: 'FK',
    leyenda:
      'PK: clave primaria. FK: clave foránea. Cada línea une un campo con el campo al que apunta; 1:N significa que una fila de la tabla de destino puede tener muchas filas relacionadas, y 1:1 que solo una.',
    esquema: 'Esquema',
    todosEsquemas: 'Todos los esquemas',
    exportarSvg: 'Exportar SVG',
    exportarPng: 'Exportar PNG',
    exportado: 'Diagrama guardado.',
    errorExportar: 'No se pudo exportar el diagrama.',
    topeAlcanzado: (n: number) =>
      `Se alcanzó el límite de ${n} tablas leídas: la base tiene más y no aparecen en el diagrama.`,
  },
  tarjetaProyecto: {
    detalles: 'Detalles',
    compartir: 'Compartir',
  },
  clienteHttpUi: {
    regionIdioma: 'Idioma por país (Accept-Language)',
    regionPlaceholder: 'Elegir un país…',
    respuesta: 'Respuesta',
  },
  guiaVideo: {
    noDisponible: 'Este vídeo no está disponible en esta versión.',
  },
  avisoPlegable: {
    verDetalles: 'Ver detalles',
    ocultarDetalles: 'Ocultar detalles',
    tunelesRapidos: 'Cómo funcionan los túneles rápidos',
    seguridadBuzones: 'Notas sobre captadores y seguridad',
    sinProveedores: 'Aún no hay proveedores SMTP remotos',
  },
  actualizaciones: {
    titulo: 'Actualizaciones',
    dialogoTitulo: 'Hay una versión nueva de WolfCore Dev',
    versiones: (actual: string, nueva: string) =>
      `Versión instalada: ${actual}. Versión nueva: ${nueva}.`,
    notas: 'Novedades',
    smartscreen:
      'Windows puede mostrar una advertencia de SmartScreen porque WolfCore Dev todavía no está firmado con un certificado de código. La descarga se verifica con una huella (sha512) antes de instalarse.',
    respaldoSinBases:
      'Antes de instalar se guarda un respaldo de su configuración. No incluye las bases de datos ni las contraseñas: haga su propio respaldo de las bases si lo necesita. Nada se instala sin su confirmación.',
    masTarde: 'Más tarde',
    omitir: 'Omitir esta versión',
    actualizarAhora: 'Actualizar ahora',
    instalar: 'Instalar y reiniciar',
    descargando: (porcentaje: number) => `Descargando… ${porcentaje} %`,
    lista:
      'La actualización está descargada y verificada. Al instalar, WolfCore Dev se cierra, se instala sin asistente (Windows puede pedirle permiso de administrador) y se vuelve a abrir solo.',
    ajustes: {
      sinClave:
        'Las actualizaciones están desactivadas: esta versión no trae una clave de publicación configurada, así que no puede comprobar que una versión nueva sea auténtica. Puede ver las versiones publicadas en GitHub e instalarlas a mano.',
      abrirPagina: 'Abrir la página de versiones',
      reportar: 'Reportar un problema o pedir una función',
      descripcion:
        'WolfCore Dev busca versiones nuevas solo entre las publicadas oficialmente en GitHub y nunca instala una sin que usted lo confirme.',
      buscarAlAbrir: 'Buscar actualizaciones al abrir',
      buscarAhora: 'Buscar ahora',
      alDia: 'WolfCore Dev está al día.',
      ultima: (fecha: string) => `Última comprobación: ${fecha}`,
      nunca: 'Todavía no se ha comprobado.',
      omitida: (version: string) => `Versión omitida: ${version}`,
      volverAvisar: 'Volver a avisar',
    },
  },
  ayuda: {
    descripcion:
      'El manual de WolfCore Dev, con búsqueda. Pulse F1 en cualquier pantalla para abrir su capítulo.',
    buscar: 'Busque en el manual… (p. ej. «cambiar el puerto», «crear una base»)',
    capitulos: 'Capítulos',
    resultados: (n: number) => (n === 1 ? '1 resultado' : `${n} resultados`),
    sinResultados: (q: string) =>
      `No encontramos «${q}» en el manual. Pruebe con otras palabras o pregúntele a Zen-Pas.`,
    preguntarLobo: 'Preguntarle a Zen-Pas',
    soloEspanol: 'El manual solo está disponible en español por ahora.',
    exportar: {
      boton: 'Exportar',
      capituloPdf: 'Este capítulo en PDF',
      capituloWord: 'Este capítulo en Word (.docx)',
      completoPdf: 'Manual completo en PDF',
      completoWord: 'Manual completo en Word (.docx)',
      preparando: 'Preparando el documento…',
      hecho: 'Documento guardado',
    },
    masEnManual: 'Más en el manual →',
    capituloNoExiste: 'Ese capítulo no existe. Elija uno de la lista.',
    grupoManual: 'Manual',
  },
  selectorModelo: {
    vision: 'visión',
    grupoCombos: 'Combos (varios proveedores con respaldo)',
    comboEtiqueta: 'Combo',
    etiqueta: 'Modelo',
    automatico: 'Automático (primer modelo local disponible)',
    grupoLocal: 'En este equipo',
    grupoNube: 'Nube (la pregunta sale del equipo)',
    nubeEtiqueta: 'Nube',
    local: 'local',
    nube: 'nube',
    usando: 'Usando: {modelo} ({donde})',
    ollamaApagado: 'Ollama no está encendido.',
    encender: '¿Encender? (IA › Local)',
    sinModelos: 'No hay modelos locales instalados.',
    instalar: '¿Instalar uno? (IA › Local)',
    buscar: 'Buscar de nuevo',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev administra su entorno de desarrollo local en Windows: servicios, sitios .test con HTTPS, bases de datos, túneles, herramientas e IA, todo desde una sola aplicación.',
    licenciaPrograma: 'WolfCore Dev se distribuye bajo la licencia MIT.',
    notasTitulo: (v: string) => `Novedades de la versión ${v}`,
    sinNotas: 'Esta versión no trae notas.',
    anteriores: 'Versiones anteriores',
    creditosTitulo: 'Créditos y licencias de terceros',
    creditosTexto:
      'WolfCore Dev se apoya en software libre. Esta lista se genera a partir de las dependencias de producción que viajan en la aplicación, con la licencia de cada una.',
    verLicencias: (n: number) => `Ver las ${n} dependencias`,
    ocultarLicencias: 'Ocultar la lista',
    buscarLicencia: 'Buscar una dependencia…',
    sinCoincidencias: 'Ninguna coincide.',
    abrirManual: 'Abrir el manual',
    abrirRepositorio: 'Repositorio y versiones',
  },
  // Etiquetas de capacidades de los modelos locales (D2b): ficha de Ollama o estimación por nombre.
  capacidadesModelo: {
    aria: 'Capacidades del modelo',
    detalle: 'Familia, tamaño, cuantización y contexto según Ollama',
    segunOllama: 'Según Ollama.',
    estimada: 'Estimado por el nombre del modelo: Ollama no lo confirma.',
    contexto: (n: string) => `${n} de contexto`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}: ${descripcion}. ${origen}`,
    nombres: {
      vision: 'Visión',
      audio: 'Audio',
      herramientas: 'Herramientas',
      codigo: 'Código',
      razonamiento: 'Razonamiento',
      embeddings: 'Embeddings',
      contextoLargo: 'Contexto largo',
    },
    descripciones: {
      vision: 'entiende imágenes',
      audio: 'entiende audio',
      herramientas: 'puede llamar a herramientas (funciones) de su aplicación',
      codigo: 'pensado para programar y completar código',
      razonamiento: 'razona paso a paso antes de responder',
      embeddings: 'convierte texto en vectores para búsquedas; no sirve para conversar',
      contextoLargo: 'admite textos largos de una vez',
    },
  },
  // Gráfico de IA › Uso (D2b): barras apiladas por proveedor, tokens o coste.
  graficoUso: {
    titulo: (tokens: boolean): string =>
      tokens ? 'Tokens por día y proveedor' : 'Coste estimado por día y proveedor',
    metrica: 'Qué mostrar',
    tokens: 'Tokens',
    coste: 'Coste',
    unidadTokens: 'tokens',
    dias90: '90 días',
    totalPeriodo: (tokens: string, coste: string) =>
      `En el período: ${tokens} · ${coste} estimados`,
    otros: 'Otros',
    sinUso: 'Sin solicitudes este día',
    solicitudes: (n: number) => (n === 1 ? '1 solicitud' : `${n} solicitudes`),
    vacioTitulo: 'Sin uso en este período',
    cargando: 'Cargando el historial de uso…',
  },
  panelDisco: {
    limpiezaCompleta: 'Más opciones de limpieza',
    buscando: 'Buscando qué se puede limpiar…',
    nada: 'No hay nada seguro que limpiar ahora.',
    recientes: 'No se tocan los temporales de menos de 24 horas ni lo que está en uso.',
    limpiarX: (x: string) => `Limpiar ${x}`,
    todoEnUso:
      'No se liberó nada: los archivos están en uso. Cierre esos programas y pruebe de nuevo.',
    soloPapelera: 'Todo fue a la papelera: el espacio vuelve al vaciarla.',
    ahoraLibres: (x: string) => `Ahora hay ${x} libres.`,
    usados: (u: string, t: string) => `${u} usados de ${t}`,
  },
  chat: {
    pestana: 'Chat',
    lista: 'Conversaciones',
    nueva: 'Nueva conversación',
    listaVacia: 'Todavía no hay conversaciones. Escriba su primer mensaje.',
    sinTitulo: 'Conversación sin título',
    renombrar: 'Cambiar nombre',
    renombrarTitulo: 'Nombre de la conversación',
    borrar: 'Borrar',
    borrarTitulo: '¿Borrar esta conversación?',
    borrarTexto: 'Se borrará «{titulo}» de este equipo. No se puede deshacer.',
    borrarTodo: 'Borrar todo',
    borrarTodoTitulo: '¿Borrar todo el historial del Chat?',
    borrarTodoTexto: 'Se borrarán todas las conversaciones de este equipo. No se puede deshacer.',
    cancelar: 'Cancelar',
    cerrar: 'Cerrar',
    exportar: 'Exportar a .md',
    exportado: 'Conversación exportada.',
    exportadoEl: 'Exportada desde WolfCore Dev el',
    con: 'con',
    usted: 'Usted',
    modelo: 'Modelo',
    sinAcceso:
      'Este chat no ve su programa, sus proyectos ni sus archivos: solo lo que usted escriba, pegue o adjunte aquí. Puede crear archivos y documentos, y preparar recordatorios o notas que usted confirma.',
    vacioTitulo: 'Converse de lo que quiera',
    vacioTexto:
      'Elija un modelo arriba y escriba su mensaje. Puede pegar texto o adjuntar un documento (PDF, Word, Excel, texto o código) y, con un modelo con visión, una imagen.',
    sug1: 'Explícame un concepto con un ejemplo sencillo',
    sug2: 'Ayúdame a redactar un correo formal',
    sug3: 'Revisa y mejora este texto:',
    sug4: 'Dame ideas para un proyecto pequeño',
    escribir: 'Escriba su mensaje…',
    enviar: 'Enviar',
    detener: 'Detener',
    reintentar: 'Reintentar',
    copiar: 'Copiar',
    copiado: 'Copiado',
    copiarCodigo: 'Copiar el código',
    codigo: 'código',
    atajo: 'Intro envía · Mayús+Intro hace un salto de línea',
    pensando: 'Pensando…',
    razonamiento: 'Razonamiento del modelo',
    incompleta: 'La respuesta se detuvo antes de terminar.',
    cortada: 'La respuesta se cortó por el límite de longitud del proveedor.',
    respondioRespaldo: 'Respondió el respaldo del combo.',
    enEsteEquipo: 'En este equipo',
    saleDelEquipo: 'Nube: el texto sale del equipo',
    adjuntar: 'Adjuntar imagen',
    sinVision:
      'Este modelo no admite imágenes. Elija uno con visión (etiqueta «visión») para adjuntarlas.',
    imagenTipo: 'Solo se admiten imágenes PNG, JPEG, WebP o GIF.',
    imagenTamano: 'La imagen pesa más de {mb} MB.',
    imagenMaximo: 'Se admiten hasta {n} imágenes por mensaje.',
    imagenesMax: 'Hasta {n} imágenes de {mb} (PNG, JPEG, WebP o GIF).',
    imagenesEnviadas: 'Imágenes enviadas: {n} (no se guardan en el historial).',
    quitarImagen: 'Quitar imagen',
    secretosTitulo: 'Parece que hay claves o secretos en su mensaje',
    secretosTexto:
      'Lo que sale de su equipo no se puede recuperar. Puede quitarlo del mensaje antes de enviarlo o enviarlo tal cual a sabiendas.',
    secretosNota:
      'Puede ser un falso positivo (por ejemplo, un identificador largo). El historial nunca guarda claves: se tapan al guardar.',
    secretoClave: 'Clave o token',
    secretoRotulado: 'Contraseña o valor secreto',
    secretoPrivada: 'Clave privada',
    secretoOpaca: 'Cadena larga sospechosa',
    secretoLargo: '{n} caracteres',
    quitarYEnviar: 'Quitar y enviar',
    enviarAsi: 'Enviar así',
    nubeTitulo: 'Este mensaje saldrá de su equipo',
    nubeTexto:
      'Lo que escriba en este chat (y las imágenes) se enviará por internet a {proveedores}. El proveedor puede conservarlo y su uso puede tener un coste según su plan. Si no quiere eso, elija un modelo local.',
    nubeNota: 'Se le pregunta una sola vez por proveedor. Puede revocar el aviso cuando quiera.',
    nubeAceptar: 'Entiendo, continuar',
    nubeRevocar: 'Revocar aviso de la nube',
  },
  grabadora: {
    vista: {
      titulo: 'Grabación terminada',
      recuperada: 'Esta grabación quedó de una sesión anterior que se cerró sin terminar.',
      topeDuracion: 'Se detuvo al llegar al límite de duración.',
      topeTamano: 'Se detuvo al llegar al límite de tamaño.',
      cortadaPorError: 'Se cortó por un error; se conservó lo grabado hasta ahí.',
      reproductor: 'Reproductor de la grabación',
      sinVideo: 'No se pudo cargar el vídeo.',
      duracion: 'Duración',
      tamano: 'Tamaño',
      formato: 'Formato',
      guardadaEn: 'Guardada en',
      rutaCopiada: 'Ruta copiada.',
      errorAccion:
        'No se pudo completar. Si era guardar, elija otro nombre o carpeta y compruebe el espacio libre.',
      confirmarDescartar: '¿Descartar la grabación? Se borra y no se puede recuperar.',
      descartarSi: 'Sí, descartar',
      no: 'No',
      guardar: 'Guardar como…',
      copiarRuta: 'Copiar la ruta',
      abrirCarpeta: 'Abrir la carpeta',
      descartar: 'Descartar',
      cerrar: 'Cerrar',
      formatoNota:
        'WebM se abre en navegadores y en VLC. Convertirlo a MP4 necesita ffmpeg, que aún no está en el catálogo de WolfCore Dev.',
    },
    titulo: 'Grabación de pantalla',
    empiezaEn: 'Empieza en',
    enPausa: 'En pausa',
    grabando: 'Grabando',
    guardando: 'Guardando…',
    preparando: 'Preparando…',
    pausar: 'Pausar',
    reanudar: 'Reanudar',
    detener: 'Detener',
    cancelar: 'Cancelar',
    atajo: 'Atajo para detener',
    atajoOcupado: 'Otro programa usa el atajo: use Detener',
    cercaDuracion: 'Cerca del límite de duración',
    cercaTamano: 'Cerca del límite de tamaño',
    audioSistema: 'Audio del sistema',
    microfono: 'Micrófono',
    pantalla: 'Pantalla',
    ventana: 'Ventana',
    area: 'Área',
  },
  iaUso: {
    titulo: 'Historial de uso de IA',
    descripcion:
      'Cada solicitud que WolfCore Dev hace a un modelo: Zen-Pas, Chat, Telegram, pruebas y mensajes de commit.',
    privacidad:
      'Se guarda solo en este equipo y nunca incluye el texto de sus preguntas ni de las respuestas, ni claves. Nada sale de aquí.',
    periodo: 'Período',
    dias7: '7 días',
    dias30: '30 días',
    origen: 'Origen',
    origenTodos: 'Todos los orígenes',
    origenZenpas: 'Zen-Pas',
    origenChat: 'Chat',
    origenTelegram: 'Telegram',
    origenCombo: 'Prueba de combo',
    origenPrueba: 'Prueba de proveedor',
    origenCommit: 'Mensaje de commit',
    actualizar: 'Actualizar',
    exportar: 'Exportar CSV',
    borrar: 'Borrar historial',
    solicitudes: 'Solicitudes',
    conError: 'Con error: {n}',
    tokens: 'Tokens',
    tokensEntrada: 'Entrada',
    tokensSalida: 'Salida',
    tokensEstimados: 'Estimados (≈ 4 caracteres por token) en {n} solicitudes',
    coste: 'Coste',
    costeEstimado: 'estimado',
    sinPrecioN: 'Sin precio en la tabla: {n} (no suman)',
    duracion: 'Duración media',
    vacio: 'Todavía no hay solicitudes en este período.',
    graficaTitulo: 'Tokens por día',
    graficaAria: 'Gráfico de tokens de entrada y de salida por día',
    graficaDia: '{dia}: {solicitudes} solicitudes, {entrada} de entrada y {salida} de salida',
    tablaTitulo: 'Por proveedor y modelo',
    colProveedor: 'Proveedor',
    colModelo: 'Modelo',
    colSolicitudes: 'Solicitudes',
    colErrores: 'Errores',
    colEntrada: 'Entrada',
    colSalida: 'Salida',
    colCoste: 'Coste estimado',
    local: 'local',
    sinPrecio: 'sin precio',
    notaPrecios:
      'El coste es una estimación con una tabla de precios incluida en la aplicación (fecha: {fecha}), en dólares por millón de tokens. Los precios pueden variar y su cuenta puede tener otras tarifas: no es una factura. Los modelos locales cuestan 0.',
    retencion: 'Se conservan {dias} días; lo más antiguo se borra solo.',
    borrarTitulo: '¿Borrar el historial de uso de IA?',
    borrarTexto: 'Se borran todas las solicitudes guardadas. No se puede deshacer.',
    borrarConfirmar: 'Borrar historial',
    borrado: 'Historial borrado',
    exportado: 'Archivo CSV guardado',
    errorLeer: 'No se pudo leer el historial de uso de IA',
  },
  multimedia: {
    pestana: 'Voz',
    adjuntar: 'Adjuntar imagen',
    sinVision: 'Este modelo no admite imágenes: elija uno con visión (etiqueta «visión»).',
    imagenesSinVision:
      'El modelo elegido no admite imágenes: elija uno con visión o quítelas para preguntar.',
    imagenTipo: 'Ese archivo no es una imagen PNG, JPEG, WebP o GIF.',
    imagenTamano: 'La imagen pesa más de {mb} MB.',
    imagenMaximo: 'Se admiten hasta {n} imágenes por mensaje.',
    imagenPixeles: 'La imagen tiene demasiados píxeles (más de {mp} megapíxeles).',
    quitarImagen: 'Quitar imagen',
    imagenAdjunta: 'Imagen adjunta',
    preguntaImagen: '¿Qué muestra esta imagen y qué significa en WolfCore Dev?',
    dictar: 'Dictar con el micrófono',
    dictadoParar: 'Parar y transcribir',
    dictadoCancelar: 'Cancelar el dictado',
    grabando: 'Grabando',
    transcribiendo: 'Transcribiendo…',
    muyCorto: 'La grabación fue demasiado corta.',
    sinMicrofono:
      'No se pudo usar el micrófono. Compruebe que esté conectado y que Windows permita usarlo a las aplicaciones de escritorio.',
    configurarVoz: 'Configurar en IA › Voz',
    motivos: {
      desactivado: 'El dictado por voz está desactivado en IA › Voz.',
      sinMotor:
        'Falta el programa de transcripción local: instálelo en Herramientas › Voz a texto o elija un proveedor en IA › Voz.',
      sinModeloLocal: 'Falta un modelo de transcripción: instálelo en Herramientas › Voz a texto.',
      sinProveedor: 'Elija en IA › Voz el proveedor que transcribe.',
      proveedorSinAudio: 'El proveedor elegido no ofrece transcripción de audio.',
      sinModelo: 'Indique en IA › Voz el modelo de transcripción del proveedor.',
      sinClave: 'El proveedor elegido no tiene clave guardada: añádala en IA › Nube.',
      nubeSinAceptar: 'Acepte en IA › Voz que el audio sale de su equipo hacia ese proveedor.',
      desconocido: 'No se pudo comprobar el dictado por voz.',
    },
    leer: 'Leer en voz alta',
    pausar: 'Pausar',
    seguir: 'Seguir',
    parar: 'Parar',
    bloqueCodigo: 'Bloque de código',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'una ruta', clave: 'una clave' },
    ajustes: {
      titulo: 'Voz',
      intro:
        'Dicte sus preguntas a Zen-Pas y al Chat, y escuche las respuestas. El audio nunca se guarda.',
      dictadoTitulo: 'Dictado por voz',
      dictadoIntro:
        'Cómo se pasa a texto lo que dice al micrófono (y las notas de voz del bot de Telegram).',
      viaLocal: 'En este equipo',
      viaProveedor: 'Con un proveedor',
      viaNinguna: 'Desactivado',
      localExplica: 'whisper.cpp transcribe en su equipo: el audio no sale de él.',
      faltaMotor:
        'Falta el programa de transcripción (whisper.cpp). Se instala, con su huella oficial, en Herramientas › Voz a texto.',
      faltaModelo: 'Falta un modelo de transcripción. Instale uno en Herramientas › Voz a texto.',
      abrirVozATexto: 'Abrir Voz a texto',
      modeloLocal: 'Modelo',
      automatico: 'Automático (el mejor instalado)',
      proveedorExplica:
        'Un proveedor de IA › Nube que transcriba audio (OpenAI, Groq u otro compatible). Si su dirección no es de este equipo, el audio sale de él.',
      sinProveedores:
        'No hay ningún proveedor que transcriba audio. Añada uno de tipo OpenAI o compatible (por ejemplo, Groq) en IA › Nube.',
      proveedor: 'Proveedor',
      modelo: 'Modelo de transcripción',
      modeloEjemplo: 'p. ej., whisper-1',
      nube: 'nube',
      enEsteEquipo: 'en este equipo',
      avisoNube:
        'Con {proveedor}, el audio que dicte y las notas de voz del bot de Telegram salen de su equipo hacia ese servicio.',
      aceptoNube: 'Entiendo que el audio sale de mi equipo',
      coste:
        'Si el proveedor cobra la transcripción, cada dictado aparece en IA › Uso como «sin precio»: la tabla de la app no tiene precios por minuto de audio.',
      idioma: 'Idioma del dictado',
      idiomaApp: 'Idioma de la app ({idioma})',
      idiomaAuto: 'Detectarlo',
      listo: 'Listo para dictar con {quien}.',
      guardar: 'Guardar',
      guardado: 'Ajustes de voz guardados',
      sinGuardar: 'Hay cambios sin guardar.',
      lecturaTitulo: 'Lectura en voz alta',
      lecturaIntroNatural:
        'Las respuestas se leen con voces naturales o del sistema, sin conexión. Los bloques de código no se leen.',
      lecturaIntro:
        'Las respuestas se leen con las voces de Windows, sin conexión. Los bloques de código no se leen.',
      lecturaAuto: 'Leer las respuestas automáticamente (Zen-Pas y Chat)',
      voz: 'Voz',
      vocesNaturales: 'Voces naturales',
      vocesSistema: 'Voces del sistema',
      descargarNaturales: 'Descargar voces naturales',
      naturalesAyuda:
        'Las voces naturales se generan en este equipo y suenan mucho mejor que las del sistema. Si no hay ninguna instalada, se usa la del sistema.',
      vozAutomatica: 'Automática (idioma de la app)',
      probar: 'Probar la voz',
      muestra: 'Hola, soy Zen-Pas. Así sonarán las respuestas.',
      sinVoces:
        'Windows no tiene voces para este idioma: se usará la predeterminada. Puede añadir voces en Configuración › Hora e idioma › Voz.',
      sinSintesis: 'Este equipo no ofrece síntesis de voz.',
      comoTranscribe: 'Cómo se transcribe',
      agregarProveedor: 'Agregar proveedor',
      guardarSinProveedor: 'Agregue un proveedor para poder guardar.',
      guardarSinModelo: 'Escriba el nombre del modelo para poder guardar.',
      guardarSinAviso: 'Marque que entiende que el audio sale de su equipo para poder guardar.',
      agregarAyudaDictado:
        'OpenAI y Groq transcriben con Whisper: en «Agregar proveedor» elija OpenAI, o «Compatible» con la plantilla de Groq.',
      sinAudioEtiqueta: 'no transcribe audio',
      sinAudioNota: 'No transcriben audio: {nombres}.',
      nubeLecturaTitulo: 'Voz de un proveedor (opcional)',
      modeloVoz: 'Modelo de voz',
      modeloVozEjemplo: 'p. ej., gpt-4o-mini-tts',
      vozNube: 'Voz del proveedor',
      vozNubeEjemplo: 'p. ej., alloy',
      sinVozEtiqueta: 'sin voces',
      sinVozNota: 'No ofrecen voces: {nombres}.',
      avisoNubeLectura:
        'Con {proveedor}, el texto de las respuestas que se lean en voz alta sale de su equipo hacia ese servicio: las de Zen-Pas y del Chat, también cuando las escribe un modelo local, incluido lo que tomen de los documentos adjuntos. Las rutas y lo que parezca una clave no se envían.',
      aceptoNubeLectura: 'Entiendo que el texto sale de mi equipo',
      costeLectura: 'Si el proveedor cobra las voces, cada lectura queda anotada en IA › Uso.',
      guardarVozNube: 'Guardar la voz del proveedor',
      quitarVozNube: 'Quitar la voz del proveedor',
      vozNubeGuardada: 'Voz del proveedor guardada',
      vozNubeQuitada: 'Se quitó la voz del proveedor: las respuestas se leen en este equipo.',
      vocesNube: 'Voz de un proveedor',
      listoLectura: 'Lista para leer con {quien}.',
      motivosLectura: {
        sinConfigurar: 'Sin voz de proveedor: las respuestas se leen en este equipo.',
        sinProveedor: 'El proveedor elegido ya no existe.',
        proveedorSinVoz: 'El proveedor elegido no ofrece voces.',
        sinModelo: 'Indique el modelo de voz del proveedor.',
        sinVoz: 'Indique la voz del proveedor.',
        sinClave: 'El proveedor elegido no tiene clave guardada: añádala en IA › Nube.',
        nubeSinAceptar: 'Acepte que el texto sale de su equipo hacia ese proveedor.',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      'Arrastre el fondo para moverse y use la rueda del ratón para acercar o alejar. Pulse una tabla (o búsquela) para centrarla, resaltar sus relaciones y ver sus detalles a la derecha.',
    cerrar: 'Cerrar el panel',
    clavePrimaria: 'Clave primaria',
    claveForanea: (destino: string) => `Clave foránea hacia ${destino}`,
    admiteNulo: 'admite NULL',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `por defecto ${valor}`,
    referenciaA: 'Referencia a…',
    laReferencian: 'La referencian…',
    ninguna: 'Ninguna.',
    verEnEsquema: 'Ver en Esquema',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman no tiene una máquina',
    sinMaquina:
      'En Windows, Podman ejecuta los contenedores dentro de una máquina virtual ligera (WSL 2). Este equipo todavía no tiene ninguna; por eso Podman no responde.',
    avisoCrear:
      'Se descarga la imagen oficial de la máquina de Podman (alrededor de 1 GB) y se crea con WSL 2. Si WSL no está instalado, Podman intentará instalarlo y Windows puede pedir permisos de administrador o reiniciar.',
    crear: 'Crear y encender la máquina de Podman',
    confirmarCrearTitulo: '¿Crear la máquina de Podman?',
    confirmarCrear:
      'Se ejecutará «podman machine init --now» con la configuración por omisión de Podman. Puede tardar varios minutos y se puede cancelar.',
    apagadaTitulo: (nombre: string) => `La máquina de Podman «${nombre}» está apagada`,
    apagada: 'Mientras esté apagada, Podman no puede listar ni ejecutar contenedores.',
    encender: 'Encender máquina',
    encendida: 'Máquina encendida',
    apagar: 'Apagar máquina',
    confirmarApagarTitulo: '¿Apagar la máquina de Podman?',
    confirmarApagar: (nombre: string) =>
      `Se apagará la máquina «${nombre}» y se detendrán todos los contenedores que corren en ella.`,
    encendidaSinRespuesta:
      'La máquina está encendida, pero Podman todavía no responde. Espere unos segundos y pulse «Refrescar».',
    desconocidoTitulo: 'No se pudo leer el estado de la máquina de Podman',
    desconocido:
      'Podman no respondió a «podman machine list». Compruebe su instalación y vuelva a intentarlo.',
    reintentar: 'Reintentar',
    cancelar: 'Cancelar',
    paciencia: 'La primera vez descarga alrededor de 1 GB: puede tardar varios minutos.',
    operacion: {
      crear: 'Creando la máquina de Podman…',
      encender: 'Encendiendo la máquina de Podman…',
      apagar: 'Apagando la máquina de Podman…',
    },
    hecho: {
      crear: 'Máquina de Podman creada y encendida.',
      encender: 'Máquina de Podman encendida.',
      apagar: 'Máquina de Podman apagada.',
    },
    cpus: (n: number) => `${n} CPU`,
    memoria: (gb: number) => `${gb} GB de memoria`,
    disco: (gb: number) => `${gb} GB de disco`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe: para cargar PHP como módulo de Apache. WolfCore Dev usa PHP por FastCGI (php-cgi): si no sabe cuál elegir, instale la NTS. Las dos van en la misma carpeta: instalar una reemplaza a la otra.',
        nts: 'Non Thread Safe: la que usa WolfCore Dev (FastCGI con php-cgi). Las dos van en la misma carpeta: instalar una reemplaza a la otra.',
      },
    },
    notas: {
      php74:
        'PHP 7.4 dejó de recibir parches de seguridad el 28-11-2022. Necesita el Visual C++ 2015–2022 de 64 bits (VC15) instalado en Windows. Úsela solo para mantener un proyecto antiguo en este equipo.',
    },
    mostrar: 'Mostrar versiones antiguas',
    aviso:
      'Se muestran también las versiones sin soporte: ya no reciben parches de seguridad. Úselas solo para probar o mantener un proyecto que las necesite, nunca en algo expuesto.',
  },
  insigniaCalidad: {
    baja: 'Calidad baja',
    media: 'Calidad media',
    alta: 'Calidad alta',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'Dominio público',
      'no-card': 'sin ficha publicada',
      'see-card': 'ver la ficha de la voz',
      'all-rights-reserved': 'Todos los derechos reservados',
    },
    retirada: 'retirada del catálogo',
    noComercial: 'solo uso no comercial',
    niveles: {
      natural: 'Natural',
      alta: 'Alta',
      media: 'Media',
      basica: 'Básica',
    },
    generos: {
      f: 'Voz femenina',
      m: 'Voz masculina',
    },
    licencia: 'Licencia: {licencia}',
    kokoroTitulo: 'Voces Kokoro',
    masNatural: 'Las más naturales',
    kokoroNombre: 'Paquete de voces Kokoro',
    kokoroDetalle: '{n} voces en {idiomas}. Una sola descarga para todas.',
    vocesIncluidas: 'Voces incluidas',
    piperTitulo: 'Voces Piper',
    piperAyuda:
      'Una descarga por voz. La etiqueta de color indica la calidad: verde alta, naranja media y rojo baja.',
    filtroIdioma: 'Idioma de las voces',
    todos: 'Todos los idiomas',
  },
  exploradorIa: {
    nube: {
      gratis: 'Gratis',
      creditos: 'Con créditos',
      pago: 'De pago',
      urlBase: 'Dirección',
      modelo: 'Modelo',
      crearClave: 'Crear la clave',
      cuenta:
        'Sustituya ID_DE_CUENTA en la dirección por el identificador de su cuenta de Cloudflare.',
      verificado: (fecha: string) =>
        `Dirección comprobada en su documentación oficial el ${fecha}.`,
      limites: {
        gemini:
          'Capa gratuita en AI Studio, sin tarjeta, con límites por minuto y por día que cambian según el modelo.',
        groq: 'Plan gratuito con límites por minuto y por día para cada modelo; consulte los vigentes en su consola.',
        openrouter:
          'Modelos gratuitos («openrouter/free» elige uno por usted): 20 peticiones por minuto y 50 al día (1000 al día si compra al menos 10 créditos).',
        mistral:
          'Su API ya no tiene uso gratuito: la clave solo responde con créditos de prepago o con un plan Pro o Team.',
        cerebras:
          '5 USD de crédito de prueba que caducan a los 30 días; antes hay que añadir un método de pago verificado.',
        huggingface:
          'Pago por uso: las cuentas gratuitas compran créditos; las PRO y de equipo incluyen 2 USD al mes.',
        cloudflare:
          '10 000 neuronas gratis al día (se reinician a las 00:00 UTC); algunos modelos piden un método de pago.',
        nvidia:
          'Acceso gratuito para pruebas y prototipos con el Programa de Desarrolladores de NVIDIA; consulte los límites vigentes en build.nvidia.com.',
      },
    },
    explorador: {
      equipo: 'Su equipo',
      libre: 'Libre para modelos',
      discoModelos: 'Disco de modelos',
      discoLibre: '{libre} libres',
      queSignifica: 'Qué significa cada etiqueta',
      significados: {
        conversar: 'Modelos con los que se puede hablar: preguntar, redactar, resumir o traducir.',
        codigo: 'Entrenados para programar: escriben, explican y corrigen código.',
        vision: 'Además de texto, entienden imágenes: fotos, capturas o documentos escaneados.',
        herramientas:
          'Pueden llamar a funciones o programas (buscar, leer archivos…); lo necesitan los agentes.',
        razonamiento:
          'Piensan paso a paso antes de responder: tardan más, pero aciertan más en problemas difíciles.',
        embeddings:
          'No conversan: convierten texto en números para buscar por significado (búsqueda semántica, RAG).',
      },
      recomendados: 'Recomendado para su equipo',
      recomendadosAyuda:
        'Cabe con holgura en la memoria de su equipo: irán fluidos. Una etiqueta de cada tipo.',
      campoOllama: 'Nombre del modelo',
      placeholderOllama: 'Escriba un nombre, por ejemplo llama3.2:3b',
      campoLmStudio: 'Buscar en Hugging Face',
      placeholderLmStudio: 'Por ejemplo qwen3 o gemma',
      autores: 'Autores (separados por comas)',
      ordenar: 'Ordenar por',
      orden: {
        popularidad: 'Popularidad',
        tamano: 'Tamaño',
      },
      filtrar: 'Filtrar modelos',
      filtros: {
        conversar: 'Para conversar',
        codigo: 'Código',
        vision: 'Visión',
        herramientas: 'Herramientas',
        razonamiento: 'Razonamiento',
        embeddings: 'Embeddings',
        cabe: 'Cabe en mi equipo',
      },
      veredicto: {
        fluido: 'Va fluido',
        lento: 'Va, pero lento',
        no: 'No recomendado',
        desconocido: 'Sin datos',
      },
      descripcionOriginal: 'Descripción original (inglés)',
      tamanos: (n: number) => (n === 1 ? '1 tamaño' : `${n} tamaños`),
      sinTamano: 'Tamaño desconocido',
      aprox: '≈',
      cuantizacion: 'Cuantización',
      descargar: 'Descargar',
      confirmarGrande: (tam: string) => `Pesa ${tam}: ¿descargarlo?`,
      confirmarDisco: (tam: string, libre: string) =>
        `Pesa ${tam} y le quedarían solo ${libre} libres: ¿descargarlo?`,
      mostrando: (n: number, total: number) => `Mostrando ${n} de ${total}`,
      sinResultadosTitulo: 'No se encontraron resultados',
      sinResultados: 'Ningún modelo coincide con los filtros.',
      mostrarMas: 'Mostrar más',
      cargando: 'Preparando el catálogo…',
      errorBusqueda: 'No se pudo buscar en Hugging Face. Revise la conexión e inténtelo de nuevo.',
      reintentar: 'Reintentar',
      catalogoIncluido: (fecha: string, dias: number) =>
        `Catálogo incluido en la aplicación, consultado el ${fecha} (hace ${dias} d).`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `Catálogo actualizado el ${fecha} (hace ${dias} d).`,
      actualizarCatalogo: 'Actualizar catálogo',
      catalogoListo: 'Catálogo actualizado.',
      catalogoFallo: 'No se pudo actualizar el catálogo.',
      archivoDescartado: 'El catálogo guardado no era válido y se descartó.',
    },
  },
  sugerenciasIa: {
    titulo: 'Sugerencias',
    capacidades: 'Capacidades',
    categorias: {
      general: 'Para conversar',
      codigo: 'Para programar',
      vision: 'Entiende imágenes',
      razonamiento: 'Razona paso a paso',
      embeddings: 'Embeddings: búsquedas y RAG (no conversa)',
    },
    datos: (tam: string, ram: string) => `Descarga ≈ ${tam} · RAM recomendada ≈ ${ram}`,
    instalado: 'Instalado',
    descargando: 'Descargando…',
    elegir: 'Elegir',
    elegirDe: (n: string) => `Elegir ${n} para descargarlo`,
    fueraDeLista:
      'Este modelo no está en las sugerencias: sus capacidades se conocerán al descargarlo.',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: 'Detectado',
    apagado: 'No detectado',
    local: 'En este equipo',
    comprobar: 'Volver a comprobar',
    descripcionEncendido:
      'El servidor local de LM Studio responde en 127.0.0.1:1234. Sus modelos ya se pueden usar en el Chat y en Zen-Pas; para usarlos en los combos, añádalo como proveedor local.',
    descripcionApagado: 'El servidor local de LM Studio no responde en 127.0.0.1:1234.',
    sinModelos: 'LM Studio no tiene modelos disponibles: descárguelos o cárguelos desde LM Studio.',
    modelos: (n: number) => (n === 1 ? '1 modelo de LM Studio' : `${n} modelos de LM Studio`),
    embedding: 'Embeddings',
    usarEnCombos: 'Usar en combos',
    anadido: 'LM Studio se añadió como proveedor local: ya puede elegirlo en Combos.',
    yaEstaba: 'LM Studio ya está entre sus proveedores.',
    irACombos: 'Ir a Combos',
    soloLectura:
      'Los modelos se descargan desde aquí con la CLI de LM Studio (lms); para cargarlos o borrarlos, use LM Studio.',
  },
  reglasIa: {
    explicacion:
      'WolfCore añade a su proyecto un bloque de instrucciones para asistentes de IA como Claude o Cursor; su propio texto no se toca.',
    estado: 'Estado',
    estados: {
      sin: 'Sin reglas',
      alDia: 'Reglas al día',
      nueva: 'Hay una versión nueva',
      rotas: 'Marcas rotas',
    },
    anadir: 'Añadir reglas de WolfCore',
    actualizar: 'Actualizar reglas',
    quitar: 'Quitar reglas de WolfCore',
    abrirEditor: 'Abrir el archivo en el editor',
    cerrarEditor: 'Cerrar el editor',
    ayudaAlDia: 'Las reglas de este archivo ya son las de esta versión de WolfCore Dev.',
    ayudaRotas:
      'Las marcas del bloque de WolfCore Dev están incompletas o repetidas: arréglelas en el editor antes de añadir o quitar reglas.',
  },
  terminalRemota: terminalRemotaEs.ui,
  agenda: agendaEs.ui.agenda,
  reloj: agendaEs.ui.reloj,
  editorPdf: editoresEs.pdf,
  editorCodigoExt: editoresEs.codigo,
  instalaciones: instalacionesEs.ui,
  exportarProyecto: exportarProyectoEs.ui,
  piezasTerminal: {
    ui: piezasTerminalEs.ui,
    piezas: piezasTerminalEs.piezas,
    integraciones: piezasTerminalEs.integraciones,
  },
  adjuntos: {
    adjuntar: 'Adjuntar imágenes o documentos',
    adjuntarDocumentos: 'Adjuntar documentos (este modelo no admite imágenes)',
    leyendo: 'Leyendo el documento…',
    quitar: 'Quitar',
    paginasUsadas: 'Se usaron las primeras {n} de {total} páginas',
    caracteresUsados: 'Se usaron los primeros {n} caracteres',
    maximo: 'Puede adjuntar hasta {n} documentos por mensaje.',
    tipoNoAdmitido: '«{nombre}» no se puede adjuntar: use PDF, DOCX, XLSX, texto o código.',
    grande: '«{nombre}» pesa demasiado: hasta {tamano}.',
    ayuda: 'Documentos: PDF, DOCX, XLSX, texto o código (hasta {n}), leídos en este equipo.',
    soltar: 'Suelte aquí sus imágenes o documentos',
    enviados: 'Documentos adjuntos',
    nubeTitulo: 'Enviar documentos a la nube',
    nubeUno: 'El contenido de «{nombre}» se enviará a {proveedor}.',
    nubeVarios: 'El contenido de estos documentos se enviará a {proveedor}:',
    nubeNota:
      'El texto se extrajo en este equipo. El proveedor lo recibirá y lo tratará según sus propias condiciones.',
    recordar: 'Recordar mi decisión en esta conversación',
    enviar: 'Enviar',
    cancelar: 'Cancelar',
    preguntaDocumento: 'Resume este documento.',
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · principal' : ''}`,
      pantallaAyuda:
        'Se graba el monitor completo, con todo lo que se vea en él. Con varios monitores, elija el que quiera por su miniatura.',
      ventanaAyuda:
        'Se graba solo la ventana elegida, sin el resto del escritorio. Para grabar un monitor entero, elija la opción de pantalla completa.',
      sinMiniatura: 'Sin vista previa',
    },
    captura: {
      seleccionar: 'Seleccionar',
      seleccionarAyuda:
        'Seleccionar: elija una anotación para moverla, cambiar su tamaño o borrarla',
      pincel: 'Pincel',
      pincelAyuda: 'Pincel: dibuje a mano alzada',
      resaltarZona: 'Resaltar zona',
      eliminar: 'Borrar la anotación elegida (Supr)',
      ayudaSeleccion: 'Arrastre para mover · asas para cambiar el tamaño · Supr para borrar',
    },
    wsl: {
      reqHyperV: 'Hyper-V (no hace falta para WSL 2)',
      reqHipervisor: 'Plataforma del hipervisor de Windows (no hace falta para WSL 2)',
      guiaTitulo: 'Primera instalación de WSL, paso a paso',
      guiaPaso1:
        'Marque «Subsistema de Windows para Linux» y «Plataforma de máquina virtual»: WSL 2 necesita las dos.',
      guiaPaso2:
        'Hyper-V y «Plataforma del hipervisor de Windows» no hacen falta para WSL 2: solo sirven para Docker con Hyper-V o para máquinas virtuales, y Windows Home no trae Hyper-V.',
      guiaPaso3: 'Pulse Aceptar y reinicie el equipo cuando Windows se lo pida.',
      guiaUac:
        'Al abrir esa ventana, Windows le pedirá permiso de administrador: es normal y lo gestiona Windows, no WolfCore Dev.',
    },
    apariencia: {
      forzarTitulo: 'Mostrar animaciones aunque Windows las tenga apagadas',
      forzarAyuda:
        'Por omisión se respeta a Windows: con los «Efectos de animación» desactivados (Accesibilidad › Efectos visuales), la animación de inicio es solo un fundido breve. Es habitual en equipos nuevos y por escritorio remoto o AnyDesk. Actívelo para ver la animación de inicio completa.',
    },
  },
  topologia: topologiaEs,
  q5b: q5bEs,
  q10: q10Es,
  q8: q8Es,
  q11: q11Es,
  qa022: { ...qa022Es, palabrasClave: { ...qa022Es.palabrasClave, ...p8Es.palabrasClave } },
  r11: r11Es,
  p8: p8Es,
  r17: r17Es,
  r18: r18Es,
  r19: r19Es,
  r22: r22Es,
  r23: r23Es,
  r24: r24Es,
  r25: r25Es,
  r26: r26Es,
  r27: r27Es,
  r28: r28Es,
  r29: r29Es,
  traslado: trasladoEs,
  p10: p10Es,
  p4voz: p4vozEs,
  p4: p4Es,
  p5: p5Es,
  p11a: p11aEs,
  p11d: p11dEs,
  r20: r20Es,
  r21: r21Es,
  p11c: p11cEs.ui,
  p2: p2Es,
  p3: p3Es,
  prepararIa: p6Es,
  p7: p7Es.ui,
  p11b: p11bEs,
  p11e: p11eEs,
  reporte: reporteEs,
  telegramPantalla: telegramPantallaEs,
  github: githubEs.ui,

  p12: p12Es,
};

export type Textos = typeof es;

/** Un nodo del diccionario con todo opcional: los idiomas sin traducción completa lo usan. */
export type ParcialProfundo<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly unknown[]
    ? T
    : T extends object
      ? { [K in keyof T]?: ParcialProfundo<T[K]> }
      : T;

/** Diccionario que puede dejar claves sin traducir: lo que falte sale en inglés (ver `index.ts`). */
export type TextosParciales = ParcialProfundo<Textos>;
