import type { TextosR20 } from './es';

export const r20Pt: TextosR20 = {
  pin: {
    recTitulo: 'Código de recuperação',
    recTexto:
      'Guarde-o fora deste computador: em papel ou no seu gerenciador de senhas. Ele aparece uma única vez e serve para criar um PIN novo se você esquecer o atual.',
    recGuardado: 'Já guardei',
    recHay: 'Você tem um código de recuperação guardado.',
    recFalta: 'Você ainda não tem um código de recuperação.',
    recCrear: 'Criar código novo',
    recCrearTexto: 'O código anterior deixa de valer. Digite seu PIN atual.',
    olvidoAyuda:
      'Só pode ser redefinido neste computador e com uma prova de que é você. Seus chats serão avisados.',
    como: 'Como provar que é você',
    porCodigo: 'Código de recuperação',
    porCorreo: 'Código por e-mail',
    porEspera: 'Esperar 24 horas',
    esperaTexto:
      'Se você não tem o código nem o e-mail, peça uma espera de 24 horas. Seus chats são avisados e podem cancelá-la com /cancelar_espera, caso outra pessoa a tenha pedido. Ao terminar, você poderá criar um PIN novo; as ações remotas ficarão desligadas.',
    esperaPedir: 'Começar a espera',
    esperaCancelar: 'Cancelar a espera',
    esperaHasta: 'Você poderá criar um PIN novo a partir de {fecha}.',
    esperaLista: 'A espera terminou: você já pode criar um PIN novo.',
    correoPin: 'Digite seu PIN atual para vincular o e-mail.',
    correoCuales:
      'O código pode chegar a qualquer e-mail, inclusive Outlook ou Hotmail. Para enviá-lo, use o Gmail com uma senha de app; a Microsoft não permite mais enviar com senha pelo Outlook nem pelo Hotmail.',
    quitarCorreoTexto:
      'Se esquecer o PIN, só poderá redefini-lo com o código de recuperação ou esperando 24 horas.',
    sinProveedorGuia:
      'Para enviar o código, o app precisa de uma conta que envie e-mails. O mais fácil é seu Gmail: fica pronto em um minuto. O código pode chegar a qualquer endereço, inclusive Outlook ou Hotmail.',
    configurarGmail: 'Configurar com Gmail',
  },
  gmail: {
    titulo: 'Como enviar com seu Gmail',
    paso1: 'Ative a verificação em duas etapas da sua conta Google, se ainda não tiver.',
    paso2:
      'Crie uma senha de app (16 letras). Não é a senha da sua conta e você pode apagá-la quando quiser.',
    paso3:
      'Digite abaixo seu endereço do Gmail como usuário e cole essa senha de app. O remetente se preenche sozinho.',
    boton: 'Criar senha de app',
  },
  comandos: {
    proyectos: 'Seus projetos e se estão ligados',
    cancelar_espera: 'Interrompe uma espera de 24 horas para redefinir o PIN',
    git: 'Branch, mudanças sem commit e últimos commits',
    captura: 'Uma foto da tela deste computador',
    tunel: 'Abrir ou fechar o link público de um projeto',
    compartidas: 'Estes comandos, as permissões e o PIN valem também para o WhatsApp.',
  },
  wa: {
    resumen:
      'Receba avisos e converse com seu computador pelo WhatsApp. Há dois caminhos: WAHA, vinculado com um código QR, e o oficial da Meta.',
    titulo: 'Conversar pelo WhatsApp',
    texto:
      'Peça o mesmo que pelo Telegram: estado dos serviços, projetos, capturas, links públicos, mudanças do Git e perguntas ao Zen-Pas, também com notas de voz. Usa o mesmo PIN e as mesmas permissões.',
    permisos: 'Permissões e PIN',
    via: 'Como se conectar',
    viaWaha: 'Código QR (WAHA)',
    viaMeta: 'Oficial da Meta',
    wahaTexto:
      'Grátis e sem conta da Meta. O WAHA, de código aberto, funciona em um contêiner do Docker ou Podman deste computador e se vincula como o WhatsApp Web.',
    wahaRiesgo:
      'O WAHA não é um canal oficial da Meta: o WhatsApp pode suspender o número. Com as proteções do app o risco é baixo: só responde ao seu número, nunca escreve primeiro nem para outras pessoas, não envia mensagens em massa e responde em ritmo humano (marca como lido, mostra «digitando…» e espaça as respostas). O mais prudente é vincular um segundo número.',
    metaTexto:
      'Não põe seu número em risco. Precisa dos passos 1 e 2 do assistente de avisos, mais abaixo, e do App Secret. A Meta só permite responder nas 24 horas seguintes à sua última mensagem.',
    telefono: 'Seu número do WhatsApp',
    telefonoAyuda:
      'Com o código do país (por exemplo, 57 300 123 4567). O app só atende este número.',
    motor: 'Contêiner com',
    tunel: 'Link público com',
    encender: 'Ligar',
    apagar: 'Desligar',
    encenderTitulo: 'Ligar a conversa pelo WhatsApp?',
    encenderBaja:
      'O WAHA será baixado (cerca de {mb} MB, só na primeira vez) e iniciado neste computador.',
    encenderWaha: 'O WAHA será iniciado neste computador.',
    encenderMeta: 'Será aberto um link público que só aceita mensagens assinadas pela Meta.',
    fases: {
      apagado: 'Desligada',
      descargando: 'Baixando o WAHA…',
      arrancando: 'Iniciando…',
      qr: 'Esperando você escanear o código',
      telefono: 'Confirme a vinculação no seu telefone',
      conectado: 'Conectada',
      tunel: 'Abrindo o link…',
      registrando: 'Enviando o endereço à Meta…',
      error: 'Não foi possível conectar',
    },
    qrTexto:
      'No telefone, abra WhatsApp › Dispositivos conectados › Conectar dispositivo e escaneie este código. Ele muda a cada poucos segundos.',
    qrAlt: 'Código QR para vincular o WhatsApp',
    otroQr: 'Gerar outro código',
    vinculadoOtro: 'Vinculado: +{numero}. Envie /ayuda a ele pelo seu WhatsApp.',
    vinculadoPropio: 'Seu próprio número está vinculado: escreva /ayuda no chat com você mesmo.',
    listoMeta: 'Envie /ayuda ao número da sua conta da Meta.',
    secreto: 'App Secret da Meta',
    secretoAyuda:
      'No seu app da Meta: Configurações › Básico › App Secret. Com ele se confere que cada mensagem vem da Meta. É guardado criptografado.',
    secretoHay: 'App Secret guardado.',
    webhookTexto:
      'Só na primeira vez: na Meta, abra WhatsApp › Configuração, cole estes dois dados, clique em “Verificar e salvar” e ative o campo “messages”.',
    url: 'URL de retorno de chamada',
    verificacion: 'Token de verificação',
    webhookBien: 'A Meta já está entregando as mensagens.',
    avisos: 'Enviar também os avisos do app a este chat',
    desvincular: 'Desvincular',
    desvincularTitulo: 'Desvincular o WhatsApp?',
    desvincularTexto:
      'A sessão é encerrada e o que foi guardado desta conversa é apagado deste computador.',
  },
  salir: {
    detalle: 'Se deixá-los ligados, seus projetos continuam funcionando com o app fechado.',
  },
  aislado: {
    titulo: 'Ambiente isolado',
    texto:
      'Abre um console em um contêiner descartável: vê a pasta do projeto somente para leitura, não tem conexão e é apagado ao sair. Cole este comando no terminal.',
    nota: 'Isola menos que uma máquina virtual, porque compartilha o núcleo do sistema. Para programas em que você não confia, use Ferramentas › Máquinas virtuais.',
    requiere: 'Precisa do Docker ou do Podman.',
  },
  codigos: {
    'telegram.prueba_requerida':
      'Para criar um PIN novo é preciso o código de recuperação, o código do e-mail ou terminar a espera de 24 horas.',
    'telegram.recuperacion_incorrecta':
      'O código de recuperação não está correto. Confira cada letra e cada número.',
    'whatsapp.waha_fallo':
      'O WAHA não respondeu ou não pôde ser vinculado. Confira se o Docker ou o Podman está funcionando e clique em “Ligar”.',
    'whatsapp.waha_puerto':
      'Não há uma porta livre para o WAHA. Feche algum programa e tente de novo.',
    'whatsapp.secreto_invalido':
      'O App Secret não é válido: são 32 caracteres, com números e letras de a a f.',
    'whatsapp.webhook_rechazado':
      'A Meta não aceitou o endereço. Confira o App Secret e as permissões do token e ligue de novo.',
  },
};
