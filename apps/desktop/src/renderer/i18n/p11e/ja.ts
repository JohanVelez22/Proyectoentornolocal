/** Textos de la ronda de diseño del 15 dic (ja); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eJa: typeof p11eEs = {
  hecho: {
    configurado: '設定済み',
    listo: '準備完了',
    guardado: '保存済み',
    conectado: '接続済み',
    pendiente: '未完了',
    sinConfigurar: '未設定',
  },
  ayuda: {
    nota: '何も送信されません。Zen-Pas が質問を入力した状態で開くので、内容を確認できます。',
    ocultado: 'キーとユーザー名は伏せてあります。',
    queHacer: 'できること',
  },
  juego: {
    descripcion:
      'このコンピューターにインストール済みの環境で、PHP・JavaScript・Python・SQL・Go・Java・Bash を練習・試行できます。',
  },
  inicio: {
    avisos: 'このコンピューターのお知らせ（{n}）',
    avance: '{m} 件中 {n} 件のステップが完了',
    todoListo: '準備完了：{m} 件中 {n} 件',
    iaInvitacion:
      'ローカル AI（任意）：Zen-Pas はインターネットなしでこのコンピューターから回答できます。',
  },
  servicios: {
    nadaPendiente: '起動待ちのものはありません',
  },
  errores: {
    'herramientas.juego_archivo':
      'このファイルはここでは開けず、保存もできません（256 KiB までの .php、.js、.py、.sql、.go、.java、.sh テキストファイルが必要です）。',
  },
};
