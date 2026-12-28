/** Textos de «Optimizar Windows» (R29) en portugués. */
import type { TextosR29 } from './es';

export const r29Pt: TextosR29 = {
  optimizar: {
    irLimpiezaDisco: 'Liberar espaço em disco',
    titulo: 'Otimizar o Windows',
    intro:
      'Ajustes REVERSÍVEIS para um Windows mais leve e privado, pensados para um computador de desenvolvimento. Antes de aplicar qualquer coisa, o estado anterior é guardado e é-lhe mostrada uma pré-visualização; «Anular» restaura-o.',
    noWindows: 'Esta ferramenta é apenas para Windows.',

    guiaTitulo: 'Como funciona e o que NÃO altera',
    guia1:
      'Escolha os ajustes que pretende e prima «Aplicar»: o WolfCore Dev guarda primeiro o estado anterior e pede-lhe uma confirmação que LISTA tudo o que vai ser alterado.',
    guia2:
      'Os ajustes de privacidade e de aspeto não pedem permissão de administrador. Os de serviços e energia sim: são aplicados todos em conjunto com UM só pedido de administrador.',
    guia3:
      '«Anular» restaura exatamente o estado que existia antes da última vez que aplicou (valor e tipo originais, ou é eliminado o que não existia).',
    guia4:
      'As alterações de aspeto e privacidade ficam totalmente visíveis depois de reiniciar o Explorador ou terminar sessão. Pode usar o botão «Reiniciar o Explorador» quando quiser.',
    guia5:
      'NUNCA altera a segurança: nem o Defender, nem o Firewall, nem o Controlo de Conta de Utilizador (UAC), nem o Windows Update, nem o SmartScreen, nem o isolamento de núcleo, nem o BitLocker, nem o ficheiro «hosts».',

    cargando: 'A ler o estado atual…',
    catPrivacidad: 'Privacidade',
    catVisual: 'Desempenho visual',
    catServicios: 'Serviços dispensáveis',
    catEnergia: 'Energia',
    catRendimiento: 'Desempenho',
    catComodidad: 'Comodidade',

    sinAdmin: 'Sem administrador',
    necesitaAdmin: 'Pede administrador',
    yaAplicado: 'Já aplicado',
    noDisponible: 'Não disponível neste computador',

    seleccionarTodo: 'Selecionar tudo',
    seleccionarMinimo: 'Apenas o mínimo',
    limpiar: 'Limpar seleção',
    aplicar: 'Aplicar selecionados',
    deshacer: 'Anular a última alteração',
    reiniciarExplorador: 'Reiniciar o Explorador',

    reversibleNota:
      'Tudo é reversível: o estado anterior é guardado e «Anular» restaura-o. Nada é aplicado sem a sua confirmação.',
    reinicioNota:
      'Algumas alterações de aspeto ficam totalmente visíveis depois de reiniciar o Explorador ou terminar sessão.',
    nadaSeleccionado: 'Escolha pelo menos um ajuste.',
    aplicadoOk: 'Ajustes aplicados.',
    deshechoOk: 'O estado anterior foi restaurado.',
    exploradorOk: 'Explorador reiniciado.',
    cancelado: 'Cancelado; nada foi alterado.',
    denegado: 'Não houve confirmação, por isso nada foi alterado.',
    aislado: 'Bloqueado: esta é uma pasta de dados de teste, por isso nada real foi alterado.',
    error: 'Não foi possível concluir a operação.',
    ignorados:
      'Algumas entradas guardadas não eram válidas e foram deixadas intactas (nada fora da lista foi alterado).',

    minimoEtiqueta: 'Incluído em «Apenas o mínimo»',
    deshacerTitulo: 'Desfazer: isto será restaurado',
    deshacerNada: 'Ainda não há nada para desfazer.',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: 'ID de publicidade',
    ajPublicidadDetalle:
      'Desliga o identificador que as aplicações usam para personalizar anúncios.',
    ajPublicidadRiesgo: 'Sem risco; os anúncios serão menos personalizados.',
    ajExperienciasNombre: 'Experiências personalizadas',
    ajExperienciasDetalle:
      'Desliga a utilização de dados de diagnóstico para personalizar sugestões e anúncios. Não afeta as atualizações.',
    ajExperienciasRiesgo: 'Sem risco.',
    ajRegistroAppsNombre: 'Registo de aplicações abertas',
    ajRegistroAppsDetalle:
      'Deixa de registar as aplicações que abre para as propor no menu Iniciar.',
    ajRegistroAppsRiesgo: 'Sem risco; o menu Iniciar deixa de sugerir aplicações recentes.',
    ajContenidoNombre: 'Conteúdo e aplicações sugeridas',
    ajContenidoDetalle:
      'Remove o conteúdo sugerido e as aplicações promovidas do menu Iniciar e das Definições.',
    ajContenidoRiesgo: 'Sem risco.',
    ajTransparenciaNombre: 'Transparências',
    ajTransparenciaDetalle: 'Remove os efeitos de transparência para aligeirar a composição.',
    ajTransparenciaRiesgo: 'Apenas estético.',
    ajAnimacionesNombre: 'Animações',
    ajAnimacionesDetalle:
      'Remove as animações ao minimizar/maximizar janelas e as da barra de tarefas.',
    ajAnimacionesRiesgo: 'Apenas estético; a interface parece mais rápida.',
    ajXboxNombre: 'Serviços Xbox',
    ajXboxDetalle:
      'Coloca em «Manual» os serviços Xbox, de que um ambiente de desenvolvimento não precisa em segundo plano.',
    ajXboxRiesgo: 'Sem risco: se usar a Xbox ou a Game Bar, são iniciados quando necessário.',
    ajMapasNombre: 'Transferência de mapas',
    ajMapasDetalle: 'Coloca em «Manual» o serviço de transferência de mapas offline.',
    ajMapasRiesgo: 'Sem risco se não usar mapas offline.',
    ajTelemetriaNombre: 'Telemetria (DiagTrack)',
    ajTelemetriaDetalle:
      'Define o serviço de telemetria do Windows (Experiências de Usuário Conectado) como «Manual».',
    ajTelemetriaRiesgo:
      'Sem risco; mantém-se a telemetria mínima exigida pelo Windows, nunca desligada por completo.',
    ajFaxNombre: 'Serviço de fax',
    ajFaxDetalle:
      'Define como «Manual» o serviço de fax, que um ambiente de desenvolvimento não usa.',
    ajFaxRiesgo: 'Sem risco, a menos que você envie fax deste computador.',
    ajSysmainNombre: 'SysMain (Superfetch)',
    ajSysmainDetalle:
      'Define SysMain como «Manual». Só é oferecido se o disco do Windows for SSD, onde o pré-carregamento pouco ajuda.',
    ajSysmainRiesgo: 'Sem risco em SSD; em discos mecânicos nem é oferecido.',
    ajUltimoAccesoNombre: 'Marca de último acesso NTFS',
    ajUltimoAccesoDetalle:
      'Desativa a marca de «último acesso» do NTFS: o Windows deixa de gravar a data sempre que um arquivo é lido.',
    ajUltimoAccesoRiesgo:
      'Sem risco no uso normal; uma ferramenta de backup que use essa data pode notar.',
    ajPolTelemetriaNombre: 'Telemetria do Windows ao mínimo',
    ajPolTelemetriaDetalle:
      'Define a política de dados de diagnóstico como «Obrigatório» (o nível básico, o mínimo no Windows 11 Pro). Não a desliga: o nível 0 é só para edições Enterprise e afetaria a entrega de atualizações.',
    ajPolTelemetriaRiesgo:
      'Sem risco para a segurança; nunca desliga as atualizações. Por ser uma política, as Configurações mostrarão «Algumas definições são geridas pela sua organização».',
    ajCopilotNombre: 'Remover o Windows Copilot',
    ajCopilotDetalle:
      'Aplica a política que desativa o Windows Copilot (o assistente de IA integrado) em todo o sistema. Efeito limitado em versões recentes (24H2/25H2): aí o app Copilot é desinstalado à parte.',
    ajCopilotRiesgo:
      'Sem risco; remove apenas o botão e o painel do Copilot. Reversível com «Desfazer».',
    ajRecallNombre: 'Desativar a análise do Recall',
    ajRecallDetalle:
      'Aplica DisableAIDataAnalysis: o Windows deixa de analisar instantâneos para o Recall. Não remove o componente.',
    ajRecallRiesgo:
      'Sem risco; um recurso de IA que grava sua atividade para de coletar. Reversível.',
    ajBusquedaWebNombre: 'Sem pesquisa na web no menu Iniciar',
    ajBusquedaWebDetalle:
      'Aplica a política que remove as sugestões da web e do Bing da caixa de pesquisa do menu Iniciar.',
    ajBusquedaWebRiesgo:
      'Sem risco; a pesquisa local continua, só para de consultar a web. Reversível.',
    ajWidgetsNombre: 'Desativar Widgets e Notícias',
    ajWidgetsDetalle:
      'Aplica AllowNewsAndInterests=0: oculta o painel de Widgets e «Notícias e interesses» da barra de tarefas.',
    ajWidgetsRiesgo: 'Sem risco; remove apenas esse painel. Reversível com «Desfazer».',
    ajEdgeTelemetriaNombre: 'Telemetria do Edge ao mínimo',
    ajEdgeTelemetriaDetalle:
      'Aplica políticas do Edge: desativa o envio de métricas, a personalização por diagnóstico e as recomendações.',
    ajEdgeTelemetriaRiesgo:
      'Sem risco; não mexe no SmartScreen nem na segurança do navegador. Reversível.',
    ajArranqueRapidoNombre: 'Desativar o arranque rápido',
    ajArranqueRapidoDetalle:
      'Põe HiberbootEnabled a 0. O Windows desliga por completo em vez de hibernar o núcleo; arranca um pouco mais devagar mas mais limpo, sem tocar na hibernação.',
    ajArranqueRapidoRiesgo:
      'Sem risco; costuma resolver encerramentos incompletos e problemas após atualizar. Reversível com «Desfazer».',
    ajHibernacionNombre: 'Desativar a hibernação',
    ajHibernacionDetalle:
      'Executa «powercfg /hibernate off»: liberta o hiberfil.sys (vários GB) e remove a opção Hibernar. Isto também desliga o arranque rápido.',
    ajHibernacionRiesgo:
      'Num portátil, sem hibernação não há suspensão híbrida: se a bateria se esgotar durante a suspensão, perde-se o trabalho não guardado. Reversível com «Desfazer».',
    ajEnergiaNombre: 'Plano «Alto desempenho»',
    ajEnergiaDetalle:
      'Ativa o plano de energia «Alto desempenho» para evitar a limitação em compilações e serviços.',
    ajEnergiaRiesgo: 'Num portátil gasta mais bateria; é possível voltar ao plano anterior.',
    ajAppsFondoNombre: 'Aplicativos em segundo plano',
    ajAppsFondoDetalle:
      'Impede que aplicativos da Loja sejam executados em segundo plano na sua conta (efeito limitado no Windows 11, onde é gerido por aplicativo).',
    ajAppsFondoRiesgo: 'Sem risco; cada aplicativo funciona ao abri-lo.',
    ajAnunciosBloqueoNombre: 'Anúncios na tela de bloqueio',
    ajAnunciosBloqueoDetalle:
      'Remove curiosidades, dicas e anúncios do Windows Spotlight da tela de bloqueio.',
    ajAnunciosBloqueoRiesgo: 'Sem risco; deixa de mostrar promoções.',
    ajGrabacionNombre: 'Gravação em segundo plano (Game Bar)',
    ajGrabacionDetalle:
      'Desativa a gravação em segundo plano da Game Bar (Xbox DVR), que usa CPU e disco.',
    ajGrabacionRiesgo: 'Sem risco; você ainda pode gravar manualmente.',
    ajExtensionesNombre: 'Mostrar as extensões de arquivo',
    ajExtensionesDetalle: 'Mostra a extensão de todos os arquivos (.exe, .txt…) no Explorador.',
    ajExtensionesRiesgo: 'Sem risco; ajuda a reconhecer arquivos e evitar golpes.',
    crearPuntoEtiqueta: 'Criar um ponto de restauro antes de aplicar',
    crearPuntoNota:
      'O Windows vai pedir permissão duas vezes: uma para o ponto de restauro e outra para aplicar as alterações.',
    bateriaNota:
      '«Alto desempenho» ficou sem marcar para poupar bateria; marque-o se o computador estiver ligado à corrente.',
    puntoRecienteTitulo: 'Já existe um ponto de restauro recente',
    puntoRecienteMsg:
      'O Windows já criou um ponto de restauro nas últimas 24 horas e não cria outro tão cedo. Pode aplicar as alterações usando o ponto recente.',
    puntoUsarlo: 'Aplicar usando-o',
    puntoApagadaTitulo: 'A Proteção do sistema está desativada',
    puntoApagadaMsg:
      'Não é possível criar um ponto de restauro porque a Proteção do sistema está desativada. Pode ativá-la você mesmo no Windows ou aplicar as alterações sem ponto.',
    puntoFalloTitulo: 'Não foi possível criar o ponto de restauro',
    puntoFalloMsg:
      'O Windows não conseguiu criar o ponto de restauro. Pode tentar novamente mais tarde ou aplicar as alterações sem ponto.',
    aplicarSinPunto: 'Aplicar sem ponto',
  },
  inicio: {
    titulo: 'Programas de arranque',
    intro:
      'Que programas arrancam com o Windows na sua conta. Desativar um não o desinstala nem apaga nada: o Windows deixa de o iniciar e «Anular» repõe-no como estava.',
    guiaTitulo: 'Como funciona e o que NÃO altera',
    guia1:
      'Verá os programas de arranque da SUA conta (não os de todo o computador). Use o interruptor de cada um para o desativar ou voltar a ativar.',
    guia2:
      'Não pede permissão de administrador: só altera o estado de arranque da sua própria conta de utilizador.',
    guia3:
      'Nunca apaga o programa nem o seu atalho: só marca se o Windows o deve iniciar, tal como o Gestor de Tarefas.',
    guia4: '«Anular» repõe o estado exato que havia antes da sua última alteração.',
    guia5:
      'As entradas de segurança (antivírus, Segurança do Windows) não podem ser desativadas. Os controladores do equipamento (áudio, teclas, painel tátil) são apresentados com um aviso.',
    cargando: 'A ler os programas de arranque…',
    vacio: 'Não há programas de arranque na sua conta.',
    ubicRun: 'Conta (registo)',
    ubicRun32: 'Conta (registo, 32 bits)',
    ubicCarpeta: 'Pasta de arranque',
    estadoHabilitado: 'Ativado',
    estadoDeshabilitado: 'Desativado',
    etiquetaSeguridad: 'Segurança',
    etiquetaControlador: 'Controlador',
    avisoSeguridad: 'Entrada de segurança: não pode ser desativada.',
    avisoOem:
      'É um controlador do equipamento; desativá-lo pode afetar o áudio, as teclas ou o painel tátil.',
    necesitaAdmin: 'Pede administrador',
    deshabilitar: 'Desativar',
    habilitar: 'Ativar',
    deshacer: 'Anular',
    recargar: 'Atualizar',
    deshacerTitulo: 'Anular a última alteração',
    deshacerMensaje: 'Será reposto o estado de arranque anterior destas entradas:',
    deshacerNada: 'Não há nenhuma alteração para anular.',
    hechoOk: 'Alterações aplicadas.',
    deshechoOk: 'O estado anterior foi reposto.',
    omitidosNota:
      'Foram ignoradas entradas que já não existem, já estavam assim ou são de segurança.',
    aislado: 'No ambiente isolado, os programas de arranque são só de leitura.',
    error: 'Não foi possível concluir a operação.',
  },
  apps: {
    titulo: 'Aplicativos do Windows',
    intro:
      'Desinstale da SUA conta aplicativos da Microsoft Store que não use (como o Copilot). Afeta apenas o seu usuário e não pede administrador. Atenção: não há desfazer; para recuperá-los, reinstale na Microsoft Store.',
    guiaTitulo: 'Como funciona e o que NÃO toca',
    guia1:
      'Marque os aplicativos que quer remover e clique em «Desinstalar». Tudo começa desmarcado.',
    guia2: 'Afeta apenas o SEU usuário (não o computador todo) e NÃO pede administrador.',
    guia3:
      'Só são oferecidos aplicativos conhecidos da Microsoft Store. Nunca a própria Loja, o navegador, os componentes do sistema nem nada que o Windows marque como não removível.',
    guia4:
      'NÃO há desfazer automático: para recuperar um aplicativo, reinstale-o na Microsoft Store (há um link quando é conhecido).',
    guia5:
      'Só remove a cópia da SUA conta: não mexe em outras contas, no sistema nem na segurança.',
    cargando: 'Lendo os aplicativos instalados…',
    vacio: 'Nenhum dos aplicativos da lista está instalado na sua conta.',
    desinstalar: 'Desinstalar',
    recargar: 'Atualizar',
    reinstalar: 'Reinstalar na Microsoft Store',
    buscarTienda: 'Procure-o na Microsoft Store',
    hechoOk: 'Aplicativos desinstalados.',
    fallidasNota: 'Alguns não puderam ser desinstalados.',
    aislado: 'No ambiente isolado, os aplicativos são somente leitura.',
    error: 'Não foi possível concluir a operação.',
    ningunaSel: 'Marque pelo menos um aplicativo.',
  },
  fichaApps: {
    nombre: 'Aplicativos do Windows',
    descripcion: 'Desinstale da sua conta aplicativos da Store que não use, como o Copilot.',
  },
  servidoresDns: {
    titulo: 'Servidores DNS',
    intro:
      'Mude o servidor DNS do seu computador para um conhecido (Cloudflare, Google ou Quad9) ou deixe no automático. Escolha um provedor e as conexões de rede onde aplicá-lo. Pode voltar atrás com «Desfazer».',
    guiaTitulo: 'Como funciona e o que NÃO mexe',
    guia1:
      'Escolha um provedor de DNS e marque as conexões de rede onde quer usá-lo; depois toque em «Aplicar».',
    guia2:
      'O DNS é como a «agenda» da internet: traduz nomes (exemplo.com) em endereços. Mudá-lo pode deixar a navegação mais rápida ou mais privada.',
    guia3:
      'Só se oferecem provedores conhecidos e seus endereços fixos: você nunca digita um endereço à mão. Só aparecem conexões reais e ativas; nunca VPN nem adaptadores virtuais.',
    guia4:
      '«Automático (DHCP)» devolve o DNS que o seu roteador fornece. «Desfazer» restaura exatamente o que havia antes da última mudança.',
    guia5:
      'A mudança pede permissão de administrador numa janela do Windows. Antes de mexer em algo, o estado anterior é guardado para poder desfazer.',
    cargando: 'Lendo as conexões de rede…',
    vacio: 'Não há conexões de rede físicas ativas.',
    proveedor: 'Provedor de DNS',
    interfaces: 'Conexões de rede',
    actual: 'Atual:',
    personalizado: 'personalizado',
    aplicar: 'Aplicar',
    deshacer: 'Desfazer',
    recargar: 'Atualizar',
    hechoOk: 'Servidor DNS alterado.',
    deshechoOk: 'DNS restaurado ao estado anterior.',
    aislado: 'No ambiente isolado, os servidores DNS são somente leitura.',
    fallo: 'Não foi possível concluir a mudança.',
    sinProveedor: 'Escolha um provedor de DNS.',
    ningunaSel: 'Marque pelo menos uma conexão de rede.',
    accesoAConsulta: 'Consultar o DNS de um domínio',
    accesoDesdeConsulta: 'Mudar os servidores DNS do computador',
  },
  ficha: {
    nombre: 'Otimizar o Windows',
    descripcion: 'Ajustes reversíveis de privacidade, desempenho e serviços, com «Anular».',
  },
  fichaInicio: {
    nombre: 'Programas de arranque',
    descripcion: 'Desative o que arranca com o Windows na sua conta, de forma reversível.',
  },
  fichaServidoresDns: {
    nombre: 'Servidores DNS',
    descripcion: 'Mude o DNS do computador para Cloudflare, Google ou Quad9, ou deixe automático.',
  },
};
