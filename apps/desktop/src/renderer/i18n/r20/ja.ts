import type { TextosR20 } from './es';

export const r20Ja: TextosR20 = {
  pin: {
    recTitulo: '回復コード',
    recTexto:
      '紙やパスワード管理アプリなど、このパソコン以外の場所に保管してください。表示されるのは一度だけで、今の PIN を忘れたときに新しい PIN を作れます。',
    recGuardado: '保管しました',
    recHay: '回復コードが保存されています。',
    recFalta: '回復コードはまだありません。',
    recCrear: '新しいコードを作成',
    recCrearTexto: '以前のコードは使えなくなります。現在の PIN を入力してください。',
    olvidoAyuda: '再設定できるのはこのパソコンだけで、本人確認が必要です。チャットに通知されます。',
    como: '本人確認の方法',
    porCodigo: '回復コード',
    porCorreo: 'メールのコード',
    porEspera: '24 時間待つ',
    esperaTexto:
      'コードもメールもない場合は、24 時間の待機を申請できます。チャットに通知され、ほかの人が申請したときは /cancelar_espera で取り消せます。終了後に新しい PIN を作成できます。リモート操作はオフになります。',
    esperaPedir: '待機を開始',
    esperaCancelar: '待機を取り消す',
    esperaHasta: '{fecha} から新しい PIN を作成できます。',
    esperaLista: '待機が終わりました。新しい PIN を作成できます。',
    correoPin: 'メールを登録するには現在の PIN を入力してください。',
    correoCuales:
      'コードは Outlook や Hotmail を含むどのアドレスでも受け取れます。送信にはアプリ パスワードを使った Gmail が使えます。Microsoft は Outlook と Hotmail でのパスワードによる送信を許可していません。',
    quitarCorreoTexto:
      'PIN を忘れた場合、回復コードを使うか 24 時間待つ以外に再設定できなくなります。',
    sinProveedorGuia:
      'コードを送るには、メールを送信できるアカウントが必要です。いちばん簡単なのは Gmail で、1 分で設定できます。コードは Outlook や Hotmail を含むどのアドレスにも届きます。',
    configurarGmail: 'Gmail で設定',
  },
  gmail: {
    titulo: 'Gmail で送信する方法',
    paso1: 'まだの場合は、Google アカウントの 2 段階認証プロセスを有効にします。',
    paso2:
      'アプリ パスワード（16 文字）を作成します。アカウントのパスワードではなく、いつでも削除できます。',
    paso3:
      '下のユーザーに Gmail アドレスを入力し、そのアプリ パスワードを貼り付けます。送信者は自動で入ります。',
    boton: 'アプリ パスワードを作成',
  },
  comandos: {
    proyectos: 'プロジェクトと稼働状況',
    cancelar_espera: 'PIN 再設定の 24 時間待機を取り消す',
    git: 'ブランチ、未コミットの変更、最近のコミット',
    captura: 'このパソコンの画面の画像',
    tunel: 'プロジェクトの公開リンクを開く・閉じる',
    compartidas: 'これらのコマンド、権限、PIN は WhatsApp でも有効です。',
  },
  wa: {
    resumen:
      'WhatsApp で通知を受け取り、パソコンと会話できます。方法は 2 つ、QR コードで連携する WAHA と Meta の公式の方法です。',
    titulo: 'WhatsApp で会話',
    texto:
      'Telegram と同じことを頼めます：サービスの状態、プロジェクト、画面の画像、公開リンク、Git の変更、Zen-Pas への質問。ボイスメッセージも使えます。PIN と権限は共通です。',
    permisos: '権限と PIN',
    via: '接続方法',
    viaWaha: 'QR コード（WAHA）',
    viaMeta: 'Meta 公式',
    wahaTexto:
      '無料で Meta のアカウントも不要です。オープンソースの WAHA がこのパソコンの Docker または Podman のコンテナで動き、WhatsApp Web のように連携します。',
    wahaRiesgo:
      'WAHA は Meta の公式な方法ではありません。WhatsApp が番号を停止する可能性があります。アプリの対策によりリスクは低くなっています。あなたの番号にだけ返信し、自分から先に送ったり他の人に送ったりせず、一斉送信もせず、人と同じペースで返信します(既読にし、「入力中…」を表示し、返信の間隔を空けます)。最も安全なのは別の番号を連携することです。',
    metaTexto:
      '番号が停止される心配はありません。下の通知アシスタントの手順 1 と 2、および App Secret が必要です。Meta が返信を許可するのは、最後のメッセージから 24 時間以内だけです。',
    telefono: 'あなたの WhatsApp 番号',
    telefonoAyuda:
      '国番号を付けてください（例：57 300 123 4567）。アプリはこの番号だけに応答します。',
    motor: 'コンテナ',
    tunel: '公開リンク',
    encender: 'オンにする',
    apagar: 'オフにする',
    encenderTitulo: 'WhatsApp での会話をオンにしますか？',
    encenderBaja: 'WAHA をダウンロードし（約 {mb} MB、初回のみ）、このパソコンで起動します。',
    encenderWaha: 'WAHA をこのパソコンで起動します。',
    encenderMeta: 'Meta の署名があるメッセージだけを受け付ける公開リンクを開きます。',
    fases: {
      apagado: 'オフ',
      descargando: 'WAHA をダウンロード中…',
      arrancando: '起動中…',
      qr: 'コードの読み取りを待っています',
      telefono: 'スマートフォンで連携を確認してください',
      conectado: '接続済み',
      tunel: 'リンクを開いています…',
      registrando: 'アドレスを Meta に送信中…',
      error: '接続できませんでした',
    },
    qrTexto:
      'スマートフォンで WhatsApp › リンク済みデバイス › デバイスをリンク を開き、このコードを読み取ってください。数秒ごとに変わります。',
    qrAlt: 'WhatsApp 連携用の QR コード',
    otroQr: '別のコードを作成',
    vinculadoOtro: '連携済み：+{numero}。WhatsApp からこの番号に /ayuda と送ってください。',
    vinculadoPropio: '自分の番号が連携されています。自分とのチャットに /ayuda と送ってください。',
    listoMeta: 'Meta アカウントの番号に /ayuda と送ってください。',
    secreto: 'Meta の App Secret',
    secretoAyuda:
      'Meta のアプリで：設定 › ベーシック › App Secret。各メッセージが Meta から届いたことの確認に使います。暗号化して保存します。',
    secretoHay: 'App Secret を保存しました。',
    webhookTexto:
      '初回のみ：Meta で WhatsApp › 設定 を開き、この 2 つを貼り付けて「確認して保存」を押し、「messages」フィールドを有効にしてください。',
    url: 'コールバック URL',
    verificacion: '検証トークン',
    webhookBien: 'Meta からメッセージが届いています。',
    avisos: 'アプリの通知もこのチャットに送る',
    desvincular: '連携を解除',
    desvincularTitulo: 'WhatsApp の連携を解除しますか？',
    desvincularTexto: 'セッションを閉じ、この会話の保存内容をこのパソコンから削除します。',
  },
  salir: {
    detalle: '起動したままにすると、アプリを閉じてもプロジェクトは動き続けます。',
  },
  aislado: {
    titulo: '隔離環境',
    texto:
      '使い捨てコンテナでコンソールを開きます。プロジェクトのフォルダーは読み取り専用、通信はなく、終了すると削除されます。このコマンドをターミナルに貼り付けてください。',
    nota: 'システムのカーネルを共有するため、仮想マシンより隔離は弱くなります。信頼できないプログラムには ツール › 仮想マシン を使ってください。',
    requiere: 'Docker または Podman が必要です。',
  },
  codigos: {
    'telegram.prueba_requerida':
      '新しい PIN を作成するには、回復コード、メールのコード、または 24 時間の待機の完了が必要です。',
    'telegram.recuperacion_incorrecta':
      '回復コードが正しくありません。文字と数字を一つずつ確認してください。',
    'whatsapp.waha_fallo':
      'WAHA が応答しないか、連携できませんでした。Docker または Podman が動いていることを確認し、「オンにする」を押してください。',
    'whatsapp.waha_puerto':
      'WAHA に使える空きポートがありません。プログラムを閉じてもう一度お試しください。',
    'whatsapp.secreto_invalido': 'App Secret が正しくありません。数字と a～f の英字、32 文字です。',
    'whatsapp.webhook_rechazado':
      'Meta がアドレスを受け付けませんでした。App Secret とトークンの権限を確認し、もう一度オンにしてください。',
  },
};
