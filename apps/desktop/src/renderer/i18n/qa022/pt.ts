import { r21Pt } from '../r21/pt';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (pt). Misma forma que `es.ts`. */
export const qa022Pt: TextosQa022 = {
  soltar: {
    enHerramienta: 'Solte para usá-lo em «{nombre}»',
    noAdmite:
      '«{nombre}» não aceita arquivos soltos. Use o botão da ferramenta para escolher o arquivo.',
  },
  vozATexto: {
    cargando: 'Verificando o programa e os modelos instalados…',
    falloEstado: 'Não foi possível verificar o que está instalado.',
  },
  listaComas: {
    escaparSinComillas: 'Só se aplica quando o resultado leva aspas. Escolha-as na lista de aspas.',
  },
  palabrasClave: {
    editorPdf:
      'juntar unir combinar dividir separar girar rodar assinar assinatura anotar sublinhar paginas',
    conversor: 'converter transformar exportar juntar dividir girar word excel documento planilha',
    captura: 'gravar gravacao tela video capturar print recortar',
    cripto: 'cifrar codificar decodificar resumo hash identificador token',
    infoArchivo: 'soma verificar conferir tamanho tipo propriedades hash',
    contrasenas: 'gerar senha segura forca aleatoria',
    miRed: 'rede velocidade dispositivos equipamentos conexao roteador',
    puertos: 'porta ocupada processo matar fechar finalizar escuta',
    imagenes:
      'imagem foto redimensionar escalar comprimir reduzir converter icone favicon vetorizar melhorar',
    comprimir: 'comprimir compactar reduzir otimizar anexar',
    descomprimir: 'extrair descompactar descomprimir abrir arquivo compactado',
    vozATexto: 'transcrever transcricao ditar audio gravacao legendas',
    textoAVoz: 'ler em voz alta narrar falar locucao audio',
    imagenATexto: 'reconhecer texto digitalizar extrair ler foto documento',
    buscar: 'buscar procurar encontrar substituir texto arquivos',
    diff: 'comparar diferencas mudancas versoes',
    qr: 'codigo gerar link escanear celular',
    entorno: 'variaveis de ambiente caminho versoes instaladas',
    limpiezaDisco: 'liberar espaco apagar temporarios lixo cache',
    usoDisco: 'espaco ocupado pastas grandes',
    tiempo: 'data hora carimbo de tempo converter fuso horario',
    agenda: 'calendario eventos lembrete compromisso reuniao tarefas',
    terminalRemota: 'servidor conectar remoto console',
    compartir: 'compartilhar enviar link publico transferir arquivos',
    editor: 'editar abrir arquivo texto codigo',
    grabadorTerminal: r21Pt.terminal.claves,
    grabadorVoz: r21Pt.voz.claves,
  },
  servicios: {
    integrado: 'incluído no WolfCore Dev',
    nadaEncendido: 'Nenhum serviço ou túnel está ligado.',
  },
  fortaleza: {
    porQue: 'Por quê',
    comoMejorar: 'Como melhorá-la',
    tiempo: 'Tempo estimado para decifrá-la se vazar um banco de dados com ela: {tiempo}.',
    menosDeUnSegundo: 'menos de um segundo',
    siglos: 'séculos',
  },
  analizadorUrl: {
    dominioReal: 'Domínio real',
    avisoImitacion: 'Cuidado: o domínio real é {dominio}, mas parece imitar {marca}.',
    motivos: {
      marcaEnSubdominio: 'O nome da marca vem antes, como subdomínio de outro domínio.',
      cifrasPorLetras: 'Usa algarismos no lugar de letras (1 por l, 0 por o…).',
      marcaEnOtroDominio: 'O domínio mistura a marca com outras palavras e não é o oficial.',
    },
    avisoTld:
      'O domínio termina em .{tld}, uma terminação muito usada em links enganosos. Confira se é quem diz ser.',
  },
  descomprimir: {
    archivos: {
      one: '{n} arquivo',
      few: '{n} arquivos',
      many: '{n} arquivos',
      other: '{n} arquivos',
    },
    carpetas: {
      one: '{n} pasta',
      few: '{n} pastas',
      many: '{n} pastas',
      other: '{n} pastas',
    },
    resumen: '{archivos} e {carpetas}',
    cancelado: 'Cancelado. O que já foi extraído ficou em {ruta} ({archivos}, {bytes}).',
    listo: 'Extraído em {ruta}: {archivos} ({bytes}).',
  },
  inicio: {
    ningunServicio: 'Nenhum serviço instalado · Instalar um',
  },
  areaJuego: {
    cargarEjemplo: 'Carregar um exemplo',
    elijaUno: 'Escolha um…',
    instaleRuntime: 'Instale {lenguaje} em Serviços › Versões para poder executar.',
  },
  websocket: {
    noConecta:
      'Não foi possível conectar. Confira o endereço, a porta e se o servidor está ligado (código {codigo}).',
    perdida:
      'A conexão caiu sem um fechamento limpo. Confira se o servidor continua ligado (código {codigo}).',
  },
  cripto: {
    ayudaHash:
      'Um hash é uma impressão digital do texto: sempre a mesma para o mesmo texto e não permite recuperá-lo. Serve para conferir que um arquivo ou dado não mudou.',
    ayudaBcrypt:
      'bcrypt é o hash para guardar senhas: é lento de propósito e sai diferente a cada vez. O custo define quanto demora (10–12 é o habitual).',
    ayudaCodificar:
      'Base64 e a codificação de URL mudam a forma de escrever um texto, não o protegem: qualquer um pode desfazê-las.',
    ayudaGenerar:
      'Identificadores únicos (UUID) para bancos de dados e testes, e uma senha rápida aleatória.',
    ayudaJwt:
      'Um JWT é um passe assinado usado por muitas APIs. Aqui se lê o conteúdo; a assinatura não é verificada.',
    masContrasenas: 'Precisa medir a força ou de mais opções?',
    abrirContrasenas: 'Abrir Senhas',
  },
  ocr: {
    sinImagen: 'Escolha, cole ou solte uma imagem primeiro.',
    sinIdiomaElegido: 'Marque pelo menos um idioma para ler.',
    masIdiomas: 'Mais idiomas…',
  },
  idioma: {
    parcialDetalle: 'Aprox. {porcentaje} traduzido; o que faltar aparece em inglês.',
  },
  versiones: {
    finProximo: 'Fim do suporte {cuando}',
    noRecomendada:
      'Esta série deixa de receber correções de segurança em breve: não é recomendada para projetos novos.',
  },
  agentes: {
    detalles: 'Detalhes',
    programa: 'Programa',
    configuracion: 'Arquivo de configuração',
  },
  diff: {
    marcadorOriginal: 'Cole aqui o texto original…',
    marcadorModificado: 'Cole aqui a versão modificada…',
  },
  clienteHttp: {
    escribaUrl: 'Digite uma URL para enviar a requisição.',
  },
};
