import type { TextosP4Voz } from './es';

/** P4a (en). Misma forma que `es.ts`. */
export const p4vozEn: TextosP4Voz = {
  lista: {
    titulo: 'All voices',
    intro:
      'One list with the voices on this computer and, if you set up a provider, the cloud ones. Filter by provider, language or where the audio is generated.',
    filtroProveedor: 'Provider',
    filtroIdioma: 'Language',
    filtroOrigen: 'Where it is generated',
    todosProveedores: 'All providers',
    todosIdiomas: 'All languages',
    origenTodos: 'This computer and the cloud',
    origenLocal: 'Only on this computer',
    origenNube: 'Only in the cloud',
    proveedores: {
      local: 'Natural voices (Kokoro and Piper)',
      windows: 'Windows voices',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'Recommended',
    recomendadaAyuda: 'The most natural voice available for this language.',
    variosIdiomas: 'Several languages',
    generos: { f: 'Female', m: 'Male' },
    enEquipo: 'On this computer',
    enNube: 'Cloud',
    enNubeAyuda: 'The text that is read leaves this computer and goes to the provider.',
    escuchar: 'Listen',
    detener: 'Stop',
    usar: 'Use',
    enUso: 'In use',
    falta: {
      programa: 'The voice program is missing',
      descarga: 'Not downloaded yet',
      configurar: '{proveedor} is not set up',
    },
    descargar: 'Download',
    instalarPrograma: 'Install the program',
    configurar: 'Set up',
    vacia: 'No voice matches these filters.',
    mostrarMas: 'Show {n} more',
    actualizar: 'Refresh',
    errorNube: 'Could not get the voices from {proveedor}: {motivo}',
    noSuena: 'The audio could not be played.',
    sinVozLocal: {
      licencia:
        'There is no local voice for {idioma}: the existing ones do not have a license that allows commercial use. Use a Windows voice or a voice provider.',
      motor:
        'There is no local voice for {idioma}: the voice program does not pronounce it well yet. Use a Windows voice or a voice provider.',
      ninguna:
        'There is no local voice for {idioma} that can be offered yet. Use a Windows voice or a voice provider.',
    },
    windowsNota:
      'Windows voices are already on the computer: nothing is downloaded and nothing leaves it. Narrator natural voices are not listed because Windows does not offer them to other apps.',
  },
  proveedores: {
    titulo: 'Voice providers',
    intro: 'They are optional. With none set up, everything is read with voices on this computer.',
    azureAyuda:
      'Use the region and a key from your Azure AI Speech resource (for example, the eastus region).',
    elevenAyuda: 'Use an API key from your ElevenLabs account.',
    region: 'Region',
    clave: 'Key',
    claveNueva: 'Paste the key here',
    claveGuardada: 'Saved and encrypted. Type another one to change it.',
    aviso:
      'With a {proveedor} voice, the text that is read is sent to {destino}. Paths and anything that looks like a key are not sent. It may have a cost on your account.',
    acepto: 'I understand that the text leaves this computer',
    guardar: 'Save',
    quitar: 'Remove',
    confirmarQuitar: 'Remove {proveedor} and delete its key from this computer?',
    guardado: '{proveedor} was saved.',
    quitado: '{proveedor} was removed along with its key.',
    estado: {
      listo: 'Ready to use',
      sinRegion: 'The region is missing',
      sinClave: 'The key is missing',
      sinAceptar: 'The notice has not been accepted',
      sinConfigurar: 'Not set up',
    },
    motivo: {
      region: 'Type the region of your resource.',
      regionForma: 'The region is lowercase with no spaces, like eastus.',
      clave: 'Paste the key.',
      aviso: 'Tick the notice checkbox.',
    },
  },
  grupos: { windows: 'Windows voices', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};
