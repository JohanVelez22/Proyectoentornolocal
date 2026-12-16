import type { TextosP6 } from './es';

/** 「ローカル AI を準備する」、P6 (ja)。`es.ts` と同じ形。 */
export const p6Ja: TextosP6 = {
  titulo: 'ローカル AI を準備する',
  intro:
    'Zen-Pas とチャットは、インターネットに何も送信せずにお使いのコンピューターから応答できます。このガイドでは Ollama をインストールし、お使いのコンピューターに合ったモデルをダウンロードして、すぐに使える状態にします。ご自身で指示するまで何もダウンロードされません。',
  abrir: 'ローカル AI を準備する',
  abrirDetalle:
    '6 つの手順のガイドです。Ollama をインストールし、お使いのコンピューターに合わせてモデルを選び、テストします。',
  ahoraNo: '今はしない',
  ahoraNoDetalle: 'このガイドには、いつでも AI › ローカルモデル から戻れます。',
  terminar: '完了',
  cargando: 'コンピューターを読み取っています…',
  errorLeer: 'コンピューターを読み取れませんでした。「もう一度確認」を押してください。',
  completo:
    'ローカル AI の準備ができました。Zen-Pas とチャットは、お使いのコンピューターの外に出ることなく応答できます。',
  instalar: {
    titulo: 'Ollama をインストールする',
    explicacion:
      'Ollama は、お使いのコンピューターでモデルを動かす無料のプログラムです。WolfCore Dev のフォルダーに保存され、ほかには何も変更しません。',
    hecho: (version: string) => `Ollama ${version} をインストール済み`,
    hechoSinVersion: 'Ollama をインストール済み',
    hechoExterno: 'お使いのコンピューターにすでにある Ollama を使用します',
    accion: 'Ollama をインストール',
    huella: (version: string) =>
      `Ollama ${version} を公式ページからダウンロードし、使用する前に SHA-256 チェックサムを検証します。`,
    sinHuella:
      '現在、SHA-256 チェックサムが公開されている Ollama のバージョンがないため、このガイドからはインストールしません。サービスで確認できます。',
    irServicios: 'サービスを開く',
    fallo:
      'Ollama をインストールできませんでした。インターネット接続を確認して、もう一度お試しください。',
  },
  iniciar: {
    titulo: 'Ollama を起動する',
    explicacion:
      'モデルのダウンロードと使用には Ollama が起動している必要があります。このコンピューター (127.0.0.1) でのみ待ち受けます。',
    hecho: 'Ollama は起動しています',
    hechoExterno: 'お使いの Ollama はすでに起動しています',
    accion: 'Ollama を起動',
    fallo: 'Ollama が起動しませんでした。サービスを開いて状況を確認し、もう一度お試しください。',
  },
  elegir: {
    titulo: 'モデルを選ぶ',
    explicacion:
      'お使いのコンピューターのメモリに応じてレベルをおすすめします。レベルを変更したり、不要なもののチェックを外したりできます。',
    hecho: (n: number, tam: string) => `ダウンロードするモデル: ${n} 個 · ${tam}`,
    hechoNada: 'モデルはすでにダウンロード済みです',
    niveles: {
      ligero: {
        nombre: '軽量',
        porQue: 'RAM 8 GB のコンピューター向け: 簡単な質問にすばやく答えます。',
      },
      equilibrado: {
        nombre: 'バランス',
        porQue: 'RAM 16 GB または 8 GB のグラフィックカード向け: 品質と速度のバランスが良好です。',
      },
      potente: {
        nombre: '高性能',
        porQue:
          'RAM 32 GB または 16 GB のグラフィックカード向け: 最も良い回答が得られますが、より多くの容量を使います。',
      },
    },
    nivelesGrupo: 'レベル',
    ocupa: (tam: string) => `${tam} を使用します。`,
    yaTodo: 'すでにダウンロード済みです。',
    recomendado: 'おすすめ',
    noCabe: (ram: number, vram: number, tiene: string) =>
      `RAM ${ram} GB または ${vram} GB のグラフィックカードが必要です。お使いのコンピューター: ${tiene}。`,
    noCabeSinTarjeta: (ram: number, tiene: string) =>
      `RAM ${ram} GB が必要です。お使いのコンピューター: ${tiene}。`,
    ramDe: (ram: string) => `RAM ${ram}`,
    ramYTarjeta: (ram: string, vram: string) => `RAM ${ram} と ${vram} のグラフィックカード`,
    memoriaDesconocida: 'メモリを読み取れませんでした',
    motivo: {
      vram: (nivel: string, vram: string) =>
        `グラフィックカードのメモリが ${vram} あるため、「${nivel}」レベルをおすすめします。`,
      ram: (nivel: string, ram: string) =>
        `コンピューターの RAM が ${ram} あるため、「${nivel}」レベルをおすすめします。`,
      insuficiente:
        'お使いのコンピューターには、ローカルモデルが快適に応答するためのメモリが足りません。少なくとも 8 GB の RAM が必要です。',
      desconocido:
        'コンピューターのメモリを読み取れなかったため、おすすめのレベルはありません。モデルは手動で選べます。',
    },
    nube: 'Zen-Pas とチャットはクラウドのプロバイダーでも使えます。必要なのはキーだけです。',
    irNube: 'AI › クラウド を開く',
    modelos: 'このレベルのモデル',
    usos: { chat: '会話', codigo: 'プログラミング', incrustaciones: 'ドキュメント検索' },
    idiomas: { multilingue: '多言語', ingles: '英語が得意' },
    alternativa: '別の選択肢',
    yaDescargado: 'ダウンロード済み',
    noCabeModelo: (ram: number) => `RAM ${ram} GB が必要です: 動作が遅くなるか、読み込めません`,
    descarga: (tam: string, necesario: string) =>
      `ダウンロード: ${tam}。必要な空き容量: ${necesario}。`,
    libre: (libre: string) => `モデル用ディスクの空き: ${libre}。`,
    libreDesconocido: 'モデル用ディスクの空き容量を読み取れませんでした。',
    sinDisco: '空き容量が足りません。モデルのチェックを外すか、ディスクの空きを増やしてください。',
    sinChat: '会話用のモデルを少なくとも 1 つ選んでください。',
    sinNivel: '先にレベルを選んでください。',
    confirmar: 'この選択を使う',
    cambiar: '選択を変更',
    aMano: 'モデルを手動で選ぶ',
    externo:
      '応答している Ollama は WolfCore Dev のものではなく、そのモデルはそのプログラムが管理しています。ここからダウンロードするには、サービスで WolfCore Dev の Ollama をインストールして起動してください。',
  },
  descargar: {
    titulo: 'モデルをダウンロードする',
    explicacion:
      'Ollama の公式ライブラリから 1 つずつダウンロードします。その間もアプリケーションを使い続けられます。',
    hecho: (n: number) => `${n} 個のモデルが準備完了`,
    accion: (tam: string) => `${tam} をダウンロード`,
    continuar: 'ダウンロードを続ける',
    cancelar: 'ダウンロードをキャンセル',
    estados: {
      cola: '待機中',
      descargando: 'ダウンロード中',
      listo: 'ダウンロード済み',
      cancelado: 'キャンセル済み',
      error: 'ダウンロードできませんでした',
    },
    avance: (hecho: string, total: string) => `${hecho} / ${total}`,
    progresoDe: (modelo: string) => `${modelo} のダウンロード`,
    fallo:
      '完了しなかったダウンロードがあります。ダウンロード済みの分は保持されます。もう一度試すと、止まったところから再開します。',
  },
  asignar: {
    titulo: 'モデルを割り当てる',
    explicacion:
      'アプリケーションの各部分が使うモデルを選んでください。後からそれぞれのモデルセレクターで変更できます。',
    zenpas: 'Zen-Pas (アシスタント)',
    chat: 'チャット',
    incrustaciones: 'ドキュメント検索',
    ninguno: 'なし',
    notaIncrustaciones: 'ドキュメント検索用として選択されます。会話には使えません。',
    accion: 'これらのモデルを使う',
    sinModelo: 'Zen-Pas 用とチャット用のモデルをそれぞれ選んでください。',
    hecho: (zenpas: string, chat: string) => `Zen-Pas: ${zenpas} · チャット: ${chat}`,
  },
  probar: {
    titulo: 'テストする',
    explicacion:
      'モデルがお使いのコンピューターで応答するかを確かめる短い質問です。初回はモデルをメモリに読み込むため、時間がかかります。',
    pregunta: '1 文で答えてください: Web サーバーとは何ですか?',
    laPregunta: '質問',
    accion: 'テストを実行',
    repetir: 'テストをやり直す',
    pensando: 'モデルが応答しています…',
    respuesta: '回答',
    hecho: (modelo: string, segundos: string) => `${modelo} が ${segundos} 秒で応答しました`,
    fallo:
      'モデルが応答しませんでした。Ollama がまだ起動しているか確認して、もう一度お試しください。',
  },
  auto: {
    opcion: 'ローカル AI を準備する',
    detalle: (modelo: string, tam: string) =>
      `完了時に Ollama をインストールし、${modelo} をダウンロードします (${tam})。Zen-Pas とチャットは、インターネットに何も送信せずにお使いのコンピューターから応答します。`,
    detalleYa: (modelo: string) =>
      `${modelo} はすでにあります。完了時に、何もダウンロードせずに Zen-Pas とチャットに割り当てます。`,
    cambiar:
      '今チェックを外すことも、後から AI › ローカルモデル でモデルを変更することもできます。',
    titulo: 'ローカル AI',
    fases: {
      instalar: 'Ollama をインストールしています…',
      iniciar: 'Ollama を起動しています…',
      descargar: 'モデルをダウンロードしています…',
      asignar: 'モデルを割り当てています…',
    },
    lista: (modelo: string) =>
      `ローカル AI の準備ができました。Zen-Pas とチャットは ${modelo} を使用します。`,
    cancelar: 'キャンセル',
    cancelada: 'ローカル AI の準備をキャンセルしました。ダウンロード済みの分は保持されます。',
    reintentar: '再試行',
    despues: '後から AI › ローカルモデル で行うこともできます。',
    sigue:
      'このウィンドウは閉じてかまいません。準備は続行され、進行状況は AI › ローカルモデル で確認できます。',
  },
};
