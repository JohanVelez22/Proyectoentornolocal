import { r21Es } from '../r21/es';

/**
 * Textos de la ronda de QA 0.2.2 (es, forma de referencia): soltar archivos en una herramienta,
 * palabras clave del buscador, avisos del Analizador de URL, motivos de la fortaleza de una
 * contraseña y los demás arreglos del informe. Cada idioma tiene su archivo hermano con la misma
 * forma; el diccionario lo incorpora en `qa022`.
 */
export const qa022Es = {
  soltar: {
    enHerramienta: 'Suelte para usarlo en «{nombre}»',
    noAdmite: '«{nombre}» no admite archivos soltados. Use su botón para elegir el archivo.',
  },
  vozATexto: {
    cargando: 'Comprobando el programa y los modelos instalados…',
    falloEstado: 'No se pudo comprobar qué hay instalado.',
  },
  listaComas: {
    escaparSinComillas:
      'Solo se aplica cuando el resultado lleva comillas. Elíjalas en el desplegable de comillas.',
  },
  palabrasClave: {
    editorPdf:
      'unir juntar combinar dividir separar girar rotar firmar firma anotar subrayar páginas',
    conversor: 'convertir pasar transformar unir dividir girar word excel documento hoja',
    captura: 'grabar grabación pantalla vídeo video capturar pantallazo recortar',
    cripto: 'cifrar codificar decodificar resumen hash identificador token',
    infoArchivo: 'suma comprobar verificar tamaño tipo propiedades hash',
    contrasenas: 'generar clave contraseña segura fortaleza aleatoria',
    miRed: 'red velocidad equipos dispositivos conexión router',
    puertos: 'puerto ocupado proceso matar cerrar finalizar escucha',
    imagenes:
      'imagen foto redimensionar escalar comprimir reducir convertir icono favicon vectorizar mejorar',
    comprimir: 'comprimir empaquetar reducir optimizar adjuntar',
    descomprimir: 'extraer descomprimir desempaquetar abrir comprimido',
    vozATexto: 'transcribir transcripción dictar audio grabación subtítulos',
    textoAVoz: 'leer en voz alta narrar hablar locución audio',
    imagenATexto: 'reconocer texto escanear extraer leer foto documento',
    buscar: 'buscar encontrar reemplazar sustituir texto archivos',
    diff: 'comparar diferencias cambios versiones',
    qr: 'código generar enlace escanear móvil',
    entorno: 'variables de entorno ruta versiones instaladas',
    limpiezaDisco: 'liberar espacio borrar temporales basura caché',
    usoDisco: 'espacio ocupado carpetas grandes qué ocupa',
    tiempo: 'fecha hora marca de tiempo convertir zona horaria',
    agenda: 'calendario eventos recordatorio cita reunión tareas',
    terminalRemota: 'servidor conectar remoto consola',
    compartir: 'compartir enviar enlace público pasar archivos',
    editor: 'editar abrir archivo texto código',
    grabadorTerminal: r21Es.terminal.claves,
    grabadorVoz: r21Es.voz.claves,
  },
  servicios: {
    integrado: 'incluido en WolfCore Dev',
    nadaEncendido: 'No hay ningún servicio ni túnel encendido.',
  },
  fortaleza: {
    porQue: 'Por qué',
    comoMejorar: 'Cómo mejorarla',
    tiempo: 'Tiempo estimado para descifrarla si se filtra una base de datos con ella: {tiempo}.',
    menosDeUnSegundo: 'menos de un segundo',
    siglos: 'siglos',
  },
  analizadorUrl: {
    dominioReal: 'Dominio real',
    avisoImitacion: 'Cuidado: el dominio real es {dominio}, pero parece imitar a {marca}.',
    motivos: {
      marcaEnSubdominio: 'El nombre de la marca va delante, como subdominio de otro dominio.',
      cifrasPorLetras: 'Usa cifras en lugar de letras (1 por l, 0 por o…).',
      marcaEnOtroDominio: 'El dominio mezcla la marca con otras palabras y no es el oficial.',
    },
    avisoTld:
      'El dominio termina en .{tld}, una terminación muy usada en enlaces engañosos. Compruebe que es quien dice ser.',
  },
  descomprimir: {
    archivos: {
      one: '{n} archivo',
      few: '{n} archivos',
      many: '{n} archivos',
      other: '{n} archivos',
    },
    carpetas: {
      one: '{n} carpeta',
      few: '{n} carpetas',
      many: '{n} carpetas',
      other: '{n} carpetas',
    },
    resumen: '{archivos} y {carpetas}',
    cancelado: 'Cancelado. Lo ya extraído quedó en {ruta} ({archivos}, {bytes}).',
    listo: 'Extraído en {ruta}: {archivos} ({bytes}).',
  },
  inicio: {
    ningunServicio: 'Ningún servicio instalado · Instalar uno',
  },
  areaJuego: {
    cargarEjemplo: 'Cargar un ejemplo',
    elijaUno: 'Elija uno…',
    instaleRuntime: 'Instale {lenguaje} en Servicios › Versiones para poder ejecutar.',
  },
  websocket: {
    noConecta:
      'No se pudo conectar. Revise la dirección, el puerto y que el servidor esté encendido (código {codigo}).',
    perdida:
      'Se perdió la conexión sin un cierre limpio. Revise que el servidor siga encendido (código {codigo}).',
  },
  cripto: {
    ayudaHash:
      'Un hash es una huella del texto: siempre la misma para el mismo texto y no permite recuperarlo. Sirve para comprobar que un archivo o un dato no cambió.',
    ayudaBcrypt:
      'bcrypt es el hash para guardar contraseñas: es lento a propósito y cada vez sale distinto. El coste fija cuánto tarda (10–12 es lo habitual).',
    ayudaCodificar:
      'Base64 y la codificación de URL cambian la forma de escribir un texto, no lo protegen: cualquiera puede deshacerlas.',
    ayudaGenerar:
      'Identificadores únicos (UUID) para bases de datos y pruebas, y una contraseña rápida al azar.',
    ayudaJwt:
      'Un JWT es un pase firmado que usan muchas API. Aquí se lee su contenido; la firma no se comprueba.',
    masContrasenas: '¿Necesita medir la fortaleza o más opciones?',
    abrirContrasenas: 'Abrir Contraseñas',
  },
  ocr: {
    sinImagen: 'Elija, pegue o suelte una imagen primero.',
    sinIdiomaElegido: 'Marque al menos un idioma para leer.',
    masIdiomas: 'Más idiomas…',
  },
  idioma: {
    parcialDetalle: 'Aprox. {porcentaje} traducido; lo que falte se muestra en inglés.',
  },
  versiones: {
    finProximo: 'Fin de soporte {cuando}',
    noRecomendada:
      'Esta serie deja de recibir parches de seguridad pronto: no se recomienda para proyectos nuevos.',
  },
  agentes: {
    detalles: 'Detalles',
    programa: 'Programa',
    configuracion: 'Archivo de configuración',
  },
  diff: {
    marcadorOriginal: 'Pegue aquí el texto original…',
    marcadorModificado: 'Pegue aquí la versión modificada…',
  },
  clienteHttp: {
    escribaUrl: 'Escriba una URL para enviar la petición.',
  },
};

export type TextosQa022 = typeof qa022Es;
