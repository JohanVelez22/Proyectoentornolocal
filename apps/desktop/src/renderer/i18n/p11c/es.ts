import { p12Es } from '../p12/es';
/**
 * Textos de la ronda de refuerzos de seguridad (es, forma de referencia): errores con código
 * (`codigos`) y avisos de la interfaz (`ui`). Cada idioma tiene su archivo hermano con la misma
 * forma; el diccionario incorpora `codigos` en `errores.codigos` y `ui` en `p11c`.
 */
export const p11cEs = {
  codigos: {
    'git.submodulos_no_confiable':
      'El repositorio tiene submódulos, que traen su propia configuración y pueden ejecutar programas en este equipo. Esta operación no se ejecuta en un proyecto no confiado: si conoce su origen, use «Confiar en este proyecto».',
    'bd.respaldo_peligroso':
      'El respaldo trae instrucciones que un respaldo no necesita y que pueden leer o escribir archivos o ejecutar programas en este equipo ({motivo}). No se restauró nada.',
    'git.config_no_confiable': p12Es.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      'La carpeta tiene un carácter ({caracter}) que los servidores web no admiten en una ruta. Use una carpeta sin $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'No se encontró el programa «{nombre}» en el PATH. Instálelo o escriba su ruta completa en el comando.',
  },
  ui: {
    portable: {
      avisoHistorial:
        'Viaja el historial completo de git: todo lo que alguna vez se confirmó, también lo que se borró después. Revise que no haya claves en commits antiguos antes de compartir el archivo.',
      avisoPlantillaEnv:
        '{archivos} viaja tal cual, sin cifrar: compruebe que solo tenga valores de ejemplo y ninguna clave real.',
    },
    confianza: {
      gitApagado:
        'Proyecto no confiado: los hooks y filtros de git de este repositorio están apagados.',
      remotoApagado:
        'Proyecto no confiado: WolfCore Dev no consulta su remoto por cuenta propia, así que aquí no aparecen novedades.',
      confiar: 'Confiar en este proyecto',
      titulo: '¿Confiar en este proyecto?',
      texto:
        'Al confiar, git ejecutará los hooks y filtros que define este repositorio, y WolfCore Dev podrá consultar su remoto y ejecutar su receta. Hágalo solo si conoce el origen del código.',
      hecho: 'Proyecto marcado como de confianza.',
    },
    correo: {
      reintentar: 'Reintentar',
      reanudado: 'Avisos por correo reanudados: el próximo aviso se enviará.',
    },
    respaldo: {
      incompleta: 'Incompleta',
      tituloNube: 'El respaldo se guardó, pero está incompleto',
      tituloCopia: 'La última copia está incompleta',
      intro: 'No entró todo lo que se pidió. Las copias completas anteriores no se borraron.',
      mas: 'Y {n} más.',
      instanciaNoIncluida:
        'No se incluyeron las bases de {instancia}: la instancia está apagada o no responde.',
    },
    mcp: {
      sinPreguntar: 'Permitir sin preguntar',
      sinPreguntarAyuda:
        'Apagado, WolfCore Dev le pide confirmación cada vez que un asistente quiere apagar un servicio, cerrar un túnel, traer cambios de git o crear un evento en su agenda. Si ya lo tenía activado, ahora también vale para crear eventos. Actívelo solo si confía en los asistentes que tiene conectados. Borrar, restaurar, publicar y ejecutar recetas siempre piden confirmación.',
      avisoAgenda:
        'Los asistentes conectados pueden leer su agenda, también los eventos que trae de Google Calendar. Conecte solo asistentes en los que confíe.',
      campoServicio: 'Servicio',
      notaModo:
        'Por omisión, cada asistente se conecta por «wolf mcp»: su archivo solo lleva el comando que lo lanza, sin token, y la conexión sigue valiendo aunque WolfCore Dev se reinicie. Uno conectado por HTTP solo funciona si se abre desde WolfCore Dev (IA › Agentes).',
      antiguo: 'Conectado por HTTP: deja de valer cada vez que WolfCore Dev se reinicia.',
      cambiarPuente: 'Cambiar a wolf mcp',
      conectarHttp: 'Conectar por HTTP',
      copiarAyudaPuente:
        'Copia la orden que registra el servidor en Claude Code por «wolf mcp»: no lleva token y sigue valiendo aunque WolfCore Dev se reinicie. Incluye la alternativa por HTTP: su orden vale en PowerShell y bash; en cmd use el bloque JSON.',
      tokenCambiaPuente:
        'El token cambia cada vez que el servidor arranca. Los asistentes conectados por «wolf mcp» no lo notan; uno conectado por HTTP deja de conectar: cámbielo en Conectar asistentes.',
      reconectar: 'Reconectar asistentes',
      regenerado: 'Token regenerado. Vuelva a abrir sus agentes desde WolfCore Dev.',
    },
  },
};

type Forma<T> = { [K in keyof T]: T[K] extends string ? string : Forma<T[K]> };
export type TextosP11c = Forma<typeof p11cEs>;
