/** Textos de «Solucionar»: del hallazgo al arreglo, y del arreglo a comprobarlo (R27). */
export const r27Es = {
  solucionar: {
    solucionar: 'Solucionar',
    todo: (n: number): string => `Solucionar todo (${n})`,
    env: 'Abrir las variables (.env)',
    encargo: (x: string): string =>
      `Corrija estos problemas en el código del proyecto ${x}. Cambie solo lo necesario y diga qué cambió:`,
    encargoRecorrido: (x: string): string =>
      `El recorrido «${x}» falla en el sitio. Corrija el código del proyecto para que funcione:`,
    queHara: 'Abre «Editar con IA» con los archivos exactos: verá cada cambio antes de guardarlo.',
    claveLocal:
      'Ese archivo tiene una clave escrita, así que no se envía a internet. Elija un modelo de este equipo y pulse Enviar.',
    envNota:
      'Se añade .env a .gitignore. Si el .env ya se había subido al repositorio, quítelo con «git rm --cached .env» y cambie sus claves.',
    historial: 'Arreglos hechos desde aquí',
    historialNota: 'Revise otra vez para comprobar que ya no aparecen.',
    verCambios: 'Ver cambios',
    pendiente: (n: number): string => `${n} por decidir`,
    aplicado: 'Aplicado',
    resuelto: 'Comprobado: ya no aparece',
    sigue: 'Aplicado, pero sigue apareciendo',
    sinCambios: 'Sin cambios',
    volver: 'Volver a revisar',
    vieneDe: (x: string): string => `Arreglando: ${x}`,
    enCurso: 'Ya hay un cambio en marcha en este proyecto. Cuando termine, pulse Enviar.',
  },
  permiso: {
    titulo: 'WolfCore Dev necesita su permiso',
    motivos: {
      hosts:
        'Escribir los dominios de sus proyectos en el archivo hosts del equipo, para abrirlos por su nombre.',
      cortafuegos: 'Cambiar reglas del cortafuegos que dejaban entrar a programas de WolfCore Dev.',
      servicio: 'Detener un servicio del sistema.',
      proceso: 'Cerrar un proceso que está protegido por el sistema.',
      memoria: 'Vaciar la memoria que el sistema guarda en espera.',
      variables: 'Cambiar las variables de entorno de todo el equipo.',
      sistema: 'Instalar o activar un componente del sistema.',
      general: 'Hacer un cambio en el sistema que usted acaba de pedir.',
    },
    windows:
      'Al pulsar «Permitir», Windows abrirá su ventana de seguridad para confirmarlo. Allí verá el nombre «Windows PowerShell»: es la herramienta de Windows con la que WolfCore Dev hace el cambio, sin abrir ninguna consola. Pulse «Sí».',
    unix: 'Al pulsar «Permitir», el sistema abrirá su propia ventana y le pedirá la contraseña. WolfCore Dev nunca la ve.',
    permitir: 'Permitir',
  },
  comprobado: { resuelto: 'Comprobado: ya está resuelto', sigue: 'Comprobado: sigue igual' },
  editorIa: {
    ia: 'IA',
    mostrar: 'Mostrar el panel de IA',
    ocultar: 'Ocultar el panel de IA',
    cambios: 'Cambios de la IA',
    abrir: 'Abrir en el editor',
    sinGuardar: (x: string): string =>
      `Tiene cambios sin guardar en ${x}. La IA lee lo que está guardado: guárdelos antes de pedirle algo sobre ellos.`,
    pista:
      'La IA ve el archivo abierto. Seleccione unas líneas y pulse Ctrl+L para preguntar solo por ellas.',
  },
  conexion: {
    mejoraClasica:
      'Se agranda con el método clásico (Lanczos): nítido y dentro de su equipo, sin inventar detalle.',
    tipo: '¿A qué se conecta?',
    ssh: 'Linux o VPS (SSH)',
    rdp: 'Windows (escritorio)',
    buscar: 'Buscar servidor…',
    sinResultados: 'Ningún servidor coincide.',
    grupo: 'Grupo (opcional)',
    grupoEjemplo: 'Clientes, Producción…',
    guardarYRecordar: 'Guardar este servidor y recordar la contraseña (cifrada)',
    pantalla: 'Pantalla',
    pantallas: {
      completa: 'Pantalla completa',
      monitores: 'Todos los monitores',
      ventana: (x: string): string => `Ventana de ${x}`,
    },
    administrar: 'Entrar a la sesión de administración del servidor',
    rdpAyuda:
      'Se abre el Escritorio remoto de su sistema en su propia ventana, con el portapapeles compartido. En el servidor debe estar activado el Escritorio remoto.',
    abierto: {
      puesta: 'Escritorio remoto abierto: entra con su usuario y su contraseña.',
      sistema:
        'Escritorio remoto abierto: Windows usa la contraseña que usted ya tenía guardada para este servidor. Para cambiarla, abra el Administrador de credenciales de Windows.',
      pedira: 'Escritorio remoto abierto: escriba la contraseña en la ventana que apareció.',
    },
    faltan: 'Escriba el servidor y el usuario.',
    archivos: {
      motivoSinCarpeta: 'Abra una carpeta primero.',
      motivoSinNombre: 'Escriba un nombre.',
      motivoSinRuta: 'Escriba la dirección del recurso.',
      boton: 'Archivos',
      titulo: 'Archivos del servidor',
      carpeta: 'Carpeta del servidor',
      arriba: 'Carpeta superior',
      recargar: 'Volver a leer',
      nueva: 'Carpeta nueva',
      subir: 'Subir archivos',
      bajar: 'Bajar',
      renombrar: 'Cambiar nombre',
      nombre: 'Nombre',
      vacia: 'Esta carpeta está vacía.',
      leyendo: 'Leyendo la carpeta…',
      recortada: (x: number): string => `Hay más archivos: se muestran los primeros ${x}.`,
      subidos: (x: number): string => `Archivos subidos: ${x}`,
      existe: (x: string): string => `«${x}» ya está en el servidor. ¿Lo reemplaza?`,
      reemplazar: 'Reemplazar',
      omitir: 'Omitir',
      borrarTitulo: (x: string): string => `Borrar «${x}» del servidor`,
      borrarTexto:
        'Se borra del servidor y no se puede deshacer. Una carpeta solo se borra si está vacía.',
      dosPaneles: {
        paneles: 'Dos paneles',
        esteEquipo: 'Este equipo',
        servidor: 'Servidor',
        alServidor: 'Copiar al servidor',
        aqui: 'Copiar aquí',
        copiados: 'Copiados',
        elige: 'Elija archivos para copiar.',
        unidades: 'Unidades',
        aPapelera: 'Se envía a la papelera; puede recuperarlo desde ahí.',
        recursoRed: 'Recurso de red',
        quitar: 'Quitar',
        conectar: 'Conectar con Windows',
        smbPista:
          'Escriba la dirección del recurso; el sistema le pedirá su usuario. No active SMB1.',
      },
    },
  },
  google: {
    agendaVacia: 'Su agenda aún no tiene eventos propios que enviar.',
  },
};

/** Forma de los textos de «Solucionar»; los demás idiomas la cumplen. */
export type TextosR27 = typeof r27Es;
