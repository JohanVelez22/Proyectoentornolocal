import type { TextosQ5b } from './es';

/** Ronda Q5b (ja): Agregar un servicio, phpMyAdmin e IA › Local. Misma forma que `es.ts`. */
export const q5bJa: TextosQ5b = {
  agregar: {
    titulo: 'サービスを追加',
    descripcion:
      'まだインストールしていないサービスを表示しています。バージョンを選んで「インストール」を押してください。',
    otraVersion: '別のバージョンやバージョンの変更は？',
    irVersiones: 'バージョンへ移動',
    todoInstalado: '利用できるサービスはすべてインストール済みです。',
    paraQue: {
      nginx: 'サイトをブラウザーで表示します。おすすめの Web サーバーです。',
      php: 'Laravel や WordPress など、PHP で作られたプロジェクトを実行します。',
      apache: 'もう一つの Web サーバー。プロジェクトが .htaccess を使う場合に便利です。',
      mysql: 'プロジェクトのデータを保存します。PHP で最もよく使われるデータベースです。',
      mariadb: 'MySQL の無償の代替で、ほとんど同じプロジェクトに使えます。',
      postgresql: '高機能なデータベース。Laravel、Django、Node でよく使われます。',
      redis: 'キャッシュ、セッション、ジョブキュー用の高速メモリです。',
      mongodb: 'JSON のようなデータを保存するプロジェクト向けのドキュメントデータベースです。',
      mongosh: 'MongoDB を照会・管理するためのターミナルです。',
      mailpit: 'プロジェクトのメールを実際には送らずに受け取ります。おすすめです。',
      smtp4dev: 'プロジェクトのメール用のテスト受信箱。専用ウィンドウ付きです。',
      inbucket: 'プロジェクトのメール用のテスト受信箱。ブラウザーで使います。',
      papercut: 'プロジェクトのメール用のテスト受信箱。Windows 向けです。',
      ollama: 'インターネットやアカウントなしで、お使いのパソコンで AI モデルを実行します。',
      meilisearch: 'プロジェクト用の高速な検索エンジン（例：Laravel Scout）。',
      cloudflared: 'プロジェクトに一時的な公開アドレスを付け、他の人に見せられるようにします。',
      ngrok: 'ngrok アカウントで同じことができます。テストや共有用の公開アドレスです。',
    },
  },
  pma: {
    abrir: 'phpMyAdmin を開く',
    encenderMotor: 'phpMyAdmin を開くには MySQL または MariaDB を起動してください。',
    sinProyectos: 'MySQL または MariaDB のデータベースを使うプロジェクトはまだありません。',
  },
  iaLocal: {
    cualUso: 'どれを使う？',
    cualUsoOllama: 'Ollama が最も簡単です。バックグラウンドで動き、最初の一歩におすすめです。',
    cualUsoLmStudio:
      'LM Studio は専用ウィンドウを持つアプリで、Hugging Face の GGUF モデルを使います。',
    motores: 'ローカル AI エンジン',
    estados: { encendido: 'オン', apagado: 'オフ', noInstalado: '未インストール' },
    irAOllama: 'AI › ローカル › Ollama へ移動',
    irALmStudio: 'AI › ローカル › LM Studio へ移動',
  },
};
