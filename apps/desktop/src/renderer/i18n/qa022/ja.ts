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
};
