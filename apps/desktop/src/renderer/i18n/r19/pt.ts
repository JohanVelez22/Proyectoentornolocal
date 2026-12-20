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
    seguirAyuda: 'Siga qualquer repositório: escreva dono/nome ou cole o endereço.',
    dejar: 'Deixar de seguir',
    siguiendo: 'Seguindo',
    perdido: (repo: string): string =>
      `O GitHub não encontra mais ${repo}: pode ter mudado de nome, ficado privado ou sido excluído.`,
    vacio: 'Ainda não há repositórios. Publique um projeto em Projetos ou siga um.',
    volver: 'Todos os repositórios',
    privado: 'Privado',
    publico: 'Público',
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
    menu: 'Revisar meu projeto',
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
};
