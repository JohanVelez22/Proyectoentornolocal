import type { TextosP4Voz } from './es';

/** P4a (pt). Misma forma que `es.ts`. */
export const p4vozPt: TextosP4Voz = {
  lista: {
    titulo: 'Todas as vozes',
    intro:
      'Uma única lista com as vozes deste computador e, se configurar um provedor, as da nuvem. Filtre por provedor, por idioma ou pelo local onde o áudio é gerado.',
    filtroProveedor: 'Provedor',
    filtroIdioma: 'Idioma',
    filtroOrigen: 'Onde é gerado',
    todosProveedores: 'Todos os provedores',
    todosIdiomas: 'Todos os idiomas',
    origenTodos: 'Este computador e a nuvem',
    origenLocal: 'Apenas neste computador',
    origenNube: 'Apenas na nuvem',
    proveedores: {
      local: 'Vozes naturais (Kokoro e Piper)',
      windows: 'Vozes do Windows',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'Recomendada',
    recomendadaAyuda: 'A voz mais natural que existe para este idioma.',
    variosIdiomas: 'Vários idiomas',
    generos: { f: 'Feminina', m: 'Masculina' },
    enEquipo: 'Neste computador',
    enNube: 'Nuvem',
    enNubeAyuda: 'O texto lido sai deste computador para o provedor.',
    escuchar: 'Ouvir',
    detener: 'Parar',
    usar: 'Usar',
    enUso: 'Em uso',
    falta: {
      programa: 'Falta o programa de voz',
      descarga: 'Falta baixá-la',
      configurar: 'Falta configurar {proveedor}',
    },
    descargar: 'Baixar',
    instalarPrograma: 'Instalar o programa',
    configurar: 'Configurar',
    vacia: 'Nenhuma voz corresponde a estes filtros.',
    mostrarMas: 'Mostrar mais {n}',
    actualizar: 'Atualizar',
    errorNube: 'Não foi possível pedir as vozes de {proveedor}: {motivo}',
    noSuena: 'Não foi possível reproduzir o áudio.',
    sinVozLocal: {
      licencia:
        'Não há voz local de {idioma}: as que existem não têm uma licença que permita o uso comercial. Use uma voz do Windows ou um provedor de voz.',
      motor:
        'Não há voz local de {idioma}: o programa de voz ainda não o pronuncia bem. Use uma voz do Windows ou um provedor de voz.',
      ninguna:
        'Ainda não existe uma voz local de {idioma} que possa ser oferecida. Use uma voz do Windows ou um provedor de voz.',
    },
    windowsNota:
      'As vozes do Windows já estão no computador: nada é baixado e nada sai dele. As vozes naturais do Narrador não aparecem porque o Windows não as oferece a outros aplicativos.',
  },
  proveedores: {
    titulo: 'Provedores de voz',
    intro: 'São opcionais. Sem configurar nenhum, tudo é lido com vozes deste computador.',
    azureAyuda:
      'Use a região e uma chave do seu recurso do Azure AI Speech (por exemplo, a região eastus).',
    elevenAyuda: 'Use uma chave de API da sua conta do ElevenLabs.',
    region: 'Região',
    clave: 'Chave',
    claveNueva: 'Cole a chave aqui',
    claveGuardada: 'Salva e criptografada. Digite outra para trocá-la.',
    aviso:
      'Com uma voz de {proveedor}, o texto lido é enviado para {destino}. Os caminhos e o que parecer uma chave não são enviados. Pode ter custo na sua conta.',
    acepto: 'Entendo que o texto sai deste computador',
    guardar: 'Salvar',
    quitar: 'Remover',
    confirmarQuitar: 'Remover {proveedor} e apagar a chave deste computador?',
    guardado: '{proveedor} foi salvo.',
    quitado: '{proveedor} foi removido junto com a chave.',
    estado: {
      listo: 'Pronto para usar',
      sinRegion: 'Falta a região',
      sinClave: 'Falta a chave',
      sinAceptar: 'Falta aceitar o aviso',
      sinConfigurar: 'Sem configurar',
    },
    motivo: {
      region: 'Digite a região do seu recurso.',
      regionForma: 'A região vai em minúsculas e sem espaços, como eastus.',
      clave: 'Cole a chave.',
      aviso: 'Marque a caixa do aviso.',
    },
  },
  grupos: { windows: 'Vozes do Windows', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};
