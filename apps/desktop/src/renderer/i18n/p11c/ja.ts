import type { TextosP11c } from './es';
import { p12Ja } from '../p12/ja';

/** Refuerzos de seguridad (ja). Misma forma que `es.ts`. */
export const p11cJa: TextosP11c = {
  codigos: {
    'git.submodulos_no_confiable':
      'このリポジトリにはサブモジュールがあり、独自の設定を持ち込み、このコンピューターでプログラムを実行する可能性があります。この操作は信頼されていないプロジェクトでは実行されません。出所が分かっている場合は「このプロジェクトを信頼する」を使ってください。',
    'bd.respaldo_peligroso':
      'このバックアップには、バックアップに不要で、このコンピューター上のファイルの読み書きやプログラムの実行ができる命令が含まれています（{motivo}）。何も復元されませんでした。',
    'git.config_no_confiable': p12Ja.codigos['git.config_no_confiable'],
    'sitios.carpeta_no_apta':
      'フォルダーに、Web サーバーがパスで受け付けない文字（{caracter}）が含まれています。$ " ; { } を含まないフォルダーを使用してください。',
    'proyectos.programa_no_encontrado':
      'PATH にプログラム「{nombre}」が見つかりません。インストールするか、コマンドに完全なパスを指定してください。',
  },
  ui: {
    portable: {
      avisoHistorial:
        'git の履歴全体が含まれます。これまでにコミットされたすべて（後で削除したものも）です。ファイルを共有する前に、古いコミットにキーが残っていないか確認してください。',
      avisoPlantillaEnv:
        '{archivos} は暗号化されずにそのまま含まれます。サンプル値だけで、実際のキーが入っていないことを確認してください。',
    },
    confianza: {
      gitApagado:
        '信頼されていないプロジェクト：このリポジトリの git フックとフィルターは無効です。',
      remotoApagado:
        '信頼されていないプロジェクト：WolfCore Dev は自動ではリモートを確認しないため、ここに更新は表示されません。',
      confiar: 'このプロジェクトを信頼する',
      titulo: 'このプロジェクトを信頼しますか？',
      texto:
        '信頼すると、git はこのリポジトリが定義するフックとフィルターを実行し、WolfCore Dev はリモートの確認やレシピの実行ができるようになります。コードの出所が分かっている場合にのみ行ってください。',
      hecho: 'プロジェクトを信頼済みにしました。',
    },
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
      sinPreguntar: '確認なしで許可',
      sinPreguntarAyuda:
        'オフの場合、アシスタントがサービスの停止、トンネルの切断、git の変更の取得、カレンダーへの予定の作成を行おうとするたびに確認を求めます。すでにオンにしていた場合、予定の作成にも適用されるようになりました。接続しているアシスタントを信頼できる場合にのみオンにしてください。削除、復元、公開、レシピの実行は常に確認を求めます。',
      avisoAgenda:
        '接続したアシスタントはカレンダーを読むことができます。Google カレンダーから取り込んだ予定も含みます。信頼できるアシスタントだけを接続してください。',
      campoServicio: 'サービス',
      notaModo:
        '既定では、各アシスタントは「wolf mcp」経由で接続します。ファイルには起動コマンドだけが書かれ、トークンは含まれず、WolfCore Dev を再起動しても接続は有効なままです。HTTP で接続したものは、WolfCore Dev（AI › エージェント）から開いた場合にのみ動作します。',
      antiguo: 'HTTP で接続中：WolfCore Dev を再起動するたびに無効になります。',
      cambiarPuente: 'wolf mcp に切り替え',
      conectarHttp: 'HTTP で接続',
      copiarAyudaPuente:
        '「wolf mcp」経由で Claude Code にサーバーを登録するコマンドをコピーします。トークンは含まれず、WolfCore Dev を再起動しても有効です。HTTP の代替手段も含まれます。そのコマンドは PowerShell と bash で使えます。cmd では JSON ブロックを使ってください。',
      tokenCambiaPuente:
        'トークンはサーバーを起動するたびに変わります。「wolf mcp」経由のアシスタントには影響しません。HTTP で接続したものは接続できなくなるため、「アシスタントを接続」で切り替えてください。',
      reconectar: 'アシスタントを再接続',
      regenerado: 'トークンを再生成しました。WolfCore Dev からエージェントを開き直してください。',
    },
  },
};
