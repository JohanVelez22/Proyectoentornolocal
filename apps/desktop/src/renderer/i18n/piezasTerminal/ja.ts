import type { TextosPiezasTerminal } from './es';

export const piezasTerminalJa: TextosPiezasTerminal = {
  lista: {
    nombre: 'ターミナルユーティリティ',
    descripcion:
      'fzf、zoxide、bat、ripgrep、eza、delta などとシェル連携、さらに試せる楽しいエフェクトです。',
  },
  codigos: {
    'herramientas.pieza_no_disponible':
      'この項目は、このシステムまたはこのマネージャーでは提供されていません。',
    'herramientas.pieza_gestor_ausente':
      'このコンピューターに {gestor} が見つかりません。インストールするか、別のマネージャーを選んでください。',
    'herramientas.pieza_requiere_terminal':
      '権限 (sudo) が必要です。コマンドを入れたターミナルを開き、ご自身で実行してください。',
    'herramientas.pieza_instalacion_fallo':
      'インストールが正常に完了しませんでした (コード {codigo})。',
    'herramientas.pieza_no_instalada': '試すには、先にインストールしてください。',
    'herramientas.pieza_ocupado': 'すでにインストールが進行中です。完了するまでお待ちください。',
  },
  ui: {
    introPersonalizar:
      'PowerShell、Zsh、Bash 向けの自動補完、一覧表示時のアイコン、履歴です。各項目は公式マネージャーでインストールし、設定ファイル内のマーク付きブロックで有効にします。プレビューとバックアップ付きです。',
    introUtilidades:
      'とても便利なコマンドラインツールと、いくつかの楽しいエフェクトです。整合性を検証する公式マネージャーでインストールします。権限が必要なものは、ご自身でターミナルから実行します。',
    titulo: '自動補完、アイコン、履歴',
    destino: '場所',
    esteEquipo: 'このコンピューター',
    wslDe: (distro: string) => `WSL: ${distro}`,
    sinWsl:
      'Windows では、Zsh、Bash、エフェクトは WSL 内で動作します。ここで使うには、WSL ツールでディストリビューションをインストールしてください。',
    usuarioWsl: (usuario: string) => `ディストリビューションのユーザー: ${usuario}`,
    cargando: 'インストール済みのものを確認しています…',
    seccionInstalar: 'インストール',
    seccionConfigurar: 'シェルで有効にする',
    seccionUtilidades: 'ユーティリティ',
    seccionIntegracion: 'シェル連携 (任意)',
    seccionEfectos: '楽しいエフェクト',
    funcionaEn: '対応:',
    soloWslChip: 'Windows (WSL のみ)',
    avisoSoloWsl:
      'Windows では WSL 内でのみ動作します。インストールするには「場所」でディストリビューションを選んでください。',
    noDisponible: 'このシステムでは利用できません。',
    instalado: (version: string) => `インストール済み (バージョン ${version})`,
    instaladoSinVersion: 'インストール済み',
    noInstalado: '未インストール',
    instalarCon: (gestor: string) => `${gestor} でインストール`,
    sinGestor:
      'ここでインストールするための公式マネージャーがありません。プロジェクトのページをご覧ください。',
    paginaOficial: '公式ページ',
    asiSeVe: '表示例',
    probar: '試す',
    probarAyuda: '別のターミナルで開きます。終了するには q または Ctrl+C を押します。',
    probando: 'エフェクトを表示するターミナルを開きました。',
    comandoApp: '次のコマンドがそのまま、管理者権限なしで実行されます:',
    comandoTerminal:
      '権限 (sudo) が必要です。このコマンドを入れたターミナルが開くので、そこで実行してください。',
    comandoCopiar: 'コピーして、ご自身のターミナルで実行してください (アプリは実行しません)。',
    acuerdosWinget: (nombre: string, id: string) =>
      `${nombre}（${id}）と winget ソースの使用許諾契約に同意します。`,
    comandoExacto: '実行される正確なコマンド：',
    instalarAhora: 'インストール',
    instalando: 'インストールしています…',
    abrirTerminal: 'コマンドを入れたターミナルを開く',
    terminalAbierta: 'コマンドを入れたターミナルを開きました。終わったらもう一度確認してください。',
    instaladoOk: 'インストールが完了しました。使うには新しいターミナルを開いてください。',
    comprobar: 'もう一度確認',
    archivo: 'ファイル',
    activo: '有効',
    vistaPrevia: 'プレビュー',
    quitar: '削除',
    aplicarPoner: '有効にする',
    aplicarQuitar: 'ブロックを削除',
    sinCambios: '変更なし: ファイルはすでにこの状態です。',
    aplicado: 'ファイルを更新しました。確認するには新しいターミナルを開いてください。',
    copia: (ruta: string) => `以前のファイルのバックアップ: ${ruta}`,
    modoNoRestaurado: 'WSL 内のファイルの権限を元に戻せませんでした。ls -l で確認してください。',
    usa: (nombres: string) => `必要なもの: ${nombres}`,
    nota: 'WolfCore Dev は「# >>> WolfCore Dev」マークの間にブロックを書き込むだけで、それ以外は変更しません。削除するとファイルは元の状態に戻ります。',
    esteEquipoWindows: 'Windows（このコンピューター）',
    destinoAyuda:
      'インストール先を選択してください。この Windows 上、または WSL の Linux ディストリビューション内です。',
    instalarEnWsl: (distro: string) => `WSL にインストール（${distro}）`,
    instalarWslPrimero: '先に WSL をインストール',
    scriptOficial: '公式スクリプト',
  },
  piezas: {
    psreadline: '入力中に履歴から予測を表示し、Tab メニューと検索を提供します。',
    terminalIcons:
      'PowerShell でフォルダーを一覧表示するとき、ファイルの種類ごとにアイコンと色を付けます。',
    psfzf: 'fzf と PowerShell を連携します。Ctrl+R で履歴、Ctrl+T でファイルを検索します。',
    poshGit: 'プロンプトに Git の状態を表示し、git コマンドを Tab で補完します。',
    completionPredictor:
      'PowerShell 自身の補完からの予測を PSReadLine のリストに表示します（PowerShell 7.2 以降）。',
    zsh: '高度な補完機能を備えたモダンなシェルです。Oh My Zsh の土台です。',
    ohmyzsh: 'テーマとプラグインを備えた Zsh の設定フレームワークです。',
    zshAutosuggestions: '履歴をもとにコマンドを灰色で提案します。→ キーで確定します。',
    zshSyntaxHighlighting: '入力中のコマンドに色を付け、エラーを示します。',
    bashCompletion: 'Bash の数百のプログラムに Tab 補完を提供します。',
    lsd: 'アイコンと色付きの ls です (eza の代替)。',
    fzf: 'ファイル、履歴、あらゆるリストを対象とするあいまい検索ツールです。',
    zoxide: '賢い cd です。z プロジェクト名 で最もよく使うフォルダーに移動します。',
    bat: '構文ハイライトと行番号付きの cat です。',
    ripgrep: 'フォルダー内のテキストを非常に高速に検索します (rg)。',
    fd: '名前でファイルを検索します。find よりシンプルで高速です。',
    eza: 'アイコン、色、Git の状態を表示するモダンな ls です。',
    delta: '色とハイライトで読みやすくした Git の差分表示です。',
    lazygit: 'キーボードで操作するターミナル上の Git インターフェースです。',
    tealdeer: 'tldr: 各コマンドの短く実用的な例です。',
    fastfetch: 'OS のロゴ付きでシステムの概要を表示します。',
    btop: 'CPU、メモリ、ディスク、ネットワーク、プロセスのモニターです (Windows では btop4win)。',
    atuin: 'SQLite で全文検索できる履歴です。ここではローカルのみで、同期しません。',
    pipes: '画面いっぱいに伸びていくカラフルなパイプです。',
    cbonsai: 'ターミナルの中で育つ盆栽です。',
    asciiquarium: 'ASCII のアニメーション水族館です。',
    ttyClock: 'ターミナルに表示する大きなデジタル時計です。',
    cmatrix: '映画『マトリックス』の緑の雨です。',
    lavat: 'アニメーションのラバランプです。',
  },
  integraciones: {
    'ps-autocompletado':
      '入力中にリスト形式で予測を表示し、Tab メニューを使えるようにします (PSReadLine 2.2 以降)。',
    'ps-historial': '重複のない履歴をすぐに保存します。矢印キーで入力済みの文字から検索します。',
    'ps-iconos': 'PowerShell の起動時に Terminal-Icons を読み込みます。',
    'ps-git':
      'PowerShell の起動時に posh-git を読み込みます（Oh My Posh を使う場合はそのプロンプトが優先されます）。',
    'ps-predictor':
      'CompletionPredictor を読み込み、プラグインの予測を有効にします（PowerShell 7 のみ）。',
    autocompletado:
      'Zsh: 補完メニューと zsh-autosuggestions。Bash: bash-completion と大文字・小文字を区別しない Tab 補完。',
    resaltado: 'zsh-syntax-highlighting を読み込みます (ファイルの末尾に置きます)。',
    historial:
      'ターミナル間で共有される、重複のない大きな履歴です。矢印キーで入力済みの文字から検索します。',
    'iconos-ls': 'eza を使って ls、ll、lt にアイコンを表示します (eza がなければ lsd)。',
    fzf: 'Ctrl+R で履歴を、Ctrl+T でファイルを検索します。',
    zoxide: 'フォルダー間を移動する z コマンドを有効にします。',
    bat: 'cat の代わりに bat を使います (Debian と Ubuntu では batcat という名前です)。',
    delta: 'Git の差分表示に delta を使います (.gitconfig 内)。',
    atuin: 'atuin による Ctrl+R、ローカルのみ: アカウントを作成しない限り何も同期しません。',
  },
};
