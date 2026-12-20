import { r21Ja } from '../r21/ja';
import type { TextosQa022 } from './es';

/** Ronda de QA 0.2.2 (ja). Misma forma que `es.ts`. */
export const qa022Ja: TextosQa022 = {
  soltar: {
    enHerramienta: 'ドロップすると「{nombre}」で使えます',
    noAdmite:
      '「{nombre}」はドロップしたファイルを受け付けません。ツールのボタンでファイルを選んでください。',
  },
  vozATexto: {
    cargando: 'インストール済みのプログラムとモデルを確認しています…',
    falloEstado: 'インストール状況を確認できませんでした。',
  },
  listaComas: {
    escaparSinComillas: '結果に引用符が付くときだけ有効です。引用符の一覧で選んでください。',
  },
  palabrasClave: {
    editorPdf: '結合 統合 分割 回転 署名 サイン 注釈 ハイライト ページ',
    conversor: '変換 エクスポート 結合 分割 回転 word excel 文書 表計算',
    captura: '録画 画面 動画 キャプチャ スクリーンショット 切り取り',
    cripto: '暗号化 エンコード デコード ハッシュ 識別子 トークン',
    infoArchivo: 'チェックサム 検証 サイズ 種類 プロパティ ハッシュ',
    contrasenas: '生成 パスワード 安全 強度 ランダム',
    miRed: 'ネットワーク 速度 デバイス 機器 接続 ルーター',
    puertos: 'ポート 使用中 プロセス 終了 閉じる 強制終了 待ち受け',
    imagenes: '画像 写真 リサイズ 拡大縮小 圧縮 変換 アイコン favicon ベクター化 補正',
    comprimir: '圧縮 まとめる 縮小 最適化',
    descomprimir: '解凍 展開 抽出 開く アーカイブ',
    vozATexto: '文字起こし 書き起こし 口述 音声 録音 字幕',
    textoAVoz: '読み上げ ナレーション 話す 音声',
    imagenATexto: '文字認識 テキスト スキャン 抽出 読み取り 写真 文書',
    buscar: '検索 探す 置換 テキスト ファイル',
    diff: '比較 差分 変更 バージョン',
    qr: 'コード 生成 リンク スキャン スマホ',
    entorno: '環境変数 パス インストール済み バージョン',
    limpiezaDisco: '空き容量 削除 一時ファイル ゴミ キャッシュ',
    usoDisco: '容量 使用量 大きいフォルダー',
    tiempo: '日付 時刻 タイムスタンプ 変換 タイムゾーン',
    agenda: 'カレンダー 予定 リマインダー 会議 タスク',
    terminalRemota: 'サーバー 接続 リモート コンソール',
    compartir: '共有 送信 公開リンク 転送 ファイル',
    editor: '編集 開く ファイル テキスト コード',
    grabadorTerminal: r21Ja.terminal.claves,
    grabadorVoz: r21Ja.voz.claves,
  },
  servicios: {
    integrado: 'WolfCore Dev に内蔵',
    nadaEncendido: '起動中のサービスやトンネルはありません。',
  },
  fortaleza: {
    porQue: '理由',
    comoMejorar: '改善するには',
    tiempo: 'これを含むデータベースが流出した場合の推定解読時間: {tiempo}。',
    menosDeUnSegundo: '1 秒未満',
    siglos: '数百年',
  },
  analizadorUrl: {
    dominioReal: '実際のドメイン',
    avisoImitacion: '注意: 実際のドメインは {dominio} ですが、{marca} を装っているようです。',
    motivos: {
      marcaEnSubdominio: 'ブランド名が先頭にあり、別のドメインのサブドメインになっています。',
      cifrasPorLetras: '文字の代わりに数字を使っています（l の代わりに 1、o の代わりに 0 など）。',
      marcaEnOtroDominio:
        'ドメインがブランド名と別の語を組み合わせており、公式のものではありません。',
    },
    avisoTld:
      'ドメインの末尾が .{tld} です。詐欺的なリンクでよく使われる末尾です。本物かどうか確認してください。',
  },
  descomprimir: {
    archivos: {
      one: '{n} 個のファイル',
      few: '{n} 個のファイル',
      many: '{n} 個のファイル',
      other: '{n} 個のファイル',
    },
    carpetas: {
      one: '{n} 個のフォルダー',
      few: '{n} 個のフォルダー',
      many: '{n} 個のフォルダー',
      other: '{n} 個のフォルダー',
    },
    resumen: '{archivos}、{carpetas}',
    cancelado: 'キャンセルしました。展開済みの分は {ruta} に残っています（{archivos}、{bytes}）。',
    listo: '{ruta} に展開しました: {archivos}（{bytes}）。',
  },
  inicio: {
    ningunServicio: 'サービスがインストールされていません · インストールする',
  },
  areaJuego: {
    cargarEjemplo: '例を読み込む',
    elijaUno: '選択してください…',
    instaleRuntime:
      '実行するには「サービス › バージョン」で {lenguaje} をインストールしてください。',
  },
  websocket: {
    noConecta:
      '接続できませんでした。アドレス、ポート、サーバーが起動しているかを確認してください（コード {codigo}）。',
    perdida:
      '正常に閉じられないまま接続が切れました。サーバーがまだ起動しているか確認してください（コード {codigo}）。',
  },
  cripto: {
    ayudaHash:
      'ハッシュはテキストの指紋です。同じテキストなら常に同じ値になり、そこから元のテキストは復元できません。ファイルや値が変わっていないかの確認に使います。',
    ayudaBcrypt:
      'bcrypt はパスワード保存用のハッシュです。わざと遅く、毎回異なる値になります。コストで所要時間が決まります（通常は 10〜12）。',
    ayudaCodificar:
      'Base64 と URL エンコードは書き方を変えるだけで、保護にはなりません。誰でも元に戻せます。',
    ayudaGenerar:
      'データベースやテスト用の一意な識別子（UUID）と、手早く作るランダムなパスワード。',
    ayudaJwt:
      'JWT は多くの API が使う署名付きの通行証です。ここでは内容を読むだけで、署名は検証しません。',
    masContrasenas: '強度の確認や詳しい設定が必要ですか？',
    abrirContrasenas: '「パスワード」を開く',
  },
  ocr: {
    sinImagen: 'まず画像を選択、貼り付け、またはドロップしてください。',
    sinIdiomaElegido: '読み取る言語を少なくとも 1 つ選んでください。',
    masIdiomas: 'その他の言語…',
  },
  idioma: {
    parcialDetalle: '約 {porcentaje} 翻訳済み。未翻訳の部分は英語で表示されます。',
  },
  versiones: {
    finProximo: 'サポート終了: {cuando}',
    noRecomendada:
      'このシリーズはまもなくセキュリティ修正が終了します。新しいプロジェクトにはおすすめしません。',
  },
  agentes: {
    detalles: '詳細',
    programa: 'プログラム',
    configuracion: '設定ファイル',
  },
  diff: {
    marcadorOriginal: '元のテキストをここに貼り付け…',
    marcadorModificado: '変更後のテキストをここに貼り付け…',
  },
  clienteHttp: {
    escribaUrl: 'リクエストを送るには URL を入力してください。',
  },
};
