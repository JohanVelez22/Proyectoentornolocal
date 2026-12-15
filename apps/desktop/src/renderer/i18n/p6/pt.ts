import type { TextosP6 } from './es';

/** «Preparar a IA local», P6 (pt). Mesma forma que `es.ts`. */
export const p6Pt: TextosP6 = {
  titulo: 'Preparar a IA local',
  intro:
    'O Zen-Pas e o Chat podem responder a partir do seu computador, sem enviar nada para a internet. Este guia instala o Ollama, descarrega os modelos adequados ao seu computador e deixa-os prontos. Nada é descarregado até que o peça.',
  abrir: 'Preparar a IA local',
  abrirDetalle:
    'Um guia de seis passos: instalar o Ollama, escolher modelos de acordo com o seu computador e testá-los.',
  ahoraNo: 'Agora não',
  ahoraNoDetalle: 'Pode voltar a este guia quando quiser em IA › Modelos locais.',
  terminar: 'Terminar',
  cargando: 'A ler o seu computador…',
  errorLeer: 'Não foi possível ler o seu computador. Prima «Verificar de novo».',
  completo:
    'A IA local está pronta. O Zen-Pas e o Chat já podem responder sem sair do seu computador.',
  instalar: {
    titulo: 'Instalar o Ollama',
    explicacion:
      'O Ollama é o programa gratuito que faz funcionar os modelos no seu computador. Fica guardado na pasta do WolfCore Dev e não altera mais nada.',
    hecho: (version: string) => `Ollama ${version} instalado`,
    hechoSinVersion: 'Ollama instalado',
    hechoExterno: 'É usado o Ollama que já tem no seu computador',
    accion: 'Instalar o Ollama',
    huella: (version: string) =>
      `O Ollama ${version} é descarregado da sua página oficial e a sua impressão digital SHA-256 é verificada antes de ser usado.`,
    sinHuella:
      'Neste momento não há uma versão do Ollama com impressão digital SHA-256 publicada, por isso não é instalada a partir deste guia. Pode verificá-lo em Serviços.',
    irServicios: 'Abrir Serviços',
    fallo:
      'Não foi possível instalar o Ollama. Verifique a sua ligação à internet e tente de novo.',
  },
  iniciar: {
    titulo: 'Iniciar o Ollama',
    explicacion:
      'O Ollama tem de estar ligado para descarregar e usar modelos. Só escuta neste computador (127.0.0.1).',
    hecho: 'O Ollama está ligado',
    hechoExterno: 'O seu Ollama já está ligado',
    accion: 'Iniciar o Ollama',
    fallo: 'O Ollama não arrancou. Abra Serviços para ver o que aconteceu e tente de novo.',
  },
  elegir: {
    titulo: 'Escolher os modelos',
    explicacion:
      'É recomendado um nível de acordo com a memória do seu computador. Pode mudar de nível ou desmarcar o que não quiser.',
    hecho: (n: number, tam: string) =>
      n === 1 ? `1 modelo para descarregar · ${tam}` : `${n} modelos para descarregar · ${tam}`,
    hechoNada: 'Os modelos já estão descarregados',
    niveles: {
      ligero: {
        nombre: 'Leve',
        porQue: 'Para computadores com 8 GB de RAM: responde depressa a perguntas simples.',
      },
      equilibrado: {
        nombre: 'Equilibrado',
        porQue:
          'Para 16 GB de RAM ou uma placa gráfica de 8 GB: bom equilíbrio entre qualidade e velocidade.',
      },
      potente: {
        nombre: 'Potente',
        porQue:
          'Para 32 GB de RAM ou uma placa gráfica de 16 GB: as melhores respostas, a troco de mais espaço.',
      },
    },
    nivelesGrupo: 'Nível',
    ocupa: (tam: string) => `Ocupa ${tam}.`,
    yaTodo: 'Já o tem descarregado.',
    recomendado: 'Recomendado',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `Precisa de ${ram} GB de RAM ou de uma placa gráfica de ${vram} GB; o seu computador tem ${tiene}.`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `Precisa de ${ram} GB de RAM; o seu computador tem ${tiene}.`,
    ramDe: (ram: string) => `${ram} de RAM`,
    ramYTarjeta: (ram: string, vram: string) => `${ram} de RAM e uma placa gráfica de ${vram}`,
    memoriaDesconocida: 'uma memória que não foi possível ler',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `Recomenda-se o nível ${nivel} porque a sua placa gráfica tem ${vram} de memória.`,
      ram: (nivel: string, ram: string) =>
        `Recomenda-se o nível ${nivel} porque o seu computador tem ${ram} de RAM.`,
      insuficiente:
        'O seu computador não tem memória suficiente para que um modelo local responda bem: são precisos pelo menos 8 GB de RAM.',
      desconocido:
        'Não foi possível ler a memória do seu computador, por isso não se recomenda nenhum nível. Pode escolher os modelos à mão.',
    },
    nube: 'Pode usar o Zen-Pas e o Chat com um fornecedor na nuvem: só precisa de uma chave.',
    irNube: 'Abrir IA › Nuvem',
    modelos: 'Modelos deste nível',
    usos: { chat: 'Conversar', codigo: 'Programar', incrustaciones: 'Procurar em documentos' },
    idiomas: { multilingue: 'Vários idiomas', ingles: 'Melhor em inglês' },
    alternativa: 'Outra opção',
    yaDescargado: 'Já descarregado',
    noCabeModelo: (ram: number) => `Pede ${ram} GB de RAM: ficará lento ou não carregará`,
    descarga: (tam: string, necesario: string) =>
      `Descarga: ${tam}. Espaço livre necessário: ${necesario}.`,
    libre: (libre: string) => `Livre no disco dos modelos: ${libre}.`,
    libreDesconocido: 'Não foi possível ler o espaço livre do disco dos modelos.',
    sinDisco: 'Não há espaço suficiente. Desmarque algum modelo ou liberte espaço no disco.',
    sinChat: 'Marque pelo menos um modelo para conversar.',
    sinNivel: 'Escolha primeiro um nível.',
    confirmar: 'Usar esta seleção',
    cambiar: 'Alterar a seleção',
    aMano: 'Escolher modelos à mão',
    externo:
      'O Ollama que responde não é o do WolfCore Dev e os seus modelos são geridos por esse programa. Para descarregar a partir daqui, instale e inicie o Ollama do WolfCore Dev em Serviços.',
  },
  descargar: {
    titulo: 'Descarregar os modelos',
    explicacion:
      'São descarregados um a um da biblioteca oficial do Ollama. Pode continuar a usar a aplicação entretanto.',
    hecho: (n: number) => (n === 1 ? '1 modelo pronto' : `${n} modelos prontos`),
    accion: (tam: string) => `Descarregar ${tam}`,
    continuar: 'Continuar a descarga',
    cancelar: 'Cancelar a descarga',
    estados: {
      cola: 'Em fila',
      descargando: 'A descarregar',
      listo: 'Descarregado',
      cancelado: 'Cancelado',
      error: 'Não foi possível descarregar',
    },
    avance: (hecho: string, total: string) => `${hecho} de ${total}`,
    progresoDe: (modelo: string) => `Descarga de ${modelo}`,
    fallo:
      'Alguma descarga não terminou. O que já foi descarregado mantém-se: tente de novo para continuar onde ficou.',
  },
  asignar: {
    titulo: 'Atribuir os modelos',
    explicacion:
      'Escolha que modelo usa cada parte da aplicação. Poderá alterá-lo depois no seletor de modelo de cada uma.',
    zenpas: 'Zen-Pas (o assistente)',
    chat: 'Chat',
    incrustaciones: 'Pesquisa em documentos',
    ninguno: 'Nenhum',
    notaIncrustaciones:
      'Fica escolhido para a pesquisa nos seus documentos; não serve para conversar.',
    accion: 'Usar estes modelos',
    sinModelo: 'Escolha um modelo para o Zen-Pas e outro para o Chat.',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · Chat: ${chat}`,
  },
  probar: {
    titulo: 'Testar',
    explicacion:
      'Uma pergunta curta para verificar que o modelo responde no seu computador. A primeira vez demora mais porque o modelo é carregado em memória.',
    pregunta: 'Responda numa única frase: o que é um servidor web?',
    laPregunta: 'Pergunta',
    accion: 'Fazer o teste',
    repetir: 'Repetir o teste',
    pensando: 'O modelo está a responder…',
    respuesta: 'Resposta',
    hecho: (modelo: string, segundos: string) => `${modelo} respondeu em ${segundos} s`,
    fallo: 'O modelo não respondeu. Verifique se o Ollama continua ligado e tente de novo.',
  },
  auto: {
    opcion: 'Preparar a IA local',
    detalle: (modelo: string, tam: string) =>
      `Ao terminar, o Ollama é instalado e ${modelo} é baixado (${tam}). O Zen-Pas e o Chat responderão a partir do seu computador, sem enviar nada para a internet.`,
    detalleYa: (modelo: string) =>
      `Você já tem ${modelo}: ao terminar, ele é atribuído ao Zen-Pas e ao Chat, sem baixar nada.`,
    cambiar: 'Você pode desmarcá-la agora ou trocar o modelo depois em IA › Modelos locais.',
    titulo: 'IA local',
    fases: {
      instalar: 'Instalando o Ollama…',
      iniciar: 'Iniciando o Ollama…',
      descargar: 'Baixando o modelo…',
      asignar: 'Atribuindo o modelo…',
    },
    lista: (modelo: string) => `A IA local está pronta: o Zen-Pas e o Chat usam ${modelo}.`,
    cancelar: 'Cancelar',
    cancelada: 'A preparação da IA local foi cancelada. O que já foi baixado é mantido.',
    reintentar: 'Tentar novamente',
    despues: 'Você também pode fazer isso depois em IA › Modelos locais.',
    sigue:
      'Você pode fechar esta janela: a preparação continua e o progresso aparece em IA › Modelos locais.',
  },
};
