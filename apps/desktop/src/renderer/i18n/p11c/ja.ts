import type { TextosP11c } from './es';

/** Refuerzos de seguridad (ja). Misma forma que `es.ts`. */
export const p11cJa: TextosP11c = {
  codigos: {
    'bd.respaldo_peligroso':
      'このバックアップには、バックアップに不要で、このコンピューター上のファイルの読み書きやプログラムの実行ができる命令が含まれています（{motivo}）。何も復元されませんでした。',
    'git.config_no_confiable':
      'このリポジトリには、このコンピューター上でプログラムを実行できる独自の設定（{clave}）が含まれています。信頼する場合は、プロジェクトで「このリポジトリを信頼する」にチェックを入れてください。',
    'sitios.carpeta_no_apta':
      'フォルダーに、Web サーバーがパスで受け付けない文字（{caracter}）が含まれています。$ " ; { } を含まないフォルダーを使用してください。',
    'proyectos.programa_no_encontrado':
      'PATH にプログラム「{nombre}」が見つかりません。インストールするか、コマンドに完全なパスを指定してください。',
  },
  ui: {
    correo: {
      reintentar: '再試行',
      reanudado: 'メール通知を再開しました。次の通知から送信されます。',
    },
    respaldo: {
      incompleta: '不完全',
      tituloNube: 'バックアップは保存されましたが、不完全です',
      tituloCopia: '最新のバックアップは不完全です',
      intro: '要求した内容の一部が含まれていません。以前の完全なバックアップは削除されていません。',
      mas: 'ほか {n} 件。',
      instanciaNoIncluida:
        '{instancia} のデータベースは含まれていません。インスタンスが停止しているか応答しません。',
    },
    mcp: {
      copiarAyuda:
        'Claude Code にサーバーを登録するコマンドをコピーします。トークンは含まれません。エージェントは WolfCore Dev から開いたときにトークンを受け取ります。',
      tokenCambia:
        'トークンはサーバーを起動するたびに変わります。以前に開いたエージェントは接続できなくなります。WolfCore Dev から開き直すか、再接続してください。',
      reconectar: 'アシスタントを再接続',
      regenerado: 'トークンを再生成しました。WolfCore Dev からエージェントを開き直してください。',
    },
  },
};
