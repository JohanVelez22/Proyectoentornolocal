import type { TextosP5 } from './es';

/** P5, perfiles de uso (ja). Misma forma que `es.ts`. */
export const p5Ja: TextosP5 = {
  titulo: '利用プロファイル',
  descripcion:
    'どこまで表示するかを選びます。プロファイルはメニューのモジュールとツールの表示・非表示を切り替えるだけです。何もアンインストールされず、検索（Ctrl+K）ですべて見つかります。',
  pregunta: 'どこまで表示しますか？',
  notaAsistente:
    '設定 › 利用プロファイルでいつでも変更できます。何もアンインストールされず、Ctrl+K ですべて見つかります。',
  perfiles: {
    novato: {
      nombre: '初心者',
      texto: '始めたばかり：サイトの作成と表示に必要なものだけ。',
    },
    intermedio: {
      nombre: '中級',
      texto: 'すでにプロジェクトを作っている：トンネル、デバッグ、ログ、さらに多くのツールを追加。',
    },
    experto: {
      nombre: '上級',
      texto: 'すべて表示：全モジュールと全ツール。',
    },
    personalizado: {
      nombre: 'カスタム',
      texto: '表示するものをチェックボックスで一つずつ決めます。',
    },
  },
  personalizar: '表示するものを選ぶ',
  resumen: (modulos: number, herramientas: number) =>
    `モジュール ${modulos} 個、ツール ${herramientas} 個を表示中`,
  modulos: 'メニューのモジュール',
  herramientas: 'ツール',
  siempreVisible: '常に表示',
  motivoEsencial: 'アプリの利用に不可欠なため、非表示にできません。',
  notaPersonalizar: 'チェックを変更すると、プロファイルはカスタムになります。',
  restablecer: 'リセット',
  restablecerAyuda: (perfil: string) => `${perfil}プロファイルに戻し、変更を破棄します。`,
  mostrarOcultar: 'ツールの表示・非表示',
  ocultasEnPerfil: (n: number) =>
    n === 1 ? 'プロファイルで 1 個のツールが非表示' : `プロファイルで ${n} 個のツールが非表示`,
  ocultoEnPerfil: 'プロファイルで非表示',
  mostrarEnMenu: (nombre: string) => `「${nombre}」をメニューに表示`,
  mostrarEnHerramientas: (nombre: string) => `「${nombre}」をツールに表示`,
  mostrar: '表示',
  errorGuardar: 'プロファイルを保存できませんでした',
};
