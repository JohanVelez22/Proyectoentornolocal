import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en ja. Misma forma que `es.ts`. */
export const telegramPantallaJa: TextosTelegramPantalla = {
  descripcion:
    'Telegram ボット：接続、会話、応答に使うモデル、イベント。この画面は質問に答えるだけで、チャットから操作を実行することはありません。',
  etiquetaPestanas: 'Telegram のセクション',
  pestanas: {
    conexion: '接続',
    conversacion: '会話',
    modelo: 'モデル',
    eventos: 'イベント',
  },
  proximamente: '近日公開',
  proximos: {
    comandos: 'コマンドと権限',
    comandosAyuda: 'ボットが受け付けるコマンドと、使える人を選びます。',
    seguridad: 'セキュリティ（PIN）',
    seguridadAyuda: 'チャットからの操作の前に PIN を求めます。',
  },
  tarjetaAjustes: {
    texto:
      'Telegram には専用の画面があります：接続、会話、応答に使うモデル、イベント。',
    abrir: 'Telegram を開く',
  },
  modelo: {
    titulo: '応答に使うモデル',
    ayuda:
      'チャットの自由なテキストには、ここで選んだモデルで Zen-Pas が答えます。このコンピューター上のモデルでも、AI で設定した任意のプロバイダーでも選べます。',
    responde: '応答：{modelo}',
    sinModelo:
      '現在利用できるモデルがありません。ボットはチャットで回答できないことをお知らせします。',
    nube: 'Telegram チャットのメッセージは {proveedor} に送信されます。',
    nubeAyuda:
      '初回はボットがチャットでお知らせし、「はい」の返事を待ちます。秘密情報の保護は有効なままで、キーを含むメッセージは送信されません。',
    ultima: '直近の応答：{modelo}、{segundos} 秒。',
    lentaTitulo: 'ローカルモデルの応答が遅い',
    lenta:
      '直近の応答に {segundos} 秒かかりました。より軽量なローカルモデルか、クラウドのモデルをお試しください（その場合、チャットのテキストはこのコンピューターの外に出ます）。',
    irIa: 'AI でモデルを見る',
    escribiendo: 'モデルが考えている間、チャットには「入力中…」と表示されます。',
  },
  conversacion: {
    titulo: '会話',
    ayuda:
      '連携したチャットが受信・送信した内容です（トークンやキーは含みません）。このコンピューターにのみ保存されます。',
    verComoChat: 'チャット形式で表示',
    mensajeRecibido: '{hora} に受信したメッセージ',
    mensajeEnviado: '{hora} に送信したメッセージ',
    sistema: 'システム',
  },
  eventos: {
    titulo: 'イベント',
    ayuda:
      'ボットのすべてのメッセージ、コマンド、返信を、ID、チャット、結果、所要時間とともに記録します。トークンやキーは含まれません。',
    tope: '最新の {n} 件のイベントを保存します。',
    vacio: 'まだイベントはありません。',
    columnas: {
      id: 'ID',
      hora: '時刻',
      chat: 'チャット',
      usuario: 'ユーザー',
      tipo: '種類',
      resumen: '概要',
      resultado: '結果',
      duracion: '所要時間',
    },
    tipos: { mensaje: 'メッセージ', comando: 'コマンド', respuesta: '返信' },
    resultados: {
      ok: '成功',
      error: 'エラー',
      ignorado: '無視',
      limitado: '制限',
      pendiente: '処理中',
    },
    exportar: 'CSV を書き出す',
    exportado: 'CSV を保存しました。',
    verEnRegistros: 'ログで見る',
    borrar: 'イベントを消去',
    borrarTitulo: 'Telegram のイベントを消去しますか？',
    borrarTexto: 'このコンピューター上のイベント一覧を消去します。Telegram 側は変わりません。',
    errorExportar: 'CSV を書き出せませんでした',
  },
};

