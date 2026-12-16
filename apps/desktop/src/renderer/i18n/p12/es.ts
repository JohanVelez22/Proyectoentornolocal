/**
 * Textos del pulido de la 0.3.0 (es, forma de referencia): la confianza del proyecto con el
 * nombre EXACTO del botón «Confiar en este proyecto» (`p11c.confianza.confiar`), «Volver al
 * aspecto anterior» del tema en WSL y el eco local de Telnet. Cada idioma tiene su archivo
 * hermano con la misma forma; una prueba comprueba que cada mensaje nombra el botón tal cual.
 */
export const p12Es = {
  codigos: {
    'bd.env_no_confiado':
      'Para que WolfCore Dev pueda cambiar el .env, use antes «Confiar en este proyecto» en la tarjeta del proyecto. Si lo prefiere, cambie el puerto a mano.',
    'tuneles.sitio_no_confiable':
      '{dominio} no es de confianza todavía: use «Confiar en este proyecto» en la tarjeta del proyecto antes de publicarlo.',
    'proyectos.no_confiado':
      'Use «Confiar en este proyecto» en la tarjeta del proyecto para ejecutar la receta.',
    'reverb.no_confiado':
      'Use «Confiar en este proyecto» en la tarjeta del proyecto para encender Reverb.',
    'tareas.sitio_no_confiado':
      'Use «Confiar en este proyecto» en la tarjeta del proyecto para ejecutar sus tareas.',
    'tareas.receta_cambio':
      'La receta del proyecto cambió desde que confió en él: revísela y vuelva a usar «Confiar en este proyecto».',
    'git.config_no_confiable':
      'El repositorio trae configuración propia ({clave}) que puede ejecutar programas en este equipo. Si confía en él, use «Confiar en este proyecto» en la tarjeta del proyecto.',
  },
  confianza: {
    tareaNoConfiado:
      'El proyecto no está marcado como de confianza: use «Confiar en este proyecto» para que corra.',
    tunel:
      'Este proyecto no es de confianza: use «Confiar en este proyecto» en su tarjeta para poder publicarlo.',
    pruebas: 'Este proyecto no es de confianza: sus pruebas no se ejecutan hasta que confíe en él.',
    casilla: 'Confiar en este proyecto: ejecutar sus pasos de instalación',
    asistente:
      'Revise la receta y marque «Confiar en este proyecto» en el asistente para poder ejecutarla.',
    importados:
      'Ningún sitio importado ejecuta recetas hasta que usted use «Confiar en este proyecto» en su tarjeta.',
  },
  wsl: {
    intro:
      'Instale Oh My Zsh u Oh My Bash dentro de una distribución de WSL y elija su tema. Solo se escribe un bloque marcado en su .zshrc o .bashrc, con vista previa y copia con fecha. Si no le gusta, «Volver al aspecto anterior» lo deja como estaba.',
    volver: 'Volver al aspecto anterior',
    volverTema: 'Volverá el tema «{tema}», el que tenía antes del último cambio.',
    volverSinTema:
      'Se quitará el tema que puso WolfCore Dev y la terminal quedará con el aspecto que tenía antes.',
    volverConserva:
      'Solo cambia el bloque marcado de WolfCore Dev: lo que usted haya escrito después en el archivo se conserva.',
    volverHecho: 'Listo: la terminal vuelve al aspecto anterior.',
    volverPista: 'Si no le gusta el cambio, use «Volver al aspecto anterior».',
  },
  telnet: {
    ecoLocal:
      'Este servidor no devuelve lo que usted escribe, así que WolfCore Dev lo muestra en pantalla. Atención: si le pide una contraseña, también se verá mientras la escribe.',
  },
};
