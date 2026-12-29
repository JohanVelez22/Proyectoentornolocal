/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19Pt: TextosR19 = {
  avisos: {
    filtrar: 'Filtrar as notificações',
    todos: 'Todas',
    error: 'Erros',
    aviso: 'Avisos',
    info: 'Informação',
    sinLeer: 'Não lidas',
    nada: 'Não há notificações deste tipo.',
  },
  tonos: {
    elegir: 'Escolher o toque',
    fuerte: 'alto',
    probar: 'Testar',
    detener: 'Parar',
  },
  hora: {
    formato: 'Formato da hora',
    formatoAyuda: 'Como as horas aparecem em todo o programa: 5:00 PM ou 17:00.',
    automatico: 'Automático',
    doce: '12 h',
    veinticuatro: '24 h',
    horas: 'Horas',
    minutos: 'Minutos',
  },
  cercanos: {
    titulo: 'O que vem aí',
    ver: 'Ver na Agenda',
    tarde: 'Lembrar mais tarde',
    hora: 'Ocultar até a hora',
    insistir: 'Lembrar com antecedência',
    insistirAyuda:
      'Nos dois dias anteriores, aparece ao abrir o programa e a cada quatro horas, só de dia, até você responder ou chegar a hora.',
    evento: 'Avisar-me deste evento',
    eventoAyuda: 'Nos dois dias anteriores e, se tiver hora, também 1 hora e 10 minutos antes.',
  },
  bot: {
    reservado:
      'Essa informação não é permitida: eu a reservo para respeitar a integridade do projeto. Explico com prazer como usar qualquer parte do WolfCore Dev.',
    esto: 'Isto é o que você tem anotado:',
    nada: 'Você não tem nada anotado por enquanto.',
    mas: (n: number): string => `e mais ${n}`,
    abrir: 'Abrir',
    apagada: 'desligado',
    yaTieneAntes: 'Antes de criar, olhei o que você já tem, e há algo muito parecido:',
    yaTiene: 'Você já tem',
    deTodosModos: 'Criar mesmo assim',
    yaEnMarcha: 'Já está em execução.',
    yaDetenido: 'Já está parado.',
    alModelo: 'Não era isso: enviar ao modelo',
  },
  chat: {
    guardarTodos: (n: number): string => `Salvar os ${n} arquivos`,
    guardarTodosAyuda: 'Escolha uma pasta: todos são salvos com o nome e nada é substituído.',
    guardados: (n: number): string => `${n} arquivos salvos`,
    guardarRespuesta: 'Salvar como…',
    guardado: 'Salvo',
    formatos: {
      docx: 'Documento do Word',
      pdf: 'PDF',
      xlsx: 'Excel (as tabelas)',
      html: 'Página web (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'Estrelas, problemas relatados, comentários, mudanças, ramos e downloads dos seus repositórios, sem abrir o site.',
  },
  github: {
    conectar:
      'Conecte sua conta para ver como vão seus repositórios. Apenas consulta: nada é publicado sem a sua confirmação.',
    buscar: 'Buscar nos repositórios',
    seguir: 'Seguir',
    seguirAyuda:
      'Busque qualquer repositório: digite dono/nome, cole o endereço ou algumas palavras e escolha qual seguir.',
    dejar: 'Deixar de seguir',
    siguiendo: 'Seguindo',
    perdido: (repo: string): string =>
      `O GitHub não encontra mais ${repo}: pode ter mudado de nome, ficado privado ou sido excluído.`,
    vacio: 'Ainda não há repositórios. Publique um projeto em Projetos ou siga um.',
    volver: 'Todos os repositórios',
    privado: 'Privado',
    publico: 'Público',
    sugerencias: {
      tema: (x: string): string =>
        `«${x}» é uma página de tópicos do GitHub, não um repositório. Estes são os mais populares do tópico; escolha um para seguir:`,
      cuenta: (x: string): string =>
        `«${x}» é uma conta do GitHub, não um repositório. Estes são os seus repositórios:`,
      busqueda: (x: string): string =>
        `«${x}» não é um repositório. Estes correspondem à pesquisa:`,
      noEncontrado: (x: string): string =>
        `O GitHub não encontra «${x}»: não existe, mudou de nome ou é privado e a sua conta não o pode ver. Talvez procurasse um destes:`,
      invalido: 'Isso não é um repositório do GitHub.',
      ninguno: 'Não apareceu nenhum repositório.',
      ejemplos:
        'Formas válidas: vuejs/pinia · https://github.com/vuejs/pinia · git@github.com:vuejs/pinia.git',
      cerrar: 'Fechar',
      titulo: 'Não é um repositório',
    },
    visibilidad: {
      titulo: 'Mostrar',
      todos: 'Todos',
      publicos: 'Públicos',
      privados: 'Privados',
      seguidos: 'Seguidos',
    },
    abrir: 'Abrir no GitHub',
    consultado: (cuando: string): string => `Consultado: ${cuando}`,
    cifras: {
      estrellas: 'Estrelas',
      descargas: 'Downloads',
      problemas: 'Problemas abertos',
      propuestas: 'Propostas abertas',
      copias: 'Cópias (forks)',
      observadores: 'Observadores',
      visitas: 'Visitas (14 dias)',
    },
    visitantes: (n: number): string => (n === 1 ? '1 pessoa' : `${n} pessoas diferentes`),
    cifraAyuda: {
      estrellas: 'Ver quem deu estrela',
      descargas: 'Ver as versões e seus downloads',
      problemas: 'Ver os problemas abertos',
      propuestas: 'Ver as propostas abertas',
      copias: 'Ver as cópias no GitHub',
      observadores: 'Ver quem acompanha no GitHub',
      visitas: 'Ver o tráfego no GitHub',
    },
    tipoFiltro: {
      titulo: 'Tipo',
      todos: 'Tudo',
      problemas: 'Problemas',
      propuestas: 'Propostas',
    },
    buscarRepo: 'Buscar',
    encontrado: {
      titulo: 'Repositório encontrado',
      texto: 'Este é o repositório. Clique em «Seguir» para tê-lo na sua lista:',
      resultados: 'Resultados',
    },
    pestanas: {
      conversaciones: 'Problemas e propostas',
      cambios: 'Mudanças',
      ramas: 'Ramos',
      versiones: 'Versões',
      estrellas: 'Últimas estrelas',
    },
    filtro: {
      titulo: 'O que mostrar',
      abiertos: 'Abertos',
      cerrados: 'Fechados',
      todos: 'Todos',
    },
    tipo: {
      problema: 'Problema',
      propuesta: 'Proposta',
    },
    estado: {
      abierto: 'Aberto',
      cerrado: 'Fechado',
      fusionado: 'Incorporado',
    },
    sinConversaciones: 'Nada por aqui: ninguém relatou algo assim.',
    sinVersiones: 'Este repositório não publicou versões.',
    sinEstrellas: 'Ninguém deu estrela ainda, ou o GitHub não mostra quem.',
    principal: 'Principal',
    previa: 'De teste',
    descargas: (n: string): string => (n === '1' ? '1 download' : `${n} downloads`),
    comentarios: (n: number): string => (n === 1 ? '1 comentário' : `${n} comentários`),
    anteriores: (n: number): string => `Há ${n} comentários anteriores: veja-os no GitHub.`,
    sinTexto: 'Sem descrição.',
    responder: 'Sua resposta',
    publicar: 'Publicar resposta',
    confirmar: (repo: string, usuario: string): string =>
      `Será publicada em ${repo} com sua conta (${usuario}) e visível a quem puder ver o repositório.`,
    publicada: 'Resposta publicada',
    bloqueada: 'Esta conversa está fechada a comentários.',
    verTodo: 'Ver estrelas, ramos e versões',
    deOtros: 'O que outras pessoas escrevem no GitHub é mostrado como está; nada se abre sozinho.',
    archivos: 'Arquivos',
  },
  ia: {
    pensar: 'Pensar mais',
    pensarSi:
      'Pensar mais está ativado: o modelo raciocina antes de responder e demora mais. Clique para respostas diretas.',
    pensarNo:
      'O modelo responde direto (mais rápido). Clique para que pense mais nas perguntas difíceis.',
    masModelos: 'Mais modelos',
    claveGratis: 'Usar uma chave grátis…',
    respaldo: (p: string): string =>
      `O modelo deste computador respondeu porque ${p} não conseguiu.`,
    suscripcion: (donde: string): string =>
      `Já paga Claude, ChatGPT ou Gemini? Essas assinaturas são usadas com os programas oficiais, em ${donde}. O chat e o assistente usam chaves de API (há gratuitas) ou um modelo deste computador.`,
    supertonic: (i: string): string =>
      `4 vozes que falam ${i}. Menos da metade do tamanho do Kokoro e mais rápido.`,
    geminiGratis:
      'Vozes muito naturais e grátis com uma chave do Google AI Studio, com limite diário. No nível gratuito, o Google pode usar os textos para melhorar seus produtos.',
    lecturaIntro:
      'Por padrão, as respostas são lidas neste computador. Se preferir uma voz do Google Gemini (grátis com sua chave), da OpenAI ou de outro provedor compatível, escolha-a aqui. O bot do Telegram continua respondendo com as vozes deste computador.',
    lecturaSinProveedor:
      'Não há nenhum provedor com vozes. Adicione o Google Gemini (grátis com uma chave do AI Studio), a OpenAI ou um compatível que ofereça /audio/speech.',
    lecturaAgregar:
      'O Google Gemini tem vozes grátis e a OpenAI oferece as suas (gpt-4o-mini-tts): em «Adicionar provedor» escolha um dos dois.',
  },
  raiz: {
    etiqueta: 'Pasta que abre no navegador',
    misma: 'A pasta do projeto',
    ayuda: 'É reconhecida sozinha. Mude apenas se a página aparecer em branco ou der 404.',
    subio: (carpeta: string): string =>
      `Você escolheu a pasta pública do projeto. Usa-se a do projeto completo: ${carpeta}`,
    bajo: (carpeta: string): string =>
      `O projeto está dentro da pasta escolhida. Usa-se: ${carpeta}`,
  },
  permiso: {
    titulo: 'Permissão para os domínios',
    dado: 'O Windows não pede mais',
    falta: 'O Windows pede sempre',
    dar: 'Não pedir de novo',
    quitar: 'Voltar a pedir',
    ayuda:
      'O Windows pede permissão ao adicionar um domínio. Aceite uma única vez e os próximos sites são criados sem janelas. Vale só para domínios locais, como .test.',
    hecho: 'Pronto: os próximos sites são criados sem janelas do Windows.',
    retirado: 'O Windows voltará a pedir permissão ao adicionar um domínio.',
    fallo: 'A permissão não foi dada. Tudo bem: o Windows vai pedi-la quando for preciso.',
  },
  abre: {
    reparar: 'Reparar tudo',
    repararAyuda:
      'Instala a versão que falta, liga o que o projeto precisa e reinicia os seus processos.',
    errorComprobar: 'Não foi possível verificar o projeto',
    reparando: 'Reparando…',
    nadaQueReparar: 'Não havia nada a reparar: o projeto já tem o que precisa.',
    informe: {
      titulo: 'Relatório da reparação',
      intro: 'Isto é o que «Reparar tudo» encontrou e o que fez, passo a passo.',
      hecho: {
        instalar: (x: string) => `Faltava ${x}: foi instalado.`,
        configuracion: 'A configuração do Nginx dos seus sites foi refeita.',
        encender: (x: string) => `${x} estava desligado: foi ligado.`,
        proceso: (x: string) => `${x} estava parado: foi iniciado de novo.`,
      },
      fallo: {
        instalar: (x: string) => `Falta ${x} e não foi possível instalá-lo.`,
        configuracion: 'Não foi possível refazer a configuração do Nginx.',
        encender: (x: string) => `${x} está desligado e não foi possível ligá-lo.`,
        proceso: (x: string) => `${x} está parado e não foi possível iniciá-lo.`,
      },
      abre: (x: string) => `Resultado: o projeto já abre em ${x}`,
      noAbre: 'Resultado: ainda há algo que impede de abri-lo:',
      puertoAjeno:
        'Reparar não fecha programas alheios ao WolfCore: feche-o você ou mude a porta nas Definições.',
      entendido: 'Percebi',
      copiar: 'Copiar relatório',
      copiado: 'Relatório copiado',
    },
    hecho: 'Isto foi o que se fez:',
    pasos: {
      instalar: 'Instalado',
      configuracion: 'Configuração regenerada',
      encender: 'Ligado',
      proceso: 'Iniciado',
    },
    porReparar: {
      instalar: 'Instalar',
      encender: 'Ligar',
      iniciar: 'Iniciar',
    },
    faltaVersion: (nombre: string, pide: string): string =>
      `O projeto pede ${nombre} ${pide}, que não está instalado.`,
    faltaPista: 'Clique em «Reparar tudo», à direita, para instalá-la.',
    faltaUsa: (nombre: string, pide: string, usa: string): string =>
      `O projeto pede ${nombre} ${pide}, que não está instalado; enquanto isso usa-se ${usa}.`,
    instalar: 'Instalar',
    instalando: 'Instalando…',
    sinVersion: (nombre: string, pide: string): string =>
      `Não há uma versão de ${nombre} ${pide} com checksum oficial. Escolha outra em Serviços › Versões.`,
    noInstalado: 'Não instalado',
    sinProyecto: (dominio: string): string => `Não há nenhum projeto com o domínio ${dominio}.`,
    menu: 'Verificar se abre',
    titulo: (sitio: string): string => `${sitio} abre?`,
    codigo: (codigo: number): string => `O navegador mostra o erro ${codigo}.`,
    causas: {
      carpeta:
        'A pasta escolhida não tem página inicial. Escolha a pasta do projeto ou a pasta pública dele.',
      sitio_desconocido:
        'O servidor web ainda não conhece este site. Abra-o em Editar e salve para registrá-lo de novo.',
      host_rechazado:
        'O projeto não aceita este domínio. Adicione .test aos hosts permitidos na configuração (no Django, ALLOWED_HOSTS em settings.py).',
      proceso:
        'O servidor do projeto está desligado ou ainda iniciando. Ligue-o e verifique de novo.',
      php: 'O PHP não responde. Reinicie-o em Serviços.',
      dependencias: 'Faltam as dependências do projeto. Repita a preparação para instalá-las.',
      clave_app: 'Falta a chave da aplicação (APP_KEY). Repita a preparação para gerá-la.',
      base_apagada:
        'O banco de dados está desligado ou usa outra porta. Ligue-o em Serviços e confira DB_PORT no .env.',
      base_falta:
        'O banco de dados do .env não existe. Repita a preparação: ela o cria ou restaura seu backup.',
      base_clave:
        'O banco de dados recusa o usuário ou a senha. Confira DB_USERNAME e DB_PASSWORD no .env.',
      base_tablas:
        'Faltam tabelas no banco de dados. Repita a preparação: ela cria as tabelas ou restaura seu backup.',
      base_controlador:
        'Falta ao PHP a extensão deste banco de dados. Ative-a em Serviços, na configuração do PHP.',
      compilar: 'Faltam os estilos e scripts compilados. Repita a preparação para compilá-los.',
      sin_portada:
        'O projeto funciona, mas não tem página no endereço principal. Tente outro endereço dele, como /admin ou /api.',
      tarda:
        'O projeto demora demais para responder. Na primeira vez pode ser normal: espere um minuto e verifique de novo.',
      error_proyecto:
        'O servidor funciona, mas o código do projeto falha. O motivo exato está nos registros.',
    },
    acciones: {
      editar: 'Editar o site',
      preparar: 'Repetir a preparação',
      env: 'Abrir o .env',
      registros: 'Ver registros',
      servicios: 'Ir para Serviços',
    },
  },
  doctor: {
    buscarCausa: 'Encontrar a causa com o Doctor',
  },
  red: {
    sinConexion:
      'Não foi possível conectar ao servidor. Verifique sua conexão com a Internet e tente de novo. Se ela estiver boa, aguarde um momento: o serviço pode estar fora do ar, ou bloqueado por um antivírus, uma VPN ou um proxy.',
  },
  revision: {
    titulo: (dominio: string): string => `Revisar ${dominio}`,
    menu: 'Revisar projeto',
    etiqueta: 'Revisão',
    sinHacer: 'Ainda não revisado',
    intro:
      'O WolfCore percorre seu projeto como um visitante e diz o que falha e como corrigir. Com sua permissão, corrige as falhas conhecidas. Ao revisar, não envia formulários nem apaga nada.',
    limite:
      'Não verifica pagamentos, cálculos nem formulários: teste isso você mesmo antes de publicar.',
    paginas: 'Páginas a revisar',
    hasta: (n: number): string => `Até ${n}`,
    externos: 'Verificar também os links para outros sites',
    externosAyuda: 'Pergunta a esses sites se a página existe. Precisa de Internet.',
    capturas: 'Guardar capturas de evidência',
    capturasAyuda:
      'Uma imagem da página inicial e das páginas com problemas. Guardadas no seu equipamento.',
    evidenciaTitulo: 'Evidência',
    borrarCapturas: 'Apagar capturas',
    capturasBorradas: 'Capturas apagadas.',
    sesion: 'Entrar antes de revisar',
    sesionAyuda:
      'Abre-se uma janela com seu projeto para você entrar e revisar também as páginas privadas. A sessão é esquecida ao terminar.',
    empezar: 'Revisar agora',
    otraVez: 'Revisar de novo',
    detener: 'Parar',
    continuar: 'Já entrei, continuar',
    ventanaSesion: 'Entre e feche esta janela para começar a revisão',
    esperandoSesion: 'Entre na janela que se abriu. A revisão começa quando você a fechar.',
    mirando: (ruta: string): string => `Olhando ${ruta}`,
    comprobando: 'Verificando links e arquivos…',
    bien: 'Tudo em ordem: não encontrei nada a corrigir.',
    nivel: {
      grave: 'A corrigir',
      aviso: 'Vale olhar',
      sugerencia: 'Para melhorar',
    },
    vistas: (n: number): string => `Páginas revisadas: ${n}`,
    ultima: (fecha: string): string => `Última revisão: ${fecha}`,
    resueltos: (n: number): string => `Corrigido desde a última vez: ${n}`,
    pendientes: (n: number): string =>
      `Páginas não visitadas pelo limite: ${n}. Escolha mais páginas para incluí-las.`,
    omitidos: (n: number): string =>
      `Links que não abri porque poderiam apagar, enviar ou encerrar a sessão: ${n}`,
    pidenSesion: (n: number): string =>
      `Páginas que pedem para entrar: ${n}. Marque «Entrar antes de revisar» para incluí-las.`,
    cancelada: 'Revisão parada: isto é só uma parte.',
    verPaginas: 'Ver as páginas revisadas',
    mas: (n: number): string => `e mais ${n}`,
    copiar: 'Copiar o relatório',
    copiado: 'Relatório copiado',
    abrir: 'Abrir a página',
    sinProblemas: 'Sem problemas',
    tipo: {
      no_abre: 'A página não abre',
      error_servidor: 'A página falha por dentro',
      error_visible: 'Um erro aparece na página',
      archivo_expuesto: 'Um arquivo privado está visível na web',
      enlace_roto: 'Link que não leva a lugar nenhum',
      pagina_vacia: 'A página aparece em branco',
      recurso_falta: 'Falta um arquivo que a página precisa',
      imagen_rota: 'Imagem que não aparece',
      error_js: 'Erro de JavaScript',
      lenta: 'Demora demais para carregar',
      movil_desborda: 'Sai da tela no celular',
      movil_sin_ajuste: 'Não se adapta ao celular',
      contenido_mixto: 'Conteúdo sem cadeado numa página segura',
      certificado: 'O navegador desconfia do cadeado',
      externo_roto: 'Link para outro site que não existe mais',
      pesada: 'Arquivos muito pesados',
      sin_titulo: 'Página sem título',
      imagen_sin_texto: 'Imagem sem descrição',
      sin_nombre: 'Campo ou botão sem nome',
      sin_idioma: 'Não diz em que idioma está',
    },
    ayuda: {
      no_abre:
        'O projeto não respondeu como devia. Verifique se os serviços estão ligados em Serviços ou deixe o Doctor procurar a causa.',
      error_servidor:
        'O código do projeto parou com um erro e o visitante não vê a página. Veja os registros: a primeira linha diz o que falta. Muitas vezes é o banco de dados ou um dado do .env.',
      error_visible:
        'A página abre, mas mostra uma mensagem de erro do código. Ela diz o arquivo e a linha do problema: corrija ali.',
      archivo_expuesto:
        'Quem abrir esse endereço veria dados internos, até chaves. Faça o projeto servir só a pasta pública (no Laravel, public) e não publique até corrigir.',
      enlace_roto:
        'Quem clicar verá «não encontrado». Corrija o endereço nessa página ou crie a que falta.',
      pagina_vacia:
        'Respondeu, mas não mostra nada. Costuma ser um erro de JavaScript ou falta compilar: execute npm run build ou ligue o processo de desenvolvimento.',
      recurso_falta:
        'Sem ele, a página pode aparecer sem estilos ou não funcionar. Confira o nome do arquivo; se usa Vite, execute npm run build.',
      imagen_rota:
        'Verifique se o arquivo existe e se o nome coincide, inclusive maiúsculas. No Laravel, se um usuário a enviou, execute php artisan storage:link.',
      error_js:
        'Não se nota à primeira vista, mas algum botão, menu ou lista pode não responder. A mensagem diz o que falhou.',
      lenta:
        'Demorou mais de 3 segundos também ao repetir. Costuma ser uma lista muito longa sem paginação, muitas consultas ao banco ou imagens pesadas.',
      movil_desborda:
        'É preciso deslizar para o lado para ler. O detalhe diz qual peça é: dê a ela largura máxima de 100% ou, se for tabela, coloque-a numa caixa com rolagem.',
      movil_sin_ajuste:
        'No celular ficará minúscula. Adicione dentro de <head>: <meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        'O navegador pode bloqueá-lo. Troque http:// por https:// nesse endereço; no Laravel, confira também APP_URL.',
      certificado:
        'Ao abrir o projeto aparecerá «não é seguro». Vá a HTTPS e instale o certificado local do WolfCore.',
      externo_roto:
        'A página de destino respondeu que não existe. Atualize o endereço ou remova o link.',
      pesada:
        'Com conexão lenta vai demorar muito. Se forem imagens, reduza-as ou converta para WebP em Ferramentas › Imagens.',
      sin_titulo:
        'É o nome que aparece na aba e no Google. Coloque-o em <title>, dentro de <head>.',
      imagen_sin_texto:
        'Pessoas cegas e o Google não sabem o que ela mostra. Adicione alt="o que se vê", ou alt="" se for só enfeite.',
      sin_nombre:
        'Não se sabe o que pede ou faz. Dê um <label> ao campo, ou aria-label="o que faz" se o botão só tiver um ícone.',
      sin_idioma:
        'Os navegadores podem oferecer uma tradução errada. Escreva o idioma no início: <html lang="pt">.',
    },
    reales:
      'Este projeto usa dados reais. A revisão só abre páginas, mas faça antes uma cópia do banco, caso alguma altere dados ao abrir.',
    arreglo: {
      encender_base: 'Ligar o banco de dados',
      dependencias: 'Instalar o que falta',
      clave_app: 'Criar a chave do projeto',
      base: 'Criar o banco de dados',
      tablas: 'Criar as tabelas que faltam',
      compilar: 'Compilar os estilos',
      imagenes: 'Vincular as imagens enviadas',
    },
    arreglarTodo: (n: number): string => `Corrigir o possível (${n})`,
    arreglar: 'Corrigir',
    confirmar: (nombre: string): string => `Corrigir ${nombre}?`,
    seHara: 'Isto é o que será feito no seu projeto. Seu código não é alterado.',
    conCopia: 'Antes é salva uma cópia do banco. Se a cópia falhar, nada é alterado.',
    arreglando: 'Corrigindo… Pode levar alguns minutos.',
    hecho: 'Correção aplicada. Revisando de novo para confirmar.',
    sinArreglar: 'Não foi possível concluir a correção.',
    copiaEn: (ruta: string): string => `Cópia do banco: ${ruta}`,
    preguntarTodo: 'Perguntar tudo ao Zen-Pas',
    pregunta: (nombre: string): string =>
      `Revisei meu projeto ${nombre} e saiu isto. O que corrijo primeiro e como, passo a passo?`,
    doctorTitulo: 'Projetos com algo a corrigir',
    verYArreglar: 'Ver e corrigir',
    aplicado: 'Correção aplicada.',
  },
  temas: {
    propios: 'Seus temas',
    crear: 'Criar um tema',
    editar: (nombre: string): string => `Editar “${nombre}”`,
    tituloNuevo: 'Novo tema',
    tituloEditar: 'Editar tema',
    ayuda: 'Mude as cores e veja o resultado na hora. Nada é aplicado até você salvar.',
    nombre: 'Nome do tema',
    nombreInicial: 'Meu tema',
    nombreFalta: 'Digite um nome para o tema.',
    partir: 'Começar pelas cores de',
    fondo: 'Fundo',
    degradado: 'Fundo com degradê',
    fondo2: 'Segunda cor do fundo',
    tarjeta: 'Cartões e menu',
    acento: 'Cor principal',
    texto: 'Texto',
    vista: 'Assim vai ficar',
    modoClaro: 'Tema claro',
    modoOscuro: 'Tema escuro',
    legible: 'Tudo fica fácil de ler com essas cores.',
    ajustado: (colores: string): string =>
      `Para que tudo fique fácil de ler, isto é levemente ajustado ao exibir: ${colores}.`,
    guardar: 'Salvar e usar',
    borrar: 'Excluir tema',
    borrarAviso: (nombre: string): string =>
      `Excluir “${nombre}”? Não dá para recuperar. Se você o estiver usando, volta o tema do WolfCore.`,
    lleno: (max: number): string =>
      `Você já tem ${max} temas deste tipo. Exclua um para salvar outro.`,
    creado: 'Criado por você',
    acentoAqui: 'Este tema usa a própria cor principal: você pode mudá-la ao editá-lo.',
  },
  avance: {
    corregir: (nombre: string): string =>
      `Corrija no código de “${nombre}” estas falhas que a revisão encontrou, sem mudar mais nada:`,
    restante: (x: string): string => `Faltam cerca de ${x}`,
    paso: (a: number, b: number): string => `Passo ${a} de ${b}`,
    memoria: {
      medir: 'Medindo a memória',
      elegir: 'Escolhendo os programas',
      vaciar: (n: number): string => `Liberando a memória de ${n} programas`,
      cache: 'Esvaziando o cache: aceite a permissão do Windows',
      comprobar: 'Verificando o resultado',
    },
  },
  revisarFicha: {
    nombre: 'Revisar projeto',
    descripcion:
      'Testa seu projeto como um visitante: encontra páginas quebradas, erros e falhas de segurança, e diz como corrigi-los.',
  },
  revisarHerr: {
    elegir: 'Escolha o projeto que deseja testar.',
    sinProyectos: 'Você ainda não tem projetos. Adicione um e volte para revisá-lo.',
    revisar: 'Revisar',
    irProyectos: 'Ir para Projetos',
  },
  gitRepo: {
    nota: 'Veja o que mudou, salve com um commit e envie daqui. Nada é enviado sem a sua confirmação.',
    botonAyuda: 'Alterações, commits, ramificações e atividade deste projeto',
    subir: 'Enviar',
    subirTitulo: 'Enviar seus commits?',
    subirTexto: (rama: string): string =>
      `Os commits da ramificação “${rama}” serão enviados ao repositório remoto. O que já está lá não é apagado nem substituído.`,
    subido: (n: number, destino: string): string => `Commits enviados para ${destino}: ${n}`,
    alDia: 'Tudo já estava enviado.',
    traerPrimero:
      'Nada foi enviado: o repositório remoto tem commits que você não tem. Traga as alterações e envie de novo.',
    sinRemoto: 'Este projeto ainda não está no GitHub. Publique-o pelo cartão dele.',
    sinCommits:
      'Nada foi enviado: este projeto ainda não tem nenhum commit. Faça pelo menos um e envie de novo.',
    nadaQueSubir: 'Não há nada novo para enviar.',
    bloqueadoSubir:
      'Nada foi enviado: estes arquivos contêm chaves ou dados privados que ficariam à vista.',
    bloqueadoPreparar: 'Ficaram de fora por segurança: parecem guardar chaves ou cópias de dados.',
    consejoClaves:
      'Guarde as chaves no arquivo .env e adicione-o ao .gitignore. Se uma chave já foi enviada, troque-a.',
    incluir: (ruta: string): string => `Incluir ${ruta} no commit`,
    ejemplo: 'Escreva o que mudou, ex.: Corrigir o formulário de contato',
    seGuardan: (n: number): string => `Arquivos que serão salvos: ${n}`,
    marque: 'Marque os arquivos que deseja salvar.',
    firmaTitulo: 'Com que nome você assina suas alterações?',
    firmaTexto:
      'O Git pede um nome e um e-mail para cada commit. Eles são salvos só neste projeto. Se você o publicar, quem vir o repositório poderá ver o e-mail.',
    firmaNombre: 'Nome',
    firmaCorreo: 'E-mail',
    actividad: 'Atividade',
    actividadAyuda:
      'O que aconteceu neste projeto, do mais novo ao mais antigo: commits, envios, GitHub, erros e revisões.',
    filtroTodo: 'Tudo',
    filtroCambios: 'Alterações',
    filtroErrores: 'Erros e revisão',
    subida: (destino: string): string => `Alterações enviadas para ${destino}`,
    recibido: (destino: string): string => `Alterações recebidas de ${destino}`,
    veces: (n: number): string => `Visto ${n} vezes`,
    revisionBien: 'Revisão do projeto: tudo em ordem',
    revisionMal: (n: number): string => `Revisão do projeto: ${n} para corrigir`,
    sinActividad: 'Ainda não há nada para mostrar aqui.',
    copiar: 'Copiar relatório',
    deshacer: 'Desfazer',
    deshacerArchivo: (r: string): string => `Desfazer as alterações de ${r}`,
    deshacerGrupo: 'Desfazer todos',
    deshacerGrupoAyuda: 'Devolve estes arquivos ao estado do último commit',
    deshacerTitulo: 'Desfazer as alterações?',
    deshacerTexto: (n: number, l: string): string =>
      `Voltam ao estado do último commit; se algum for novo, é removido. Arquivos: ${n} (${l}). Antes é guardada uma cópia que poderá recuperar com «Recuperar o desfeito».`,
    deshecho: (n: number): string => `Alterações desfeitas: ${n}`,
    recuperar: (n: number): string => `Recuperar o desfeito (${n})`,
    recuperarAyuda: 'Há alterações desfeitas guardadas numa cópia.',
    recuperado: 'O desfeito foi recuperado.',
  },
  crearImagenesFicha: {
    nombre: 'Criar imagens',
    descripcion:
      'Gere imagens com IA a partir de uma descrição, ou edite uma que você envie; com Gemini, OpenAI ou um servidor local.',
  },
  editarIaFicha: {
    nombre: 'Editar com IA',
    descripcion:
      'Peça uma mudança no seu projeto e veja-a em vermelho e verde antes de aceitar, com a página ao vivo ao lado.',
  },
  editarIa: {
    proyecto: 'Projeto',
    quien: 'Quem faz a mudança',
    conModelo: 'Modelo de IA',
    conAsistente: 'Assinatura',
    elegirAsistente: 'Escolha um assistente',
    sinInstalar: 'não instalado',
    sinAsistentes:
      'Para usar sua assinatura, instale antes um destes assistentes e entre na conta.',
    irAgentes: 'Instalar assistentes',
    notaAsistente:
      'Trabalha numa cópia do projeto, sem .env nem chaves. Seu código vai para o provedor da sua assinatura.',
    vacioTitulo: 'O que você quer mudar?',
    vacioTexto:
      'Peça com suas palavras. Nada é gravado no projeto até você aceitar, e sempre dá para desfazer.',
    ejemplo1: 'Mude a cor do botão principal e arredonde os cantos',
    ejemplo2: 'Adicione um formulário de contato com nome, e-mail e mensagem',
    ejemplo3: 'Procure erros no código e corrija-os',
    pedir: 'Escreva a mudança que você quer…',
    seguir: 'Peça outro ajuste…',
    archivos: 'Arquivos em que focar (opcional)',
    enviar: 'Propor mudanças',
    detener: 'Parar',
    trabajando: 'Trabalhando no seu projeto…',
    fasePensando: 'Pensando…',
    faseEscribiendo: 'Escrevendo a resposta…',
    faseEditando: (archivo: string): string => `Editando ${archivo}…`,
    faseRevisando: 'Revisando o trabalho…',
    plan: 'Plano',
    sinPropuesta: 'Não propôs nenhuma alteração de arquivo.',
    sinPropuestaPista:
      'Modelos muito pequenos às vezes dizem que mudaram algo sem fazer: tente um maior ou um assistente por assinatura.',
    editar: 'Editar',
    editarAyuda: 'Ajuste a proposta à mão (um texto, um emoji…) antes de aceitá-la.',
    guardarEdicion: 'Salvar alterações',
    editado: 'Salvo: revise e aceite para gravar no projeto.',
    descartado: 'Alteração recusada: o arquivo fica como estava.',
    proponiendo: 'Propondo…',
    faseLeyendo: 'Lendo o arquivo…',
    nueva: 'Nova conversa',
    cambios: 'Mudanças',
    vista: 'Ao vivo',
    historial: 'Histórico',
    pasos: (n: number): string => `Passos: ${n}`,
    pasoLeer: 'Leu',
    pasoBuscar: 'Procurou',
    pasoEditar: 'Propõe mudar',
    pasoCrear: 'Propõe criar',
    pasoBorrar: 'Propõe apagar',
    pasoCorregir: 'Corrige sua proposta para',
    pasoOmitir: 'Não compartilhado',
    sinCambios:
      'Aqui você verá cada mudança proposta: em vermelho o que sai e em verde o que entra.',
    aMedias: 'Parou antes de terminar. Você pode pedir que continue.',
    nada: 'Não conseguiu propor a mudança. Peça com mais detalhes ou escolha um modelo mais capaz.',
    aceptar: 'Aceitar',
    rechazar: 'Rejeitar',
    deshacer: 'Desfazer',
    aceptarTodo: 'Aceitar tudo',
    rechazarTodo: 'Rejeitar tudo',
    deshacerTodo: 'Desfazer tudo',
    aceptado: 'Aceito',
    rechazado: 'Rejeitado',
    nuevo: 'Novo',
    seBorra: 'Será apagado',
    quedan: (n: number): string => `A decidir: ${n}`,
    decidido: 'Tudo decidido',
    iguales: (n: number): string => `Linhas sem mudanças: ${n}`,
    seQuita: 'Sai',
    sePone: 'Entra',
    ajeno: 'Este arquivo mudou fora daqui. Para não sobrescrever nada, peça a mudança de novo.',
    fallos: (lista: string): string => `Não gravados porque mudaram fora daqui: ${lista}`,
    enProyecto: 'Já está no seu projeto',
    historialVacio:
      'Suas conversas sobre este projeto ficarão aqui, para retomar ou desfazer uma mudança outro dia.',
    resumen: (n: number, a: number, p: number): string =>
      `Arquivos: ${n} · Aceitos: ${a} · A decidir: ${p}`,
    abrir: 'Abrir',
    borrar: 'Apagar',
    borrarTexto:
      'Esta conversa é apagada e você não poderá mais desfazer as mudanças dela aqui. Os arquivos do projeto não são tocados.',
    movil: 'Celular',
    tableta: 'Tablet',
    escritorio: 'Completo',
    ancho: 'Largura da página',
    atras: 'Voltar',
    recargar: 'Recarregar',
    navegador: 'Abrir no navegador',
    vistaFallo: 'A página não abriu. Veja aqui mesmo o que falta:',
    errores: (n: number): string => `Erros na página: ${n}`,
    sinErrores: 'Sem erros na página',
    corregir: 'Pedir que corrija',
    corregirTexto: (url: string): string =>
      `A página ${url} mostra estes erros. Encontre a causa e corrija:`,
    sinProyectos: 'Você ainda não tem projetos. Adicione um e volte para editá-lo com IA.',
    secretos: 'Algo com forma de chave foi retirado da sua mensagem antes do envio.',
    origen: 'Editar com IA',
  },
  versiones: {
    titulo: 'Versões',
    cambiar: 'Alterar',
    ocultar: 'Ocultar',
    verResumen: 'PHP, Python, Node…',
    resumenVacio: 'Nenhuma versão escolhida',
    explicacion:
      'Escolha a versão de cada linguagem para este projeto. Ao aplicar, a configuração é atualizada, os seus processos são reiniciados e o que ele precisa é ligado.',
    ninguna: 'Este projeto não usa linguagens com versões para escolher.',
    automatica: 'Automática (a que o projeto pede)',
    elegir: (n: string): string => `Versão de ${n}`,
    sinInstaladas: (n: string): string => `Nenhuma versão de ${n} instalada`,
    instalarOtra: 'Instalar outra',
    aplicar: 'Aplicar',
    elijaOtra: 'Escolha outra versão na lista para aplicar.',
    aplicado: 'Versões alteradas.',
    fallo: 'Não foi possível alterar a versão',
    falta: (n: string, v: string): string => `${n} ${v} (não instalado)`,
    puertosPhp: 'Internas do PHP (FastCGI), fixas por versão',
  },
};
