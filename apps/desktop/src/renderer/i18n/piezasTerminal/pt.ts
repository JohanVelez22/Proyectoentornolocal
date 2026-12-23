import type { TextosPiezasTerminal } from './es';

export const piezasTerminalPt: TextosPiezasTerminal = {
  lista: {
    nombre: 'Utilitários de terminal',
    descripcion:
      'fzf, zoxide, bat, ripgrep, eza, delta e mais, com integração no shell, além de efeitos divertidos para experimentar.',
  },
  codigos: {
    'herramientas.pieza_no_disponible':
      'Esse item não é oferecido neste sistema ou com esse gerenciador.',
    'herramientas.pieza_gestor_ausente':
      '{gestor} não foi encontrado neste computador: instale-o ou escolha outro gerenciador.',
    'herramientas.pieza_requiere_terminal':
      'Isto requer permissões (sudo): abra-o em um terminal com o comando e execute-o você mesmo.',
    'herramientas.pieza_instalacion_fallo':
      'A instalação não terminou corretamente (código {codigo}).',
    'herramientas.pieza_no_instalada': 'Instale-o primeiro para poder experimentá-lo.',
    'herramientas.pieza_ocupado': 'Já há uma instalação em andamento: aguarde até que termine.',
  },
  ui: {
    introPersonalizar:
      'Preenchimento automático, ícones ao listar e histórico para PowerShell, Zsh e Bash. Cada item é instalado com um gerenciador oficial e ativado com um bloco marcado no seu arquivo de configuração, com pré-visualização e cópia de segurança.',
    introUtilidades:
      'Ferramentas de linha de comando muito úteis e alguns efeitos divertidos. São instaladas com gerenciadores oficiais que verificam a integridade; o que requer permissões é executado por você em um terminal.',
    titulo: 'Preenchimento automático, ícones e histórico',
    destino: 'Onde',
    esteEquipo: 'Este computador',
    wslDe: (distro: string) => `WSL: ${distro}`,
    sinWsl:
      'No Windows, Zsh, Bash e os efeitos funcionam dentro do WSL. Instale uma distribuição com a ferramenta WSL para usá-los aqui.',
    usuarioWsl: (usuario: string) => `Usuário da distribuição: ${usuario}`,
    cargando: 'Verificando o que está instalado…',
    seccionInstalar: 'Instalar',
    seccionConfigurar: 'Ativar no shell',
    seccionUtilidades: 'Utilitários',
    seccionIntegracion: 'Integração no shell (opcional)',
    seccionEfectos: 'Efeitos divertidos',
    funcionaEn: 'Funciona em:',
    soloWslChip: 'Windows (somente WSL)',
    avisoSoloWsl:
      'No Windows só funciona dentro do WSL: escolha uma distribuição em “Onde” para instalá-lo.',
    noDisponible: 'Não disponível neste sistema.',
    instalado: (version: string) => `Instalado (versão ${version})`,
    instaladoSinVersion: 'Instalado',
    noInstalado: 'Não instalado',
    instalarCon: (gestor: string) => `Instalar com ${gestor}`,
    sinGestor: 'Não há um gerenciador oficial para instalá-lo aqui: consulte a página do projeto.',
    paginaOficial: 'Página oficial',
    asiSeVe: 'Como fica',
    probar: 'Experimentar',
    probarAyuda: 'Abre em um terminal separado. Para sair, pressione q ou Ctrl+C.',
    probando: 'Foi aberto um terminal com o efeito.',
    comandoApp: 'Será executado exatamente este comando, sem permissões de administrador:',
    comandoTerminal:
      'Requer permissões (sudo): será aberto um terminal com este comando e você o executará lá.',
    comandoCopiar: 'Copie-o e execute-o você mesmo no seu terminal (o aplicativo não o executa).',
    acuerdosWinget: (nombre: string, id: string) =>
      `Serão aceitos os contratos de licença de ${nombre} (${id}) e da origem winget.`,
    comandoExacto: 'Comando exato que será executado:',
    instalarAhora: 'Instalar',
    instalando: 'Instalando…',
    abrirTerminal: 'Abrir terminal com o comando',
    terminalAbierta: 'Foi aberto um terminal com o comando. Verifique novamente quando terminar.',
    instaladoOk: 'Instalação concluída. Abra um novo terminal para usá-lo.',
    comprobar: 'Verificar novamente',
    archivo: 'Arquivo',
    activo: 'Ativado',
    vistaPrevia: 'Pré-visualização',
    quitar: 'Remover',
    aplicarPoner: 'Ativar',
    aplicarQuitar: 'Remover o bloco',
    sinCambios: 'Sem alterações: o arquivo já está assim.',
    aplicado: 'Arquivo atualizado. Abra um novo terminal para ver.',
    copia: (ruta: string) => `Cópia do arquivo anterior: ${ruta}`,
    modoNoRestaurado:
      'Não foi possível restaurar as permissões do arquivo dentro do WSL: verifique-as com ls -l.',
    usa: (nombres: string) => `Requer: ${nombres}`,
    nota: 'O WolfCore Dev só escreve um bloco entre as marcas “# >>> WolfCore Dev” e o resto permanece igual. Removê-lo devolve o arquivo ao estado anterior.',
    esteEquipoWindows: 'Windows (este computador)',
    destinoAyuda:
      'Escolha onde instalar: neste Windows ou dentro de uma distribuição Linux do WSL.',
    instalarEnWsl: (distro: string) => `Instalar no WSL (${distro})`,
    instalarWslPrimero: 'Instalar primeiro o WSL',
    scriptOficial: 'Script oficial',
  },
  piezas: {
    psreadline: 'Previsões do histórico enquanto digita, menus com Tab e pesquisa.',
    terminalIcons: 'Ícones e cores por tipo de arquivo ao listar pastas no PowerShell.',
    psfzf: 'Integra o fzf ao PowerShell: Ctrl+R para o histórico e Ctrl+T para arquivos.',
    poshGit: 'Estado do Git no prompt e autocompletar com Tab dos comandos do git.',
    completionPredictor:
      'Previsões a partir do autocompletar do próprio PowerShell, na lista do PSReadLine (PowerShell 7.2 ou posterior).',
    zsh: 'Shell moderno com preenchimento automático avançado; a base do Oh My Zsh.',
    ohmyzsh: 'Framework de configuração para Zsh com temas e plugins.',
    zshAutosuggestions: 'Sugere em cinza o comando com base no histórico; aceite-o com a seta →.',
    zshSyntaxHighlighting: 'Colore os comandos enquanto são digitados e marca os erros.',
    bashCompletion: 'Preenchimento com Tab para centenas de programas no Bash.',
    lsd: 'ls com ícones e cores (alternativa ao eza).',
    fzf: 'Localizador difuso para arquivos, histórico e qualquer lista.',
    zoxide: 'cd inteligente: z projeto salta para a pasta mais usada.',
    bat: 'cat com realce de sintaxe e números de linha.',
    ripgrep: 'Pesquisa de texto em pastas, muito rápida (rg).',
    fd: 'Encontra arquivos por nome, mais simples e rápido que o find.',
    eza: 'ls moderno com ícones, cores e status do Git.',
    delta: 'Diferenças do Git legíveis, com cores e realce.',
    lazygit: 'Interface do Git no terminal, controlada pelo teclado.',
    tealdeer: 'tldr: exemplos práticos e curtos de cada comando.',
    fastfetch: 'Resumo do sistema com o logotipo do sistema operacional.',
    btop: 'Monitor de CPU, memória, disco, rede e processos (btop4win no Windows).',
    atuin: 'Histórico com pesquisa completa em SQLite; aqui apenas local, sem sincronização.',
    pipes: 'Canos coloridos que crescem pela tela.',
    cbonsai: 'Um bonsai que cresce no terminal.',
    asciiquarium: 'Um aquário animado em ASCII.',
    ttyClock: 'Relógio digital grande no terminal.',
    cmatrix: 'A chuva verde de Matrix.',
    lavat: 'Lâmpada de lava animada.',
  },
  integraciones: {
    'ps-autocompletado':
      'Previsões em lista enquanto digita e menu com Tab (PSReadLine 2.2 ou posterior).',
    'ps-historial':
      'Histórico sem duplicados, salvo na hora; as setas pesquisam pelo que já foi digitado.',
    'ps-iconos': 'Carrega o Terminal-Icons ao abrir o PowerShell.',
    'ps-git':
      'Carrega o posh-git ao abrir o PowerShell (se usar o Oh My Posh, o prompt dele continua valendo).',
    'ps-predictor':
      'Carrega o CompletionPredictor e ativa as previsões de plugins (só no PowerShell 7).',
    autocompletado:
      'Zsh: menu de preenchimento e zsh-autosuggestions. Bash: bash-completion e Tab sem diferenciar maiúsculas.',
    resaltado: 'Carrega o zsh-syntax-highlighting (fica no final do arquivo).',
    historial:
      'Histórico grande, compartilhado entre terminais e sem duplicados; as setas pesquisam pelo que já foi digitado.',
    'iconos-ls': 'ls, ll e lt com ícones usando o eza (ou o lsd se não houver eza).',
    fzf: 'Ctrl+R pesquisa no histórico e Ctrl+T nos arquivos.',
    zoxide: 'Ativa o comando z para saltar entre pastas.',
    bat: 'cat passa a usar o bat (no Debian e no Ubuntu ele se chama batcat).',
    delta: 'O Git usa o delta para mostrar as diferenças (em .gitconfig).',
    atuin: 'Ctrl+R com o atuin, apenas local: nada é sincronizado a menos que você crie uma conta.',
  },
};
