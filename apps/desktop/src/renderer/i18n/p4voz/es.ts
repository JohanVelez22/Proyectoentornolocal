/**
 * P4a: la lista única de voces (IA › Voz y Herramientas › Texto a voz) y los proveedores de voz
 * (Azure AI Speech y ElevenLabs). Los demás idiomas siguen esta forma.
 */
export const p4vozEs = {
  lista: {
    titulo: 'Todas las voces',
    intro:
      'Una sola lista con las voces de este equipo y, si configura un proveedor, las de la nube. Filtre por proveedor, por idioma o por el lugar donde se genera el audio.',
    filtroProveedor: 'Proveedor',
    filtroIdioma: 'Idioma',
    filtroOrigen: 'Dónde se genera',
    todosProveedores: 'Todos los proveedores',
    todosIdiomas: 'Todos los idiomas',
    origenTodos: 'Este equipo y la nube',
    origenLocal: 'Solo en este equipo',
    origenNube: 'Solo en la nube',
    proveedores: {
      local: 'Voces naturales (Kokoro y Piper)',
      windows: 'Voces de Windows',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'Recomendada',
    recomendadaAyuda: 'La voz más natural que hay para este idioma.',
    variosIdiomas: 'Varios idiomas',
    generos: { f: 'Femenina', m: 'Masculina' },
    enEquipo: 'En este equipo',
    enNube: 'Nube',
    enNubeAyuda: 'El texto que se lee sale de este equipo hacia el proveedor.',
    escuchar: 'Escuchar',
    detener: 'Detener',
    usar: 'Usar',
    enUso: 'En uso',
    falta: {
      programa: 'Falta el programa de voz',
      descarga: 'Falta descargarla',
      configurar: 'Falta configurar {proveedor}',
    },
    descargar: 'Descargar',
    instalarPrograma: 'Instalar el programa',
    configurar: 'Configurar',
    vacia: 'Ninguna voz coincide con estos filtros.',
    mostrarMas: 'Mostrar {n} más',
    actualizar: 'Actualizar',
    errorNube: 'No se pudieron pedir las voces de {proveedor}: {motivo}',
    noSuena: 'No se pudo reproducir el audio.',
    sinVozLocal: {
      licencia:
        'No hay voz local de {idioma}: las que existen no tienen una licencia que permita el uso comercial. Use una voz de Windows o un proveedor de voz.',
      motor:
        'No hay voz local de {idioma}: el programa de voz todavía no lo pronuncia bien. Use una voz de Windows o un proveedor de voz.',
      ninguna:
        'Todavía no existe una voz local de {idioma} que se pueda ofrecer. Use una voz de Windows o un proveedor de voz.',
    },
    windowsNota:
      'Las voces de Windows ya están en el equipo: no se descarga nada y nada sale de él. Las voces naturales del Narrador no aparecen porque Windows no las ofrece a otras aplicaciones.',
  },
  proveedores: {
    titulo: 'Proveedores de voz',
    intro: 'Son opcionales. Sin configurar ninguno, todo se lee con voces de este equipo.',
    azureAyuda:
      'Use la región y una clave de su recurso de Azure AI Speech (por ejemplo, la región eastus).',
    elevenAyuda: 'Use una clave de API de su cuenta de ElevenLabs.',
    region: 'Región',
    clave: 'Clave',
    claveNueva: 'Pegue aquí la clave',
    claveGuardada: 'Guardada y cifrada. Escriba otra para cambiarla.',
    aviso:
      'Con una voz de {proveedor}, el texto que se lee se envía a {destino}. Las rutas y lo que parezca una clave no se envían. Puede tener coste en su cuenta.',
    acepto: 'Entiendo que el texto sale de este equipo',
    guardar: 'Guardar',
    quitar: 'Quitar',
    confirmarQuitar: '¿Quitar {proveedor} y borrar su clave de este equipo?',
    guardado: '{proveedor} quedó guardado.',
    quitado: '{proveedor} se quitó junto con su clave.',
    estado: {
      listo: 'Listo para usar',
      sinRegion: 'Falta la región',
      sinClave: 'Falta la clave',
      sinAceptar: 'Falta aceptar el aviso',
      sinConfigurar: 'Sin configurar',
    },
    motivo: {
      region: 'Escriba la región de su recurso.',
      regionForma: 'La región va en minúsculas y sin espacios, como eastus.',
      clave: 'Pegue la clave.',
      aviso: 'Marque la casilla del aviso.',
    },
  },
  grupos: { windows: 'Voces de Windows', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};

export type TextosP4Voz = typeof p4vozEs;
