import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en pt. Misma forma que `es.ts`. */
export const telegramPantallaPt: TextosTelegramPantalla = {
  descripcion:
    'O seu bot do Telegram: conexão, conversa, modelo que responde, eventos, comandos permitidos e PIN de segurança.',
  etiquetaPestanas: 'Secções do Telegram',
  pestanas: {
    conexion: 'Conexão',
    conversacion: 'Conversa',
    modelo: 'Modelo',
    eventos: 'Eventos',
    comandos: 'Comandos e permissões',
    seguridad: 'Segurança (PIN)',
  },
  tarjetaAjustes: {
    texto: 'O Telegram tem o seu próprio ecrã: conexão, conversa, modelo que responde e eventos.',
    abrir: 'Abrir o Telegram',
  },
  modelo: {
    titulo: 'Modelo que responde',
    ayuda:
      'O texto livre do chat é respondido pelo Zen-Pas com o modelo que escolher aqui: um deste computador ou qualquer fornecedor configurado em IA.',
    responde: 'Responde: {modelo}',
    sinModelo:
      'Neste momento não há nenhum modelo disponível: o bot avisará no chat de que não pode responder.',
    nube: 'As mensagens do chat do Telegram serão enviadas para {proveedor}.',
    nubeAyuda:
      'O bot avisá-lo-á no chat da primeira vez e esperará pelo seu «Sim». A proteção de segredos continua ativa: uma mensagem com chaves não sai.',
    ultima: 'Última resposta: {modelo}, {segundos} s.',
    lentaTitulo: 'O modelo local demora a responder',
    lenta:
      'A última resposta demorou {segundos} s. Experimente um modelo local mais leve ou um na nuvem (nesse caso o texto do chat sairá do seu computador).',
    irIa: 'Ver modelos em IA',
    escribiendo: 'Enquanto o modelo pensa, o chat mostra «a escrever…».',
  },
  conversacion: {
    titulo: 'Conversa',
    ayuda:
      'O que o chat associado recebeu e enviou, sem o token nem chaves. Guarda-se apenas neste computador.',
    verComoChat: 'Ver como chat',
    mensajeRecibido: 'Mensagem recebida às {hora}',
    mensajeEnviado: 'Mensagem enviada às {hora}',
    sistema: 'Sistema',
  },
  eventos: {
    titulo: 'Eventos',
    ayuda:
      'Cada mensagem, comando e resposta do bot, com o seu id, o chat, o resultado e o tempo que demorou. Nunca inclui o token nem chaves.',
    tope: 'Guardam-se os últimos {n} eventos.',
    vacio: 'Ainda não há eventos.',
    columnas: {
      id: 'Id',
      hora: 'Hora',
      chat: 'Chat',
      usuario: 'Utilizador',
      tipo: 'Tipo',
      resumen: 'Resumo',
      resultado: 'Resultado',
      duracion: 'Duração',
    },
    tipos: {
      mensaje: 'Mensagem',
      comando: 'Comando',
      respuesta: 'Resposta',
      pin: 'PIN',
      seguridad: 'Segurança',
    },
    resultados: {
      ok: 'Correto',
      error: 'Erro',
      ignorado: 'Ignorado',
      limitado: 'Limite',
      pendiente: 'Em curso',
    },
    pin: {
      correcto: 'PIN correto',
      incorrecto: 'PIN incorreto',
    },
    exportar: 'Exportar CSV',
    exportado: 'CSV guardado.',
    verEnRegistros: 'Ver em Registos',
    borrar: 'Apagar eventos',
    borrarTitulo: 'Apagar os eventos do Telegram?',
    borrarTexto: 'Apaga a lista de eventos deste computador. Não muda nada no Telegram.',
    errorExportar: 'Não foi possível exportar o CSV',
  },
  conexionPin: {
    texto:
      'As ações pelo chat (ligar, desligar, reiniciar ou parar) vêm desativadas e sempre pedem um PIN criado aqui, no app.',
    comandos: 'Comandos e permissões',
    seguridad: 'Segurança (PIN)',
  },
  indicador: {
    notificacionTitulo: 'Ações remotas do Telegram bloqueadas',
    notificacion:
      'Houve 5 PIN incorretos. As ações pelo chat ficam bloqueadas até as {hora}. O Telegram também foi avisado.',
  },
  comandos: {
    marcadores: { servicio: 'serviço', id: 'id', proyecto: 'projeto' },
    titulo: 'Comandos e permissões',
    ayuda:
      'O bot só aceita esta lista fechada de comandos. Nunca executa comandos livres: o texto livre é respondido pelo Zen-Pas, que não pode mudar nada.',
    consultasTitulo: 'Consultas (sem PIN)',
    accionesTitulo: 'Ações (pedem o PIN)',
    accionesAyuda:
      'Mudam algo neste computador. Vêm desativadas: ative só as que precisar. Cada uma pede o seu PIN e só aceita serviços ou processos que existem.',
    sinPin: 'Para ativar ações, primeiro crie um PIN.',
    irSeguridad: 'Ir para Segurança (PIN)',
    limite: 'No máximo {n} ações por minuto. Cada comando e o resultado do PIN ficam em Eventos.',
    errorGuardar: 'Não foi possível salvar as permissões',
    consultas: {
      estado: 'Estado dos serviços',
      servicios: 'Serviços e processos com o seu id',
      disco: 'Espaço livre do disco',
      eventos: 'Últimos eventos do bot',
      ayuda: 'Lista de comandos',
      recuperar_pin: 'Envia um código ao seu e-mail de recuperação (nunca ao chat)',
    },
    acciones: {
      encender: 'Ligar um serviço',
      apagar: 'Desligar um serviço',
      reiniciar: 'Reiniciar um serviço',
      detener_proceso: 'Parar um processo de projeto',
    },
  },
  seguridad: {
    pinTitulo: 'PIN das ações remotas',
    pinAyuda:
      'As ações pelo Telegram / WhatsApp pedem este PIN. Ele é criado e alterado só aqui, nunca pelo chat. Só se guarda uma impressão cifrada (scrypt): ninguém pode lê-lo.',
    sinPin: 'Ainda não há PIN: as ações remotas não podem ser usadas.',
    conPin: 'PIN criado. Restam {n} tentativas antes do bloqueio.',
    pinNuevo: 'PIN novo',
    pinRepetir: 'Repita o PIN',
    pinActual: 'PIN atual',
    pinFormato: 'De 6 a 12 dígitos.',
    pinCorto: 'Recomendam-se 8 dígitos ou mais: um PIN curto é mais fácil de adivinhar.',
    noCoinciden: 'Os PIN não coincidem.',
    crear: 'Criar PIN',
    cambiar: 'Alterar PIN',
    quitar: 'Remover PIN',
    quitarTitulo: 'Remover o PIN?',
    quitarTexto: 'As ações remotas serão desativadas. Digite o PIN atual para confirmar.',
    creado: 'PIN criado.',
    cambiado: 'PIN alterado.',
    quitado: 'PIN removido. As ações remotas foram desativadas.',
    error: 'Não foi possível concluir a ação com o PIN',
    bloqueoTitulo: 'Ações remotas bloqueadas',
    bloqueo:
      'Houve 5 PIN incorretos. As ações pelo chat ficam bloqueadas até as {hora}. O próximo bloqueio durará mais.',
    comoFunciona:
      'Após 5 PIN incorretos as ações são bloqueadas por {minutos} min (e o dobro a cada vez). A mensagem com o PIN é apagada do chat assim que chega.',
    olvidoTitulo: 'Esqueceu o PIN?',
    olvidoConCorreo: 'Será enviado um código para {correo}. Digite-o aqui junto com o PIN novo.',
    enviarCodigo: 'Enviar código',
    codigo: 'Código do e-mail',
    restablecer: 'Redefinir PIN',
    restablecerTitulo: 'Redefinir o PIN?',
    restablecerTexto:
      'O PIN anterior deixará de valer, o bloqueio será removido e o Telegram / WhatsApp será avisado.',
    restablecido: 'PIN redefinido.',
    codigoEnviado: 'Código enviado. Verifique o seu e-mail: vale 10 minutos.',
    correoTitulo: 'E-mail de recuperação (opcional)',
    correoAyuda:
      'Se esquecer o PIN, o código para redefini-lo chega aqui. É enviado com um provedor SMTP do Correio, por uma conexão cifrada (TLS); a senha continua cifrada neste computador.',
    correoVinculado: 'Vinculado: {correo} (com {proveedor}).',
    sinProveedores: 'Primeiro configure um provedor de e-mail com a senha em Correio.',
    irCorreo: 'Abrir Correio',
    direccion: 'Endereço de e-mail',
    proveedor: 'Provedor SMTP',
    enviarVerificacion: 'Enviar código de verificação',
    verificar: 'Verificar',
    vincularTitulo: 'Enviar um código para {correo}?',
    vincularTexto: 'Será enviado um e-mail real com {proveedor}. No máximo 3 códigos por hora.',
    vinculado: 'E-mail de recuperação vinculado.',
    cambiarCorreo: 'Alterar e-mail',
    quitarCorreo: 'Remover e-mail',
    quitarCorreoTitulo: 'Remover o e-mail de recuperação?',
    restantes: 'Pode pedir mais {n} códigos nesta hora.',
    autorizarAyuda:
      'Para alterar ou remover o e-mail, digite o seu PIN atual ou o código que será enviado para {correo}.',
    enviarCodigoActual: 'Enviar código ao meu e-mail atual',
    codigoActual: 'Código do e-mail atual',
    cancelar: 'Cancelar',
  },
  q9: {
    pasos: {
      titulo: 'Primeiros passos',
      hecho: 'Feito',
      pendiente: 'Pendente',
      token: 'Cole o token do bot',
      tokenSiguiente: 'Peça ao @BotFather com /newbot e cole abaixo.',
      encender: 'Ligue o bot',
      encenderSiguiente: 'Ative «{interruptor}» e espere o estado dizer «{conectado}».',
      start: 'Envie /start para {bot}',
      startSiguiente: 'Abra o chat do bot no Telegram e envie /start.',
      confirmar: 'Confirme o chat no app',
      confirmarSiguiente: 'Clique em «{aprobar}» na solicitação que aparece abaixo.',
      listo: 'Tudo pronto: o bot só responde ao seu chat.',
      abrirTelegram: 'Abrir no Telegram',
      copiarStart: 'Copiar /start',
      copiado: '/start copiado',
      suBot: 'seu bot',
    },
    ignorado: 'Chegou uma mensagem de {usuario} que não é /start: envie /start.',
    webhook: {
      titulo: 'Este bot tem um webhook ativo',
      texto:
        'O Telegram entrega as mensagens deste bot a outro endereço, então o WolfCore Dev não consegue lê-las. Se o bot é só para o WolfCore Dev, remova o webhook.',
      quitar: 'Remover webhook',
      confirmarTitulo: 'Remover o webhook?',
      confirmarTexto:
        'O programa ou serviço que usava esse webhook deixará de receber as mensagens deste bot. As mensagens pendentes não são apagadas.',
      quitado: 'Webhook removido: o bot voltou a escutar.',
    },
    comprobarToken: 'Verificar token',
    enviarPrueba: 'Enviar mensagem de teste',
    pruebaEnviada: 'Mensagem de teste enviada ao seu chat.',
    pruebaSinChat: 'Vincule um chat para enviar uma mensagem de teste.',
    nube: {
      ayuda:
        'Por segurança, a permissão para as mensagens do chat irem para a nuvem só é dada aqui, nunca pelo Telegram. A proteção de segredos continua ativa.',
      permitir: 'Permitir envio',
      retirar: 'Retirar permissão',
      confirmarTitulo: 'Enviar as mensagens do chat para {proveedor}?',
      confirmarTexto:
        'O que você escrever ou ditar no Telegram sairá do seu computador para esse provedor. Você pode retirar a permissão quando quiser.',
      pendiente: 'Até você permitir, o bot responde no chat que isso se aceita no app.',
    },
    voz: {
      titulo: 'Responder com voz',
      ayuda:
        'Além do texto, o bot pode enviar a resposta como nota de voz, criada neste computador com a voz natural escolhida em IA › Voz.',
      modos: {
        nunca: 'Nunca',
        voz: 'Quando falarem com áudio',
        siempre: 'Sempre',
      },
      usa: 'Voz: {voz}',
      sinNeuronal:
        'A voz de leitura escolhida em IA › Voz não é uma voz natural: o bot responde só com texto.',
      irVoz: 'Escolher voz em IA › Voz',
    },
    chat: {
      hoy: 'Hoje',
      ayer: 'Ontem',
      entregado: 'Entregue',
      notaVoz: 'Nota de voz',
      transcripcion: 'Transcrição',
      sinAudio: 'O áudio não é guardado: só a transcrição.',
      respuestaVoz: 'Resposta com voz',
      avatar: 'Zen-Pas',
    },
    eventos: {
      copiarId: 'Copiar id',
      idCopiado: 'Id copiado',
    },
  },
};
