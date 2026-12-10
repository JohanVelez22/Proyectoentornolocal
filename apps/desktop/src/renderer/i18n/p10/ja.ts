import type { TextosP10 } from './es';

/** P10 (ja). Misma forma que `es.ts`. */
export const p10Ja: TextosP10 = {
  dominio: {
    etiqueta: 'ドメインの拡張子',
    etiquetas: {
      reservado: '推奨、インターネット上に存在しない',
      loopback: '常にこのコンピューターで開く',
      mdns: 'ローカルネットワーク（遅くなる場合あり）',
      hsts: 'HTTPS のみ、本物のドメインを隠す',
      publico: '実在のドメイン、インターネットのサイトを隠す',
    },
    avisos: {
      loopback:
        'ブラウザーは .localhost を常にこのコンピューターに送ります。hosts ファイルが失敗しても動作します。',
      mdns: 'Windows と macOS は .local をまずネットワークに問い合わせます（mDNS/Bonjour）。最初の読み込みに数秒かかったり、同じ名前の別の機器と衝突したりすることがあります。遅いと感じたら .test を使ってください。',
      hsts: (dominio: string) =>
        `ブラウザーはこの拡張子を HTTPS でしか開きません（HSTS プリロードリスト）。また、インターネット上に実在します。サイトが存在する間、${dominio} はこのコンピューターでローカルのコピーを開きます。`,
      publico: (dominio: string) =>
        `インターネット上の実在のドメインです。このサイトが存在する間、${dominio} はこのコンピューターで本物のサイトではなくローカルのコピーを開きます。それを望む場合にのみ使ってください。`,
      https:
        'HTTPS のため、WolfCore Dev はこの特定のドメイン（拡張子全体ではありません）を証明機関に追加します。Windows が一度だけ確認を求めます。',
    },
    confirmarPublico: (dominio: string) =>
      `${dominio} が存在する間、このコンピューターで本物のサイトが隠れることを理解しました。`,
    ampliarTitulo: (dominio: string) => `${dominio} の HTTPS の準備がまだです`,
    ampliarTexto:
      'セキュリティのため、WolfCore Dev の証明機関は .test、.localhost と、あなたが一つずつ承認したドメインにのみ署名します。それまでサイトは HTTP で動作します。クリックすると、このドメインを含む新しい証明機関が作成され、Windows が確認を求め、証明書が再発行され、以前のものは削除されます。',
    ampliar: 'このドメインの HTTPS を準備',
    caAmpliada: (dominio: string) => `${dominio} の HTTPS の準備ができました。`,
    problemas: {
      vacio: 'サイトのドメインを入力してください。',
      largo: 'ドメインが長すぎます（最大 253 文字）。',
      etiqueta:
        '英字、数字、ハイフン、ドットのみを使ってください（アクセントや空白は不可）。ドットで区切った各部分は 1〜63 文字で、先頭と末尾にハイフンは使えません。',
      sinSufijo: (dominio: string) => `拡張子がありません。例: ${dominio}.test`,
      sufijoNumerico: '拡張子を数字だけにすることはできません。',
      reservado: (dominio: string) =>
        `${dominio} はこのコンピューター自身が使用しています。別の名前を選んでください。`,
      confirmarPublico: (dominio: string) =>
        `${dominio} はインターネット上に存在します。使用するには拡張子の下の確認にチェックを入れてください。`,
    },
    ajustes: {
      titulo: '新しいサイトの拡張子',
      ayuda:
        'プロジェクトの作成やインポート時に提案される拡張子です。各サイトは編集時に別の拡張子を使えます。公開の拡張子（.com、.dev…）はサイトごとに確認のうえでのみ選べます。',
      guardado: (sufijo: string) => `新しいサイトは .${sufijo} を使います。`,
    },
  },
  base: {
    titulo: 'データベース',
    origen: (archivo: string) => `プロジェクトの ${archivo} による（パスワードは表示されません）。`,
    servidor: (servidor: string, puerto: string) => `${servidor}、ポート ${puerto}`,
    tamano: (tamano: string) => `サイズ：${tamano}`,
    estados: {
      existe: 'あり',
      noExiste: 'なし',
      apagado: 'サーバー停止中',
      externa: '別のコンピューター',
      sinServidor: 'サーバーなし',
    },
    explicaciones: {
      sinBase:
        'このプロジェクトはデータベースを使いません。.env にも wp-config.php にも指定がありません。',
      noExiste: (base: string) =>
        `プロジェクトはデータベース ${base} を指していますが、サーバーにありません。プロジェクトが接続できるよう作成してください。`,
      apagado:
        'このデータベースのサーバーは停止しています。確認してプロジェクトを使うには起動してください。',
      externa: (host: string) =>
        `データベースは別のコンピューター（${host}）にあります。WolfCore Dev では管理しません。`,
      sinServidor: (motor: string) =>
        `プロジェクトが探す場所に WolfCore Dev の ${motor} サーバーがありません。「サービス」でインストールするか、.env のポートを確認してください。`,
    },
    acciones: {
      abrir: '管理ツールで開く',
      respaldar: 'バックアップ',
      encender: 'サーバーを起動',
      crear: 'データベースを作成',
      verEnBases: '「データベース」で表示',
    },
    creada: (base: string) => `データベース ${base} を作成しました。`,
    columnaProyecto: 'プロジェクト',
    sinProyecto: 'プロジェクトなし',
    irAlProyecto: (proyecto: string) => `プロジェクト ${proyecto} へ移動`,
    ayudaColumna: '.env または wp-config.php でこのデータベースを使うプロジェクト。',
  },
};
