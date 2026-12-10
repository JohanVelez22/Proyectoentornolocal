import type { TextosP2 } from './es';

/** Ronda del 11 de diciembre, P2 (ja). Misma forma que `es.ts`. */
export const p2Ja: TextosP2 = {
  motivos: {
    sinCambios: '保存する変更はありません。',
  },
  agentes: {
    quitarRegistro: '登録を削除',
    estados: {
      huerfano:
        '以前のインストールから WolfCore Dev がまだ設定に登録されています。使うにはインストールするか、登録を削除してください。',
      instalable: 'WolfCore Dev の Node を使って npm でインストールします。',
      winget: 'Windows 公式のインストーラー winget でインストールします。',
      manual: '手動でインストールします。方法はガイドで説明しています。',
      sinConectar: 'WolfCore Dev のツールを使えるように接続してください。',
      conectado: '接続済み: WolfCore Dev のツールを使います。',
    },
  },
  gestor: {
    compatibles:
      'SQL データベースは Adminer で開きます (MySQL、MariaDB、PostgreSQL)。サービスの phpMyAdmin は MySQL と MariaDB のみ開けます。',
    sinGestor:
      'MongoDB は Web 管理ツールでは開けません。Adminer と phpMyAdmin は SQL データベース専用です。mongosh か MongoDB Compass を使ってください。',
    instalarAdminer: 'Adminer をインストール',
    instalarPhp: 'PHP をインストール',
    encenderPhp: 'PHP を起動',
    encenderMotor: (m: string) => `${m} を起動`,
    motivos: {
      faltaPhp:
        'Adminer は PHP で動きます。ここからデータベースを開くには PHP をインストールしてください。',
      noInstalado:
        'ここからデータベースを開くには Adminer をインストールしてください。ファイル 1 つで設定は不要です。',
      phpApagado: 'Adminer は PHP で動きます。データベースを開くには PHP を起動してください。',
    },
  },
  ftp: {
    redLocalSi: 'オン: FTP サーバーが動いている間、同じネットワークの他の機器から接続できます。',
    redLocalNo: 'オフ: このパソコンからのみ接続できます (127.0.0.1)。',
    porProyecto: '各プロジェクトのアクセスはプロジェクト画面でオンにします。',
  },
  carga: {
    cargando: '読み込み中…',
    tarde: 'いつもより時間がかかっています。待つか、キャンセルできます。',
  },
  disco: {
    ocupados: (u: string, p: number) => `${u} 使用中 (${p}%)`,
  },
};
