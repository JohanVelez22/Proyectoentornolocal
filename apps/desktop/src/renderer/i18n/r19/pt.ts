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
    visitantes: (n: number): string => `${n} pessoas diferentes`,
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
    descargas: (n: string): string => `${n} downloads`,
    comentarios: (n: number): string => `${n} comentários`,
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
};
