import type { TextosR17 } from './es';

export const r17Ja: TextosR17 = {
  zenpas: {
    ayuda:
      'WolfCore Dev のアシスタント、Zen-Pas です。どんな話題でもお話しできますし、「明日の17時に Ana に電話するとリマインドして」「10分のタイマーをセットして」「コーヒーを買うとメモして」のように頼むこともできます。準備は私が行い、確定はボタンでお願いします。',
    nota: 'リマインダー、アラーム、メモ、サービスを準備します。確認するまで何も実行されません。',
    listo: '準備できました。確認して確定してください:',
    grupo: 'Zen-Pas が提案した操作',
    tipos: {
      recordatorio: 'リマインダー',
      evento: 'カレンダーの予定',
      alarma: 'アラーム',
      temporizador: 'タイマー',
      nota: 'メモ',
      herramienta: 'ツールを開く',
      servicio: 'サービス',
    },
    hacer: {
      recordatorio: 'リマインダーを作成',
      evento: '予定を作成',
      alarma: 'アラームを作成',
      temporizador: 'タイマーを開始',
      nota: 'メモを保存',
      herramienta: '開く',
    },
    operaciones: {
      iniciar: '開始',
      detener: '停止',
      reiniciar: '再起動',
    },
    repite: {
      diaria: '毎日',
      semanal: '毎週',
      mensual: '毎月',
    },
    proximaVez: '次にその時刻になったとき、1回だけ鳴ります',
    duracion: (minutos: number) => `${minutos} 分`,
    haciendo: 'お待ちください…',
    hecho: '完了',
    estaEn: '場所:',
    ver: '表示',
    descartar: '取り消す',
    descartada: '取り消しました。何も実行していません。',
    paso: 'その時刻は過ぎています。これからの時刻でもう一度お申し付けください。',
    servicioAusente: 'そのサービスはインストールされていません。',
    instalar: '未インストールのものを見る',
  },
  sandbox: {
    windowsTexto:
      'ご自分で有効にする場合は、「Windows の機能」ウィンドウを開いて次の項目にチェックを入れてください:',
    guiaTitulo: 'チェックする項目(手順)',
    guiaMarque:
      '「Windows サンドボックス」(英語では「Windows Sandbox」)を探してチェックを入れます。ほかは不要です。',
    guiaSiGris:
      'チェックボックスが灰色の場合は、先にパソコンの BIOS または UEFI で仮想化を有効にしてください。',
  },
  ia: {
    configurarPasos: '手順に沿って設定',
    ocultarPasos: '手順を隠す',
    pasosOmni: 'OmniRoute の設定手順',
    segunLmStudio: 'LM Studio の情報です。',
    estimadoNombre: 'モデル名からの推定です。',
  },
  motores: {
    titulo: 'コンテナエンジン',
    descripcion: {
      docker: '最も広く使われ、資料も豊富です。Docker Desktop には Compose が含まれています。',
      podman: '自由で軽量です。アカウントも常駐サービスも必要ありません。',
    },
    enUso: '現在使用中',
    usar: (motor: string) => `${motor} を使う`,
    instalar: (motor: string) => `${motor} を手順に沿ってインストール`,
    ponerEnMarcha: '起動する',
  },
  inicio: {
    pasos: {
      servidor: 'このパソコンでページを表示するプログラムです。',
      stack: 'プロジェクトで使う言語とデータベースです。',
      https: 'ブラウザーの鍵マークを、ローカルでも。',
      sitio: 'すべて動いているか確かめるための自分のページです。',
    },
    siguiente: '次の手順',
    pendiente: '未完了',
  },
  edicion: {
    titulo: 'Windows Home から Windows Pro へ',
    actual: '現在のエディション',
    paraCasa: '家庭での利用に',
    paraTrabajar: '仕事とプログラミングに',
    queGana: 'Windows Pro で増える機能',
    yaTiene: 'Windows Pro ですでに使える機能',
    ventajas: {
      bitlocker: 'ディスクを暗号化します。盗まれてもファイルは読めません。',
      hyperv: 'Windows に含まれる仮想マシンです。',
      sandbox: 'プログラムを安全に試せる使い捨ての Windows です。',
      remoto: '別のパソコンからこのパソコンに入れます。',
    },
    pasoCambiar: 'エディションを変更',
    pasoActivar: 'Windows Pro をライセンス認証',
  },
  telegramAgenda: 'リマインダー、メモ、アラームの作成・変更・削除',
};
