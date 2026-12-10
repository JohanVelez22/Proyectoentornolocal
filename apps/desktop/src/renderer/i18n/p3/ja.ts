import type { TextosP3 } from './es';

/** Asistentes paso a paso, P3 (ja). Misma forma que `es.ts`. */
export const p3Ja: TextosP3 = {
  asistente: {
    pasoDe: (n: number, total: number) => `手順 ${n}/${total}`,
    numero: (n: number) => `手順 ${n}: `,
    hechosDe: (n: number, total: number) => `${total} 手順のうち ${n} 件が完了`,
    completo: 'すべて完了しました',
    comprobar: '再確認',
    progreso: 'ガイドの進み具合',
    opcional: '任意',
    estados: {
      pendiente: '未着手',
      ahora: '次はこの手順です',
      'en-curso': '実行中',
      hecho: '完了',
      error: '問題があります',
      reinicio: '再起動が必要です',
    },
    motivoBloqueado: (n: number, titulo: string) =>
      `先に手順 ${n}「${titulo}」を完了してください。`,
    necesitaReinicio:
      'この手順を終えるにはコンピューターを再起動してください。戻ってくると、このガイドは中断したところから続きます。',
    anuncio: (n: number, titulo: string, estado: string) => `手順 ${n}、${titulo}: ${estado}。`,
    siguiente: (n: number, titulo: string) => `次は手順 ${n}「${titulo}」です。`,
  },
  wsl: {
    titulo: 'WSL インストールガイド',
    activar: {
      titulo: 'Windows で WSL を有効にする',
      explicacion:
        'WSL は、Windows を離れずに Linux を使えるようにする Windows の機能です。有効化は一度だけで、Windows が管理者の許可を求めます。',
      hecho: 'WSL は Windows で有効になっています。',
      requisitos: 'お使いのコンピューターで確認した内容',
    },
    reiniciar: {
      titulo: 'コンピューターを再起動する',
      explicacion:
        'Windows は再起動時に WSL の有効化を完了します。コンピューターが勝手に再起動することはありません。いつ行うかはご自身で決められます。',
      hecho: '再起動は不要です。WSL はすでに応答しています。',
    },
    distro: {
      titulo: 'Linux ディストリビューションをインストールする',
      explicacion:
        'ディストリビューションとは、これから使う Linux のことです。どれを選べばよいかわからない場合は、Ubuntu が最も一般的です。',
      hecho: (distro: string) => `インストール済み: ${distro}。`,
      accion: 'ディストリビューションをインストール…',
      elija: '一覧からディストリビューションを選んでください。',
    },
    usuario: {
      titulo: 'Linux のユーザーを作成する',
      explicacion:
        '初めて開くと、Linux は新しいユーザー名とパスワードを求めます。Windows のものと同じである必要はありません。',
      hecho: (distro: string) => `${distro} にはすでにユーザーがあります。`,
      abrir: (distro: string) => `${distro} を開いてユーザーを作成`,
      pasos:
        'ターミナルが開きます。ユーザー名を小文字で入力して Enter キーを押し、パスワードを 2 回入力してください。入力中は表示されませんが、正常です。その後ここに戻り、「再確認」を押してください。',
      desconocido:
        'ユーザーがすでに存在するかどうかを確認できませんでした。ターミナルを開いても作成を求められない場合、この手順はすでに完了しています。',
    },
    comprobar: {
      titulo: '動作を確認する',
      explicacion:
        'Linux のターミナルを開いて、応答することを確認してください。ここからいつでも開けます。',
    },
  },
  sandbox: {
    titulo: 'Windows Sandbox ガイド',
    requisitos: {
      titulo: 'コンピューターを確認する',
      explicacion:
        'Windows Sandbox には、Windows Pro、Enterprise、または Education と、プロセッサの仮想化が有効であることが必要です。',
      hecho: 'お使いのコンピューターは Windows Sandbox を使用できます。',
      hechoProducto: (producto: string) => `${producto} は Windows Sandbox を使用できます。`,
    },
    activar: {
      titulo: '機能を有効にする',
      explicacion:
        'お使いの Windows に含まれていますが、オフになっています。オンにするのは一度だけで、Windows が管理者の許可を求めます。',
      hecho: '機能は有効になっています。',
      noActivable:
        'お使いの Windows のエディションに Windows Sandbox が含まれているか確認できなかったため、ここからの有効化は提供していません。「Windows の機能」で「Windows サンドボックス」にチェックを入れて、ご自身で有効にできます。',
    },
    reiniciar: {
      titulo: 'コンピューターを再起動する',
      explicacion:
        'Windows は再起動時に Windows Sandbox のインストールを完了します。コンピューターが勝手に再起動することはありません。いつ行うかはご自身で決められます。',
      hecho: '再起動は不要です。',
    },
    abrir: {
      titulo: 'Windows Sandbox を開く',
      explicacion:
        '空の Windows か、ご自身のフォルダーを含む Windows を選んで開いてください。閉じると、中で起きたことはすべて消去されます。',
      hecho: 'Windows Sandbox を開く準備ができました。',
    },
  },
  ohMyPosh: {
    titulo: 'ターミナルのカスタマイズガイド',
    politica: {
      titulo: 'PowerShell がプロファイルを読み込めるようにする',
      explicacion:
        'プロファイルは PowerShell が起動時に読み込むファイルで、テーマはそこで有効になります。Windows は既定でこれを読み込まない設定のため、ご自身のユーザーに限って一度だけ許可する必要があります。',
      hecho: 'PowerShell がプロファイルを読み込めるようになりました。',
      desconocido:
        'この設定を読み取れませんでした。ほかの手順を進め、最後にテーマが表示されない場合はここに戻ってください。',
    },
    programa: {
      titulo: 'Oh My Posh をインストールする',
      explicacion:
        'ターミナルの行を色とアイコンで描画するプログラムです。公式ページからダウンロードし、使用前に検証します。',
    },
    fuente: {
      titulo: 'アイコン付きのフォントをインストールする',
      explicacion:
        'テーマのアイコンには「Nerd Font」タイプのフォントが必要です。ない場合は、アイコンの代わりに四角が表示されます。',
    },
    perfil: {
      titulo: 'テーマを選んで適用する',
      explicacion:
        'テーマを選び、プロファイルに書き込まれる正確な変更を事前に確認してください。元に戻したい場合に備えてコピーが保存されます。',
      hecho: (tema: string) => `プロファイルに適用されたテーマ: ${tema}。`,
    },
    resultado: {
      titulo: '結果を見る',
      explicacion:
        '新しいターミナルを開いてテーマを確認してください。ここでは色とフォントも調整できます。',
      hecho: 'すべて適用済みです。新しいターミナルを開いて確認してください。',
    },
  },
  contenedores: {
    titulo: 'コンテナーを始めるためのガイド',
    abrirGuia: 'インストールガイド',
    cerrarGuia: 'ガイドを隠す',
    motor: {
      titulo: 'エンジンを選ぶ',
      explicacion:
        'エンジンは、コンテナーを作成して動かすプログラムです。必要なのは 1 つだけです。',
      podmanTexto:
        '無料のオープンソースで、企業でも無料です。軽量で、常駐するプログラムを残しません。',
      dockerTexto:
        '最もよく知られており、専用の管理ウィンドウがあります。個人利用は無料ですが、大企業には有料ライセンスが必要です。',
      recomendado: 'おすすめ',
      yaInstalado: 'インストール済み',
      recomendacionPodman: 'Docker Desktop をお持ちでない場合は、Podman をおすすめします。',
      recomendacionDocker:
        'すでに Docker Desktop をお持ちです。そのまま使い続けるのが最も簡単です。',
      hecho: (motor: string) => `選択したエンジン: ${motor}。`,
      elegir: (motor: string) => `${motor} を使う`,
    },
    instalar: {
      titulo: (motor: string) => `${motor} をインストールする`,
      tituloSinMotor: 'エンジンをインストールする',
      explicacion:
        'Windows 公式のインストーラーである winget でインストールします。winget は、実行前にダウンロードの SHA-256 ハッシュを検証します。Windows が管理者の許可を求めます。',
      hecho: (motor: string) => `${motor} はインストールされています。`,
      hechoVersion: (motor: string, version: string) =>
        `${motor} ${version} はインストールされています。`,
      accion: (motor: string) => `${motor} をインストール`,
      despues:
        '終わったら「再確認」を押してください。それでも表示されない場合は、WolfCore Dev を閉じて開き直してください。',
      paginaOficial: '公式ページを開く',
    },
    maquina: {
      titulo: '最初のマシンを作成する',
      tituloDocker: 'Docker Desktop を起動する',
      explicacion:
        'Windows では、コンテナーは Linux のプログラムです。Podman はそれらを「マシン」の中で動かします。マシンとは、お使いのコンピューター内で動く小さな Linux です。作成は一度だけで、約 1 GB をダウンロードします。',
      explicacionDocker:
        'スタートメニューから Docker Desktop を開き、実行中と表示されるまでお待ちください。初回は利用規約への同意を求められます。その後「再確認」を押してください。',
      hecho: 'Podman マシンは起動しています。',
      hechoDocker: 'Docker Desktop は実行中です。',
    },
    prueba: {
      titulo: 'コンテナーで試す',
      explicacion:
        'とても小さなテスト用コンテナーをダウンロードします。あいさつを表示して、自動的に削除されます。応答があれば、すべて正常です。',
      accion: 'テスト用コンテナーを実行',
      repetir: 'テストをやり直す',
      confirmarTitulo: 'テスト用コンテナーを実行しますか？',
      confirmar: (imagen: string) =>
        `公式イメージ「${imagen}」をダウンロードして 1 回実行します。コンテナーは終了時に自動で削除されます。イメージはコンピューターに残りますが、容量はごくわずかです。`,
      hecho: 'テスト用コンテナーが応答しました。すべて正常です。',
      salida: 'コンテナーの出力:',
      fallo:
        'テスト用コンテナーを実行できませんでした。インターネット接続を確認して、もう一度お試しください。',
      comando: 'ご自身で実行したい場合の同等のコマンド:',
    },
  },
};
