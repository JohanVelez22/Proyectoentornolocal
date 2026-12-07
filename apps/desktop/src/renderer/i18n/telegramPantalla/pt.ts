import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en pt. Misma forma que `es.ts`. */
export const telegramPantallaPt: TextosTelegramPantalla = {
  descripcion:
    'O seu bot do Telegram: conexão, conversa, modelo que responde e eventos. Esta parte só responde a perguntas: não executa ações a partir do chat.',
  etiquetaPestanas: 'Secções do Telegram',
  pestanas: {
    conexion: 'Conexão',
    conversacion: 'Conversa',
    modelo: 'Modelo',
    eventos: 'Eventos',
  },
  proximamente: 'Em breve',
  proximos: {
    comandos: 'Comandos e permissões',
    comandosAyuda: 'Escolher que ordens o bot aceita e quem as pode usar.',
    seguridad: 'Segurança (PIN)',
    seguridadAyuda: 'Pedir um PIN antes de qualquer ação a partir do chat.',
  },
  tarjetaAjustes: {
    texto:
      'O Telegram tem o seu próprio ecrã: conexão, conversa, modelo que responde e eventos.',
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
    tipos: { mensaje: 'Mensagem', comando: 'Comando', respuesta: 'Resposta' },
    resultados: {
      ok: 'Correto',
      error: 'Erro',
      ignorado: 'Ignorado',
      limitado: 'Limite',
      pendiente: 'Em curso',
    },
    exportar: 'Exportar CSV',
    exportado: 'CSV guardado.',
    verEnRegistros: 'Ver em Registos',
    borrar: 'Apagar eventos',
    borrarTitulo: 'Apagar os eventos do Telegram?',
    borrarTexto: 'Apaga a lista de eventos deste computador. Não muda nada no Telegram.',
    errorExportar: 'Não foi possível exportar o CSV',
  },
};

