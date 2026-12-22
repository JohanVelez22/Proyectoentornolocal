import type { TextosP11d } from './es';

/** P11 (ja). Misma forma que `es.ts`. */
export const p11dJa: TextosP11d = {
  git: {
    pestana: '新着',
    boton: (n: number): string => `新着 (${n})`,
    botonAyuda:
      'リモートの新しいコミットと、GitHub 接続時は新しい Issue・プルリクエスト・コメントを表示します。',
    descripcion:
      'このプロジェクトのリモートの新着です。「変更を取り込む」を押すまで、フォルダーの内容は変わりません。',
    commitsTitulo: (rama: string): string => `${rama} の新しいコミット`,
    commitsNinguno: 'リモートに新しいコミットはありません。',
    sinRevisar:
      'このプロジェクトのリモートはまだ確認されていません。「更新」を押すと今すぐ確認します。',
    sinRemoto: 'このブランチはリモートブランチを追跡していません。取り込むものはありません。',
    errorRemoto:
      'リモートを確認できませんでした。接続と、Git がリポジトリにアクセスできるか（ターミナルで「git fetch」をお試しください）を確認し、「更新」を押してください。',
    yMas: (n: number): string => `…ほか ${n} 件。`,
    traer: '変更を取り込む',
    consultado: (fecha: string): string => `確認日時: ${fecha}`,
    actualizar: '更新',
    githubTitulo: 'GitHub 上',
    githubNinguna: '新しい Issue、プルリクエスト、コメントはありません。',
    githubSinSesion:
      'GitHub アカウントを接続すると、このリポジトリの新しい Issue、プルリクエスト、コメントをここで確認できます。',
    githubError:
      'GitHub を確認できませんでした。接続と、アカウントがこのリポジトリにアクセスできるかを確認し、「更新」を押してください。',
    githubLimite:
      'GitHub から、次の確認まで待つよう求められました。最後に確認した内容を表示しています。後でもう一度お試しください。',
    githubNota:
      '読み取り専用: 「既読にする」はこのコンピューターに保存され、GitHub には書き込みません。',
    tipoIssue: 'Issue',
    tipoPr: 'プルリクエスト',
    tipoComentario: 'コメント',
    abrir: '開く',
    marcarLeido: '既読にする',
    marcarTodo: 'すべて既読にする',
    nuevo: '新着',
    errorAccion: '操作を完了できませんでした',
    ajustesIndice: '履歴・Git・メール',
  },
  remoto: {
    secciones: {
      etiqueta: 'WhatsApp のセクション',
      compartido: 'この設定は Telegram と WhatsApp で共通です。ここでの変更は両方に適用されます。',
      borrarEventosTitulo: 'WhatsApp のイベントを削除しますか？',
      borrarEventosTexto:
        'このコンピューターのイベント一覧を削除します。WhatsApp 側は何も変わりません。',
      errorBorrar: '削除できませんでした',
    },
    canalEtiqueta: 'リモート操作のチャンネル',
    telegramResumen:
      '無料。Telegram アカウントと、@BotFather で作成したボット（約 2 分）が必要です。通知の受信と、チャットからの指示に使えます。',
    necesitaTitulo: '必要なもの',
    necesita1: 'Meta の開発者アカウントと、WhatsApp プロダクトを追加したアプリ。作成は無料です。',
    necesita2:
      'ビジネス用の番号。Meta が無料のテスト番号を用意しますが、許可した番号（最大 5 件）にしか送信できません。継続して使う場合は、WhatsApp アプリで使用していない自分の番号を登録してください。',
    necesita3: '無期限のアクセストークンと、Meta に承認されたメッセージテンプレート。',
    cuestaTitulo: '費用',
    cuesta1:
      'Meta は、受信する番号の国に応じて、配信されたメッセージごとに課金します。通知を有効にする前に現在の料金をご確認ください。',
    cuesta2:
      'WolfCore Dev は料金を取らず、仲介も使いません。メッセージはお使いのコンピューターから Meta へ直接送られます。使いすぎを防ぐため、通知は 1 時間に最大 10 件です。',
    verTarifas: 'Meta の料金を見る',
    asistenteTitulo: 'WhatsApp 通知の設定',
    p1Titulo: 'Meta でアプリを作成し、ID をコピーする',
    p1Texto:
      'Meta for Developers でアプリを作成し、WhatsApp プロダクトを追加します。「API 設定」に電話番号 ID と WhatsApp Business アカウント ID が表示されるので、ここにコピーしてください（数字のみ。電話番号ではありません）。',
    abrirMeta: 'Meta for Developers を開く',
    idNumero: '電話番号 ID',
    idCuenta: 'WhatsApp Business アカウント ID',
    p2Titulo: 'アクセストークンを貼り付ける',
    p2Texto:
      'ダッシュボードの一時トークンは数時間で期限切れになります。継続して通知するには、ビジネス設定でシステムユーザーを作成し、whatsapp_business_messaging と whatsapp_business_management の権限を付けた無期限トークンを生成してください。',
    token: 'アクセストークン',
    tokenGuardado: (final: string): string =>
      `トークンを保存しました（末尾 ${final}）。このコンピューターに暗号化して保存されます。`,
    guardarComprobar: '保存して確認',
    numeroVerificado: (telefono: string, nombre: string): string =>
      `Meta が認識しました: ${telefono} · ${nombre}`,
    borrarToken: 'トークンを削除',
    borrarTokenTexto:
      'このコンピューターから WhatsApp のトークンを削除しますか？WhatsApp 通知はオフになります。',
    p3Titulo: 'WhatsApp の番号を入力する',
    p3Texto:
      '通知を受け取る番号です。国番号を付けて入力します（例: 57 300 123 4567）。Meta のテスト番号を使う場合は、先に API ダッシュボードで受信者リストにご自分の番号を追加してください。',
    destino: '通知を受け取る番号',
    p4Titulo: 'テストメッセージを送る',
    p4Texto:
      'Meta がアカウントごとに作成する「hello_world」テンプレートを送信します。届けば、トークン、ID、番号は正しく設定されています。',
    probar: 'テストメッセージを送信',
    probarTitulo: 'テストメッセージを送信しますか？',
    probarTexto: (numero: string): string =>
      `${numero} に実際の WhatsApp メッセージを送信します。Meta の料金がかかる場合があります。`,
    enviado: 'メッセージを送信しました。WhatsApp をご確認ください。',
    p5Titulo: '通知用テンプレートを作成する',
    p5Texto:
      'Meta は、承認済みテンプレートによる通知だけを許可しています（自由なメッセージは、その番号にメッセージを送ってから 24 時間だけ有効です）。WhatsApp マネージャ › メッセージテンプレートで、カテゴリ「ユーティリティ」として作成してください。審査は通常数分、最長で 1 日です。',
    plantillaNombre: 'テンプレート名',
    plantillaIdioma: '言語コード（es、ja、en_US…）',
    plantillaCuerpoTitulo: 'テンプレート本文（そのままコピー）',
    plantillaCuerpo:
      'WolfCore Dev からの通知: {{1}}。詳細: {{2}}。お使いのコンピューターから送信しました。',
    plantillaEjemplos:
      '変数のサンプル: {{1}}「サービスが停止しました」、{{2}}「Nginx が停止しました」。',
    comprobarPlantilla: 'テンプレートを保存して確認',
    probarPlantilla: 'このテンプレートでテスト',
    estadoAprobada: 'Meta に承認されています。',
    estadoPendiente: '審査中です。数分後にもう一度確認してください。',
    estadoRechazada:
      'Meta に却下または一時停止されました。WhatsApp マネージャで理由を確認し、修正してからもう一度確認してください。',
    estadoOtroIdioma:
      'テンプレートはありますが、言語コードが違います。作成時に選んだものと同じコードを入力してください。',
    estadoNoExiste:
      'このアカウントにその名前のテンプレートはありません。同じ名前で作成してからもう一度確認してください。',
    ejemploTitulo: 'テストメッセージ',
    ejemploCuerpo: 'これが読めれば、WhatsApp 通知は動作しています',
    p6Titulo: '通知を有効にして種類を選ぶ',
    p6Texto:
      'チェックした通知はテンプレートで送信されます。同じ発生元からは 1 分に 1 件まで、全体で 1 時間に 10 件までです。',
    activar: 'WhatsApp で通知を送る',
    ultimoBien: (fecha: string): string => `最後の送信: ${fecha}。Meta が受け付けました。`,
    ultimoMal: (fecha: string, motivo: string): string => `最後の送信: ${fecha}。失敗: ${motivo}`,
    omitidos: (n: number): string => `頻度の制限により ${n} 件の通知を送信しませんでした。`,
    desvincular: 'WhatsApp を解除',
    desvincularTexto:
      'このコンピューターからトークンと WhatsApp の設定をすべて削除しますか？Meta 側は何も変わりません。',
  },
  ia: {
    avisoGratis:
      '無料枠には制限があり、頻繁に変わります。また、送信した内容をモデルの改善に使うプロバイダーもあります。無料枠ではキー、個人データ、非公開のコードを送信しないでください。必ずご自分のキーを使ってください。他人のキーを配布するサービスは信頼できず、ここでは提供していません。',
    entrena: '無料枠では、送信した内容がモデルの改善に使われることがあります。',
    freeTexto:
      'お使いのコンピューターにインストールするオープンソースのプログラム（FreeLLMAPI）です。複数のプロバイダーの無料枠を 1 つのアドレスにまとめます。ご自分のキーを追加して使い、他人のキーは使いません。キーには、プログラムが表示する統合キーを貼り付けてください。',
    freeAviso:
      '個人的な試用向けです。各プロバイダーの制限とデータ利用条件はそのまま適用されます。応答するには、お使いのコンピューターで起動している必要があります。',
    freeRepositorio: 'リポジトリとインストール方法を見る',
    enSuEquipo: 'お使いのコンピューター上',
  },
  codigos: {
    'whatsapp.argumento_invalido':
      '値が正しくありません: {campo}。確認してもう一度お試しください。',
    'whatsapp.token_invalido':
      'このテキストは Meta のアクセストークンではないようです。アプリのダッシュボードから空白を入れずに全体をコピーしてください。',
    'whatsapp.token_rechazado':
      'Meta がトークンを拒否しました。期限切れか、取り消されています。新しいトークン（できればシステムユーザーの無期限トークン）を生成し、手順 2 に貼り付けてください。',
    'whatsapp.sin_permiso':
      'トークンにこの番号の権限がありません。whatsapp_business_messaging と whatsapp_business_management の権限を付け、WhatsApp アカウントをシステムユーザーに割り当ててください。',
    'whatsapp.destino_no_permitido':
      'Meta はその番号への送信を許可していません。テスト番号の場合は、先に API ダッシュボードで受信者リストに追加してください。',
    'whatsapp.plantilla':
      'Meta がテンプレートを受け付けません。その名前と言語では存在しないか、未承認か、変数が一致していません。手順 5 で確認してください。',
    'whatsapp.limite':
      'Meta が一時的に送信を制限しています。数分待ってからもう一度お試しください。',
    'whatsapp.no_entregable':
      'メッセージを配信できませんでした。番号に WhatsApp があり、国番号が付いているか確認してください。',
    'whatsapp.pago':
      'Meta は WhatsApp Business アカウントに有効な支払い方法を求めています。ビジネス設定で追加してください。',
    'whatsapp.dato_rechazado':
      'Meta が値を拒否しました。手順 1 の ID と宛先番号を確認してください。',
    'whatsapp.fallo': 'Meta がエラーを返しました（コード {estado}）。後でもう一度お試しください。',
    'whatsapp.sin_red':
      'Meta に接続できませんでした。インターネット接続を確認してもう一度お試しください。',
    'whatsapp.sin_confirmar': '続行する前に、ダイアログで操作を確認してください。',
    'whatsapp.incompleto':
      '設定が完了していません。ウィザードの前の手順（ID、トークン、宛先番号）を完了してください。',
  },
};
