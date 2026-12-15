/**
 * Textos de la ronda de refuerzos de seguridad (es, forma de referencia): errores con código
 * (`codigos`) y avisos de la interfaz (`ui`). Cada idioma tiene su archivo hermano con la misma
 * forma; el diccionario incorpora `codigos` en `errores.codigos` y `ui` en `p11c`.
 */
export const p11cEs = {
  codigos: {
    'bd.respaldo_peligroso':
      'El respaldo trae instrucciones que un respaldo no necesita y que pueden leer o escribir archivos o ejecutar programas en este equipo ({motivo}). No se restauró nada.',
    'git.config_no_confiable':
      'El repositorio trae configuración propia ({clave}) que puede ejecutar programas en este equipo. Si confía en él, marque «Confío en este repositorio» en el proyecto.',
    'sitios.carpeta_no_apta':
      'La carpeta tiene un carácter ({caracter}) que los servidores web no admiten en una ruta. Use una carpeta sin $ " ; { }.',
    'proyectos.programa_no_encontrado':
      'No se encontró el programa «{nombre}» en el PATH. Instálelo o escriba su ruta completa en el comando.',
  },
  ui: {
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
      copiarAyuda:
        'Copia la orden para registrar el servidor en Claude Code. No lleva el token: el agente lo recibe al abrirlo desde WolfCore Dev.',
      tokenCambia:
        'El token cambia cada vez que el servidor arranca. Un agente abierto antes deja de conectar: vuelva a abrirlo desde WolfCore Dev o reconéctelo.',
      reconectar: 'Reconectar asistentes',
      regenerado: 'Token regenerado. Vuelva a abrir sus agentes desde WolfCore Dev.',
    },
  },
};

type Forma<T> = { [K in keyof T]: T[K] extends string ? string : Forma<T[K]> };
export type TextosP11c = Forma<typeof p11cEs>;
