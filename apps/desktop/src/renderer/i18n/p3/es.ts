/**
 * Textos de los asistentes paso a paso (ronda del 11 de diciembre, P3; es, forma de referencia):
 * el componente común `AsistentePasos` y las guías de WSL, Windows Sandbox, Oh My Posh y
 * Contenedores. Explicaciones cortas, en lenguaje llano y de «usted». Cada idioma tiene su archivo
 * hermano con la misma forma; el diccionario lo incorpora en `p3`.
 */
export const p3Es = {
  asistente: {
    pasoDe: (n: number, total: number) => `Paso ${n} de ${total}`,
    numero: (n: number) => `Paso ${n}: `,
    hechosDe: (n: number, total: number) => `${n} de ${total} pasos hechos`,
    completo: 'Todo listo',
    comprobar: 'Comprobar de nuevo',
    progreso: 'Avance de la guía',
    opcional: 'Opcional',
    estados: {
      pendiente: 'Pendiente',
      ahora: 'Ahora toca este',
      'en-curso': 'En curso',
      hecho: 'Hecho',
      error: 'Hay un problema',
      reinicio: 'Necesita reiniciar',
    },
    motivoBloqueado: (n: number, titulo: string) => `Antes complete el paso ${n}: ${titulo}.`,
    necesitaReinicio:
      'Reinicie el equipo para terminar este paso. Al volver, esta guía sigue donde la dejó.',
    anuncio: (n: number, titulo: string, estado: string) => `Paso ${n}, ${titulo}: ${estado}.`,
    siguiente: (n: number, titulo: string) => `Ahora toca el paso ${n}: ${titulo}.`,
  },
  wsl: {
    titulo: 'Guía para instalar WSL',
    activar: {
      titulo: 'Activar WSL en Windows',
      explicacion:
        'WSL es la parte de Windows que permite usar Linux sin salir de él. Se activa una sola vez y Windows le pedirá permiso de administrador.',
      hecho: 'WSL está activado en Windows.',
      requisitos: 'Lo que se comprobó en su equipo',
    },
    reiniciar: {
      titulo: 'Reiniciar el equipo',
      explicacion:
        'Windows termina de activar WSL al reiniciar. El equipo nunca se reinicia solo: usted decide cuándo.',
      hecho: 'No hace falta reiniciar: WSL ya responde.',
    },
    distro: {
      titulo: 'Instalar una distribución de Linux',
      explicacion:
        'Una distribución es el Linux que va a usar. Si no sabe cuál elegir, Ubuntu es la más habitual.',
      hecho: (distro: string) => `Instalada: ${distro}.`,
      accion: 'Instalar la distribución…',
      elija: 'Elija una distribución de la lista.',
    },
    usuario: {
      titulo: 'Crear su usuario de Linux',
      explicacion:
        'La primera vez que se abre, Linux le pide un nombre de usuario y una contraseña nuevos. No tienen que ser los de Windows.',
      hecho: (distro: string) => `${distro} ya tiene su usuario.`,
      abrir: (distro: string) => `Abrir ${distro} para crear el usuario`,
      pasos:
        'Se abrirá una terminal. Escriba un nombre de usuario en minúsculas, pulse Intro y escriba la contraseña dos veces: no se ve mientras la escribe, es normal. Después vuelva aquí y pulse «Comprobar de nuevo».',
      desconocido:
        'No se pudo comprobar si el usuario ya existe. Si al abrir la terminal no le pide crear uno, este paso ya está hecho.',
    },
    comprobar: {
      titulo: 'Comprobar que funciona',
      explicacion:
        'Abra una terminal de Linux para confirmar que responde. Desde aquí puede abrirla siempre que quiera.',
    },
  },
  sandbox: {
    titulo: 'Guía de Windows Sandbox',
    requisitos: {
      titulo: 'Comprobar su equipo',
      explicacion:
        'Windows Sandbox necesita Windows Pro, Enterprise o Education y la virtualización del procesador encendida.',
      hecho: 'Su equipo puede usar Windows Sandbox.',
      hechoProducto: (producto: string) => `${producto} puede usar Windows Sandbox.`,
    },
    activar: {
      titulo: 'Activar la característica',
      explicacion:
        'Viene incluida en su Windows, pero apagada. Se enciende una sola vez y Windows le pedirá permiso de administrador.',
      hecho: 'La característica está activada.',
      noActivable:
        'No se pudo confirmar que su edición de Windows incluya Windows Sandbox, así que no se ofrece activarlo desde aquí. Puede activarlo usted en «Características de Windows», marcando «Espacio aislado de Windows».',
    },
    reiniciar: {
      titulo: 'Reiniciar el equipo',
      explicacion:
        'Windows termina de instalar Windows Sandbox al reiniciar. El equipo nunca se reinicia solo: usted decide cuándo.',
      hecho: 'No hace falta reiniciar.',
    },
    abrir: {
      titulo: 'Abrir Windows Sandbox',
      explicacion:
        'Elija un Windows vacío o con una carpeta suya y ábralo. Al cerrarlo, todo lo que pasó dentro se borra.',
      hecho: 'Windows Sandbox está listo para abrirse.',
    },
  },
  ohMyPosh: {
    titulo: 'Guía para personalizar la terminal',
    politica: {
      titulo: 'Permitir que PowerShell cargue su perfil',
      explicacion:
        'El perfil es un archivo que PowerShell lee al abrirse; ahí se activa el tema. Windows viene configurado para no leerlo: hay que permitirlo una vez, solo para su usuario.',
      hecho: 'PowerShell ya puede cargar su perfil.',
      desconocido:
        'No se pudo leer esta configuración. Siga con los demás pasos; si al final no ve el tema, vuelva aquí.',
    },
    programa: {
      titulo: 'Instalar Oh My Posh',
      explicacion:
        'Es el programa que dibuja la línea de la terminal con colores e iconos. Se descarga de su página oficial y se comprueba antes de usarlo.',
    },
    fuente: {
      titulo: 'Instalar una fuente con iconos',
      explicacion:
        'Los iconos del tema necesitan una fuente de tipo «Nerd Font». Sin ella se ven cuadros en lugar de iconos.',
    },
    perfil: {
      titulo: 'Elegir un tema y aplicarlo',
      explicacion:
        'Elija un tema y vea antes el cambio exacto que se escribirá en su perfil. Se guarda una copia por si quiere volver atrás.',
      hecho: (tema: string) => `Tema aplicado en su perfil: ${tema}.`,
    },
    resultado: {
      titulo: 'Ver el resultado',
      explicacion:
        'Abra una terminal nueva para ver el tema. Aquí también puede ajustar los colores y la letra.',
      hecho: 'Todo está aplicado: abra una terminal nueva para verlo.',
    },
  },
  contenedores: {
    titulo: 'Guía para empezar con contenedores',
    abrirGuia: 'Guía de instalación',
    cerrarGuia: 'Ocultar la guía',
    motor: {
      titulo: 'Elegir el motor',
      explicacion:
        'El motor es el programa que crea los contenedores y los hace funcionar. Solo hace falta uno.',
      podmanTexto:
        'Gratuito y de código abierto, también en empresas. Es ligero y no deja un programa siempre en marcha.',
      dockerTexto:
        'El más conocido, con su propia ventana de control. Es gratuito para uso personal; las empresas grandes necesitan una licencia de pago.',
      recomendado: 'Recomendado',
      yaInstalado: 'Ya instalado',
      recomendacionPodman: 'Si no tiene Docker Desktop, le recomendamos Podman.',
      recomendacionDocker: 'Ya tiene Docker Desktop: lo más sencillo es seguir con él.',
      hecho: (motor: string) => `Motor elegido: ${motor}.`,
      elegir: (motor: string) => `Usar ${motor}`,
    },
    instalar: {
      titulo: (motor: string) => `Instalar ${motor}`,
      tituloSinMotor: 'Instalar el motor',
      explicacion:
        'Se instala con winget, el instalador oficial de Windows, que comprueba la huella SHA-256 de la descarga antes de ejecutarla. Windows le pedirá permiso de administrador.',
      hecho: (motor: string) => `${motor} está instalado.`,
      hechoVersion: (motor: string, version: string) => `${motor} ${version} está instalado.`,
      accion: (motor: string) => `Instalar ${motor}`,
      despues:
        'Al terminar, pulse «Comprobar de nuevo». Si sigue sin aparecer, cierre WolfCore Dev y vuelva a abrirlo.',
      paginaOficial: 'Abrir la página oficial',
    },
    maquina: {
      titulo: 'Crear la primera máquina',
      tituloDocker: 'Encender Docker Desktop',
      explicacion:
        'En Windows, los contenedores son programas de Linux. Podman los hace funcionar dentro de una «máquina»: un Linux pequeño que vive en su equipo. Se crea una sola vez y descarga alrededor de 1 GB.',
      explicacionDocker:
        'Abra Docker Desktop desde el menú Inicio y espere a que diga que está en marcha. La primera vez le pedirá aceptar sus condiciones. Después pulse «Comprobar de nuevo».',
      hecho: 'La máquina de Podman está encendida.',
      hechoDocker: 'Docker Desktop está en marcha.',
    },
    prueba: {
      titulo: 'Probar con un contenedor',
      explicacion:
        'Se descarga un contenedor de prueba muy pequeño que saluda y se borra solo. Si responde, todo funciona.',
      accion: 'Ejecutar el contenedor de prueba',
      repetir: 'Repetir la prueba',
      confirmarTitulo: '¿Ejecutar el contenedor de prueba?',
      confirmar: (imagen: string) =>
        `Se descargará la imagen oficial «${imagen}» y se ejecutará una vez. El contenedor se borra solo al terminar; la imagen queda en su equipo y ocupa muy poco.`,
      hecho: 'El contenedor de prueba respondió: todo funciona.',
      salida: 'Esto dijo el contenedor:',
      fallo:
        'El contenedor de prueba no pudo ejecutarse. Compruebe su conexión a internet y vuelva a intentarlo.',
      comando: 'Orden equivalente, por si prefiere ejecutarla usted:',
    },
  },
};

export type TextosP3 = typeof p3Es;
