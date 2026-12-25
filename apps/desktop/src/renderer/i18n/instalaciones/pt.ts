import type { TextosInstalaciones } from './es';

export const instalacionesPt: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada':
      'A permissão de administrador foi cancelada: nada foi instalado.',
    'ia.lmstudio_sin_cli':
      'A ferramenta lms do LM Studio não foi encontrada: abra o LM Studio uma vez e tente de novo.',
    'ia.catalogo_sin_red':
      'Não foi possível ler o catálogo online: continua em uso o que o aplicativo já tem.',
    'ia.catalogo_invalido':
      'A resposta do catálogo online não é válida ou é grande demais: foi descartada e continua em uso o que o aplicativo já tem.',
    'ia.lmstudio_descarga_fallo': 'O LM Studio não conseguiu baixar o modelo (código {codigo}).',
    'ia.explorador_nombre': 'O nome do modelo não é válido.',
    'ia.servidor_imagen':
      'Não foi possível ligar ao servidor local de imagens. Verifique se o ComfyUI ou o Stable Diffusion WebUI está em execução e tente novamente.',
    'ia.respuesta_grande':
      'O provedor retornou uma imagem grande demais. Tente um tamanho menor ou outro provedor.',
    'ia.imagen_no_generada': 'O provedor não devolveu nenhuma imagem.',
    'ia.sin_modelo_imagen':
      'Este provedor não tem nenhum modelo que gere imagens: escolha outro ou instale um que as suporte.',
    'ia.lmstudio_servidor_fallo':
      'Não foi possível iniciar o servidor do LM Studio (código {codigo}).',
    'ia.lmstudio_sin_app': 'O LM Studio não foi encontrado neste computador.',
  },
  ui: {
    winget: {
      instalar: 'Instalar',
      actualizar: 'Atualizar',
      seEjecutara: 'O WolfCore Dev executará exatamente este comando:',
      confirmar: 'Sim, instalar',
      ejecutando: (s: number) =>
        `Instalando… (${s} s). Pode levar alguns minutos: não feche o WolfCore Dev.`,
      hecho: 'Instalação concluída.',
      yaEstaba: 'Já estava instalado e atualizado.',
      fallo: 'A instalação não terminou bem: veja o aviso com os detalhes.',
      verSalida: 'Ver a saída do instalador',
      sinWinget:
        'Este computador não tem o winget (Instalador de Aplicativo): instale-o pela Microsoft Store.',
      instalado: 'Instalado',
      noInstalado: 'Não instalado',
      paginaOficial: 'Página oficial',
    },
    progreso: {
      fases: {
        preparando: 'Preparando…',
        descargando: 'Baixando…',
        verificando: 'Verificando o download…',
        instalando: 'Instalando…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'Progresso da instalação',
      aviso: 'Pode levar alguns minutos: não feche o WolfCore Dev.',
      desinstalar: {
        fases: {
          deteniendo: 'A parar…',
          quitando: 'A remover ficheiros…',
          limpiando: 'A limpar…',
        },
        etiqueta: 'Progresso da desinstalação',
        aviso: 'Pode demorar um pouco: não feche o WolfCore Dev.',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'A versão moderna do PowerShell. O Windows traz o Windows PowerShell 5.1; várias peças desta página (como o CompletionPredictor) precisam do PowerShell 7.',
      instalada: (v: string) => `Instalado: ${v}`,
      instaladaSinVersion: 'Instalado',
      noInstalada: 'Não instalado',
      ultima: (v: string) => `Última publicada: ${v}`,
      sinUltima: 'Não foi possível consultar a última versão (sem conexão).',
      desactualizada: 'Há uma versão mais nova',
      alDia: 'Atualizado',
      instalar: 'Instalar o PowerShell 7',
      actualizar: 'Atualizar o PowerShell 7',
      viaWinget:
        'É instalado com o winget, só para o seu usuário e sem permissão de administrador. Será executado este comando:',
      viaMsi:
        'Este computador não tem o winget: será usado o instalador MSI oficial do PowerShell. Estes são os passos:',
      pasoDescargar: 'Baixar o MSI oficial do release de github.com/PowerShell/PowerShell.',
      pasoHuella:
        'Conferir o SHA-256 com o arquivo hashes.sha256 do mesmo release. Sem impressão digital nada é instalado.',
      pasoMsiexec:
        'Executar msiexec /package <MSI> /quiet /norestart com permissão de administrador (o Windows pedirá uma vez).',
      hecho: 'Pronto. Abra um terminal novo para usar o PowerShell 7.',
      hechoMsi: (v: string) =>
        `O PowerShell ${v} foi instalado. Abra um terminal novo para usá-lo.`,
    },
    pasos: {
      titulo: 'Instalar tudo o que falta',
      ayuda:
        'Revise os comandos: ao confirmar, o WolfCore Dev os executa um após o outro, sem permissão de administrador, e mostra como vai cada um.',
      boton: (n: number) => `Instalar o que falta (${n})`,
      nada: 'Não falta nada que possa ser instalado daqui.',
      confirmar: 'Sim, executar os comandos',
      progreso: (i: number, n: number) => `Passo ${i} de ${n}`,
      estado: {
        pendiente: 'Pendente',
        enCurso: 'Em andamento…',
        ok: 'Feito',
        fallo: 'Falhou',
      },
      terminado: (ok: number, n: number) => `Concluído: ${ok} de ${n} instalados.`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `Este computador não é ${sistema}: o WolfCore Dev só instala no sistema onde está aberto. No seu computador com ${sistema}, use os comandos do guia acima.`,
      linuxSinWsl:
        'Para instalar no Linux a partir deste computador é preciso uma distribuição do WSL: crie-a com a ferramenta WSL.',
    },
    lmStudio: {
      instalarAyuda:
        'O LM Studio não está instalado. É instalado com o winget (ElementLabs.LMStudio), só para o seu usuário:',
      sinCli:
        'O LM Studio está instalado, mas ainda não criou a sua ferramenta lms. Abra-o daqui e o WolfCore Dev verificará sozinho.',
      iniciar: 'Iniciar servidor',
      iniciarAyuda:
        'Inicia o servidor do LM Studio só em 127.0.0.1:1234 (não fica visível de outros computadores). Será executado:',
      iniciando: (s: number) => `Iniciando o servidor… (${s} s)`,
      iniciado: 'Servidor do LM Studio iniciado em 127.0.0.1:1234.',
      abrir: 'Abrir o LM Studio',
      abriendo: 'Abrindo o LM Studio…',
      esperandoCli: (s: number) => `Aguardando o LM Studio terminar de se preparar… (${s} s)`,
      noAparecio:
        'O LM Studio ainda não criou a sua ferramenta lms. Deixe-o terminar de carregar e toque em «Verificar de novo».',
      abrirFallo: 'Não foi possível abrir o LM Studio.',
      listo: 'Pronto: a ferramenta lms já está disponível.',
    },
    agentes: {
      grupoCli: 'De console (CLI)',
      grupoCliAyuda:
        'Usados em um terminal. Os pacotes npm são instalados com o Node do WolfCore Dev; o Antigravity CLI, com o winget.',
      grupoGui: 'Com interface (GUI)',
      grupoGuiAyuda:
        'Aplicativos de desktop. São instalados com o winget a partir do pacote oficial, com a impressão digital verificada.',
      sinHermes:
        'O Hermes Agent não tem um aplicativo de desktop no winget e seu instalador é um script sem impressão digital publicada: o WolfCore Dev não o executa. Siga o guia oficial.',
    },
    locales: {
      puerto: 'Porta',
      guardarPuerto: 'Salvar porta',
      puertoGuardado: (p: number) => `Porta ${p} salva: é usada na próxima vez que iniciar.`,
      autoIniciar: 'Ligar ao iniciar o WolfCore Dev',
      ayuda:
        'Sempre só em 127.0.0.1 (não fica visível de outros computadores). A porta vai de 1024 a 65535 e deve estar livre.',
    },
    omni: {
      instalar: 'Instalar o OmniRoute',
      instalarAyuda:
        'É instalado com o Node do WolfCore Dev na pasta dele (não mexe no seu npm global). Depois é verificado sozinho.',
      instalado: 'Verificado: o OmniRoute está instalado. Já pode iniciá-lo.',
    },
  },
};
