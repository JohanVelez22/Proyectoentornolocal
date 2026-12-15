import type { TextosP11b } from './es';

/** P11b (ja). Misma forma que `es.ts`. */
export const p11bJa: TextosP11b = {
  servicios: {
    titulo: 'サービス',
    ayuda: '動き続けるプログラム：ウェブサーバー、PHP、データベース、メール。',
    enMarcha: (n: number, total: number) => `稼働中: ${n} / ${total}`,
    conError: (n: number) => `問題あり: ${n}`,
    conErrorAyuda:
      '問題のあるカードには、何が起きているかと、解決または再試行のボタンが表示されます。',
  },
  lenguajes: {
    titulo: '言語とツール',
    ayuda: '起動や停止は不要です。インストールするとすぐ使え、プロジェクトが自動的に利用します。',
    contador: (n: number) => `インストール済み: ${n}`,
    vacioTitulo: '言語はまだインストールされていません',
    vacioTexto:
      'プロジェクトで Node.js、Python、Go などの言語を使う場合は、「未インストール」からインストールしてください。',
    listo: '使用可能',
    versionActiva: '有効なバージョン',
    versionActivaAyuda: '新しいプロジェクトが使うバージョンです。',
    instaladas: (n: number) => `インストール済みバージョン: ${n}`,
    cambiar: 'バージョンを変更',
    errorCarga: 'インストール済みの言語とツールを読み取れませんでした。',
    enSistema: 'システムにインストール済み',
    versionSistema: 'システムのバージョン',
    versionDesconocida: 'バージョン不明',
    ruta: 'パス',
    instalarGestionada: '管理対象バージョンをインストール',
    notaSistema:
      'WolfCore Dev は検出するだけで、インストールも変更もしません。管理対象バージョンはシステムのものと共存します。',
  },
  sinInstalar: {
    titulo: '未インストール',
    ayuda: '必要になったときに追加できるものです。「インストール」でバージョンの選択に進みます。',
    contador: (n: number) => `利用可能: ${n}`,
    lenguajes: '言語とツール',
    instalando: (porcentaje: number) => `インストール中… ${porcentaje}%`,
    fallo: 'インストールが完了しませんでした。',
    dialogo: (nombre: string) => `${nombre} をインストール`,
    paraQue: {
      node: 'JavaScript プロジェクトを実行します：Vite、React、Vue、Next とそのツール。',
      python: 'Django、Flask、FastAPI などの Python プロジェクトを実行します。',
      java: 'Spring Boot などの Java プロジェクトを実行します。Maven と Gradle に必要です。',
      dotnet: 'ASP.NET Core などの .NET プロジェクトを実行・ビルドします。',
      go: 'Go で書かれたプロジェクトをビルドして実行します。',
      rust: 'cargo と rustup で Rust プロジェクトをビルドします。',
      bun: 'JavaScript パッケージの実行とインストールができる、Node.js の高速な代替です。',
      deno: '設定なしで JavaScript と TypeScript を実行します。',
      zig: 'Zig プロジェクトをビルドします。C コンパイラとしても使えます。',
      kotlin: 'Kotlin プロジェクトをビルドします。Java が必要です。',
      dart: 'Dart プロジェクトを実行・ビルドします。',
      ruby: 'Rails や Jekyll などの Ruby プロジェクトを実行します。',
      maven: 'pom.xml のある Java プロジェクトをビルドします。',
      gradle: 'Gradle を使う Java と Kotlin のプロジェクトをビルドします。',
      composer:
        'プロジェクトに必要な PHP パッケージ（Laravel、Symfony など）をインストールします。PHP が必要です。',
    },
  },
};
