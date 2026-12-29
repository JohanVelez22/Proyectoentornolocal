import type { TextosR21 } from './es';

export const r21Pt: TextosR21 = {
  terminal: {
    lista: {
      nombre: 'Gravar terminal',
      descripcion:
        'Grave o que você faz em um console deste computador, guarde e compartilhe com um link do asciinema.',
    },
    claves: 'gravar console tutorial demonstração link compartilhar vídeo',
    pestanas: {
      grabar: 'Gravar',
      mias: 'Minhas gravações',
      reproductor: 'Reprodutor',
      cuenta: 'Conta',
    },
    consola: 'Console',
    titulo: 'Título (opcional)',
    tituloEjemplo: 'Instalar o Laravel passo a passo',
    donde: 'Abrir em',
    lugares: { inicio: 'Minha pasta', proyecto: 'Um projeto', otra: 'Outra pasta' },
    elegirCarpeta: 'Escolher pasta…',
    faltaConsola: 'Escolha um console.',
    faltaProyecto: 'Escolha um projeto.',
    faltaCarpeta: 'Escolha uma pasta.',
    faltaNombre: 'Digite um nome.',
    aviso:
      'Grava-se tudo o que aparecer no console, inclusive chaves que forem exibidas. Fica neste computador: só é publicado se você clicar em “Enviar ao asciinema”.',
    empezar: 'Abrir e gravar',
    abriendo: 'Abrindo o console…',
    grabandoAyuda:
      'Digite seus comandos. Ao clicar em “Parar e salvar”, ou digitar exit, a gravação é salva automaticamente.',
    detener: 'Parar e salvar',
    guardando: 'Salvando a gravação…',
    guardada: 'Gravação salva',
    vacia: 'Nada foi salvo: o console não chegou a mostrar texto.',
    reintentar: 'Tentar de novo',
    otra: 'Gravar outra',
    importar: 'Importar .cast',
    abrirCarpeta: 'Abrir pasta',
    sinGrabaciones: 'Ainda não há gravações. As que você fizer em “Gravar” aparecerão aqui.',
    origenes: { local: 'Este computador', remota: 'Servidor', importada: 'Importada' },
    exportar: 'Salvar cópia',
    renombrar: 'Renomear',
    borrar: 'Excluir',
    borrarTitulo: 'Excluir esta gravação?',
    borrarTexto: (n) =>
      `“${n}” será excluída deste computador. Se você a enviou ao asciinema, continuará publicada lá.`,
    pegarTexto: (n) =>
      `Você vai colar ${n} linhas. Cada quebra de linha pode executar um comando neste computador.`,
    guardarEnMias: 'Salvar em Minhas gravações',
    cuentaTexto:
      'Você pode gravar e guardar sem conta. Vincule uma se quiser publicar links que não expiram e administrá-los no asciinema.',
    cuentaPasos: [
      'Clique em “Vincular à minha conta”: o asciinema abre no seu navegador.',
      'Entre com seu e-mail; o asciinema envia um link, sem senha.',
      'Volte aqui: o que você enviar deste computador ficará na sua conta.',
    ],
    cuentaNota:
      'O WolfCore Dev não vê seu e-mail nem sua sessão: só guarda, criptografado, o identificador deste computador. Para desvinculá-lo, remova-o nas configurações da sua conta do asciinema.',
  },
  voz: {
    lista: {
      nombre: 'Gravador de voz',
      descripcion:
        'Grave sua voz ou abra um áudio, corte, tire o ruído, equalize e salve. Tudo neste computador.',
    },
    claves: 'gravar voz áudio microfone equalizador cortar ruído nota podcast locução',
    nombreInicial: 'Minha gravação',
    grabar: 'Gravar',
    detener: 'Parar',
    pausar: 'Pausar',
    seguir: 'Continuar',
    abrir: 'Abrir áudio',
    microfono: 'Microfone',
    microfonoSistema: 'O do sistema',
    limpiarAlGrabar: 'Reduzir eco e ruído ao gravar',
    nivel: 'Nível do microfone',
    ayuda: 'Até 20 minutos. Você também pode soltar aqui um arquivo de áudio.',
    grabandoAyuda: 'Fale com a barra em verde. Se ficar vermelha, afaste-se um pouco do microfone.',
    sinPermiso:
      'O sistema não permite usar o microfone. Ative-o nas configurações de privacidade do computador e tente de novo.',
    sinMicrofono: 'Nenhum microfone encontrado. Conecte um e tente de novo.',
    falloMicrofono:
      'Não foi possível abrir o microfone. Verifique se outro programa não o está usando.',
    falloAudio: 'Esse arquivo não é um áudio que possa ser aberto.',
    archivoGrande: 'O arquivo passa de 200 MB.',
    abriendo: 'Abrindo o áudio…',
    limpiando: 'Tirando o ruído…',
    sinRuido: 'Não foi encontrado ruído de fundo para tirar.',
    onda: 'Forma de onda do áudio',
    seleccion: 'Parte selecionada',
    elegido: (a, b) => `Selecionado de ${a} a ${b}`,
    comoElegir: 'Arraste sobre a onda para selecionar uma parte.',
    sinSeleccion: 'Selecione antes uma parte da onda.',
    mientrasGraba: 'Pare antes a gravação.',
    escuchar: 'Ouvir',
    parar: 'Parar',
    recortar: 'Deixar só isto',
    quitar: 'Tirar isto',
    silenciar: 'Silenciar',
    fundidoEntrada: 'Entrada suave',
    fundidoSalida: 'Saída suave',
    quitarRuido: 'Tirar ruído de fundo',
    normalizar: 'Ajustar volume',
    deshacer: 'Desfazer',
    rehacer: 'Refazer',
    nadaQueDeshacer: 'Não há alterações para desfazer.',
    nadaQueRehacer: 'Não há alterações para refazer.',
    descartar: 'Descartar',
    descartarTitulo: 'Descartar este áudio?',
    descartarTexto: 'O que você não salvou será perdido.',
    ecualizador: 'Equalizador',
    ecualizadorAyuda: 'Mova enquanto ouve: o que você ouve é o que será salvo.',
    preajuste: 'Estilo',
    propio: 'Personalizado',
    preajustes: {
      natural: 'Natural',
      clara: 'Voz clara',
      podcast: 'Podcast',
      radio: 'Rádio',
      calida: 'Quente',
      telefono: 'Telefone',
    },
    bandas: ['Graves', 'Corpo', 'Médios', 'Presença', 'Brilho', 'Ar'],
    cortarGraves: 'Tirar batidas e zumbidos',
    nivelar: 'Voz uniforme',
    volumen: 'Volume',
    nombre: 'Nome do arquivo',
    formato: 'Formato',
    formatoWav: 'WAV: sem perdas, serve para continuar editando. Cerca de 6 MB por minuto.',
    formatoOgg: 'OGG (Opus): pesa cerca de oito vezes menos, bom para enviar por chat.',
    guardar: 'Salvar…',
    guardado: (ruta) => `Salvo em ${ruta}`,
  },
  acciones: {
    pinTitulo: 'Digite seu PIN',
    pinTexto: 'Para ativar uma ação remota é preciso o seu PIN, também aqui.',
    pinCampo: 'PIN',
    activar: 'Ativar',
  },
  nube: {
    asistente: {
      nubeComo: 'Como enviar',
      nubeDirecta: 'Diretamente',
      nubeDirectaAyuda:
        'O WolfCore Dev envia cada cópia à sua nuvem com sua conta, sem instalar mais nada.',
      nubeApp: 'Com o aplicativo',
      nubeAppAyuda:
        'O WolfCore Dev deixa cada cópia na pasta que o aplicativo do serviço sincroniza com a nuvem.',
      nubeAppEncontrada: (s: string): string => `Aplicativo do ${s} encontrado`,
      nubeAppFalta: (s: string): string =>
        `O aplicativo do ${s} não foi encontrado neste computador. Baixe-o da página oficial, entre e procure de novo, ou escolha a pasta.`,
      nubeAppDescargar: (s: string): string => `Baixar ${s}`,
      nubeAppBuscar: 'Procurar de novo',
      nubeAppElegir: 'Escolher a pasta…',
      nube: 'Enviar para a nuvem',
      nubeOpcionAyuda:
        'Google Drive, OneDrive, Dropbox, MEGA, pCloud ou Box: direto com sua conta ou pelo aplicativo de computador.',
      nubeServicio: 'Serviço',
      nubeCarpeta: 'Pasta na nuvem',
      nubePrograma:
        'Para enviar direto à nuvem é preciso o rclone, um programa aberto e gratuito (cerca de 30 MB). Ele é baixado da página oficial e sua impressão digital é verificada antes do uso.',
      nubeProgramaAlterado:
        'O programa rclone mudou desde que foi baixado e não é usado. Baixe-o novamente.',
      nubeInstalar: 'Baixar rclone',
      nubeReinstalar: 'Baixar novamente',
      nubeCuentaLista: (s: string): string => `Conta do ${s} conectada`,
      nubeDesconectar: 'Desconectar',
      nubeCorreo: 'E-mail da conta',
      nubeClave: 'Senha',
      nubeAyudaClave:
        'É verificada antes de salvar e fica cifrada pelo sistema. Uma conta MEGA com verificação em duas etapas não pode ser conectada assim.',
      nubeAyudaNavegador: (s: string): string =>
        `O ${s} abrirá no seu navegador para entrar e dar permissão. O WolfCore Dev não vê sua senha; a sessão fica cifrada neste computador.`,
      nubeConectar: (s: string): string => `Conectar ${s}`,
      nubeCancelar: 'Cancelar',
      nubeEsperando: 'Termine de entrar no navegador; esta janela continua sozinha ao terminar.',
      nubeFaltaClave: 'Digite o e-mail e a senha.',
      nubeConectada: (s: string): string => `${s} conectado.`,
      nubeNota:
        'MediaFire e TeleDrive não podem ser usados: não têm uma conexão que o rclone aceite.',
      ningunaDetectada:
        'OneDrive, Google Drive ou Dropbox não foram encontrados neste computador. Escolha «Nuvem com sua conta», outra pasta ou um armazenamento S3.',
    },
    descripcion:
      'Cópias dos seus projetos, das bases do WolfCore Dev e da sua configuração numa pasta sincronizada, direto na sua nuvem (Google Drive, OneDrive, Dropbox, MEGA, pCloud ou Box) ou num armazenamento compatível com S3. Nunca levam .env, chaves nem node_modules.',
  },
  portapapeles: {
    lista: {
      nombre: 'Área de transferência',
      descripcion:
        'Histórico do que você copia (texto e imagens) para colar de novo com um atalho, no Windows, Linux e macOS.',
    },
    nombre: 'Área de transferência',
    cerrar: 'Fechar',
    contador: (n: number): string => `${n} de 15`,
    inactivo: 'O histórico está desligado. Ative-o em Ferramentas › Área de transferência.',
    vacio: 'Ainda não há nada. Copie um texto ou uma imagem e aparecerá aqui.',
    imagen: (a: number, b: number): string => `Imagem de ${a} × ${b}`,
    eliminar: 'Excluir',
    arrastrar: 'Arraste para mudar a ordem (na janelinha, também Alt+↑ e Alt+↓)',
    pie: (p: string): string => `Escolha com as setas e Enter: é copiado e você cola com ${p}.`,
    activar: 'Guardar o que copio',
    activarAyuda: (n: number, a: string): string =>
      `Guarda os últimos ${n} textos e imagens que você copiar, em qualquer programa. Abra com ${a} e escolha um para colar de novo.`,
    atajoOcupado: (a: string): string =>
      `Outro programa já usa ${a}: abra o histórico pelo botão daqui.`,
    noPersistente:
      'A cifragem do sistema não está disponível: o histórico é apagado ao fechar o WolfCore Dev.',
    privacidad:
      'Fica cifrado neste computador e nunca sai dele. O que um gerenciador de senhas marca como oculto não é guardado.',
    abrirVentana: 'Abrir a janelinha',
    copiar: 'Copiar',
    copiado: (p: string): string => `Copiado. Cole com ${p}.`,
    vaciar: 'Esvaziar tudo',
    vaciarTitulo: 'Esvaziar o histórico?',
    vaciarTexto:
      'Todo o histórico guardado é apagado. O que estiver copiado agora continua na área de transferência.',
    caracteres: (n: number): string => `${n} caracteres`,
  },
  certificadosVista: {
    descripcion:
      'O cadeado do https:// nos seus projetos: o que é, para que serve e onde é confiável.',
    queEsTitulo: 'O que é?',
    queEs:
      'Ao ligar o HTTPS, o WolfCore Dev cria neste computador uma autoridade de certificados própria e com ela assina o certificado de cada projeto, por exemplo loja.test. O navegador só mostra o cadeado se confiar nessa autoridade.',
    porQueTitulo: 'Para que serve?',
    porQue:
      'Sem essa confiança você verá “A conexão não é particular” e param de funcionar coisas que exigem HTTPS: login com Google, cookies seguros, câmera, notificações ou pagamentos de teste.',
    seguroTitulo: 'É seguro?',
    seguro:
      'Sim. A autoridade só existe neste computador, sua chave privada nunca sai dele e só assina domínios locais. Você pode removê-la quando quiser em Ajustes.',
    dondeTitulo: 'Onde é confiável?',
    donde:
      'O sistema (e com ele o Chrome e o Edge) confia ao criá-la. Firefox, Node.js e Python usam a própria lista: ative-os aqui só se seus projetos os usarem.',
    falta:
      'O cadeado ainda não funciona: falta o sistema confiar na autoridade do WolfCore Dev. Ao ativá-la, o sistema pedirá uma confirmação.',
    activar: 'Ativar certificado',
    listo: 'A autoridade está criada e o sistema confia nela.',
    revisar: 'Verificar com o Doctor',
  },
  letsEncrypt: {
    titulo: 'Certificado para um domínio próprio (Let’s Encrypt)',
    descripcion:
      'Se tem um domínio de internet, obtenha aqui um certificado curinga real *.seudominio do Let’s Encrypt, válido em qualquer navegador, pelo caminho manual (sem dar as chaves do seu provedor de DNS).',
    queEs:
      'A autoridade local acima serve para domínios .test neste computador. Um domínio real de internet precisa de um certificado de uma autoridade pública como o Let’s Encrypt.',
    comodinNota:
      'Pede-se um curinga *.seudominio (e o próprio seudominio), assim um mesmo certificado serve para todos os seus subdomínios.',
    pruebas: 'Ambiente de teste (recomendado na primeira vez)',
    pruebasNota:
      'O ambiente de teste do Let’s Encrypt não tem limites, mas os navegadores não reconhecem os seus certificados. Use-o para ensaiar e desative-o para o certificado definitivo.',
    dominio: 'Seu domínio',
    pedir: 'Pedir certificado',
    aceptoTerminos: 'Aceito os termos do Let’s Encrypt',
    verTerminos: 'Ler os termos',
    paso1: 'Passo 1: crie este registro no DNS do seu domínio',
    paso1Nota:
      'Entre no painel onde gerencia o seu domínio e crie o registro TXT indicado. Pode levar alguns minutos para propagar.',
    nombre: 'Nome',
    valor: 'Valor',
    paso2: 'Passo 2: verifique e emita',
    paso2Nota:
      'Quando o registro estiver criado no seu DNS, clique para que o Let’s Encrypt o verifique e emita o certificado.',
    emitir: 'Verificar e emitir',
    emitido: 'Certificado emitido e salvo neste computador.',
    guardados: 'Certificados salvos',
    sinGuardados: 'Ainda não há nenhum certificado do Let’s Encrypt.',
    caducado: 'Expirado',
    renovarPronto: 'Convém renovar',
    vencePronto: (dias: number) => `Vence em ${dias} ${dias === 1 ? 'dia' : 'dias'} — renove já`,
    borrarConfirma:
      'Apagar a cópia salva deste certificado? Não afeta o seu domínio nem o Let’s Encrypt; só remove a cópia deste computador.',
    claveNota: 'A chave privada do certificado fica salva neste computador e nunca sai dele.',
    guiaTitulo: 'Como funciona',
    guia1:
      'Você precisa de um domínio de internet próprio (por exemplo meudominio.com) e acesso ao painel onde o DNS é gerenciado.',
    guia2:
      'O WolfCore Dev pede o certificado ao Let’s Encrypt e mostra um registro TXT «_acme-challenge» que você cria no seu DNS; assim o Let’s Encrypt verifica que o domínio é seu.',
    guia3:
      'Depois de verificar, emite um certificado curinga *.seudominio válido em qualquer navegador e avisa antes de expirar para você renovar.',
    caducaEn: (dias: number) => `Expira em ${dias} ${dias === 1 ? 'dia' : 'dias'}`,
  },
  doctorAyuda: {
    antivirusAbrir: 'Abrir as exclusões',
    antivirusNota:
      'O WolfCore Dev não tem antivírus próprio nem precisa: trata-se do antivírus do seu computador (no Windows, o Microsoft Defender). Excluir a pasta do WolfCore Dev faz o PHP e os bancos de dados iniciarem mais rápido.',
    antivirusPasos: 'Na janela que abrir, clique em “Adicionar uma exclusão” › “Pasta” e escolha:',
    antivirusCarpeta: 'Copiar a pasta',
    recomprobar: 'Verificar de novo',
  },
  reglasEditor: {
    suyas: 'Personalizadas por você',
    titulo: 'Conteúdo do arquivo',
    ayuda:
      'Escreva aqui o que a IA deve saber deste projeto. Ao salvar você vê o que muda e fica uma cópia do anterior.',
    ejemplo:
      'O arquivo ainda não existe: clique em “Adicionar ficha do projeto” ou escreva suas regras.',
    avisoSuyas:
      'Você alterou as regras do WolfCore Dev. Ao salvar elas passam a ser suas e o WolfCore Dev não as atualizará mais.',
    ficha: 'Adicionar ficha do projeto',
    descartar: 'Descartar alterações',
    releer: 'Ler de novo',
  },
  habilidades: {
    pestana: 'Habilidades',
    intro:
      'Guias que a IA segue conforme a pergunta, para responder com método e não inventar. O Chat as usa.',
    nueva: 'Nova habilidade',
    importar: 'Importar SKILL.md',
    descubrir: 'Descobrir no GitHub',
    siempre: 'Usar sempre',
    incluida: 'Incluída',
    nombre: 'Nome',
    cuando: 'Quando usar',
    instrucciones: 'Instruções',
    copiar: 'Copiar e editar',
    borrarTitulo: 'Excluir esta habilidade?',
    importada: 'Revise o texto antes de salvar: a IA vai segui-lo à risca.',
    contexto: 'Contexto compartilhado',
    contextoAyuda:
      'O que você quer que a IA sempre saiba. O Chat e o Zen-Pas leem. Com um modelo na nuvem, ele vai para esse provedor: não escreva chaves.',
    contextoEjemplo: 'Trabalho com Laravel e MySQL. Prefiro respostas curtas e com exemplos.',
    guardado: 'Salvo.',
    conectar: 'Ferramentas MCP',
    conectarAyuda:
      'Conecte Claude Code, Codex, Cursor e outros aos seus projetos e serviços do WolfCore Dev.',
    conectarBoton: 'Ver conexões',
    editarTitulo: 'Editar habilidade',
    incluidas: {
      'wc-sin-inventar': { nombre: 'Sem inventar', descripcion: 'Em todas as respostas.' },
      'wc-programar': {
        nombre: 'Programar',
        descripcion: 'Escrever ou alterar código, scripts e páginas web.',
      },
      'wc-depurar': {
        nombre: 'Encontrar erros',
        descripcion: 'Mensagens de erro e coisas que não funcionam.',
      },
      'wc-sql': {
        nombre: 'Bancos de dados',
        descripcion: 'Consultas SQL, tabelas e modelagem de dados.',
      },
      'wc-redactar': {
        nombre: 'Redigir e corrigir',
        descripcion: 'E-mails, cartas, relatórios e correção de textos.',
      },
      'wc-explicar': { nombre: 'Explicar fácil', descripcion: 'Entender um tema do zero.' },
    },
  },
  extensiones: {
    plugins: 'Plugins',
    pluginsAyuda:
      'Reúnem habilidades e hooks no formato do Claude Code. Antes de instalar, você vê tudo o que trazem.',
    pluginsVacio: 'Ainda não há plugins.',
    deCarpeta: 'Abrir pasta',
    deGithub: 'Do GitHub',
    repoAyuda:
      'Uma cópia é baixada para você olhar. Nada é instalado nem executado até você decidir.',
    elegirUno: 'Este repositório traz vários plugins. Escolha um.',
    verContenido: 'Ver conteúdo',
    trae: (h: number, g: number): string => `Habilidades: ${h} · Hooks: ${g}`,
    noSirve: 'Não compatível',
    mcp: (x: string): string =>
      `Declara servidores MCP (${x}). São usados pelo Claude Code ou outro agente, não daqui.`,
    instalado: 'Plugin instalado.',
    instaladoHooks: 'Plugin instalado. Os hooks dele aguardam sua permissão.',
    alterado: 'Arquivos alterados: parado',
    quitarPlugin: 'Remover este plugin?',
    quitarHook: 'Remover este hook?',
    hooks: 'Hooks',
    hooksAyuda:
      'Programas que rodam sozinhos em um momento do Chat ou de Editar com IA. Cada um precisa da sua permissão e pode fazer neste computador o mesmo que você: aprove só o que entender.',
    hooksVacio: 'Ainda não há hooks.',
    encender: 'Permitir hooks',
    nuevo: 'Adicionar hook',
    archivo: 'Escolha um arquivo .js, .php ou .py',
    cambioNota:
      'Se o hook alterar o arquivo, essa alteração não poderá mais ser desfeita em Editar com IA.',
    revisar: 'Revisar e aprovar',
    retirar: 'Retirar permissão',
    aprobar: 'Aprovar',
    aprobarTitulo: 'Isto é o que será executado',
    aprobarNota:
      'Leia antes de aprovar. Se o arquivo mudar depois, ele deixa de rodar e você é consultado de novo.',
    ultimaBien: 'A última vez terminou bem',
    ultimaMal: (s: string): string => `A última vez falhou: ${s}`,
    cuando: {
      pregunta: 'Antes de enviar uma pergunta no Chat',
      respuesta: 'Ao terminar uma resposta do Chat',
      cambio: 'Ao aceitar uma alteração de Editar com IA',
    },
    permiso: {
      pendiente: 'Sem permissão',
      aprobado: 'Aprovado',
      cambio: 'Mudou: revise',
      falta: 'Não encontrado',
    },
  },
  revisionArreglo: {
    conIa: 'Corrigir com IA',
    guia: 'O WolfCore Dev corrige com um clique o que conhece (serviços, dependências, banco de dados). O que está no código a IA propõe: ela mostra cada mudança e você decide.',
  },
  pruebasProyecto: {
    que: 'Procura os testes do projeto (os arquivos e comandos que verificam se o código funciona) e os executa para você.',
    archivosTxt: (n: number): string => (n === 1 ? '1 arquivo de teste' : `${n} arquivos de teste`),
    vacioTitulo: 'Este projeto ainda não tem testes',
    vacio:
      'Um teste é um arquivo pequeno que verifica se algo funciona. Com testes, você sabe na hora se uma mudança quebrou algo.',
    faltaComposer: 'Faltam as dependências de PHP (Composer): instale-as para executar os testes.',
    faltaNode: 'Faltam as dependências de Node: instale-as para executar os testes.',
    instalar: 'Instalar dependências',
    memoria:
      'Seus dados estão seguros: os testes usam um banco temporário em memória, nunca o do projeto.',
    bloqueada:
      'Não podem ser executados: usariam o banco real e poderiam esvaziá-lo. Limpe o cache de configuração (php artisan config:clear) ou indique outro banco em phpunit.xml.',
    crear: 'Criar um teste de exemplo',
    creada: (x: string): string => `Teste criado: ${x}. Já pode executá-lo.`,
    crearIa: 'Criar testes com IA',
    encargoCrear:
      'Crie testes automáticos para o mais importante deste projeto com a ferramenta que ele já usa. Não mude o código existente, use dados de teste e não toque no banco de dados real.',
    fallaron: 'Testes que falharam',
    corregirIa: 'Corrigir com IA',
    encargoCorregir:
      'Corrija o projeto para que estes testes passem, sem apagar nem enfraquecer os testes:',
    verMas: (n: number): string => `e mais ${n}`,
  },
  buscadorServicios: {
    buscar: 'Buscar um serviço ou linguagem',
    nada: (x: string): string => `Nada corresponde a “${x}”.`,
  },
  gitTarjeta: {
    guardarSubir: 'Salvar e enviar',
    guardarSubirAyuda: 'Veja o que mudou, salve com um commit e envie ao repositório',
    alDia: 'Em dia com o repositório',
    comprobado: (x: string): string => `Verificado: ${x}`,
    traerAyuda: 'Veja o que chegou ao repositório e traga para esta pasta',
    unir: {
      abrir: 'Unir os dois…',
      titulo: 'Unir as suas alterações com as do repositório',
      mirando: 'Verificando se podem ser unidas…',
      limpia: (a: number, b: number): string =>
        `Elas se unem sozinhas: ${a} daqui e ${b} do repositório. Nada se perde de nenhum dos lados.`,
      sinGuardar:
        'Há alterações não salvas neste computador. Salve-as primeiro com um commit e tente unir de novo.',
      choques: (n: number): string =>
        `Os dois lados mudaram as mesmas linhas em ${n} arquivo(s). Escolha qual manter em cada um.`,
      todoMio: 'Tudo meu',
      todoSuyo: 'Tudo do repositório',
      mio: 'O meu',
      suyo: 'O do repositório',
      nota: 'Só se decide onde há conflito: as demais alterações de ambos são mantidas. Se algo falhar, tudo volta a como estava.',
      faltan: (n: number): string => `Falta escolher: ${n}`,
      boton: 'Unir',
      hecho: 'Alterações unidas. Já pode enviá-las ao repositório.',
    },
    ramas: {
      cambiar: 'Mudar',
      nueva: 'Criar branch',
      ejemplo: 'Nome da nova branch, por exemplo melhoria-pagamento',
    },
    falsas: {
      boton: 'Não são chaves reais…',
      titulo: 'Tem certeza de que não são chaves?',
      texto: (r: string): string =>
        `Revise estes arquivos antes de continuar: ${r}. Se algum tiver uma chave real, qualquer pessoa que veja o repositório poderá usá-la.`,
      si: 'Revisei, incluir',
    },
  },
  desechable: {
    nombre: 'Máquina descartável',
    intro:
      'Um Linux completo dentro de uma janela: teste um instalador, um script ou um arquivo suspeito e, ao fechá-la, tudo o que aconteceu dentro é apagado.',
    pasos: {
      equipo: {
        titulo: 'Verificar o computador',
        explicacion:
          'A máquina usa a virtualização do processador e precisa de pelo menos 6 GB de memória.',
        hecho: 'Este computador atende aos requisitos.',
      },
      programa: {
        titulo: 'Instalar o QEMU',
        explicacion: 'É o programa livre que faz a máquina funcionar. Instala-se uma única vez.',
        hecho: 'O QEMU está instalado.',
      },
      imagen: {
        titulo: 'Escolher o sistema',
        explicacion:
          'É baixado uma vez do site oficial e verificado para garantir que ninguém o alterou.',
      },
      abrir: {
        titulo: 'Abrir',
        explicacion: 'Escolha se quer ver dentro uma pasta sua e se terá rede.',
      },
    },
    sinKvm:
      'Este sistema não oferece KVM, a virtualização do Linux. Atualize o kernel do sistema ou ative-a na BIOS/UEFI e verifique de novo.',
    sinPermiso:
      'Seu usuário ainda não tem permissão para usar a virtualização. Cole este comando no terminal, encerre a sessão e entre de novo:',
    sinOrden:
      'Instale o QEMU pelo gerenciador de programas da sua distribuição e verifique de novo.',
    noArm: 'Não publica uma imagem para o processador deste computador.',
    verificar: 'Verificando se a imagem é a oficial…',
    seguir: 'Continuar o download',
    descargada: 'Baixada',
    borrar: 'Apagar esta imagem? Você recupera o espaço e poderá baixá-la de novo.',
    vacia: 'Sem nenhuma pasta sua',
    carpetaAyuda:
      'Dentro, ela aparece como um pen drive somente leitura: uma cópia sem node_modules, vendor nem .git, de até 450 MB.',
    redAyuda: 'Com a rede ativada, o que este computador servir aparece dentro em http://10.0.2.2.',
    abierta: 'A máquina está aberta em outra janela. Feche-a para apagá-la.',
    mostrar: 'Mostrar o arquivo',
    otros: 'Outros programas de máquinas virtuais',
    proyecto: 'Abrir em uma máquina descartável',
    incorporada: 'Incluída no PHP',
    memoria: (gb: number): string =>
      `Este computador tem ${gb} GB de memória e são necessários 6 GB.`,
    descargar: (tam: string): string => `Baixar (${tam})`,
    sistemas: {
      fedora: 'Área de trabalho GNOME, com o que há de mais recente.',
      ubuntu: 'A mais conhecida, na versão de suporte longo.',
      debian: 'Estável e sóbria, com a área de trabalho GNOME.',
      arch: 'Somente console: para quem já conhece Linux.',
    },
    utm: {
      titulo: 'Usar com o UTM',
      pasos: [
        'Baixe a imagem aqui e clique em «Mostrar o arquivo».',
        'No UTM, escolha «Criar uma nova máquina virtual», «Virtualizar» e «Linux».',
        'Em «Imagem ISO de inicialização», escolha o arquivo baixado, com 4 GB de memória.',
        'Para que não guarde nada, abra-a com «Executar sem salvar alterações».',
      ],
    },
  },
  unix: {
    terminalAbierta:
      'Abriu-se um terminal com o comando. Digite ali a sua senha e, quando terminar, clique em «{boton}».',
    sinPaquete: 'Este sistema não tem um pacote para instalá-lo daqui. Baixe-o da página oficial:',
    noDisponibles: 'Sem versão oficial para {sistema}: {nombres}.',
    pgIncluido:
      'Vem incluído com o PostgreSQL. Se a sua versão não o traz, instale uma mais nova em Serviços › Versões.',
    hosts: 'Abra um terminal, cole este comando e pressione Enter. Ele pedirá a sua senha.',
    terminalSistema: 'O do sistema',
    terminalAyuda: 'O que «Terminal» abre nos projetos, com o PHP e as variáveis de cada um.',
    cortafuegos:
      'O WolfCore Dev não altera o firewall. Se o seu bloquear a conexão, execute este comando em um terminal: abre apenas esta porta.',
    cli: 'Controle o WolfCore Dev pelo terminal: wolf status, wolf use php@8.4, wolf share, wolf logs. Só funciona com o app aberto.',
    fuenteTerm:
      'Os terminais não mudam de fonte sozinhos. Aqui ela é aplicada ao VS Code alterando uma única chave da configuração. No seu terminal, escolha-a nas preferências.',
    descomprimir:
      'Abre ZIP, 7z, RAR, tar.gz (tgz), tar.bz2 e tar.xz. No Linux, 7z e RAR precisam do «bsdtar»: é o pacote libarchive-tools no Debian e Ubuntu, bsdtar no Fedora e libarchive no Arch.',
    ruby: 'O Ruby é instalado na própria pasta, sem tocar no PATH. As gems com extensões nativas precisam das ferramentas de compilação do sistema.',
    podmanSin:
      'O Podman executa os contêineres dentro de uma máquina virtual leve. Este computador ainda não tem nenhuma; por isso o Podman não responde.',
    podmanCrear:
      'A imagem oficial da máquina do Podman é baixada (cerca de 1 GB) e criada uma única vez.',
    gestor:
      'É instalado com o gerenciador de pacotes do seu sistema. Antes você verá o comando exato.',
    hermes:
      'O Hermes Agent não tem aplicativo de desktop e o instalador é um script sem hash publicado: o WolfCore Dev não o executa. Siga o guia oficial.',
    posh: 'O Oh My Posh mostra um prompt com cores e dados do Git no Bash e no Zsh. O WolfCore Dev o baixa com o hash verificado e só escreve um bloco marcado no seu arquivo de início, com prévia e cópia.',
    poshPerfil: 'Arquivo de início do seu shell',
    poshFuente:
      'Se preferir fazer à mão, execute este comando em um terminal ou baixe uma fonte de nerdfonts.com. Depois escolha-a nas preferências do seu terminal.',
    poshLista: 'Fonte Nerd Font e tema do Oh My Posh para Bash e Zsh.',
  },
  codigos: {
    'desechable.no_cumple':
      'Falta algum passo antes de abrir a máquina. Verifique de novo em Ferramentas › Máquina descartável.',
    'desechable.ocupada': 'Essa máquina está aberta ou sendo baixada. Feche-a ou espere terminar.',
    'desechable.sin_espacio':
      'Não há espaço para a imagem: são necessários {necesarios} GB e restam {libres} GB.',
    'desechable.carpeta_grande':
      'A pasta passa de {maximo} MB, o máximo que a máquina aceita. Escolha uma menor.',
    'desechable.no_abrio': 'Não foi possível abrir a máquina. {detalle}',
    'extensiones.no_valido':
      'Essa pasta não é um plugin utilizável: não traz habilidades, hooks nem servidores MCP.',
    'extensiones.con_enlaces':
      'O plugin contém um link ({ruta}) que poderia apontar para fora da pasta. Não foi aberto.',
    'extensiones.muy_grande':
      'O plugin é grande demais (máximo de {archivos} arquivos e {megas} MB).',
    'extensiones.sin_confirmar': 'É preciso confirmar antes de continuar.',
    'extensiones.cambio': 'O conteúdo mudou. Revise-o de novo antes de aprovar.',
    'extensiones.bloqueado': 'O hook «{nombre}» interrompeu a pergunta. {detalle}',
    'git.unir_fallo': 'Não foi possível unir. O projeto ficou como estava. {detalle}',
    'git.sin_identidad':
      'Falta dizer quem assina os commits. Escreva seu nome e e-mail em Ver repositório › Alterações.',
    'git.rama_invalida': 'Esse nome de branch não é válido: use letras, números, hifens ou /.',
    'git.rama_existe': 'Já existe uma branch com esse nome.',
    'git.rama_fallo': 'Não foi possível mudar de branch. {detalle}',
    'pruebas.base_real':
      'Os testes usariam o banco de dados real e poderiam esvaziá-lo: não foram executados.',
    'copias.nube_sin_programa':
      'Falta o rclone, o programa que envia à nuvem. Baixe-o em Cópias › Configurar › Nuvem com sua conta.',
    'copias.nube_sin_cuenta': 'Conecte primeiro sua conta da nuvem em Cópias › Configurar.',
    'copias.nube_sesion':
      'A nuvem não aceitou a sessão (expirou, a permissão foi removida ou a senha está errada). Conecte a conta de novo.',
    'copias.nube_sin_espacio':
      'Sua nuvem não tem espaço para a cópia. Libere espaço ou guarde menos cópias.',
    'copias.nube_red': 'Não foi possível conectar à nuvem. Verifique a internet e tente de novo.',
    'copias.nube_fallo': 'A nuvem respondeu com um erro. Tente de novo em alguns minutos.',
    'copias.nube_sin_respuesta':
      'O login não foi concluído no navegador em 5 minutos. Clique em Conectar novamente e aceite a permissão na página que se abre.',
    'ia.bloqueada':
      'O provedor bloqueou a resposta com seus filtros de conteúdo. Escreva o pedido de outra forma ou use outro modelo.',
    'escritorio.sin_cliente':
      'Não há nenhum programa de Área de Trabalho Remota neste computador. No Linux instale o FreeRDP ou o Remmina; no Mac instale o “Windows App” pela App Store. Depois clique em Conectar novamente.',
    'escritorio.no_abrio':
      'A Área de Trabalho Remota fechou logo em seguida: confira o usuário e a senha, e se esse usuário pode entrar pela Área de Trabalho Remota.',
    'sftp.nombre_invalido': 'Esse nome não vale no servidor: não use barras nem o deixe vazio.',
    'sftp.cancelado': 'A transferência foi cancelada.',
    'sftp.no_existe': 'Isso não está mais no servidor: leia a pasta novamente.',
    'sftp.sin_permiso':
      'Seu usuário não tem permissão para isso no servidor. Tente na sua pasta pessoal ou entre com outro usuário.',
    'sftp.disco_lleno': 'Não há mais espaço no disco: libere espaço e tente novamente.',
    'sftp.fallo':
      'O servidor não conseguiu concluir a operação. Leia a pasta novamente e tente outra vez.',
    'sftp.solo_archivos':
      'Só é possível enviar e baixar arquivos avulsos. Compacte a pasta para transferi-la inteira.',
    'sftp.ya_existe': 'Já existe algo chamado “{nombre}” no servidor: escolha outro nome.',
    'sftp.no_reemplazable':
      '“{nombre}” é uma pasta no servidor e não pode ser substituída por um arquivo.',
    'sftp.carpeta_no_vacia': 'A pasta não está vazia: exclua antes o que há dentro.',
    'sftp.no_disponible':
      'Este servidor não permite ver seus arquivos por SSH (SFTP desativado). O terminal continua funcionando.',
    'sftp.ocupado': 'Já há uma transferência em andamento: espere terminar ou cancele-a.',
    'proyectos.destino_no_elegido':
      'Clone dentro da sua pasta de projetos ou de uma escolhida com “Escolher pasta”.',
    'copias.nube_cancelada': 'O login foi cancelado.',
    'copias.nube_carpeta':
      'O nome da pasta na nuvem não é válido: use letras, números, espaços, pontos, hifens ou parênteses.',
    'cast.no_existe': 'Essa gravação já não está na pasta.',
    'cast.no_guardada':
      'Não foi possível salvar a gravação. Verifique o espaço livre e as permissões da pasta de dados e clique em “Tentar de novo”.',
    'telegram.cambio_no_guardado':
      'Não foi possível salvar a alteração no disco: tudo continua como estava. Verifique o espaço e as permissões da pasta de dados e tente de novo.',
    'telegram.espera_sin_aviso':
      'A espera de 24 h precisa de alguém para avisar: vincule antes um chat do Telegram ou do WhatsApp, ou use o código de recuperação ou o do e-mail.',
  },
};
