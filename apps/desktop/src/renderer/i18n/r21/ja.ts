import type { TextosR21 } from './es';

export const r21Ja: TextosR21 = {
  terminal: {
    lista: {
      nombre: 'ターミナルの録画',
      descripcion:
        'このパソコンのコンソールでの操作を記録して保存し、asciinema のリンクで共有できます。',
    },
    claves: '録画 記録 コンソール チュートリアル デモ リンク 共有 動画',
    pestanas: {
      grabar: '録画',
      mias: '自分の録画',
      reproductor: 'プレーヤー',
      cuenta: 'アカウント',
    },
    consola: 'コンソール',
    titulo: 'タイトル(任意)',
    tituloEjemplo: 'Laravel のインストール手順',
    donde: '開く場所',
    lugares: { inicio: '自分のフォルダー', proyecto: 'プロジェクト', otra: '別のフォルダー' },
    elegirCarpeta: 'フォルダーを選ぶ…',
    faltaConsola: 'コンソールを選んでください。',
    faltaProyecto: 'プロジェクトを選んでください。',
    faltaCarpeta: 'フォルダーを選んでください。',
    faltaNombre: '名前を入力してください。',
    aviso:
      '表示されたキーも含め、コンソールに出たものはすべて記録されます。録画はこのパソコンに残り、「asciinema にアップロード」を押したときだけ公開されます。',
    empezar: '開いて録画',
    abriendo: 'コンソールを開いています…',
    grabandoAyuda:
      'コマンドを入力してください。「停止して保存」を押すか exit と入力すると、録画は自動で保存されます。',
    detener: '停止して保存',
    guardando: '録画を保存しています…',
    guardada: '録画を保存しました',
    vacia: '何も保存されませんでした。コンソールに文字が表示されませんでした。',
    reintentar: '再試行',
    otra: '新しく録画',
    importar: '.cast を読み込む',
    abrirCarpeta: 'フォルダーを開く',
    sinGrabaciones: 'まだ録画がありません。「録画」で作成したものがここに表示されます。',
    origenes: { local: 'このパソコン', remota: 'サーバー', importada: '読み込み' },
    exportar: 'コピーを保存',
    renombrar: '名前を変更',
    borrar: '削除',
    borrarTitulo: 'この録画を削除しますか?',
    borrarTexto: (n) =>
      `「${n}」をこのパソコンから削除します。asciinema にアップロード済みの場合、そちらの公開は続きます。`,
    pegarTexto: (n) =>
      `${n} 行を貼り付けます。改行ごとに、このパソコンでコマンドが実行される可能性があります。`,
    guardarEnMias: '自分の録画に保存',
    cuentaTexto:
      'アカウントがなくても録画と保存ができます。期限のないリンクを公開し、asciinema で管理したい場合は連携してください。',
    cuentaPasos: [
      '「自分のアカウントと連携」を押すと、ブラウザーで asciinema が開きます。',
      'メールアドレスでサインインします。パスワードなしのリンクが届きます。',
      'ここに戻ります。このパソコンからアップロードしたものがアカウントに入ります。',
    ],
    cuentaNota:
      'WolfCore Dev はメールアドレスもセッションも見ません。このパソコンの識別子だけを暗号化して保存します。連携を解除するには、asciinema のアカウント設定で削除してください。',
  },
  voz: {
    lista: {
      nombre: 'ボイスレコーダー',
      descripcion:
        '声を録音するか音声を開き、切り取り、ノイズ除去、イコライザー調整をして保存します。すべてこのパソコン内で行います。',
    },
    claves: '録音 声 音声 マイク イコライザー 切り取り ノイズ メモ ポッドキャスト ナレーション',
    nombreInicial: '自分の録音',
    grabar: '録音',
    detener: '停止',
    pausar: '一時停止',
    seguir: '再開',
    abrir: '音声を開く',
    microfono: 'マイク',
    microfonoSistema: 'システムの既定',
    limpiarAlGrabar: '録音時にエコーとノイズを減らす',
    nivel: 'マイクの音量',
    ayuda: '最長 20 分。音声ファイルをここにドロップすることもできます。',
    grabandoAyuda: 'バーが緑の状態で話してください。赤くなったら、マイクから少し離れてください。',
    sinPermiso:
      'システムがマイクの使用を許可していません。パソコンのプライバシー設定で有効にして、もう一度お試しください。',
    sinMicrofono: 'マイクが見つかりません。接続して、もう一度お試しください。',
    falloMicrofono:
      'マイクを開けませんでした。ほかのプログラムが使用していないか確認してください。',
    falloAudio: 'このファイルは音声として開けません。',
    archivoGrande: 'ファイルが 200 MB を超えています。',
    abriendo: '音声を開いています…',
    limpiando: 'ノイズを除去しています…',
    sinRuido: '除去する背景ノイズは見つかりませんでした。',
    onda: '音声の波形',
    seleccion: '選択した部分',
    elegido: (a, b) => `${a} から ${b} までを選択中`,
    comoElegir: '波形の上をドラッグして部分を選びます。',
    sinSeleccion: '先に波形の一部を選んでください。',
    mientrasGraba: '先に録音を停止してください。',
    escuchar: '聴く',
    parar: '停止',
    recortar: 'ここだけ残す',
    quitar: 'ここを削除',
    silenciar: '消音',
    fundidoEntrada: 'フェードイン',
    fundidoSalida: 'フェードアウト',
    quitarRuido: '背景ノイズを除去',
    normalizar: '音量を整える',
    deshacer: '元に戻す',
    rehacer: 'やり直す',
    nadaQueDeshacer: '元に戻す変更はありません。',
    nadaQueRehacer: 'やり直す変更はありません。',
    descartar: '破棄',
    descartarTitulo: 'この音声を破棄しますか?',
    descartarTexto: '保存していない内容は失われます。',
    ecualizador: 'イコライザー',
    ecualizadorAyuda: '聴きながら動かせます。聞こえたとおりに保存されます。',
    preajuste: 'スタイル',
    propio: 'カスタム',
    preajustes: {
      natural: '自然',
      clara: 'はっきりした声',
      podcast: 'ポッドキャスト',
      radio: 'ラジオ',
      calida: '温かい声',
      telefono: '電話',
    },
    bandas: ['低音', '厚み', '中音', '存在感', '明るさ', '空気感'],
    cortarGraves: '低い衝撃音とうなりを除去',
    nivelar: '声の大きさをそろえる',
    volumen: '音量',
    nombre: 'ファイル名',
    formato: '形式',
    formatoWav: 'WAV:劣化なし。続けて編集する場合に。1 分あたり約 6 MB。',
    formatoOgg: 'OGG(Opus):サイズは約 8 分の 1。チャットで送る場合に。',
    guardar: '保存…',
    guardado: (ruta) => `${ruta} に保存しました`,
  },
  acciones: {
    pinTitulo: 'PIN を入力',
    pinTexto: 'リモート操作をオンにするには、ここでも PIN が必要です。',
    pinCampo: 'PIN',
    activar: 'オンにする',
  },
  nube: {
    asistente: {
      nubeComo: 'アップロード方法',
      nubeDirecta: '直接',
      nubeDirectaAyuda:
        'WolfCore Dev がご自身のアカウントで各バックアップをクラウドへ直接アップロードします。追加のインストールは不要です。',
      nubeApp: 'アプリ経由',
      nubeAppAyuda:
        'WolfCore Dev はサービスのアプリが同期するフォルダーに各バックアップを置きます。',
      nubeAppEncontrada: (s: string): string => `${s} アプリが見つかりました`,
      nubeAppFalta: (s: string): string =>
        `このパソコンに ${s} アプリが見つかりません。公式ページからダウンロードしてサインインし、もう一度探すか、フォルダーを選んでください。`,
      nubeAppDescargar: (s: string): string => `${s} をダウンロード`,
      nubeAppBuscar: 'もう一度探す',
      nubeAppElegir: 'フォルダーを選ぶ…',
      nube: 'クラウドにアップロード',
      nubeOpcionAyuda:
        'Google Drive、OneDrive、Dropbox、MEGA、pCloud、Box に、アカウントで直接、またはデスクトップ アプリ経由で。',
      nubeServicio: 'サービス',
      nubeCarpeta: 'クラウド上のフォルダー',
      nubePrograma:
        'クラウドへ直接アップロードするには、無料のオープンソース プログラム rclone（約 30 MB）が必要です。公式ページからダウンロードし、使用前に指紋を確認します。',
      nubeProgramaAlterado:
        'rclone がダウンロード後に変更されたため使用しません。もう一度ダウンロードしてください。',
      nubeInstalar: 'rclone をダウンロード',
      nubeReinstalar: '再ダウンロード',
      nubeCuentaLista: (s: string): string => `${s} アカウントを接続済み`,
      nubeDesconectar: '接続を解除',
      nubeCorreo: 'アカウントのメール',
      nubeClave: 'パスワード',
      nubeAyudaClave:
        '保存前に確認し、システムで暗号化して保存します。2 段階認証を使う MEGA アカウントはこの方法では接続できません。',
      nubeAyudaNavegador: (s: string): string =>
        `ブラウザーで ${s} が開くので、サインインして許可してください。WolfCore Dev はパスワードを見ません。セッションはこのパソコンに暗号化して保存されます。`,
      nubeConectar: (s: string): string => `${s} に接続`,
      nubeCancelar: 'キャンセル',
      nubeEsperando:
        'ブラウザーでサインインを完了してください。完了するとこの画面は自動で続行します。',
      nubeFaltaClave: 'メールとパスワードを入力してください。',
      nubeConectada: (s: string): string => `${s} に接続しました。`,
      nubeNota: 'MediaFire と TeleDrive は使えません。rclone が対応する接続方法がありません。',
      ningunaDetectada:
        'このパソコンに OneDrive、Google Drive、Dropbox が見つかりません。「ご自身のアカウントのクラウド」、別のフォルダー、または S3 ストレージを選んでください。',
    },
    descripcion:
      'プロジェクト、WolfCore Dev のデータベース、設定のバックアップを、同期フォルダー、ご自身のクラウド（Google Drive、OneDrive、Dropbox、MEGA、pCloud、Box）、または S3 互換ストレージに保存します。.env、鍵、node_modules は含みません。',
  },
  portapapeles: {
    lista: {
      nombre: 'クリップボード',
      descripcion:
        'コピーした内容（テキストと画像）の履歴。ショートカットで再び貼り付けられます。Windows、Linux、macOS で使えます。',
    },
    nombre: 'クリップボード',
    cerrar: '閉じる',
    contador: (n: number): string => `${n} / 15`,
    inactivo: '履歴はオフです。ツール › クリップボード でオンにしてください。',
    vacio: 'まだ何もありません。テキストや画像をコピーするとここに表示されます。',
    imagen: (a: number, b: number): string => `画像 ${a} × ${b}`,
    eliminar: '削除',
    arrastrar: 'ドラッグして順番を変更（小さいウィンドウでは Alt+↑ / Alt+↓ も使えます）',
    pie: (p: string): string => `矢印キーと Enter で選択：コピーされるので ${p} で貼り付けます。`,
    activar: 'コピーした内容を保存',
    activarAyuda: (n: number, a: string): string =>
      `どのプログラムでコピーしたものでも、最新 ${n} 件のテキストと画像を保存します。${a} で開き、選んで再び貼り付けます。`,
    atajoOcupado: (a: string): string =>
      `${a} は他のプログラムが使用中です：ここのボタンで履歴を開いてください。`,
    noPersistente: 'システムの暗号化が使えないため、WolfCore Dev を閉じると履歴は消えます。',
    privacidad:
      'このパソコンに暗号化して保存され、外部に送られることはありません。パスワード管理ソフトが非表示とした内容は保存しません。',
    abrirVentana: '小さなウィンドウを開く',
    copiar: 'コピー',
    copiado: (p: string): string => `コピーしました。${p} で貼り付けます。`,
    vaciar: 'すべて消去',
    vaciarTitulo: '履歴を消去しますか？',
    vaciarTexto:
      '保存された履歴はすべて削除されます。今コピーしている内容はクリップボードに残ります。',
    caracteres: (n: number): string => `${n} 文字`,
  },
  certificadosVista: {
    descripcion:
      'プロジェクトの https:// の鍵マーク：これは何か、何に役立つか、どこで信頼されるか。',
    queEsTitulo: 'これは何？',
    queEs:
      'HTTPS を有効にすると、WolfCore Dev はこのパソコンに独自の認証局を作り、各プロジェクトの証明書（例：shop.test）に署名します。ブラウザーがその認証局を信頼している場合だけ鍵マークが表示されます。',
    porQueTitulo: '何に役立つ？',
    porQue:
      '信頼がないと「この接続ではプライバシーが保護されません」と表示され、Google ログイン、安全な Cookie、カメラ、通知、テスト決済など HTTPS が必要な機能が動きません。',
    seguroTitulo: '安全？',
    seguro:
      'はい。認証局はこのパソコンにしか存在せず、秘密鍵は外部に出ず、ローカルのドメインだけに署名します。設定からいつでも削除できます。',
    dondeTitulo: 'どこで信頼される？',
    donde:
      'システム（Chrome と Edge も含む）は作成時に信頼します。Firefox、Node.js、Python は独自のリストを使うため、プロジェクトで使う場合だけここで有効にしてください。',
    falta:
      '鍵マークはまだ有効ではありません。システムが WolfCore Dev の認証局を信頼する必要があります。有効にすると、システムが確認を求めます。',
    activar: '証明書を有効にする',
    listo: '認証局は作成済みで、システムが信頼しています。',
    revisar: 'ドクターで確認',
  },
  letsEncrypt: {
    titulo: '自分のドメイン用の証明書（Let’s Encrypt）',
    descripcion:
      'インターネットのドメインをお持ちなら、ここで Let’s Encrypt の本物のワイルドカード証明書 *.yourdomain を取得できます。どのブラウザーでも有効で、手動の方法です（DNS事業者の鍵を渡しません）。',
    queEs:
      '上のローカル認証局はこのパソコンの .test ドメイン用です。本物のインターネットドメインには Let’s Encrypt のような公的認証局の証明書が必要です。',
    comodinNota:
      'ワイルドカード *.yourdomain（と yourdomain 自体）を要求するので、1つの証明書ですべてのサブドメインに使えます。',
    pruebas: 'テスト環境（初回におすすめ）',
    pruebasNota:
      'Let’s Encrypt のテスト環境に制限はありませんが、ブラウザーはその証明書を信頼しません。練習に使い、本番の証明書では切ってください。',
    dominio: 'あなたのドメイン',
    pedir: '証明書を申請',
    aceptoTerminos: 'Let’s Encrypt の規約に同意します',
    verTerminos: '規約を読む',
    paso1: '手順1：このレコードをドメインのDNSに作成します',
    paso1Nota:
      'ドメインを管理するパネルを開き、示されたTXTレコードを作成します。反映まで数分かかることがあります。',
    nombre: '名前',
    valor: '値',
    paso2: '手順2：確認して発行',
    paso2Nota:
      'レコードがDNSに作成できたら、Let’s Encrypt が確認して証明書を発行するようクリックします。',
    emitir: '確認して発行',
    emitido: '証明書を発行し、このパソコンに保存しました。',
    guardados: '保存した証明書',
    sinGuardados: 'Let’s Encrypt の証明書はまだありません。',
    caducado: '期限切れ',
    renovarPronto: 'まもなく更新',
    vencePronto: (dias: number) => `あと ${dias} 日で失効 — 今すぐ更新`,
    borrarConfirma:
      'この証明書の保存コピーを削除しますか？ ドメインや Let’s Encrypt には影響せず、このパソコンのコピーを消すだけです。',
    claveNota: '証明書の秘密鍵はこのパソコンに保存され、外に出ることはありません。',
    guiaTitulo: '仕組み',
    guia1:
      '自分のインターネットドメイン（例：mydomain.com）と、そのDNSを管理するパネルへのアクセスが必要です。',
    guia2:
      'WolfCore Dev が Let’s Encrypt に証明書を申請し、あなたがDNSに作成する「_acme-challenge」TXTレコードを表示します。こうして Let’s Encrypt はドメインがあなたのものか確認します。',
    guia3:
      '確認後、どのブラウザーでも有効なワイルドカード証明書 *.yourdomain を発行し、期限切れ前に更新を知らせます。',
    caducaEn: (dias: number) => `あと ${dias} 日で期限切れ`,
  },
  doctorAyuda: {
    antivirusAbrir: '除外を開く',
    antivirusNota:
      'WolfCore Dev にウイルス対策機能はなく、必要もありません。ここで言うのはお使いのパソコンのもの（Windows では Microsoft Defender）です。WolfCore Dev のフォルダーを除外すると PHP やデータベースの起動が速くなります。',
    antivirusPasos: '開いた画面で「除外の追加」›「フォルダー」を押し、次を選びます：',
    antivirusCarpeta: 'フォルダーをコピー',
    recomprobar: '再確認',
  },
  reglasEditor: {
    suyas: 'あなたが編集済み',
    titulo: 'ファイルの内容',
    ayuda:
      'このプロジェクトについて AI に知ってほしいことを書いてください。保存時に変更点が表示され、以前のファイルのコピーが残ります。',
    ejemplo:
      'ファイルはまだありません。「プロジェクト概要を追加」を押すか、ルールを書いてください。',
    avisoSuyas:
      'WolfCore Dev のルールを変更しました。保存するとあなたのルールになり、WolfCore Dev は更新しなくなります。',
    ficha: 'プロジェクト概要を追加',
    descartar: '変更を破棄',
    releer: '読み直す',
  },
  habilidades: {
    pestana: 'スキル',
    intro:
      '質問の内容に応じて AI が従うガイドです。筋道立てて答え、作り話を防ぎます。チャットで使われます。',
    nueva: '新しいスキル',
    importar: 'SKILL.md をインポート',
    descubrir: 'GitHub で探す',
    siempre: '常に使う',
    incluida: '標準',
    nombre: '名前',
    cuando: '使う場面',
    instrucciones: '指示',
    copiar: 'コピーして編集',
    borrarTitulo: 'このスキルを削除しますか？',
    importada: '保存前に内容を確認してください。AI はその通りに従います。',
    contexto: '共有コンテキスト',
    contextoAyuda:
      'AI に常に知っておいてほしいこと。チャットと Zen-Pas が読みます。クラウドのモデルではその提供元に送信されます。キーは書かないでください。',
    contextoEjemplo: 'Laravel と MySQL を使っています。例のある短い回答が好みです。',
    guardado: '保存しました。',
    conectar: 'MCP ツール',
    conectarAyuda:
      'Claude Code、Codex、Cursor などを WolfCore Dev のプロジェクトやサービスに接続します。',
    conectarBoton: '接続を見る',
    editarTitulo: 'スキルを編集',
    incluidas: {
      'wc-sin-inventar': { nombre: '作り話をしない', descripcion: 'すべての回答で。' },
      'wc-programar': {
        nombre: 'プログラミング',
        descripcion: 'コード、スクリプト、Web ページの作成や変更。',
      },
      'wc-depurar': { nombre: 'エラーを探す', descripcion: 'エラーメッセージや動かないもの。' },
      'wc-sql': { nombre: 'データベース', descripcion: 'SQL クエリ、テーブル、データ設計。' },
      'wc-redactar': {
        nombre: '文章作成と校正',
        descripcion: 'メール、手紙、レポート、文章の修正。',
      },
      'wc-explicar': { nombre: 'やさしい説明', descripcion: 'テーマをゼロから理解する。' },
    },
  },
  extensiones: {
    plugins: 'プラグイン',
    pluginsAyuda:
      'スキルとフックを Claude Code の形式でまとめたものです。インストール前に中身をすべて確認できます。',
    pluginsVacio: 'プラグインはまだありません。',
    deCarpeta: 'フォルダーを開く',
    deGithub: 'GitHub から',
    repoAyuda:
      '確認用にコピーをダウンロードします。決定するまで何もインストールも実行もされません。',
    elegirUno: 'このリポジトリには複数のプラグインがあります。1 つ選んでください。',
    verContenido: '中身を見る',
    trae: (h: number, g: number): string => `スキル：${h} · フック：${g}`,
    noSirve: '非対応',
    mcp: (x: string): string =>
      `MCP サーバー（${x}）を宣言しています。ここではなく Claude Code などのエージェントで使います。`,
    instalado: 'プラグインをインストールしました。',
    instaladoHooks: 'プラグインをインストールしました。フックは許可を待っています。',
    alterado: 'ファイル変更あり：停止中',
    quitarPlugin: 'このプラグインを削除しますか？',
    quitarHook: 'このフックを削除しますか？',
    hooks: 'フック',
    hooksAyuda:
      'チャットや AI 編集の特定の時点で自動的に動くプログラムです。それぞれに許可が必要で、このコンピューターであなたと同じことができます。理解できるものだけを承認してください。',
    hooksVacio: 'フックはまだありません。',
    encender: 'フックを許可',
    nuevo: 'フックを追加',
    archivo: '.js、.php、.py のファイルを選んでください',
    cambioNota: 'フックがファイルを変更すると、その変更は AI 編集から元に戻せなくなります。',
    revisar: '確認して承認',
    retirar: '許可を取り消す',
    aprobar: '承認',
    aprobarTitulo: '実行される内容',
    aprobarNota:
      '承認する前に読んでください。後でファイルが変わると実行を止め、もう一度確認します。',
    ultimaBien: '前回は正常に終了しました',
    ultimaMal: (s: string): string => `前回は失敗しました：${s}`,
    cuando: {
      pregunta: 'チャットで質問を送る前',
      respuesta: 'チャットの回答が終わったとき',
      cambio: 'AI 編集の変更を受け入れたとき',
    },
    permiso: {
      pendiente: '許可なし',
      aprobado: '承認済み',
      cambio: '変更あり：要確認',
      falta: '見つかりません',
    },
  },
  revisionArreglo: {
    conIa: 'AI で修正',
    guia: 'WolfCore Dev は既知の問題（サービス、依存関係、データベース）をワンクリックで直します。コードの問題は AI が提案し、変更をすべて見せて、決めるのはあなたです。',
  },
  pruebasProyecto: {
    que: 'プロジェクトのテスト（コードが動くか確かめるファイルやコマンド）を探して、代わりに実行します。',
    archivosTxt: (n: number): string => `テストファイル ${n} 件`,
    vacioTitulo: 'このプロジェクトにはまだテストがありません',
    vacio:
      'テストは、何かが正しく動くか確かめる小さなファイルです。テストがあれば、変更で壊れたかどうかがすぐ分かります。',
    faltaComposer:
      'PHP の依存関係（Composer）がありません。テストを実行するにはインストールしてください。',
    faltaNode: 'Node の依存関係がありません。テストを実行するにはインストールしてください。',
    instalar: '依存関係をインストール',
    memoria:
      'データは安全です。テストはメモリ上の一時データベースを使い、プロジェクトのものは使いません。',
    bloqueada:
      '実行できません。本物のデータベースを使い、空にするおそれがあります。設定キャッシュを消す（php artisan config:clear）か、phpunit.xml で別のデータベースを指定してください。',
    crear: 'サンプルのテストを作成',
    creada: (x: string): string => `テストを作成しました: ${x}。実行できます。`,
    crearIa: 'AI でテストを作成',
    encargoCrear:
      'このプロジェクトが使っているツールで、重要な部分の自動テストを作成してください。既存のコードは変えず、テスト用データを使い、本物のデータベースには触れないでください。',
    fallaron: '失敗したテスト',
    corregirIa: 'AI で修正',
    encargoCorregir:
      'テストを消したり弱めたりせずに、次のテストが通るようプロジェクトを直してください:',
    verMas: (n: number): string => `ほか ${n} 件`,
  },
  buscadorServicios: {
    buscar: 'サービスや言語を検索',
    nada: (x: string): string => `「${x}」に一致するものはありません。`,
  },
  gitTarjeta: {
    guardarSubir: '保存してプッシュ',
    guardarSubirAyuda: '変更を確認し、コミットで保存してリポジトリに送ります',
    alDia: 'リポジトリと同じ状態です',
    comprobado: (x: string): string => `確認: ${x}`,
    traerAyuda: 'リポジトリに届いた内容を確認し、このフォルダーに取り込みます',
    unir: {
      abrir: '両方を統合…',
      titulo: '自分の変更とリポジトリの変更を統合',
      mirando: '統合できるか確認しています…',
      limpia: (a: number, b: number): string =>
        `自動で統合できます：こちら ${a} 件、リポジトリ ${b} 件。どちらの内容も失われません。`,
      sinGuardar:
        'このコンピューターに未保存の変更があります。先にコミットで保存してから、もう一度統合してください。',
      choques: (n: number): string =>
        `${n} 個のファイルで両方が同じ行を変更しました。それぞれどちらを残すか選んでください。`,
      todoMio: 'すべて自分の',
      todoSuyo: 'すべてリポジトリの',
      mio: '自分の',
      suyo: 'リポジトリの',
      nota: '選ぶのは衝突した箇所だけです。両方のその他の変更は残ります。失敗した場合はすべて元に戻ります。',
      faltan: (n: number): string => `未選択：${n}`,
      boton: '統合',
      hecho: '変更を統合しました。リポジトリに送信できます。',
    },
    ramas: {
      cambiar: '切り替え',
      nueva: 'ブランチを作成',
      ejemplo: '新しいブランチ名（例：payment-fix）',
    },
    falsas: {
      boton: '本物のキーではありません…',
      titulo: '本当にキーではありませんか？',
      texto: (r: string): string =>
        `続ける前に次のファイルを確認してください：${r}。本物のキーがあると、リポジトリを見られる人は誰でも使えます。`,
      si: '確認しました、含める',
    },
  },
  desechable: {
    nombre: '使い捨てマシン',
    intro:
      'ウィンドウの中で動く本物の Linux です。インストーラー、スクリプト、怪しいファイルを試し、閉じると中で起きたことはすべて消えます。',
    pasos: {
      equipo: {
        titulo: 'パソコンを確認',
        explicacion: 'マシンはプロセッサの仮想化を使い、6 GB 以上のメモリが必要です。',
        hecho: 'このパソコンは条件を満たしています。',
      },
      programa: {
        titulo: 'QEMU をインストール',
        explicacion: 'マシンを動かす自由ソフトウェアです。インストールは一度だけです。',
        hecho: 'QEMU はインストール済みです。',
      },
      imagen: {
        titulo: 'システムを選ぶ',
        explicacion: '公式サイトから一度だけダウンロードし、改ざんされていないことを確認します。',
      },
      abrir: {
        titulo: '開く',
        explicacion: '自分のフォルダーを中で見せるか、ネットワークを使うかを選びます。',
      },
    },
    sinKvm:
      'このシステムには Linux の仮想化機能 KVM がありません。カーネルを更新するか、BIOS/UEFI で有効にしてから、もう一度確認してください。',
    sinPermiso:
      'お使いのユーザーには、まだ仮想化を使う権限がありません。このコマンドをターミナルに貼り付け、ログアウトしてから入り直してください：',
    sinOrden:
      'ディストリビューションのソフトウェア管理から QEMU をインストールし、もう一度確認してください。',
    noArm: 'このパソコンのプロセッサ用イメージは公開されていません。',
    verificar: '公式のイメージかどうか確認しています…',
    seguir: 'ダウンロードを再開',
    descargada: 'ダウンロード済み',
    borrar: 'このイメージを削除しますか？空き容量が戻り、あとで再度ダウンロードできます。',
    vacia: '自分のフォルダーは見せない',
    carpetaAyuda:
      '中では読み取り専用の USB メモリとして見えます。node_modules、vendor、.git を除いたコピーで、最大 450 MB です。',
    redAyuda:
      'ネットワークを有効にすると、このパソコンが配信しているものは中から http://10.0.2.2 で見られます。',
    abierta: 'マシンは別のウィンドウで開いています。消去するには閉じてください。',
    mostrar: 'ファイルを表示',
    otros: 'その他の仮想マシンソフト',
    proyecto: '使い捨てマシンで開く',
    incorporada: 'PHP に組み込み',
    memoria: (gb: number): string => `このパソコンのメモリは ${gb} GB です。6 GB 必要です。`,
    descargar: (tam: string): string => `ダウンロード（${tam}）`,
    sistemas: {
      fedora: 'GNOME デスクトップ。最新のソフトウェアを搭載。',
      ubuntu: '最もよく知られた、長期サポート版。',
      debian: '安定していて簡素。GNOME デスクトップ付き。',
      arch: 'コンソールのみ。Linux に慣れた方向け。',
    },
    utm: {
      titulo: 'UTM で使う',
      pasos: [
        'ここでイメージをダウンロードし、「ファイルを表示」を押します。',
        'UTM で「新規仮想マシンを作成」「仮想化」「Linux」を選びます。',
        '「起動 ISO イメージ」でダウンロードしたファイルを選び、メモリを 4 GB にします。',
        '何も保存しないようにするには、「変更を保存せずに実行」で開きます。',
      ],
    },
  },
  unix: {
    terminalAbierta:
      'コマンドを入力したターミナルが開きました。そこでパスワードを入力し、終わったら「{boton}」を押してください。',
    sinPaquete:
      'このシステムには、ここからインストールできるパッケージがありません。公式ページからダウンロードしてください:',
    noDisponibles: '{sistema} 向けの公式版がありません: {nombres}。',
    pgIncluido:
      'PostgreSQL に付属しています。お使いのバージョンに含まれていない場合は、「サービス › バージョン」で新しいものをインストールしてください。',
    hosts:
      'ターミナルを開き、このコマンドを貼り付けて Enter を押してください。パスワードを求められます。',
    terminalSistema: 'システムの既定',
    terminalAyuda:
      'プロジェクトの「ターミナル」で開くものです。各プロジェクトの PHP と変数が使えます。',
    cortafuegos:
      'WolfCore Dev はファイアウォールを変更しません。接続がブロックされる場合は、ターミナルでこのコマンドを実行してください。このポートだけを開きます。',
    cli: 'ターミナルから WolfCore Dev を操作できます: wolf status、wolf use php@8.4、wolf share、wolf logs。アプリを開いているときだけ動作します。',
    fuenteTerm:
      'ターミナルのフォントは自動では変わりません。ここでは VS Code の設定のキーを 1 つだけ変更します。お使いのターミナルでは、その設定で選んでください。',
    descomprimir:
      'ZIP、7z、RAR、tar.gz (tgz)、tar.bz2、tar.xz を開けます。Linux で 7z と RAR を開くには bsdtar が必要です。パッケージ名は Debian と Ubuntu では libarchive-tools、Fedora では bsdtar、Arch では libarchive です。',
    ruby: 'Ruby は専用フォルダーにインストールされ、PATH は変更されません。ネイティブ拡張のある gem には、システムのビルドツールが必要です。',
    podmanSin:
      'Podman は軽量な仮想マシンの中でコンテナーを実行します。このコンピューターにはまだ仮想マシンがないため、Podman が応答しません。',
    podmanCrear: 'Podman マシンの公式イメージ（約 1 GB）をダウンロードし、一度だけ作成します。',
    gestor:
      'システムのパッケージマネージャーでインストールします。先に正確なコマンドが表示されます。',
    hermes:
      'Hermes Agent にはデスクトップアプリがなく、インストーラーはハッシュが公開されていないスクリプトのため、WolfCore Dev は実行しません。公式ガイドに従ってください。',
    posh: 'Oh My Posh は Bash と Zsh に、色と Git の情報が付いたプロンプトを表示します。WolfCore Dev はハッシュを検証してダウンロードし、起動ファイルに目印付きのブロックだけを書き込みます。プレビューとバックアップがあります。',
    poshPerfil: 'シェルの起動ファイル',
    poshFuente:
      '手動で行う場合は、ターミナルでこのコマンドを実行するか、nerdfonts.com からフォントをダウンロードしてください。その後、ターミナルの設定で選びます。',
    poshLista: 'Bash と Zsh 用の Nerd Font フォントと Oh My Posh テーマ。',
  },
  codigos: {
    'desechable.no_cumple':
      'マシンを開く前に必要な手順が残っています。「ツール › 使い捨てマシン」でもう一度確認してください。',
    'desechable.ocupada':
      'そのマシンは開いているか、ダウンロード中です。閉じるか、完了までお待ちください。',
    'desechable.sin_espacio':
      'イメージの空き容量が足りません。{necesarios} GB 必要ですが、残りは {libres} GB です。',
    'desechable.carpeta_grande':
      'フォルダーがマシンの上限 {maximo} MB を超えています。もっと小さいものを選んでください。',
    'desechable.no_abrio': 'マシンを開けませんでした。{detalle}',
    'extensiones.no_valido':
      'このフォルダーは使えるプラグインではありません。スキル、フック、MCP サーバーがありません。',
    'extensiones.con_enlaces':
      'プラグインにフォルダー外を指す可能性のあるリンク（{ruta}）があるため、開きませんでした。',
    'extensiones.muy_grande': 'プラグインが大きすぎます（最大 {archivos} ファイル、{megas} MB）。',
    'extensiones.sin_confirmar': '続ける前に確認が必要です。',
    'extensiones.cambio': '内容が変わりました。承認する前にもう一度確認してください。',
    'extensiones.bloqueado': 'フック「{nombre}」が質問を止めました。{detalle}',
    'git.unir_fallo': '統合できませんでした。プロジェクトは元のままです。{detalle}',
    'git.sin_identidad':
      '先にコミットの署名者を設定してください。「リポジトリを見る › 変更」で名前とメールを入力します。',
    'git.rama_invalida': 'このブランチ名は使えません。英字、数字、ハイフン、/ を使ってください。',
    'git.rama_existe': '同じ名前のブランチが既にあります。',
    'git.rama_fallo': 'ブランチを切り替えられませんでした。{detalle}',
    'pruebas.base_real':
      'テストが本物のデータベースを使い、空にするおそれがあるため、実行しませんでした。',
    'copias.nube_sin_programa':
      'クラウドへアップロードするプログラム rclone がありません。バックアップ › 設定 › ご自身のアカウントのクラウド でダウンロードしてください。',
    'copias.nube_sin_cuenta': 'まず バックアップ › 設定 でクラウドのアカウントを接続してください。',
    'copias.nube_sesion':
      'クラウドがセッションを拒否しました（期限切れ、許可の取り消し、またはパスワードの誤り）。アカウントを接続し直してください。',
    'copias.nube_sin_espacio':
      'クラウドにバックアップを保存する空きがありません。空きを作るか、保持するバックアップを減らしてください。',
    'copias.nube_red':
      'クラウドに接続できませんでした。インターネット接続を確認して、もう一度お試しください。',
    'copias.nube_fallo': 'クラウドがエラーを返しました。数分後にもう一度お試しください。',
    'copias.nube_sin_respuesta':
      'ブラウザーでのサインインが 5 分以内に完了しませんでした。もう一度「接続」を押し、開いたページで許可してください。',
    'ia.bloqueada':
      'プロバイダーのコンテンツフィルターが回答をブロックしました。別の言い方にするか、ほかのモデルを使ってください。',
    'escritorio.sin_cliente':
      'このコンピューターにリモート デスクトップのプログラムがありません。Linux では FreeRDP か Remmina を、Mac では App Store から「Windows App」をインストールし、もう一度「接続」を押してください。',
    'escritorio.no_abrio':
      'リモート デスクトップがすぐに閉じました。ユーザーとパスワード、そのユーザーがリモート デスクトップでサインインできるかを確認してください。',
    'sftp.nombre_invalido':
      'その名前はサーバーで使えません。スラッシュを使わず、空にしないでください。',
    'sftp.cancelado': '転送をキャンセルしました。',
    'sftp.no_existe': 'サーバーにはもうありません。フォルダーを再読み込みしてください。',
    'sftp.sin_permiso':
      'サーバーでその操作をする権限がありません。自分のフォルダーで試すか、別のユーザーで接続してください。',
    'sftp.disco_lleno': 'ディスクの空き容量がありません。空きを作ってからやり直してください。',
    'sftp.fallo':
      'サーバーが操作を完了できませんでした。フォルダーを再読み込みして、もう一度お試しください。',
    'sftp.solo_archivos':
      '転送できるのは個別のファイルだけです。フォルダーごと転送するには圧縮してください。',
    'sftp.ya_existe': 'サーバーにはすでに「{nombre}」があります。別の名前を選んでください。',
    'sftp.no_reemplazable':
      '「{nombre}」はサーバー上のフォルダーなので、ファイルで置き換えられません。',
    'sftp.carpeta_no_vacia': 'フォルダーが空ではありません。先に中身を削除してください。',
    'sftp.no_disponible':
      'このサーバーは SSH でのファイル表示を許可していません（SFTP が無効）。ターミナルは引き続き使えます。',
    'sftp.ocupado': 'すでに転送中です。終わるまで待つか、キャンセルしてください。',
    'proyectos.destino_no_elegido':
      'プロジェクトフォルダー、または「フォルダーを選択」で選んだフォルダーの中にクローンしてください。',
    'copias.nube_cancelada': 'サインインをキャンセルしました。',
    'copias.nube_carpeta':
      'クラウドのフォルダー名が無効です。文字、数字、スペース、ピリオド、ハイフン、かっこを使ってください。',
    'cast.no_existe': 'その録画はフォルダーにありません。',
    'cast.no_guardada':
      '録画を保存できませんでした。空き容量とデータフォルダーの権限を確認し、「再試行」を押してください。',
    'telegram.cambio_no_guardado':
      '変更をディスクに保存できなかったため、元の状態のままです。データフォルダーの容量と権限を確認して、もう一度お試しください。',
    'telegram.espera_sin_aviso':
      '24 時間の待機には通知先が必要です。先に Telegram か WhatsApp のチャットを連携するか、回復コードかメールのコードを使ってください。',
  },
};
