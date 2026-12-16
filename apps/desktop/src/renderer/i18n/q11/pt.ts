import type { TextosQ11 } from './es';

/** Ronda Q11 (pt): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11Pt: TextosQ11 = {
  hablar: {
    boton: 'Falar',
    abrir: 'Conversar por voz',
    parar: 'Parar',
    pararAyuda: 'Encerrar a conversa por voz (Esc)',
    region: 'Conversa por voz',
    estados: {
      escuchando: 'Ouvindo…',
      transcribiendo: 'Transcrevendo…',
      pensando: 'Pensando…',
      hablando: 'Falando…',
    },
    pistas: {
      escuchando: 'Fale quando quiser; ao parar de falar, é enviado.',
      transcribiendo: 'Convertendo sua voz em texto.',
      pensando: 'Preparando a resposta. Fale para interromper.',
      hablando: 'Fale para interromper.',
    },
    manosLibres: 'Mãos livres',
    manosLibresAyuda: 'Ao terminar a resposta, volta a ouvir sozinho.',
    nivel: 'Nível do microfone',
    noEntendido: 'Não entendi. Pode repetir.',
    detenido: {
      silencio: 'Não ouvi nada por um tempo e parei de ouvir.',
      microfono:
        'Não foi possível usar o microfone. Verifique se está conectado e se o Windows permite usá-lo.',
      pausa: 'Veja o aviso na tela e pressione Falar de novo.',
      error: 'A conversa por voz parou por causa de um erro.',
    },
    sinTranscripcionTitulo: 'Falta a voz para texto',
    sinTranscripcionTexto:
      'Para falar com o assistente é preciso converter sua voz em texto. Configure em IA › Voz; com um modelo local funciona sem internet.',
    configurar: 'Configurar voz para texto',
    vozSistema:
      'Responde com a voz do sistema. Para uma voz mais natural, escolha uma voz neural em IA › Voz.',
    soloTexto: 'Este computador não tem voz para ler em voz alta: a resposta aparecerá só na tela.',
    cerrar: 'Fechar',
  },
  chat: {
    fueraDeNormas:
      'Esta pergunta está fora das regras do Chat. Para ajuda com o WolfCore Dev, pergunte ao Zen-Pas.',
    abrirZenPas: 'Abrir o Zen-Pas',
    guardarArchivo: 'Salvar como arquivo',
    guardarArchivoAyuda: 'Salvar este código em um arquivo do seu computador',
    archivoGuardado: 'Arquivo salvo.',
    pegarAyuda: 'Cole capturas com Ctrl+V ou arraste arquivos para a conversa.',
  },
};
