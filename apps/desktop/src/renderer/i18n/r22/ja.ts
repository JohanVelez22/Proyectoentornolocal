/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22Ja: TextosR22 = {
  auditoria: {
    titulo: 'セキュリティ監査',
    intro:
      'このローカルプロジェクトの既知のセキュリティ問題を調べます。読み取るだけで、何も実行せず、データベースにも触れず、このパソコンから外に出ることはありません。',
    avisoLegal:
      'このパソコン上の、ご自身のプロジェクト専用です。保証ではなく手助けです。各項目をご確認ください。',
    elegir: 'プロジェクトを選ぶ',
    sinProyectos: 'まだプロジェクトがありません。',
    opcionSondas: '動作中のサイトも調べる',
    opcionSondasAyuda:
      'ローカルサイトにページを要求し（読み取りのみ）、見えている機密ファイル、ヘッダー、Cookie、「<>」や引用符を含む入力への応答を調べます。プロジェクトを起動しておく必要があります。',
    opcionCapturas: '証拠のスクリーンショットを保存',
    opcionCapturasAyuda: 'レポート用にサイトのトップページの画像を保存します。あとで削除できます。',
    auditar: '監査する',
    auditando: '監査中…',
    cancelar: 'キャンセル',
    faseCodigo: 'コードを確認中…',
    faseSondas: 'サイトを調査中…',
    faseCapturas: 'スクリーンショットを保存中…',
    sinHallazgos: '既知の問題は見つかりませんでした。',
    sinHallazgosNota: '安全である保証ではありません。よくある問題を対象にしています。',
    estadoSinProyecto: 'プロジェクトを読み取れませんでした。',
    estadoNoAbre: 'サイトが応答しませんでした。コードのみ確認しました。',
    archivosMirados: '件のファイルを確認',
    conSondas: '動作中のサイトを調べました。',
    donde: '場所',
    evidencia: '見えたもの',
    comoArreglar: '直し方',
    casos: '件',
    caso: '件',
    copiarInforme: 'レポートをコピー',
    guardarInforme: 'レポートを保存',
    informeCopiado: 'レポートをコピーしました。',
    evidenciaTitulo: '証拠',
    personalizadosTitulo: 'プロジェクト独自の監査',
    arregloLabel: '直し方',
    borrarCapturas: 'スクリーンショットを削除',
    capturasBorradas: 'スクリーンショットを削除しました。',
    resumenTitulo: '結果',
    ultima: '前回の監査',
    verInforme: 'レポートを見る',
    noLocalAviso:
      'サイトはローカルの場合のみ監査します（localhost または .test/.localhost ドメイン）。',
    niveles: {
      critico: '重大',
      alto: '高',
      medio: '中',
      bajo: '低',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'SQLインジェクション',
        texto:
          '外部から来たデータを貼り付けてクエリを組み立てています。データベースを読まれたり消されたりするおそれがあります。パラメータ付きのプリペアドステートメント（? または :name）を使い、文字列を貼り付けないでください。',
      },
      inyeccion_comandos: {
        titulo: 'コマンドインジェクション',
        texto:
          '外部データを使ってシステムで何かを実行しています。あなたの端末でコマンドを実行されるおそれがあります。利用者のデータでシステムを呼ばないでください。避けられない場合は厳密に検証・エスケープしてください。',
      },
      secreto_en_codigo: {
        titulo: 'コード内の秘密情報',
        texto:
          '鍵・トークン・パスワードがコードに書かれています。コードを見た人は入手できます。.env か秘密情報の保管庫に移し、漏れていれば変更してください。',
      },
      env_versionado: {
        titulo: '.env がリポジトリに',
        texto:
          '.env が .gitignore にありません。秘密情報がリポジトリに入るおそれがあります。.gitignore に追加し、すでに送信した鍵は変更してください。',
      },
      depuracion_activa: {
        titulo: 'デバッグが有効',
        texto:
          'デバッグモードは誰にでもエラー・パス・内部データを見せます。本番では無効にしてください（APP_DEBUG=false、DEBUG=False、display_errors=Off）。',
      },
      xss_salida: {
        titulo: 'エスケープなしの出力（XSS）',
        texto:
          '外部のデータをエスケープせずにページへ出力しています。スクリプトを注入されるおそれがあります。出力は必ずエスケープしてください（htmlspecialchars、自動エスケープのテンプレート。利用者データでの v-html や innerHTML は避ける）。',
      },
      clave_insegura: {
        titulo: 'アプリ鍵が安全でない',
        texto:
          'アプリケーションの鍵が空か、サンプルのままです。自分用のランダムな鍵を生成してください（例：php artisan key:generate）。',
      },
      credencial_debil: {
        titulo: '弱い資格情報',
        texto:
          '空か、とても一般的なパスワード（root、admin…）があります。強く固有のパスワードを設定してください。',
      },
      cors_abierto: {
        titulo: 'CORSが全開放',
        texto:
          'どのオリジンからのアクセスも許可しています（Access-Control-Allow-Origin: *）。本当に必要なオリジンに限定してください。',
      },
      archivo_expuesto: {
        titulo: '機密ファイルが見える',
        texto:
          '私的なファイルがウェブからダウンロードできます（.env、.git、.sql バックアップ…）。サーバーで遮断するか、公開フォルダーから外してください。',
      },
      xss_reflejado: {
        titulo: '反射型XSS',
        texto:
          'サイトが「<>」の目印をエスケープせずに返しました。アドレス経由のスクリプト注入に対して脆弱です。出力をエスケープしてください。',
      },
      sql_error: {
        titulo: 'SQLエラーが露出',
        texto:
          'パラメータに引用符を付けると、サイトがデータベースエラーを返しました。SQLインジェクションの可能性があります。プリペアドステートメントを使い、エラーを表示しないでください。',
      },
      sin_cabeceras: {
        titulo: 'セキュリティヘッダー不足',
        texto:
          'ブラウザーを守るヘッダーが送られていません（X-Content-Type-Options、X-Frame-Options か CSP、Referrer-Policy…）。サーバーで追加してください。',
      },
      cookie_insegura: {
        titulo: '安全でないCookie',
        texto:
          'Cookie に HttpOnly・Secure・SameSite がありません。盗まれたり悪用されやすくなります。これらの属性を付けてください。',
      },
      listado_directorios: {
        titulo: 'ディレクトリ一覧が公開',
        texto:
          'サーバーがフォルダーの中身を表示します（Index of /）。ディレクトリ一覧を無効にしてください。',
      },
      revela_version: {
        titulo: 'サーバーの版が見える',
        texto:
          'サーバーが正確な版を示します（Server、X-Powered-By）。攻撃者が既知の不具合を探しやすくなります。隠してください。',
      },
    },
  },
};
