import type { TextosTelegramPantalla } from './es';

/** Pantalla Telegram (P9a) en ja. Misma forma que `es.ts`. */
export const telegramPantallaJa: TextosTelegramPantalla = {
  descripcion:
    'Telegram ボット：接続、会話、応答に使うモデル、イベント、許可されたコマンド、セキュリティ PIN。',
  etiquetaPestanas: 'Telegram のセクション',
  pestanas: {
    conexion: '接続',
    conversacion: '会話',
    modelo: 'モデル',
    eventos: 'イベント',
    comandos: 'コマンドと権限',
    seguridad: 'セキュリティ（PIN）',
  },
  tarjetaAjustes: {
    texto: 'Telegram には専用の画面があります：接続、会話、応答に使うモデル、イベント。',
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
    tipos: {
      mensaje: 'メッセージ',
      comando: 'コマンド',
      respuesta: '返信',
      pin: 'PIN',
      seguridad: 'セキュリティ',
    },
    resultados: {
      ok: '成功',
      error: 'エラー',
      ignorado: '無視',
      limitado: '制限',
      pendiente: '処理中',
    },
    pin: {
      correcto: 'PIN 正しい',
      incorrecto: 'PIN 誤り',
    },
    exportar: 'CSV を書き出す',
    exportado: 'CSV を保存しました。',
    verEnRegistros: 'ログで見る',
    borrar: 'イベントを消去',
    borrarTitulo: 'Telegram のイベントを消去しますか？',
    borrarTexto: 'このコンピューター上のイベント一覧を消去します。Telegram 側は変わりません。',
    errorExportar: 'CSV を書き出せませんでした',
  },
  conexionPin: {
    texto:
      'チャットからの操作（オン、オフ、再起動、停止）は最初はオフで、常にこのアプリで作成した PIN が必要です。',
    comandos: 'コマンドと権限',
    seguridad: 'セキュリティ（PIN）',
  },
  indicador: {
    notificacionTitulo: 'Telegram のリモート操作をロックしました',
    notificacion:
      'PIN の誤りが 5 回ありました。チャットからの操作は {hora} までロックされます。Telegram にも通知しました。',
  },
  comandos: {
    marcadores: { servicio: 'サービス', id: 'id', proyecto: 'プロジェクト' },
    titulo: 'コマンドと権限',
    ayuda:
      'ボットはこの決まったコマンド一覧だけを受け付けます。任意のコマンドは実行しません。自由なテキストには Zen-Pas が答えますが、何も変更できません。',
    consultasTitulo: '照会（PIN 不要）',
    accionesTitulo: '操作（PIN が必要）',
    accionesAyuda:
      'このパソコンで何かを変更します。最初はオフです。必要なものだけオンにしてください。どれも PIN を求め、実在するサービスやプロセスだけを受け付けます。',
    sinPin: '操作をオンにするには、まず PIN を作成してください。',
    irSeguridad: 'セキュリティ（PIN）へ',
    limite: '1 分あたり最大 {n} 件の操作。各コマンドと PIN の結果は「イベント」に残ります。',
    errorGuardar: '権限を保存できませんでした',
    consultas: {
      estado: 'サービスの状態',
      servicios: 'サービスとプロセスとその id',
      disco: 'ディスクの空き容量',
      eventos: 'ボットの最近のイベント',
      ayuda: 'コマンド一覧',
      recuperar_pin: '復旧用メールにコードを送信（チャットには送りません）',
    },
    acciones: {
      encender: 'サービスをオンにする',
      apagar: 'サービスをオフにする',
      reiniciar: 'サービスを再起動する',
      detener_proceso: 'プロジェクトのプロセスを停止する',
    },
  },
  seguridad: {
    pinTitulo: 'リモート操作の PIN',
    pinAyuda:
      'Telegram / WhatsApp からの操作にはこの PIN が必要です。作成と変更はここでのみ行え、チャットからはできません。保存されるのは暗号化された指紋（scrypt）だけで、誰にも読めません。',
    sinPin: 'まだ PIN がありません。リモート操作は使えません。',
    conPin: 'PIN を作成しました。ロックまであと {n} 回です。',
    pinNuevo: '新しい PIN',
    pinRepetir: 'PIN をもう一度',
    pinActual: '現在の PIN',
    pinFormato: '6〜12 桁の数字。',
    pinCorto: '8 桁以上をおすすめします。短い PIN は推測されやすくなります。',
    noCoinciden: 'PIN が一致しません。',
    crear: 'PIN を作成',
    cambiar: 'PIN を変更',
    quitar: 'PIN を削除',
    quitarTitulo: 'PIN を削除しますか？',
    quitarTexto: 'リモート操作がオフになります。確認のため現在の PIN を入力してください。',
    creado: 'PIN を作成しました。',
    cambiado: 'PIN を変更しました。',
    quitado: 'PIN を削除しました。リモート操作はオフになりました。',
    error: 'PIN の操作を完了できませんでした',
    bloqueoTitulo: 'リモート操作がロックされています',
    bloqueo:
      'PIN の誤りが 5 回ありました。チャットからの操作は {hora} までロックされます。次回のロックはさらに長くなります。',
    comoFunciona:
      'PIN を 5 回間違えると操作が {minutos} 分ロックされます（毎回 2 倍）。PIN を含むメッセージは届き次第チャットから削除されます。',
    olvidoTitulo: 'PIN を忘れましたか？',
    olvidoConCorreo: '{correo} にコードを送ります。新しい PIN と一緒にここに入力してください。',
    enviarCodigo: 'コードを送信',
    codigo: 'メールのコード',
    restablecer: 'PIN をリセット',
    restablecerTitulo: 'PIN をリセットしますか？',
    restablecerTexto:
      '古い PIN は使えなくなり、ロックは解除され、Telegram / WhatsApp に通知されます。',
    restablecido: 'PIN をリセットしました。',
    codigoEnviado: 'コードを送信しました。メールを確認してください（10 分間有効）。',
    correoTitulo: '復旧用メール（任意）',
    correoAyuda:
      'PIN を忘れたときは、リセット用のコードがここに届きます。「メール」の SMTP プロバイダーから暗号化された接続（TLS）で送信され、そのパスワードはこのパソコンで暗号化されたままです。',
    correoVinculado: '登録済み: {correo}（{proveedor} 経由）。',
    sinProveedores: 'まず「メール」でパスワード付きのメールプロバイダーを設定してください。',
    irCorreo: '「メール」を開く',
    direccion: 'メールアドレス',
    proveedor: 'SMTP プロバイダー',
    enviarVerificacion: '確認コードを送信',
    verificar: '確認',
    vincularTitulo: '{correo} にコードを送りますか？',
    vincularTexto: '{proveedor} で実際にメールを送信します。1 時間に最大 3 件まで。',
    vinculado: '復旧用メールを登録しました。',
    cambiarCorreo: 'メールを変更',
    quitarCorreo: 'メールを削除',
    quitarCorreoTitulo: '復旧用メールを削除しますか？',
    restantes: 'この 1 時間にあと {n} 件のコードを要求できます。',
    autorizarAyuda:
      'メールを変更または削除するには、現在の PIN か、{correo} に送られるコードを入力してください。',
    enviarCodigoActual: '現在のメールにコードを送信',
    codigoActual: '現在のメールのコード',
    cancelar: 'キャンセル',
  },
  q9: {
    pasos: {
      titulo: 'はじめに',
      hecho: '完了',
      pendiente: '未完了',
      token: 'ボットのトークンを貼り付ける',
      tokenSiguiente: '@BotFather で /newbot を送って取得し、下に貼り付けてください。',
      encender: 'ボットをオンにする',
      encenderSiguiente: '「{interruptor}」にして、状態が「{conectado}」になるまで待ちます。',
      start: '{bot} に /start を送る',
      startSiguiente: 'Telegram でボットのチャットを開き、/start を送ります。',
      confirmar: 'アプリでチャットを承認する',
      confirmarSiguiente: '下に表示されるリクエストで「{aprobar}」を押します。',
      listo: '準備完了：ボットはあなたのチャットにだけ返信します。',
      abrirTelegram: 'Telegram で開く',
      copiarStart: '/start をコピー',
      copiado: '/start をコピーしました',
      suBot: 'あなたのボット',
    },
    ignorado: '{usuario} から /start ではないメッセージが届きました：/start を送ってください。',
    webhook: {
      titulo: 'このボットには有効な webhook があります',
      texto:
        'Telegram はこのボットのメッセージを別のアドレスに届けているため、WolfCore Dev では読めません。ボットを WolfCore Dev 専用にするなら webhook を削除してください。',
      quitar: 'webhook を削除',
      confirmarTitulo: 'webhook を削除しますか？',
      confirmarTexto:
        'その webhook を使っていたプログラムやサービスは、このボットのメッセージを受け取らなくなります。保留中のメッセージは削除されません。',
      quitado: 'webhook を削除しました：ボットは再び受信しています。',
    },
    comprobarToken: 'トークンを確認',
    enviarPrueba: 'テストメッセージを送信',
    pruebaEnviada: 'テストメッセージをチャットに送信しました。',
    pruebaSinChat: 'テストメッセージを送るにはチャットをリンクしてください。',
    nube: {
      ayuda:
        '安全のため、チャットのメッセージをクラウドに送る許可はここでのみ与えられ、Telegram からは与えられません。秘密情報の保護は有効なままです。',
      permitir: '送信を許可',
      retirar: '許可を取り消す',
      confirmarTitulo: 'チャットのメッセージを {proveedor} に送信しますか？',
      confirmarTexto:
        'Telegram で入力または音声入力した内容は、このコンピューターからそのプロバイダーに送られます。許可はいつでも取り消せます。',
      pendiente: '許可するまで、ボットはチャットで「アプリで承認してください」と返信します。',
    },
    voz: {
      titulo: '音声で返信',
      ayuda:
        'テキストに加えて、AI › 音声 で選んだ自然な音声を使い、このコンピューターで作ったボイスメッセージでも返信できます。',
      modos: {
        nunca: 'しない',
        voz: '音声で話しかけられたとき',
        siempre: '常に',
      },
      usa: '音声：{voz}',
      sinNeuronal:
        'AI › 音声 で選んだ読み上げ音声は自然な音声ではないため、ボットはテキストのみで返信します。',
      irVoz: 'AI › 音声 で音声を選ぶ',
    },
    chat: {
      hoy: '今日',
      ayer: '昨日',
      entregado: '配信済み',
      notaVoz: 'ボイスメッセージ',
      transcripcion: '文字起こし',
      sinAudio: '音声は保存されません。文字起こしのみです。',
      respuestaVoz: '音声での返信',
      avatar: 'Zen-Pas',
    },
    eventos: {
      copiarId: 'id をコピー',
      idCopiado: 'id をコピーしました',
    },
  },
};
