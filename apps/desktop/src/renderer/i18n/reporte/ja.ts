/** Textos de «Reportar un problema» (ja); la forma de referencia es `reporte/es.ts`. */
import type { reporteEs } from './es';

export const reporteJa: typeof reporteEs = {
  boton: '問題を報告',
  esteError: 'この問題を報告',
  titulo: '問題を報告',
  intro:
    '何が起きたかをご自身の言葉でお書きください。ここからは何も送信されません。テキストをコピーして、GitHub の報告ページに貼り付けます。',
  publico:
    '報告は公開されます。誰でも読むことができます。パスワード、キー、お客様のデータは書かないでください。',
  cuenta: '報告を公開するには GitHub アカウントが必要です（無料）。',
  hacia: '何をしていましたか？',
  haciaEjemplo: '例：サービスから MySQL を起動していました。',
  esperaba: 'どうなると思っていましたか？',
  esperabaEjemplo: '例：MySQL が起動したままになる。',
  paso: '実際には何が起きましたか？',
  pasoEjemplo: '例：エラーの通知が出て、停止したままでした。',
  incluir: '技術的な概要を含める（推奨）',
  incluirAyuda:
    'WolfCore Dev のバージョン、システムのバージョン、サービス、最近のエラーが入ります。ユーザー名、パス、プロジェクト、ドメイン、IP アドレス、メールアドレスは入りません。',
  vista: 'コピーされる内容はこれですべてです',
  vistaAyuda:
    'コピーする前にお読みください。個人的に見える部分は、[ruta] や [correo] などの印にすでに置き換えられています。',
  preparando: '技術的な概要を準備しています…',
  sinResumen: '技術的な概要を準備できませんでした。概要なしで報告をコピーできます。',
  copiarAbrir: 'コピーして GitHub を開く',
  soloCopiar: 'コピーのみ',
  copiado: 'テキストをコピーしました',
  copiadoPegar: '開いたページに貼り付けて（Ctrl+V）、そこで公開してください。',
  faltaTexto: '少なくとも何が起きたかをお書きください。',
  encabezados: {
    hacia: 'していたこと',
    esperaba: '期待していたこと',
    paso: '起きたこと',
    sinRespuesta: '（回答なし）',
  },
  resumen: {
    titulo: '技術的な概要',
    sistema: 'システム',
    servicios: 'サービス',
    sinVersion: 'バージョンなし',
    encendido: '起動中',
    apagado: '停止',
    iniciando: '起動処理中',
    error: 'エラーあり',
    externo: '外部',
    errores: 'このセッションの最近のエラー',
    sinErrores: 'なし',
    sinCodigo: 'コードなし',
  },
  errorEn: '{herramienta}：{error}',
  guia: {
    boton: '初心者向けガイド',
    inicio: '手順を追って読みたいですか？',
    inicioEnlace: '初心者向けガイドを開く',
  },
};
