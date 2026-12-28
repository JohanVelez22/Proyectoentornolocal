/** Textos de la ronda de avisos, reloj, chat y GitHub (17 de diciembre). */
import type { TextosR19 } from './es';

export const r19Ja: TextosR19 = {
  avisos: {
    filtrar: '通知を絞り込む',
    todos: 'すべて',
    error: 'エラー',
    aviso: '警告',
    info: '情報',
    sinLeer: '未読',
    nada: 'この種類の通知はありません。',
  },
  tonos: {
    elegir: '着信音を選ぶ',
    fuerte: '大音量',
    probar: '試聴',
    detener: '停止',
  },
  hora: {
    formato: '時刻の表示形式',
    formatoAyuda: 'プログラム全体での時刻の表示：午後5:00 または 17:00。',
    automatico: '自動',
    doce: '12時間',
    veinticuatro: '24時間',
    horas: '時',
    minutos: '分',
  },
  cercanos: {
    titulo: 'まもなく',
    ver: '予定表で見る',
    tarde: '後で通知',
    hora: '時刻まで表示しない',
    insistir: '事前にも知らせる',
    insistirAyuda:
      '2日前から、プログラムを開いたときと日中の4時間ごとに、応答するか時刻になるまで表示します。',
    evento: 'この予定を知らせる',
    eventoAyuda: '2日前から。時刻がある場合は1時間前と10分前にも知らせます。',
  },
  bot: {
    reservado:
      'プロジェクトの保護のため、その情報はお伝えできません。WolfCore Dev の使い方なら喜んでご説明します。',
    esto: '登録されている内容です：',
    nada: '今のところ何も登録されていません。',
    mas: (n: number): string => `ほか ${n} 件`,
    abrir: '開く',
    apagada: 'オフ',
    yaTieneAntes: '作成する前に確認したところ、よく似たものがすでにあります：',
    yaTiene: 'すでにあります',
    deTodosModos: 'それでも作成',
    yaEnMarcha: 'すでに実行中です。',
    yaDetenido: 'すでに停止しています。',
    alModelo: 'そうではない：モデルに送信',
  },
  chat: {
    guardarTodos: (n: number): string => `${n} 個のファイルを保存`,
    guardarTodosAyuda:
      'フォルダーを選ぶと、すべて名前付きで保存されます。既存のものは置き換えません。',
    guardados: (n: number): string => `${n} 個のファイルを保存しました`,
    guardarRespuesta: '名前を付けて保存…',
    guardado: '保存しました',
    formatos: {
      docx: 'Word 文書',
      pdf: 'PDF',
      xlsx: 'Excel（表）',
      html: 'ウェブページ (HTML)',
      md: 'Markdown',
    },
  },
  githubFicha: {
    nombre: 'GitHub',
    descripcion:
      'サイトを開かずに、リポジトリのスター、報告された問題、コメント、変更、ブランチ、ダウンロード数を確認できます。',
  },
  github: {
    conectar:
      'アカウントを接続すると、リポジトリの状況を確認できます。閲覧のみで、確認なしに公開されることはありません。',
    buscar: 'リポジトリを検索',
    seguir: 'フォロー',
    seguirAyuda:
      '任意のリポジトリを検索：所有者/名前、アドレス、またはキーワードを入力し、フォローするものを選びます。',
    dejar: 'フォロー解除',
    siguiendo: 'フォロー中',
    perdido: (repo: string): string =>
      `GitHub で ${repo} が見つかりません。名前の変更、非公開化、または削除の可能性があります。`,
    vacio: 'リポジトリはまだありません。「プロジェクト」から公開するか、フォローしてください。',
    volver: 'すべてのリポジトリ',
    privado: '非公開',
    publico: '公開',
    sugerencias: {
      tema: (x: string): string =>
        `「${x}」は GitHub のトピックページで、リポジトリではありません。このトピックで人気のリポジトリです。フォローするものを選んでください:`,
      cuenta: (x: string): string =>
        `「${x}」は GitHub のアカウントで、リポジトリではありません。このアカウントのリポジトリです:`,
      busqueda: (x: string): string =>
        `「${x}」はリポジトリではありません。検索に一致したリポジトリです:`,
      noEncontrado: (x: string): string =>
        `GitHub で「${x}」が見つかりません。存在しない、名前が変わった、または非公開でアカウントから見えない可能性があります。こちらをお探しですか:`,
      invalido: 'これは GitHub のリポジトリではありません。',
      ninguno: 'リポジトリが見つかりませんでした。',
      ejemplos:
        '使える書き方: vuejs/pinia · https://github.com/vuejs/pinia · git@github.com:vuejs/pinia.git',
      cerrar: '閉じる',
      titulo: 'リポジトリではありません',
    },
    visibilidad: {
      titulo: '表示',
      todos: 'すべて',
      publicos: '公開',
      privados: '非公開',
      seguidos: 'フォロー中',
    },
    abrir: 'GitHub で開く',
    consultado: (cuando: string): string => `確認日時：${cuando}`,
    cifras: {
      estrellas: 'スター',
      descargas: 'ダウンロード',
      problemas: '未解決の問題',
      propuestas: '未処理の提案',
      copias: 'フォーク',
      observadores: 'ウォッチャー',
      visitas: '訪問数（14 日間）',
    },
    visitantes: (n: number): string => `${n} 人の訪問者`,
    cifraAyuda: {
      estrellas: 'スターを付けた人を見る',
      descargas: 'リリースとダウンロード数を見る',
      problemas: '未解決の Issue を見る',
      propuestas: '未完了のプルリクエストを見る',
      copias: 'GitHub でフォークを見る',
      observadores: 'GitHub でウォッチしている人を見る',
      visitas: 'GitHub でトラフィックを見る',
    },
    tipoFiltro: {
      titulo: '種類',
      todos: 'すべて',
      problemas: 'Issue',
      propuestas: 'プルリクエスト',
    },
    buscarRepo: '検索',
    encontrado: {
      titulo: 'リポジトリが見つかりました',
      texto: 'このリポジトリです。「フォロー」を押すと一覧に追加されます:',
      resultados: '結果',
    },
    pestanas: {
      conversaciones: '問題と提案',
      cambios: '変更',
      ramas: 'ブランチ',
      versiones: 'リリース',
      estrellas: '最近のスター',
    },
    filtro: {
      titulo: '表示内容',
      abiertos: '未解決',
      cerrados: '解決済み',
      todos: 'すべて',
    },
    tipo: {
      problema: '問題',
      propuesta: '提案',
    },
    estado: {
      abierto: '未解決',
      cerrado: '解決済み',
      fusionado: '取り込み済み',
    },
    sinConversaciones: 'ここには何もありません。まだ報告はありません。',
    sinVersiones: 'このリポジトリにはリリースがありません。',
    sinEstrellas: 'まだスターがないか、GitHub が誰かを表示していません。',
    principal: 'メイン',
    previa: 'プレリリース',
    descargas: (n: string): string => `${n} 回ダウンロード`,
    comentarios: (n: number): string => `コメント ${n} 件`,
    anteriores: (n: number): string => `以前のコメントが ${n} 件あります。GitHub でご覧ください。`,
    sinTexto: '説明はありません。',
    responder: '返信',
    publicar: '返信を投稿',
    confirmar: (repo: string, usuario: string): string =>
      `${repo} にあなたのアカウント（${usuario}）で投稿され、リポジトリを見られる人全員に表示されます。`,
    publicada: '返信を投稿しました',
    bloqueada: 'この会話にはコメントできません。',
    verTodo: 'スター・ブランチ・リリースを見る',
    deOtros: 'GitHub で他の人が書いた内容はそのまま表示され、自動で何かが開くことはありません。',
    archivos: 'ファイル',
  },
  ia: {
    pensar: 'じっくり考える',
    pensarSi:
      '「じっくり考える」がオンです。モデルは推論してから答えるため時間がかかります。クリックすると直接答えます。',
    pensarNo: 'モデルは直接答えます（最速）。難しい質問をじっくり考えさせるにはクリックします。',
    masModelos: 'その他のモデル',
    claveGratis: '無料のキーを使う…',
    respaldo: (p: string): string => `${p} が応答できなかったため、このPCのモデルが答えました。`,
    suscripcion: (donde: string): string =>
      `Claude、ChatGPT、Gemini を契約済みですか？その契約は「${donde}」にある公式プログラムで使います。チャットとアシスタントは API キー（無料のものもあります）かこのPCのモデルを使います。`,
    supertonic: (i: string): string =>
      `4 種類の音声。対応言語: ${i}。Kokoro の半分以下のサイズで、より高速です。`,
    geminiGratis:
      'Google AI Studio のキーがあれば、とても自然な音声を無料で使えます（1日の上限あり）。無料枠では、Google が製品改善のためにテキストを使うことがあります。',
    lecturaIntro:
      '既定では、回答はこのパソコンで読み上げます。Google Gemini（ご自身のキーで無料）、OpenAI、その他の互換プロバイダーの音声を使いたい場合は、ここで選んでください。Telegram ボットは引き続きこのパソコンの音声で答えます。',
    lecturaSinProveedor:
      '音声のあるプロバイダーがありません。Google Gemini（AI Studio のキーで無料）、OpenAI、または /audio/speech に対応した互換プロバイダーを追加してください。',
    lecturaAgregar:
      'Google Gemini には無料の音声があり、OpenAI も音声（gpt-4o-mini-tts）を提供しています。「プロバイダーを追加」でどちらかを選んでください。',
  },
  raiz: {
    etiqueta: 'ブラウザーで開くフォルダー',
    misma: 'プロジェクトのフォルダー',
    ayuda: '自動で認識されます。ページが空白または 404 になる場合だけ変更してください。',
    subio: (carpeta: string): string =>
      `プロジェクトの公開フォルダーが選ばれました。プロジェクト全体のフォルダーを使います: ${carpeta}`,
    bajo: (carpeta: string): string =>
      `プロジェクトは選んだフォルダーの中にあります。使用するフォルダー: ${carpeta}`,
  },
  permiso: {
    titulo: 'ドメインの許可',
    dado: 'Windows は確認しません',
    falta: 'Windows が毎回確認します',
    dar: '今後確認しない',
    quitar: '再び確認する',
    ayuda:
      'ドメインを追加すると Windows が許可を求めます。一度承認すれば、以後のサイトはウィンドウなしで作成されます。.test などのローカルドメインだけが対象です。',
    hecho: '完了しました。以後のサイトは Windows の確認なしで作成されます。',
    retirado: 'ドメインの追加時に Windows が再び許可を求めます。',
    fallo: '許可されませんでした。問題ありません。必要なときに Windows が確認します。',
  },
  abre: {
    reparar: 'すべて修復',
    repararAyuda:
      '足りないバージョンをインストールし、プロジェクトに必要なものを起動して、プロセスを再起動します。',
    errorComprobar: 'プロジェクトを確認できませんでした',
    reparando: '修復中…',
    nadaQueReparar: '修復するものはありませんでした。プロジェクトに必要なものはそろっています。',
    informe: {
      titulo: '修復レポート',
      intro: '「すべて修復」が見つけたことと行ったことを順に示します。',
      hecho: {
        instalar: (x: string) => `${x} がありませんでした：インストールしました。`,
        configuracion: 'サイトの Nginx 設定を作り直しました。',
        encender: (x: string) => `${x} が停止していました：起動しました。`,
        proceso: (x: string) => `${x} が止まっていました：再起動しました。`,
      },
      fallo: {
        instalar: (x: string) => `${x} がなく、インストールできませんでした。`,
        configuracion: 'Nginx の設定を作り直せませんでした。',
        encender: (x: string) => `${x} が停止しており、起動できませんでした。`,
        proceso: (x: string) => `${x} が止まっており、起動できませんでした。`,
      },
      abre: (x: string) => `結果：プロジェクトは ${x} で開けます`,
      noAbre: '結果：まだ開けない原因があります：',
      puertoAjeno:
        '修復は WolfCore 以外のプログラムを閉じません。ご自身で閉じるか、設定でポートを変更してください。',
      entendido: '了解',
      copiar: 'レポートをコピー',
      copiado: 'レポートをコピーしました',
    },
    hecho: '実行した内容:',
    pasos: {
      instalar: 'インストール済み',
      configuracion: '設定を再生成',
      encender: '起動',
      proceso: '開始',
    },
    porReparar: {
      instalar: 'インストール',
      encender: '起動',
      iniciar: '開始',
    },
    faltaVersion: (nombre: string, pide: string): string =>
      `プロジェクトは ${nombre} ${pide} を必要としていますが、インストールされていません。`,
    faltaPista: '右側の「すべて修復」を押すとインストールされます。',
    faltaUsa: (nombre: string, pide: string, usa: string): string =>
      `プロジェクトは ${nombre} ${pide} を必要としていますが、インストールされていません。当面は ${usa} を使います。`,
    instalar: 'インストール',
    instalando: 'インストール中…',
    sinVersion: (nombre: string, pide: string): string =>
      `公式チェックサム付きの ${nombre} ${pide} はありません。サービス › バージョンで別のものを選んでください。`,
    noInstalado: '未インストール',
    sinProyecto: (dominio: string): string => `ドメイン ${dominio} のプロジェクトはありません。`,
    menu: '開けるか確認',
    titulo: (sitio: string): string => `${sitio} は開けますか？`,
    codigo: (codigo: number): string => `ブラウザーにエラー ${codigo} が表示されます。`,
    causas: {
      carpeta:
        '選択したフォルダーにトップページがありません。プロジェクトのフォルダーか公開フォルダーを選んでください。',
      sitio_desconocido:
        'Web サーバーはまだこのサイトを認識していません。「編集」で開いて保存すると再登録されます。',
      host_rechazado:
        'プロジェクトがこのドメインを受け付けません。設定の許可ホストに .test を追加してください（Django では settings.py の ALLOWED_HOSTS）。',
      proceso: 'プロジェクトのサーバーが停止中か起動中です。起動してから再確認してください。',
      php: 'PHP が応答しません。「サービス」で再起動してください。',
      dependencias:
        'プロジェクトの依存関係がありません。準備をやり直してインストールしてください。',
      clave_app: 'アプリケーションキー (APP_KEY) がありません。準備をやり直して生成してください。',
      base_apagada:
        'データベースが停止中か、別のポートを使っています。「サービス」で起動し、.env の DB_PORT を確認してください。',
      base_falta:
        '.env のデータベースがありません。準備をやり直すと、作成するかバックアップを復元します。',
      base_clave:
        'データベースがユーザー名かパスワードを拒否しました。.env の DB_USERNAME と DB_PASSWORD を確認してください。',
      base_tablas:
        'データベースにテーブルがありません。準備をやり直すと、テーブルを作成するかバックアップを復元します。',
      base_controlador:
        'PHP にこのデータベース用の拡張がありません。「サービス」の PHP 設定で有効にしてください。',
      compilar:
        'ビルド済みのスタイルとスクリプトがありません。準備をやり直してビルドしてください。',
      sin_portada:
        'プロジェクトは動作していますが、トップのアドレスにページがありません。/admin や /api など別のアドレスをお試しください。',
      tarda:
        'プロジェクトの応答に時間がかかっています。初回は正常な場合もあります。1 分待ってから再確認してください。',
      error_proyecto:
        'サーバーは動作していますが、プロジェクトのコードでエラーが起きています。正確な原因はログにあります。',
    },
    acciones: {
      editar: 'サイトを編集',
      preparar: '準備をやり直す',
      env: '.env を開く',
      registros: 'ログを見る',
      servicios: 'サービスへ',
    },
  },
  doctor: {
    buscarCausa: 'Doctor で原因を調べる',
  },
  red: {
    sinConexion:
      'サーバーに接続できませんでした。インターネット接続を確認して、もう一度お試しください。接続に問題がない場合は少しお待ちください。サービスが停止しているか、ウイルス対策ソフト、VPN、プロキシに遮断されている可能性があります。',
  },
  revision: {
    titulo: (dominio: string): string => `${dominio} を点検`,
    menu: 'プロジェクトを点検',
    etiqueta: '点検',
    sinHacer: 'まだ点検していません',
    intro:
      'WolfCore が訪問者のようにプロジェクトを巡回し、問題点と直し方をお知らせします。既知の問題は、許可を得てから直します。点検中にフォームの送信や削除は行いません。',
    limite: '支払い、計算、フォームは点検しません。公開前にご自身でお試しください。',
    paginas: '点検するページ数',
    hasta: (n: number): string => `最大 ${n}`,
    externos: '他サイトへのリンクも点検する',
    externosAyuda: '相手のサイトにページがあるか確認します。インターネットが必要です。',
    capturas: '証拠のスクリーンショットを保存',
    capturasAyuda: 'トップページと問題のあるページの画像。お使いの端末に保存されます。',
    evidenciaTitulo: '証拠',
    borrarCapturas: 'スクリーンショットを削除',
    capturasBorradas: 'スクリーンショットを削除しました。',
    sesion: '点検の前にログインする',
    sesionAyuda:
      'プロジェクトのウィンドウが開くのでログインしてください。非公開ページも点検します。セッションは終了時に破棄されます。',
    empezar: '今すぐ点検',
    otraVez: 'もう一度点検',
    detener: '停止',
    continuar: 'ログインしました。続ける',
    ventanaSesion: 'ログインしてこのウィンドウを閉じると点検が始まります',
    esperandoSesion: '開いたウィンドウでログインしてください。閉じると点検が始まります。',
    mirando: (ruta: string): string => `${ruta} を確認中`,
    comprobando: 'リンクとファイルを確認中…',
    bien: '問題ありません。直すところは見つかりませんでした。',
    nivel: {
      grave: '要修正',
      aviso: '確認推奨',
      sugerencia: '改善点',
    },
    vistas: (n: number): string => `点検したページ：${n}`,
    ultima: (fecha: string): string => `前回の点検：${fecha}`,
    resueltos: (n: number): string => `前回から解決：${n}`,
    pendientes: (n: number): string =>
      `上限のため未訪問のページ：${n}。ページ数を増やすと含められます。`,
    omitidos: (n: number): string => `削除・送信・ログアウトのおそれがあり開かなかったリンク：${n}`,
    pidenSesion: (n: number): string =>
      `ログインが必要なページ：${n}。「点検の前にログインする」を選ぶと含められます。`,
    cancelada: '点検を停止しました。これは一部の結果です。',
    verPaginas: '点検したページを見る',
    mas: (n: number): string => `ほか ${n} 件`,
    copiar: 'レポートをコピー',
    copiado: 'レポートをコピーしました',
    abrir: 'ページを開く',
    sinProblemas: '問題なし',
    tipo: {
      no_abre: 'ページが開きません',
      error_servidor: 'ページ内部でエラーが発生',
      error_visible: 'ページにエラーが表示されています',
      archivo_expuesto: '非公開ファイルがウェブから見えています',
      enlace_roto: 'リンク切れ',
      pagina_vacia: 'ページが空白です',
      recurso_falta: 'ページに必要なファイルがありません',
      imagen_rota: '表示されない画像',
      error_js: 'JavaScript エラー',
      lenta: '読み込みが遅すぎます',
      movil_desborda: 'スマホで画面からはみ出す',
      movil_sin_ajuste: 'スマホ向けに調整されていません',
      contenido_mixto: '安全なページに安全でないコンテンツ',
      certificado: 'ブラウザーが鍵マークを信頼していません',
      externo_roto: '存在しない他サイトへのリンク',
      pesada: '重すぎるファイル',
      sin_titulo: 'タイトルのないページ',
      imagen_sin_texto: '説明のない画像',
      sin_nombre: '名前のない入力欄やボタン',
      sin_idioma: '言語が指定されていません',
    },
    ayuda: {
      no_abre:
        'プロジェクトが正しく応答しませんでした。「サービス」で起動しているか確認するか、Doctor に原因を調べさせてください。',
      error_servidor:
        'プロジェクトのコードがエラーで停止し、訪問者にページが表示されません。ログの最初の行に原因があります。多くはデータベースか .env の値です。',
      error_visible:
        'ページは開きますが、コードのエラーが表示されています。ファイルと行が書かれているので、そこを直してください。',
      archivo_expuesto:
        'そのアドレスを開けば、鍵を含む内部データが誰にでも見えます。公開フォルダー（Laravel では public）だけを配信し、直るまで公開しないでください。',
      enlace_roto:
        'クリックすると「見つかりません」と表示されます。そのページのアドレスを直すか、足りないページを作ってください。',
      pagina_vacia:
        '応答はありますが何も表示されません。多くは JavaScript のエラーかビルド不足です。npm run build を実行するか、開発プロセスを起動してください。',
      recurso_falta:
        'これがないと、スタイルが崩れたり動かなかったりします。ファイル名を確認し、Vite を使う場合は npm run build を実行してください。',
      imagen_rota:
        'ファイルがあり、大文字小文字も含めて名前が合っているか確認してください。Laravel でユーザーがアップロードした画像なら php artisan storage:link を実行します。',
      error_js:
        '見た目では分かりませんが、ボタンやメニュー、リストが反応しないことがあります。メッセージに原因が書かれています。',
      lenta:
        '2回目でも3秒を超えました。ページ分けのない長い一覧、多すぎるデータベース照会、重い画像が主な原因です。',
      movil_desborda:
        '横スクロールしないと読めません。詳細に該当する要素があります。最大幅を 100% にするか、表ならスクロールできる枠に入れてください。',
      movil_sin_ajuste:
        'スマホではとても小さく表示されます。<head> に追加してください：<meta name="viewport" content="width=device-width, initial-scale=1">',
      contenido_mixto:
        'ブラウザーに遮断されることがあります。そのアドレスの http:// を https:// に変え、Laravel では APP_URL も確認してください。',
      certificado:
        '開くと「保護されていない通信」と表示されます。HTTPS で WolfCore のローカル証明書をインストールしてください。',
      externo_roto: 'リンク先は存在しません。アドレスを更新するか、リンクを外してください。',
      pesada:
        '回線が遅いと時間がかかります。画像なら「ツール › 画像」で縮小するか WebP に変換してください。',
      sin_titulo: 'タブや Google に表示される名前です。<head> 内の <title> に書いてください。',
      imagen_sin_texto:
        '目の不自由な方や Google には内容が伝わりません。alt="写っている内容" を、飾りなら alt="" を付けてください。',
      sin_nombre:
        '何を入力するのか、何をするのか分かりません。入力欄には <label> を、アイコンだけのボタンには aria-label="動作" を付けてください。',
      sin_idioma:
        'ブラウザーが誤った翻訳を勧めることがあります。先頭に言語を書いてください：<html lang="ja">',
    },
    reales:
      'このプロジェクトは実データを使っています。点検はページを開くだけですが、開くとデータが変わるページに備え、先にデータベースをバックアップしてください。',
    arreglo: {
      encender_base: 'データベースを起動',
      dependencias: '足りないものを入れる',
      clave_app: 'プロジェクトキーを作成',
      base: 'データベースを作成',
      tablas: '足りないテーブルを作成',
      compilar: 'スタイルをビルド',
      imagenes: 'アップロード画像をリンク',
    },
    arreglarTodo: (n: number): string => `直せるものを直す（${n}）`,
    arreglar: '直す',
    confirmar: (nombre: string): string => `${nombre} を直しますか？`,
    seHara: 'プロジェクトで次の操作を行います。コードは変更しません。',
    conCopia: '先にデータベースのコピーを保存します。失敗した場合は何も変更しません。',
    arreglando: '修正中… 数分かかることがあります。',
    hecho: '修正しました。確認のためもう一度点検します。',
    sinArreglar: '修正を完了できませんでした。',
    copiaEn: (ruta: string): string => `データベースのコピー：${ruta}`,
    preguntarTodo: 'すべて Zen-Pas に聞く',
    pregunta: (nombre: string): string =>
      `プロジェクト ${nombre} を点検した結果です。何から、どう直せばよいか順に教えてください。`,
    doctorTitulo: '修正が必要なプロジェクト',
    verYArreglar: '確認して直す',
    aplicado: '修正しました。',
  },
  temas: {
    propios: '自分のテーマ',
    crear: 'テーマを作る',
    editar: (nombre: string): string => `「${nombre}」を編集`,
    tituloNuevo: '新しいテーマ',
    tituloEditar: 'テーマを編集',
    ayuda: '色を変えると結果がすぐに見えます。保存するまでは何も適用されません。',
    nombre: 'テーマの名前',
    nombreInicial: 'マイテーマ',
    nombreFalta: 'テーマの名前を入力してください。',
    partir: '元にするテーマの色',
    fondo: '背景',
    degradado: 'グラデーションの背景',
    fondo2: '背景の2つ目の色',
    tarjeta: 'カードとメニュー',
    acento: 'メインの色',
    texto: '文字',
    vista: 'このように見えます',
    modoClaro: 'ライトテーマ',
    modoOscuro: 'ダークテーマ',
    legible: 'この配色ならすべて読みやすく表示されます。',
    ajustado: (colores: string): string =>
      `読みやすくするため、表示時に少し調整します：${colores}。`,
    guardar: '保存して使う',
    borrar: 'テーマを削除',
    borrarAviso: (nombre: string): string =>
      `「${nombre}」を削除しますか？元に戻せません。使用中の場合は WolfCore のテーマに戻ります。`,
    lleno: (max: number): string =>
      `この種類のテーマはすでに ${max} 個あります。保存するには1つ削除してください。`,
    creado: '自分で作成',
    acentoAqui: 'このテーマは独自のメインの色を使います。テーマの編集で変更できます。',
  },
  avance: {
    corregir: (nombre: string): string =>
      `チェックで見つかった「${nombre}」のコードの次の問題だけを直してください。ほかは変更しないでください：`,
    restante: (x: string): string => `残り約 ${x}`,
    paso: (a: number, b: number): string => `ステップ ${a}/${b}`,
    memoria: {
      medir: 'メモリを測定中',
      elegir: 'プログラムを選択中',
      vaciar: (n: number): string => `${n} 個のプログラムのメモリを解放中`,
      cache: 'キャッシュを空にしています：Windows の確認を許可してください',
      comprobar: '結果を確認中',
    },
  },
  revisarFicha: {
    nombre: 'プロジェクトを点検',
    descripcion:
      '訪問者としてプロジェクトをテストし、壊れたページ、エラー、セキュリティの問題を見つけて直し方を示します。',
  },
  revisarHerr: {
    elegir: 'テストするプロジェクトを選んでください。',
    sinProyectos: 'まだプロジェクトがありません。追加してから点検してください。',
    revisar: '点検',
    irProyectos: 'プロジェクトへ',
  },
  gitRepo: {
    nota: '変更を確認し、コミットで保存して、ここからプッシュできます。確認なしには何も送信されません。',
    botonAyuda: 'このプロジェクトの変更、コミット、ブランチ、活動',
    subir: 'プッシュ',
    subirTitulo: 'コミットをプッシュしますか？',
    subirTexto: (rama: string): string =>
      `ブランチ「${rama}」のコミットをリモートリポジトリへ送信します。既にある内容は削除も置き換えもされません。`,
    subido: (n: number, destino: string): string => `${destino} にプッシュしたコミット：${n}`,
    alDia: 'すべてプッシュ済みです。',
    traerPrimero:
      '何もプッシュされていません。リモートに手元にないコミットがあります。変更を取り込んでからもう一度プッシュしてください。',
    sinRemoto: 'このプロジェクトはまだ GitHub にありません。カードから公開してください。',
    sinCommits:
      'アップロードしませんでした。このプロジェクトにはまだコミットが1つもありません。まず1つ作成してから再度アップロードしてください。',
    nadaQueSubir: 'アップロードする新しいものはありません。',
    bloqueadoSubir:
      '何もプッシュされていません。これらのファイルには公開されると困る鍵や個人データが含まれています。',
    bloqueadoPreparar: '安全のため除外しました。鍵やデータのコピーが含まれているようです。',
    consejoClaves:
      '鍵は .env ファイルに置き、.gitignore に追加してください。一度でもプッシュした鍵は変更してください。',
    incluir: (ruta: string): string => `${ruta} をコミットに含める`,
    ejemplo: '変更内容を書いてください（例：お問い合わせフォームを修正）',
    seGuardan: (n: number): string => `保存するファイル：${n}`,
    marque: '保存するファイルにチェックを入れてください。',
    firmaTitulo: '変更にどの名前で署名しますか？',
    firmaTexto:
      'Git はコミットごとに名前とメールを求めます。このプロジェクトにだけ保存されます。公開すると、リポジトリを見る人にメールも見えます。',
    firmaNombre: '名前',
    firmaCorreo: 'メール',
    actividad: '活動',
    actividadAyuda:
      'このプロジェクトの出来事を新しい順に表示：コミット、プッシュ、GitHub、エラー、点検。',
    filtroTodo: 'すべて',
    filtroCambios: '変更',
    filtroErrores: 'エラーと点検',
    subida: (destino: string): string => `${destino} に変更をプッシュ`,
    recibido: (destino: string): string => `${destino} から変更を受信`,
    veces: (n: number): string => `${n} 回発生`,
    revisionBien: 'プロジェクトの点検：問題なし',
    revisionMal: (n: number): string => `プロジェクトの点検：要修正 ${n} 件`,
    sinActividad: 'まだ表示するものがありません。',
    copiar: 'レポートをコピー',
    deshacer: '元に戻す',
    deshacerArchivo: (r: string): string => `${r} の変更を元に戻す`,
    deshacerGrupo: 'すべて元に戻す',
    deshacerGrupoAyuda: 'これらのファイルを最後のコミットの状態に戻します',
    deshacerTitulo: '変更を元に戻しますか？',
    deshacerTexto: (n: number, l: string): string =>
      `最後のコミットの状態に戻り、新しいファイルは削除されます。ファイル：${n}（${l}）。先にコピーを保存するので「元に戻したものを復元」で取り戻せます。`,
    deshecho: (n: number): string => `元に戻した変更：${n}`,
    recuperar: (n: number): string => `元に戻したものを復元 (${n})`,
    recuperarAyuda: '元に戻した変更がコピーに保存されています。',
    recuperado: '元に戻したものを復元しました。',
  },
  crearImagenesFicha: {
    nombre: '画像を作成',
    descripcion:
      '説明からAIで画像を生成したり、アップロードした画像を編集したりできます。Gemini、OpenAI、ローカルサーバーに対応。',
  },
  editarIaFicha: {
    nombre: 'AI で編集',
    descripcion:
      'プロジェクトの変更を頼み、承認する前に赤と緑で確認できます。隣に実際のページも表示されます。',
  },
  editarIa: {
    proyecto: 'プロジェクト',
    quien: '変更する担当',
    conModelo: 'AI モデル',
    conAsistente: 'サブスク',
    elegirAsistente: 'アシスタントを選択',
    sinInstalar: '未インストール',
    sinAsistentes:
      'サブスクを使うには、先にこれらのアシスタントのいずれかをインストールしてサインインしてください。',
    irAgentes: 'アシスタントをインストール',
    notaAsistente:
      '.env やキーを除いたプロジェクトのコピーで作業します。コードはサブスクの提供元に送られます。',
    vacioTitulo: '何を変更しますか？',
    vacioTexto:
      'ご自身の言葉で頼んでください。承認するまでプロジェクトには何も書き込まれず、いつでも元に戻せます。',
    ejemplo1: 'メインボタンの色を変えて角を丸くして',
    ejemplo2: '名前・メール・メッセージの問い合わせフォームを追加して',
    ejemplo3: 'コードの誤りを探して直して',
    pedir: '変更したい内容を入力…',
    seguir: 'さらに調整を頼む…',
    archivos: '注目するファイル（任意）',
    enviar: '変更を提案',
    detener: '停止',
    trabajando: 'プロジェクトを作業中…',
    fasePensando: '考えています…',
    faseEscribiendo: '返答を書いています…',
    faseEditando: (archivo: string): string => `${archivo} を編集しています…`,
    faseRevisando: '作業を確認しています…',
    plan: '計画',
    sinPropuesta: 'ファイルの変更は提案されませんでした。',
    sinPropuestaPista:
      'とても小さなモデルは、実際には変更していないのに変更したと言うことがあります。より大きなモデルかサブスクリプションのアシスタントをお試しください。',
    editar: '編集',
    editarAyuda: '受け入れる前に、提案を手で手直しできます（テキストや絵文字など）。',
    guardarEdicion: '変更を保存',
    editado: '保存しました。確認して受け入れると、プロジェクトに書き込まれます。',
    descartado: '変更を却下しました。ファイルは元のままです。',
    proponiendo: '提案しています…',
    faseLeyendo: 'ファイルを読んでいます…',
    nueva: '新しい会話',
    cambios: '変更',
    vista: 'ライブ表示',
    historial: '履歴',
    pasos: (n: number): string => `手順: ${n}`,
    pasoLeer: '確認:',
    pasoBuscar: '検索:',
    pasoEditar: '変更を提案:',
    pasoCrear: '作成を提案:',
    pasoBorrar: '削除を提案:',
    pasoCorregir: '提案を修正中:',
    pasoOmitir: '共有しません:',
    sinCambios: '提案された変更がここに表示されます。赤は削除、緑は追加です。',
    aMedias: '完了前に停止しました。続きを頼めます。',
    nada: '変更を提案できませんでした。詳しく書くか、より高性能なモデルを選んでください。',
    aceptar: '承認',
    rechazar: '却下',
    deshacer: '元に戻す',
    aceptarTodo: 'すべて承認',
    rechazarTodo: 'すべて却下',
    deshacerTodo: 'すべて元に戻す',
    aceptado: '承認済み',
    rechazado: '却下済み',
    nuevo: '新規',
    seBorra: '削除',
    quedan: (n: number): string => `未決定: ${n}`,
    decidido: 'すべて決定済み',
    iguales: (n: number): string => `変更なしの行: ${n}`,
    seQuita: '削除',
    sePone: '追加',
    ajeno:
      'このファイルは別の場所で変更されました。上書きを避けるため、もう一度変更を頼んでください。',
    fallos: (lista: string): string => `別の場所で変更されたため書き込みませんでした: ${lista}`,
    enProyecto: 'プロジェクトに反映しました',
    historialVacio:
      'このプロジェクトの会話はここに残り、後日再開したり変更を元に戻したりできます。',
    resumen: (n: number, a: number, p: number): string =>
      `ファイル: ${n} · 承認: ${a} · 未決定: ${p}`,
    abrir: '開く',
    borrar: '削除',
    borrarTexto:
      'この会話を削除すると、ここから変更を元に戻せなくなります。プロジェクトのファイルには触れません。',
    movil: 'スマホ',
    tableta: 'タブレット',
    escritorio: '全体',
    ancho: 'ページの幅',
    atras: '戻る',
    recargar: '再読み込み',
    navegador: 'ブラウザーで開く',
    vistaFallo: 'ページを開けませんでした。ここで不足を確認してください:',
    errores: (n: number): string => `ページのエラー: ${n}`,
    sinErrores: 'ページにエラーはありません',
    corregir: '修正を頼む',
    corregirTexto: (url: string): string =>
      `ページ ${url} に次のエラーが出ます。原因を見つけて直してください:`,
    sinProyectos: 'まだプロジェクトがありません。追加してから AI で編集してください。',
    secretos: 'メッセージ内のキーらしき文字列は送信前に取り除きました。',
    origen: 'AI で編集',
  },
  versiones: {
    titulo: 'バージョン',
    cambiar: '変更',
    ocultar: '隠す',
    verResumen: 'PHP、Python、Node…',
    resumenVacio: 'バージョン未選択',
    explicacion:
      'このプロジェクトで使う各言語のバージョンを選びます。適用すると設定を更新し、プロセスを再起動して、必要なものを起動します。',
    ninguna: 'このプロジェクトには選べるバージョンのある言語がありません。',
    automatica: '自動 (プロジェクトの指定どおり)',
    elegir: (n: string): string => `${n} のバージョン`,
    sinInstaladas: (n: string): string => `${n} のバージョンがインストールされていません`,
    instalarOtra: '別のバージョンをインストール',
    aplicar: '適用',
    elijaOtra: '適用するには、一覧から別のバージョンを選んでください。',
    aplicado: 'バージョンを変更しました。',
    fallo: 'バージョンを変更できませんでした',
    falta: (n: string, v: string): string => `${n} ${v} (未インストール)`,
    puertosPhp: 'PHP 内部用 (FastCGI)、バージョンごとに固定',
  },
};
