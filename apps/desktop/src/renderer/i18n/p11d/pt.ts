import type { TextosP11d } from './es';

/** P11 (pt). Misma forma que `es.ts`. */
export const p11dPt: TextosP11d = {
  git: {
    pestana: 'Novidades',
    boton: (n: number): string => `Novidades (${n})`,
    botonAyuda:
      'Commits novos do remoto e, com o GitHub conectado, issues, pull requests e comentários novos.',
    descripcion:
      'O que há de novo no remoto deste projeto. Nada muda na sua pasta até você clicar em «Trazer alterações».',
    commitsTitulo: (rama: string): string => `Commits novos em ${rama}`,
    commitsNinguno: 'Não há commits novos no remoto.',
    sinRevisar:
      'O remoto deste projeto ainda não foi consultado. Clique em «Atualizar» para ver agora.',
    sinRemoto: 'Este ramo não segue nenhum ramo remoto: não há nada para trazer.',
    errorRemoto:
      'Não foi possível consultar o remoto. Verifique a conexão e se o Git tem acesso ao repositório (teste «git fetch» no Terminal) e clique em «Atualizar».',
    yMas: (n: number): string => `…e mais ${n}.`,
    traer: 'Trazer alterações',
    consultado: (fecha: string): string => `Consultado: ${fecha}`,
    actualizar: 'Atualizar',
    githubTitulo: 'No GitHub',
    githubNinguna: 'Não há issues, pull requests nem comentários novos.',
    githubSinSesion:
      'Conecte sua conta do GitHub para ver aqui os issues, os pull requests e os comentários novos deste repositório.',
    githubError:
      'Não foi possível consultar o GitHub. Verifique a conexão e se sua conta tem acesso a este repositório e clique em «Atualizar».',
    githubLimite:
      'O GitHub pediu para esperar antes de consultar de novo. Mostra-se o último que foi visto; tente mais tarde.',
    githubNota:
      'Somente leitura: «Marcar como lido» fica guardado neste computador, não no GitHub.',
    tipoIssue: 'Issue',
    tipoPr: 'Pull request',
    tipoComentario: 'Comentário',
    abrir: 'Abrir',
    marcarLeido: 'Marcar como lido',
    marcarTodo: 'Marcar tudo como lido',
    nuevo: 'Novo',
    errorAccion: 'Não foi possível concluir a ação',
    ajustesIndice: 'Histórico, Git e e-mail',
  },
  remoto: {
    canalEtiqueta: 'Canal de controle remoto',
    telegramResumen:
      'Grátis. Você precisa de uma conta do Telegram e de um bot criado com o @BotFather (uns dois minutos). Serve para receber avisos e para dar ordens pelo seu chat.',
    whatsappResumen:
      'Somente avisos. Usa a API oficial da Meta (WhatsApp Cloud API): você precisa de uma conta de desenvolvedor da Meta e a Meta cobra por cada aviso entregue.',
    necesitaTitulo: 'O que você precisa',
    necesita1:
      'Uma conta de desenvolvedor da Meta e um app com o produto WhatsApp. Criá-los é grátis.',
    necesita2:
      'Um número da empresa. A Meta fornece um número de teste grátis, que só escreve para os números que você autorizar (até cinco). Para uso contínuo, registre um número próprio que não esteja em uso no app do WhatsApp.',
    necesita3: 'Um token de acesso permanente e um modelo de mensagem aprovado pela Meta.',
    cuestaTitulo: 'Quanto custa',
    cuesta1:
      'A Meta cobra cada mensagem entregue conforme o país do número que a recebe. Consulte a tarifa vigente antes de ativar os avisos.',
    cuesta2:
      'O WolfCore Dev não cobra nada nem usa intermediários: as mensagens vão do seu computador para a Meta. Para não gastar demais, são enviados no máximo dez avisos por hora.',
    verTarifas: 'Ver tarifas da Meta',
    soloAvisos:
      'Pelo WhatsApp só são enviados avisos. Receber ordens exigiria publicar um servidor na Internet; para dar ordens pelo telefone use o Telegram. Não são usados programas que automatizam o WhatsApp Web: a Meta bloqueia os números que fazem isso.',
    asistenteTitulo: 'Configurar os avisos pelo WhatsApp',
    p1Titulo: 'Crie o app na Meta e copie seus identificadores',
    p1Texto:
      'No Meta for Developers crie um app e adicione o produto WhatsApp. Em «Configuração da API» você verá o identificador do número de telefone e o da conta do WhatsApp Business: copie-os aqui (somente dígitos; não são o número de telefone).',
    abrirMeta: 'Abrir Meta for Developers',
    idNumero: 'Identificador do número de telefone',
    idCuenta: 'Identificador da conta do WhatsApp Business',
    p2Titulo: 'Cole o token de acesso',
    p2Texto:
      'O token temporário do painel vence em poucas horas. Para avisos contínuos crie um usuário do sistema nas configurações do negócio e gere um token permanente com as permissões whatsapp_business_messaging e whatsapp_business_management.',
    token: 'Token de acesso',
    tokenGuardado: (final: string): string =>
      `Token guardado (termina em ${final}). Fica guardado cifrado neste computador.`,
    guardarComprobar: 'Salvar e verificar',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `A Meta o reconhece: ${telefono} · ${nombre}`,
    borrarToken: 'Apagar token',
    borrarTokenTexto:
      'Apagar o token do WhatsApp deste computador? Os avisos pelo WhatsApp serão desligados.',
    p3Titulo: 'Informe seu número do WhatsApp',
    p3Texto:
      'É o número que receberá os avisos, com o código do país (por exemplo, 57 300 123 4567). Se usar o número de teste da Meta, adicione antes o seu número à lista de destinatários no painel da API.',
    destino: 'Número que recebe os avisos',
    p4Titulo: 'Envie uma mensagem de teste',
    p4Texto:
      'É enviado o modelo «hello_world» que a Meta cria com cada conta. Se chegar, o token, os identificadores e o seu número estão corretos.',
    probar: 'Enviar mensagem de teste',
    probarTitulo: 'Enviar uma mensagem de teste?',
    probarTexto: (numero: string): string =>
      `Será enviada uma mensagem real do WhatsApp para ${numero}. A Meta pode cobrá-la conforme sua tarifa.`,
    enviado: 'Mensagem enviada. Confira seu WhatsApp.',
    p5Titulo: 'Crie o modelo de avisos',
    p5Texto:
      'A Meta só permite enviar avisos com modelos aprovados (as mensagens livres só valem durante as 24 horas depois que você escreve para o número). Crie este no Gerenciador do WhatsApp › Modelos de mensagem, com a categoria «Utilidade». A análise costuma levar minutos e no máximo um dia.',
    plantillaNombre: 'Nome do modelo',
    plantillaIdioma: 'Código de idioma (es, pt_BR, en_US…)',
    plantillaCuerpoTitulo: 'Corpo do modelo (copie como está)',
    plantillaCuerpo: 'Aviso do WolfCore Dev: {{1}}. Detalhe: {{2}}. Enviado do seu computador.',
    plantillaEjemplos:
      'Exemplos para as variáveis: {{1}} «Serviço parado» e {{2}} «O Nginx parou».',
    comprobarPlantilla: 'Salvar e verificar modelo',
    probarPlantilla: 'Testar com este modelo',
    estadoAprobada: 'Aprovado pela Meta.',
    estadoPendiente: 'Em análise: verifique de novo em alguns minutos.',
    estadoRechazada:
      'A Meta o rejeitou ou pausou: veja o motivo no Gerenciador do WhatsApp, corrija e verifique de novo.',
    estadoOtroIdioma:
      'Existe, mas com outro código de idioma: escreva aqui o mesmo que escolheu ao criá-lo.',
    estadoNoExiste:
      'Não há um modelo com esse nome nesta conta: crie-o com o nome exato e verifique de novo.',
    ejemploTitulo: 'Mensagem de teste',
    ejemploCuerpo: 'Se você lê isto, os avisos pelo WhatsApp funcionam',
    p6Titulo: 'Ative os avisos e escolha quais',
    p6Texto:
      'Cada aviso marcado é enviado com o seu modelo: no máximo um por minuto da mesma origem e dez por hora.',
    activar: 'Enviar avisos pelo WhatsApp',
    ultimoBien: (fecha: string): string => `Último envio: ${fecha}. A Meta aceitou.`,
    ultimoMal: (fecha: string, motivo: string): string =>
      `Último envio: ${fecha}. Falhou: ${motivo}`,
    omitidos: (n: number): string =>
      `${n} avisos não foram enviados por causa do limite de frequência.`,
    desvincular: 'Remover WhatsApp',
    desvincularTexto:
      'Apagar o token e toda a configuração do WhatsApp deste computador? Na Meta nada muda.',
  },
  ia: {
    avisoGratis:
      'O que é gratuito tem limites que mudam com frequência, e alguns provedores usam o que você envia para melhorar seus modelos. Não envie chaves, dados pessoais nem código privado por uma camada gratuita. Use sempre a sua própria chave: serviços que distribuem chaves de outras pessoas não são confiáveis e não são oferecidos aqui.',
    entrena: 'A camada gratuita pode usar o que você envia para melhorar seus modelos.',
    freeTexto:
      'Programa de código aberto (FreeLLMAPI) que você instala no seu computador e que reúne em um único endereço as camadas gratuitas de vários provedores. Você adiciona as suas próprias chaves; ele não usa chaves de mais ninguém. Como chave, cole a chave unificada que o programa mostra.',
    freeAviso:
      'Pensado para testes pessoais: cada provedor mantém seus limites e suas condições de uso de dados. Precisa estar em execução no seu computador para responder.',
    freeRepositorio: 'Ver o repositório e como instalar',
    enSuEquipo: 'No seu computador',
  },
  codigos: {
    'whatsapp.argumento_invalido': 'Dado inválido: {campo}. Revise e tente de novo.',
    'whatsapp.token_invalido':
      'Esse texto não parece um token de acesso da Meta. Copie-o inteiro do painel do app, sem espaços.',
    'whatsapp.token_rechazado':
      'A Meta rejeitou o token: venceu ou foi revogado. Gere um novo (de preferência permanente, de um usuário do sistema) e cole-o no passo 2.',
    'whatsapp.sin_permiso':
      'O token não tem permissão para este número. Dê a ele as permissões whatsapp_business_messaging e whatsapp_business_management e atribua a conta do WhatsApp ao usuário do sistema.',
    'whatsapp.destino_no_permitido':
      'A Meta não permite escrever para esse número. Com o número de teste, adicione-o antes à lista de destinatários no painel da API.',
    'whatsapp.plantilla':
      'A Meta não aceita o modelo: não existe com esse nome e idioma, não está aprovado ou suas variáveis não coincidem. Revise-o no passo 5.',
    'whatsapp.limite':
      'A Meta limitou os envios por enquanto. Aguarde alguns minutos antes de tentar de novo.',
    'whatsapp.no_entregable':
      'Não foi possível entregar a mensagem. Verifique se o número tem WhatsApp e está escrito com o código do país.',
    'whatsapp.pago':
      'A Meta exige um método de pagamento válido na conta do WhatsApp Business. Adicione-o nas configurações do negócio.',
    'whatsapp.dato_rechazado':
      'A Meta rejeitou algum dado. Verifique os identificadores do passo 1 e o número de destino.',
    'whatsapp.fallo': 'A Meta respondeu com um erro (código {estado}). Tente de novo mais tarde.',
    'whatsapp.sin_red':
      'Não foi possível conectar à Meta. Verifique sua conexão com a Internet e tente de novo.',
    'whatsapp.sin_confirmar': 'Confirme a ação no diálogo antes de continuar.',
    'whatsapp.incompleto':
      'Falta configuração: conclua os passos anteriores do assistente (identificador, token e número de destino).',
  },
};
