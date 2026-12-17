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
    seguirAyuda: '任意のリポジトリをフォロー：所有者/名前 を入力するか、アドレスを貼り付けます。',
    dejar: 'フォロー解除',
    siguiendo: 'フォロー中',
    perdido: (repo: string): string =>
      `GitHub で ${repo} が見つかりません。名前の変更、非公開化、または削除の可能性があります。`,
    vacio: 'リポジトリはまだありません。「プロジェクト」から公開するか、フォローしてください。',
    volver: 'すべてのリポジトリ',
    privado: '非公開',
    publico: '公開',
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
};
