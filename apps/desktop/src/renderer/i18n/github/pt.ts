/** Textos del repositorio y de GitHub (P5) en portugués; misma forma que es.ts. */
const plural = (n: number, uno: string, varios: string): string => `${n} ${n === 1 ? uno : varios}`;

export const githubPt = {
  codigos: {
    'git.destino_invalido':
      'O repositório remoto mudou desde a revisão: revise novamente antes de trazer alterações.',
    'git.sin_seguir_pisados':
      'Há arquivos não rastreados que a atualização sobrescreveria: mova-os ou apague-os antes de trazer alterações. Nada foi alterado.',
    'git.subir_fallo': 'Não foi possível enviar: {detalle}',
    'agente.ruta': 'Esse caminho não é válido dentro do projeto: {ruta}',
    'agente.secreto': '«{ruta}» guarda chaves: a IA não o lê nem o altera.',
    'agente.grande': '«{ruta}» é grande demais para editar com IA.',
    'agente.binario': '«{ruta}» não é um arquivo de texto UTF-8 e fica como está.',
    'agente.no_existe': '«{ruta}» não foi encontrado no projeto.',
    'agente.no_se_pudo_escribir':
      'Não foi possível gravar «{ruta}». Verifique se não está aberto em outro programa e se você tem permissão.',
    'agente.sesion_no_existe': 'Essa conversa não existe mais. Comece uma nova.',
    'agente.cambio_fuera':
      '«{ruta}» mudou fora daqui e nada foi sobrescrito. Peça a mudança de novo.',
    'agente.peticion_vacia': 'Escreva o que você quer mudar.',
    'agente.ocupado': 'Já há uma mudança em andamento neste projeto. Espere terminar ou pare-a.',
    'agente.proyecto_grande':
      'O projeto é grande demais para copiar. Use um modelo de IA em vez da assinatura.',
    'agente.asistente_cuota':
      '{agente} diz que o uso da sua assinatura acabou. Espere renovar ou escolha outro.',
    'agente.asistente_sesion':
      '{agente} precisa que você entre na conta. Abra-o uma vez em IA › Agentes, entre e volte.',
    'agente.asistente_fallo':
      '{agente} não conseguiu terminar. Verifique se ele abre bem em IA › Agentes e tente de novo.',
    'git.ruta_sin_cambios': 'Esse arquivo já não tem alterações: atualize a lista.',
    'git.deshacer_sin_confirmar': 'Confirme antes de desfazer as alterações.',
    'git.deshacer_sin_commits':
      'Ainda não há nenhum commit para onde voltar: guarde primeiro um commit.',
    'git.deshacer_fallo': 'Não foi possível desfazer as alterações: {detalle}',
    'git.nada_que_recuperar': 'Não há nada desfeito para recuperar.',
    'git.recuperar_fallo':
      'Não foi possível recuperar o desfeito (a cópia continua guardada): {detalle}',
    'github.repo_invalido':
      'Escreva o repositório como dono/nome ou cole o endereço do github.com.',
    'github.limite':
      'O GitHub pede para esperar um pouco antes de continuar. Tente novamente em alguns minutos.',
    'github.repo_no_encontrado':
      'O GitHub não encontra esse repositório: confira o nome ou se sua conta pode vê-lo.',
    'github.sin_permiso': 'O GitHub não permite que sua conta faça isso neste repositório.',
    'github.sin_respuesta':
      'O GitHub não respondeu. Verifique sua conexão com a internet e tente novamente.',
    'github.demasiados_repos':
      'Você já segue {maximo} repositórios, o máximo: deixe de seguir um primeiro.',
    'github.respuesta_invalida': 'Escreva a resposta antes de publicá-la (até 20.000 caracteres).',
    'github.confirmar_respuesta': 'Confirme que deseja publicar a resposta no GitHub.',
    'github.gh_no_instalado': 'O GitHub CLI (gh) não está instalado: instale-o primeiro.',
    'github.sesion_en_curso': 'Já há um login do GitHub em andamento.',
    'github.sesion_fallo': 'Não foi possível concluir o login no GitHub. Tente novamente.',
    'github.sesion_caducada': 'O código expirou antes de ser autorizado. Peça um novo.',
    'github.sin_sesion': 'Entre no GitHub primeiro.',
    'github.cerrar_sesion_fallo': 'Não foi possível sair do GitHub.',
    'github.url_no_permitida': 'Só são abertos endereços de https://github.com.',
    'github.hilo_invalido': 'A notificação do GitHub não é válida.',
    'github.marcar_fallo': 'Não foi possível marcar como lida no GitHub.',
    'github.nombre_invalido':
      'O nome do repositório só pode conter letras, números, «.», «-» e «_».',
    'github.ya_tiene_remoto': 'O projeto já tem um repositório remoto: não é preciso publicá-lo.',
    'github.dentro_de_otro_repo':
      'A pasta está dentro de outro repositório git: publique-o a partir da pasta principal.',
    'github.remoto_no_vacio':
      'O repositório {nombre} já existe e não está vazio: nada foi enviado. Escolha outro nome.',
    'github.publicar_bloqueado':
      'Foram encontrados {cantidad} arquivos ou dados sensíveis: nada foi enviado.',
    'github.demasiados_archivos':
      'Há mais de {maximo} arquivos: revise o .gitignore (faltam node_modules ou vendor?).',
    'github.sin_archivos': 'Escolha pelo menos um arquivo para enviar.',
    'github.archivo_no_permitido':
      'Um dos arquivos escolhidos já não pode ser enviado: revise novamente.',
    'github.sin_identidad':
      'O git não sabe quem assina os commits: configure seu nome e e-mail no git (user.name e user.email).',
    'github.confirmar_publico':
      'Confirme que qualquer pessoa poderá ver o código antes de publicá-lo abertamente.',
    'github.publicar_fallo':
      'Não foi possível publicar no GitHub. Verifique sua conexão e tente novamente; nada foi forçado.',
    'github.publicar_en_curso': 'Já há uma publicação em andamento.',
  },
  tipoAviso: 'Atividade do GitHub (PRs, comentários, issues e revisões)',
  ui: {
    conexion: {
      iniciarSesion: 'Entrar no GitHub',
      cerrarSesion: 'Sair',
      conectadoComo: (usuario: string) => `Conectado como @${usuario}`,
      preparando: 'Preparando o login…',
      codigoTitulo: 'Digite este código no GitHub',
      copiarYAbrir: 'Copiar código e abrir o GitHub',
      codigoCopiado: 'Código copiado. Cole-o na página do GitHub.',
      codigoAyuda:
        'github.com/login/device será aberto. Entre como preferir (senha, Google, chave de acesso ou verificação em duas etapas) e cole o código. Esta janela será atualizada sozinha.',
      vence: (hora: string) => `O código expira às ${hora}.`,
      esperando: 'Aguardando a sua autorização no GitHub…',
      permisos: (lista: string) =>
        `Permissões solicitadas pelo GitHub CLI: ${lista}. O token fica no repositório de credenciais do sistema; o WolfCore Dev nunca o vê.`,
      cancelado: 'Login cancelado.',
      conectado: (usuario: string) => `Pronto: conectado como @${usuario}.`,
      cerrarTitulo: 'Sair do GitHub?',
      cerrarTexto:
        'O GitHub CLI esquecerá a sua sessão neste computador. Você poderá entrar novamente quando quiser.',
      sesionCerrada: 'Sessão do GitHub encerrada.',
      alternativaToken:
        'Se preferir não usar o GitHub CLI, pode guardar um token (é armazenado criptografado).',
    },
    repositorio: {
      boton: 'Ver repositório',
      titulo: (nombre: string) => `Repositório de ${nombre}`,
      pestanaGrafo: 'Ramificações e histórico',
      pestanaCambios: 'Alterações',
      actualizar: 'Atualizar',
      cargando: 'Lendo o repositório…',
      sinCommits: 'Ainda não há commits neste repositório.',
      truncado: (n: number) => `Mostrando os últimos ${n} commits.`,
      diagrama: 'Diagrama de ramificações',
      leyenda: {
        head: 'HEAD (onde você está)',
        local: 'Ramificação local',
        remota: 'Ramificação remota',
        etiqueta: 'Tag',
        fusion: 'Merge',
      },
      ramasTitulo: 'Ramificações locais',
      sigueA: (upstream: string) => `acompanha ${upstream}`,
      sinUpstream: 'sem ramificação remota',
      porSubir: (n: number) => plural(n, 'commit a enviar', 'commits a enviar'),
      porTraer: (n: number) => plural(n, 'commit a trazer', 'commits a trazer'),
      desaparecida: 'a ramificação remota já não existe',
      actual: 'atual',
      ramasRemotasTitulo: 'Ramos só no remoto',
      soloRemota: 'só no remoto',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: 'Sem alterações: tudo está salvo.',
      zonas: {
        conflicto: 'Em conflito',
        preparado: 'Preparados para o commit',
        sinPreparar: 'Não preparados',
        sinSeguir: 'Não rastreados (novos)',
      },
      estados: {
        A: 'adicionado',
        M: 'modificado',
        D: 'apagado',
        R: 'renomeado',
        C: 'copiado',
        T: 'tipo alterado',
        '?': 'novo',
        U: 'em conflito',
      },
      cambiosTruncados: (n: number) => `Mostrando os primeiros ${n} arquivos.`,
      elegirArchivo: 'Escolha um arquivo para ver suas alterações.',
      binario: 'Arquivo binário: não pode ser exibido.',
      sensible: 'Arquivo com credenciais: o conteúdo não é exibido por segurança.',
      diffTruncado: 'A alteração é muito longa: só o início é exibido.',
      renombradoDesde: (origen: string) => `antes: ${origen}`,
    },
    actualizar: {
      titulo: 'Atualizar a partir do repositório',
      comprobando: 'Verificando o repositório remoto…',
      alDia: (upstream: string) => `Já está atualizado: não há alterações novas em ${upstream}.`,
      avance: (n: number, upstream: string) =>
        `Há ${plural(n, 'commit novo', 'commits novos')} em ${upstream}. Serão trazidos com avanço rápido (fast-forward), sem tocar nos seus arquivos.`,
      yMas: (n: number) => `e mais ${n}`,
      divergida: (adelante: number, atras: number) =>
        `A sua ramificação e a remota têm commits diferentes (${adelante} seus e ${atras} remotos). Não é possível avançar sem fazer merge: resolva com o git. Nada foi alterado.`,
      cambiosLocales: (n: number) =>
        `Você tem ${plural(n, 'arquivo', 'arquivos')} com alterações não salvas. Salve-as (commit) ou descarte-as antes de trazer alterações. Nada foi alterado.`,
      sinUpstream:
        'Esta ramificação não acompanha nenhuma ramificação remota: não há de onde trazer alterações.',
      sinRama: 'O repositório está em um commit solto (sem ramificação): não há nada para trazer.',
      traer: (n: number) => `Trazer ${plural(n, 'commit', 'commits')}`,
      nota: 'Nada é forçado: só se avança se não houver conflitos.',
    },
    publicar: {
      sugerencia: 'Este projeto ainda não está no GitHub.',
      boton: 'Publicar no GitHub',
      titulo: 'Publicar no GitHub',
      intro:
        'Crie um repositório no GitHub com este projeto. Antes de enviar qualquer coisa, verifica-se se não há senhas, chaves ou outros dados sensíveis.',
      conectarPrimero: 'Para publicar, conecte primeiro a sua conta do GitHub.',
      nombre: 'Nome do repositório',
      nombreAyuda: 'Letras, números, «.», «-» e «_».',
      visibilidad: 'Visibilidade',
      privado: 'Privado (recomendado)',
      privadoAyuda: 'Somente você e as pessoas que convidar poderão vê-lo.',
      publico: 'Público',
      publicoAyuda: 'Qualquer pessoa na internet poderá ver o código.',
      publicoTitulo: 'Publicar o código abertamente?',
      publicoTexto:
        'Qualquer pessoa na internet poderá ver, baixar e copiar todo o código que enviar. Verifique se não há dados privados. Tem certeza de que deseja torná-lo público?',
      publicoSi: 'Sim, tornar público',
      publicoNo: 'Manter privado',
      revisando: 'Verificando o projeto…',
      revisar: 'Verificar novamente',
      archivosTitulo: 'Arquivos que serão enviados',
      elegidos: (n: number, total: number) => `${n} de ${total} selecionados`,
      elegirTodo: 'Selecionar tudo',
      quitarTodo: 'Limpar seleção',
      conHistorial:
        'O projeto já tem histórico: os commits serão enviados como estão. Para remover um arquivo do histórico, faça-o com o git antes de publicar.',
      hallazgosTitulo: 'Foram encontrados dados sensíveis: não é possível publicar',
      hallazgosTexto: 'Desmarque estes arquivos (ou apague-os do projeto) e verifique novamente:',
      hallazgosHistorial:
        'Estes arquivos estiveram no histórico do git: mesmo que já não existam, seriam enviados. Limpe-os do histórico antes de publicar.',
      omitidosTitulo: 'Deixados desmarcados por segurança',
      omitidosTexto:
        'Estes arquivos parecem conter dados sensíveis e não serão enviados. Revise o conteúdo antes de marcá-los.',
      motivos: {
        archivo_sensible: 'arquivo com credenciais ou chaves',
        clave_privada: 'chave privada',
        token: 'possível token ou chave',
        volcado_sql: 'dump de banco de dados',
        respaldo: 'cópia de segurança',
        historial: 'esteve no histórico do git',
      },
      detectores: {
        privada: 'chave privada',
        github: 'token do GitHub',
        aws: 'chave da AWS',
        slack: 'token do Slack',
        stripe: 'chave da Stripe',
        anthropic: 'chave da Anthropic',
        openai: 'chave da OpenAI',
        google: 'chave do Google',
        gitlab: 'token do GitLab',
        npm: 'token do npm',
        huggingface: 'token do Hugging Face',
        telegram: 'token do Telegram',
        asignacion: 'valor secreto',
        url: 'usuário e senha em um endereço',
      } as Record<string, string>,
      linea: (n: number) => `linha ${n}`,
      gitignoreTitulo: '.gitignore proposto',
      gitignoreAyuda:
        'O projeto não tem .gitignore. Este é o proposto e você pode editá-lo. Segredos, chaves, dependências (node_modules, vendor) e cópias de segurança ficam sempre excluídos.',
      bloqueos: {
        tiene_remoto: 'Este projeto já tem um repositório remoto.',
        dentro_de_otro_repo:
          'A pasta está dentro de outro repositório git: publique-o a partir da pasta principal.',
        cambios_locales: 'Há alterações não salvas: faça commit antes de publicar.',
        demasiados: (maximo: number) =>
          `Há mais de ${maximo} arquivos: revise o .gitignore (faltam node_modules ou vendor?).`,
      },
      siguiente: 'Avançar',
      volver: 'Voltar',
      confirmarTitulo: 'Confirmar a publicação',
      resumenRepo: (nombre: string, visibilidad: string) =>
        `Repositório: ${nombre} (${visibilidad})`,
      resumenArchivos: (n: number) => `Serão enviados ${plural(n, 'arquivo', 'arquivos')}:`,
      resumenPush: (rama: string) =>
        `Será feito um push normal da ramificação ${rama}. Nada é forçado.`,
      visibilidades: { privado: 'privado', publico: 'público' },
      publicarAhora: 'Publicar agora',
      pasos: {
        revisar: 'Verificando os arquivos…',
        preparar: 'Preparando o primeiro commit…',
        crear: 'Criando o repositório no GitHub…',
        subir: 'Enviando os arquivos…',
      },
      hecho: 'Publicado no GitHub',
      hechoTexto: (url: string) => `O projeto já está em ${url}.`,
      abrir: 'Abrir no GitHub',
    },
    avisos: {
      titulo: 'Avisos do GitHub',
      texto:
        'Mostra na Central de avisos as novidades dos seus pull requests, comentários, issues e revisões. Somente leitura: consulta o GitHub a cada poucos minutos com a sua sessão do GitHub CLI. Desativado por padrão.',
      activar: 'Receber avisos do GitHub',
      ultima: (hora: string) => `Última consulta: ${hora}.`,
      cada: (n: number) => `Consulta a cada ${plural(n, 'minuto', 'minutos')}.`,
      sinSesion: 'Entre no GitHub (Projetos › Adicionar projeto › GitHub) para receber avisos.',
      fallo: 'Não foi possível consultar o GitHub; será tentado novamente mais tarde.',
      abrir: 'Abrir no GitHub',
      marcarLeido: 'Marcar como lido no GitHub',
      marcado: 'Marcado como lido no GitHub.',
    },
  },
};
