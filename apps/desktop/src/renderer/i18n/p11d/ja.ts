import type { TextosP11d } from './es';

/** P11 (ja). Misma forma que `es.ts`. */
export const p11dJa: TextosP11d = {
  git: {
    pestana: '新着',
    boton: (n: number): string => `新着 (${n})`,
    botonAyuda:
      'リモートの新しいコミットと、GitHub 接続時は新しい Issue・プルリクエスト・コメントを表示します。',
    descripcion:
      'このプロジェクトのリモートの新着です。「変更を取り込む」を押すまで、フォルダーの内容は変わりません。',
    commitsTitulo: (rama: string): string => `${rama} の新しいコミット`,
    commitsNinguno: 'リモートに新しいコミットはありません。',
    sinRevisar:
      'このプロジェクトのリモートはまだ確認されていません。「更新」を押すと今すぐ確認します。',
    sinRemoto: 'このブランチはリモートブランチを追跡していません。取り込むものはありません。',
    errorRemoto:
      'リモートを確認できませんでした。接続と、Git がリポジトリにアクセスできるか（ターミナルで「git fetch」をお試しください）を確認し、「更新」を押してください。',
    yMas: (n: number): string => `…ほか ${n} 件。`,
    traer: '変更を取り込む',
    consultado: (fecha: string): string => `確認日時: ${fecha}`,
    actualizar: '更新',
    githubTitulo: 'GitHub 上',
    githubNinguna: '新しい Issue、プルリクエスト、コメントはありません。',
    githubSinSesion:
      'GitHub アカウントを接続すると、このリポジトリの新しい Issue、プルリクエスト、コメントをここで確認できます。',
    githubError:
      'GitHub を確認できませんでした。接続と、アカウントがこのリポジトリにアクセスできるかを確認し、「更新」を押してください。',
    githubLimite:
      'GitHub から、次の確認まで待つよう求められました。最後に確認した内容を表示しています。後でもう一度お試しください。',
    githubNota:
      '読み取り専用: 「既読にする」はこのコンピューターに保存され、GitHub には書き込みません。',
    tipoIssue: 'Issue',
    tipoPr: 'プルリクエスト',
    tipoComentario: 'コメント',
    abrir: '開く',
    marcarLeido: '既読にする',
    marcarTodo: 'すべて既読にする',
    nuevo: '新着',
    errorAccion: '操作を完了できませんでした',
    ajustesIndice: '履歴・Git・メール',
  },
};
