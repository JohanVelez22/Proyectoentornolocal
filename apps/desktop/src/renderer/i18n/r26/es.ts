/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
export const r26Es = {
  recorridos: {
    paraguas: {
      titulo: 'Revisar proyecto',
      funcionamiento: 'Funcionamiento',
      seguridad: 'Seguridad',
    },
    titulo: 'Recorridos',
    intro:
      'Pruebas que recorren su sitio local como lo haría una persona: cada paso deja una captura y, si algo falla, le decimos en qué paso y cómo arreglarlo.',
    aviso:
      'Solo se ejecutan contra el sitio local del proyecto. Las credenciales de prueba se guardan cifradas aparte, nunca dentro del archivo del recorrido.',
    sinRecorridos: 'Este proyecto todavía no tiene recorridos.',
    sinRecorridosNota:
      'Cree uno o descríbaselo a la IA. Se guardan como archivos .md legibles dentro de .wolfcore/recorridos, para versionarlos con su proyecto.',
    paso: 'paso',
    pasos: 'pasos',
    noSePudoLeer: 'No se pudo leer este recorrido',
    correr: 'Correr',
    correrTodos: 'Correr todos',
    nuevo: 'Nuevo recorrido',
    generarIa: 'Generar con IA',
    probarIa: 'Probar con IA',
    ia: {
      describe: 'Describa en lenguaje natural el recorrido que quiere probar',
      marcador:
        'Por ejemplo: ir a /login, escribir el correo y la contraseña, pulsar «Entrar» y comprobar que aparece «Panel».',
      generar: 'Generar recorrido',
      generado: 'Recorrido generado. Revíselo y pruébelo.',
      errorGenerar: 'No se pudo generar un recorrido. Pruebe a describirlo con más detalle.',
      probar: 'Probar ahora',
      probado: 'Recorrido probado y guardado. Revíselo.',
      errorProbar: 'No se pudo completar la prueba. Pruebe a describirla con más detalle.',
      avisoNubePaginas: 'El contenido de sus páginas locales se enviará a {proveedor}. ¿Continuar?',
    },
    detener: 'Detener',
    borrar: 'Borrar',
    confirmarBorrar:
      '¿Borrar el recorrido «{nombre}»? También se borran sus credenciales de prueba.',
    noMientrasCorre: 'No se puede borrar mientras corre un recorrido.',
    corriendo: 'Reproduciendo «{nombre}»…',
    pasoActual: 'Paso {n}',
    exito: 'Todos los pasos pasaron.',
    falloEn: 'Falló en el paso {n}.',
    informeAgente: 'Hecho por «Probar con IA»',
    credenciales: {
      titulo: 'Credenciales de prueba del proyecto',
      descripcion:
        'Para que «Probar con IA» pueda iniciar sesión. Se guardan cifradas en su equipo; la IA solo las referencia por nombre, nunca ve su valor.',
      campo: 'Nombre (p. ej. usuario, clave)',
      valor: 'Valor',
      vacias: 'Sin credenciales de prueba todavía.',
    },
    rechazado: 'No se pudo correr: {motivo}',
    comoArreglar: 'Cómo arreglarlo',
    descripcionPaso: {
      ir: 'Ir a {ruta}',
      pulsar: 'Pulsar «{objetivo}»',
      escribir: 'Escribir en «{campo}»',
      escribirSecreto: 'Escribir una credencial de prueba en «{campo}»',
      verTexto: 'Comprobar que aparece «{texto}»',
      verEstado: 'Comprobar el código de respuesta {codigo}',
      esperar: 'Esperar {ms} ms',
    },
    evidenciaTitulo: 'Capturas',
    borrarCapturas: 'Borrar capturas',
    capturasBorradas: 'Capturas borradas.',
    copiarInforme: 'Copiar informe',
    informeCopiado: 'Informe copiado.',
    nombreNuevo: 'Recorrido nuevo',
    nuevoCreado: 'Recorrido creado. Edítelo en .wolfcore/recorridos para añadir pasos.',
    iaProximamente: 'La ayuda con IA para los recorridos llega en esta misma versión.',
  },
};

export type TextosR26 = typeof r26Es;
