import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (ja). Misma forma que `es.ts`. */
export const trasladoJa: TextosTraslado = {
  tipos: {
    tabla: 'テーブル',
    vista: 'ビュー',
    vista_materializada: 'マテリアライズドビュー',
    secuencia: 'シーケンス',
    indice: 'インデックス',
    funcion: '関数',
    procedimiento: 'プロシージャ',
    disparador: 'トリガー',
    evento: 'イベント',
    tipo: '型',
    restriccion: '制約',
    esquema: 'スキーマ',
    extension: '拡張機能',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre}（{tabla} 上）',
  separador: '、',
  yMas: {
    one: '{lista} ほか {n} 件',
    few: '{lista} ほか {n} 件',
    many: '{lista} ほか {n} 件',
    other: '{lista} ほか {n} 件',
  } satisfies FormasPlural,
  conBase: '{base}: {texto}',
  avisos: {
    'traslado.recreados': {
      uno: 'ダンプで次のオブジェクトが正しく移行されませんでした（{lista}）。{origen} をもとに {destino} で作り直しました。操作は不要です。',
      varios:
        'ダンプで次のオブジェクトが正しく移行されませんでした（{lista}）。{origen} をもとに {destino} で作り直しました。操作は不要です。',
    },
    'traslado.objeto_no_trasladado':
      '{objeto} を移行できませんでした。変更していない {origen} に残っています。復元するには、そこで {sql} を実行し、その結果を {destino} のこのデータベースで実行してください。',
    'traslado.usuario_no_copiado':
      'ユーザー {usuario} を {destino} にコピーできませんでした。そこで同じパスワードで作成し、権限を付与してください: {sql}',
    'traslado.definidores_sin_cuenta': {
      uno: '{lista} の名義で定義されたビュー、ルーチン、トリガー、イベントがありますが、このアカウントは {destino} に存在しないため、使用時に失敗します。そこでアカウントを作成するか、別の DEFINER でオブジェクトを作り直してください。',
      varios:
        '{lista} の名義で定義されたビュー、ルーチン、トリガー、イベントがありますが、このアカウントは {destino} に存在しないため、使用時に失敗します。そこでアカウントを作成するか、別の DEFINER でオブジェクトを作り直してください。',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: '移行されなかったもの: {lista}。変更していない {origen} に残っています。復元するには、そこでデータベースをバックアップして {destino} にリストアするか、不足分を手動で作成してください。',
      varios:
        '移行されなかったもの: {lista}。変更していない {origen} に残っています。復元するには、そこでデータベースをバックアップして {destino} にリストアするか、不足分を手動で作成してください。',
    },
    'traslado.pg_dueno_no_copiado':
      'データベースの所有者であるユーザー {usuario} を {destino} にコピーできませんでした。このユーザーを使うプロジェクトは接続できなくなります。そこで同じパスワードで作成し、データベースを返してください: {sql} その後、データベース内で: {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: 'このデータベースはユーザー {lista} も使用していましたが、{destino} には存在しません。コピーされるのは各データベースの所有者だけです。再び接続できるようにするには、そこでそれぞれのパスワードで作成し（{sql}）、GRANT で権限を付与し直してください。',
      varios:
        'このデータベースはユーザー {lista} も使用していましたが、{destino} には存在しません。コピーされるのは各データベースの所有者だけです。再び接続できるようにするには、そこでそれぞれのパスワードで作成し（{sql}）、GRANT で権限を付与し直してください。',
    },
    'traslado.sin_comprobar':
      'データベースがすべて届いたかを確認できず、ユーザーを {destino} にコピーすることもできませんでした。MySQL と MariaDB では、ルーチン、トリガー、イベントもコピーされていません。変更していない {origen} にそのまま残っています。テーブル、ビュー、ルーチンを、変更していない {origen} のものと比較し、プロジェクトが使うユーザーを {destino} に作成してください。',
    'traslado.con_definer':
      'DEFINER 付きのビュー、ルーチン、トリガーがあり、ユーザーは {destino} にコピーされません。そこでユーザーを作成するか、DEFINER を変更してください。',
    'traslado.proyecto_en_origen':
      'プロジェクト {proyecto} は、変更していない {origen}（ポート {puertoOrigen}）に接続したままです。{destino} を使うようにするには、その {archivo} でデータベースのポートを {puertoDestino} に変更してください。データベース名、ユーザー、パスワードは同じです。',
  },
  env: {
    titulo: '以前のインスタンスを使い続けているプロジェクト',
    ayuda:
      'データベースは {destino} に正しくコピーされましたが、設定はまだ変更していない {origen} を指しています。ここから新しいインスタンスに向けられます。書き込む前に、変更される内容を確認できます。',
    detalle: 'データベース {base} · ポート {puertoOrigen} → {puertoDestino}',
    apuntar: '{destino} に向ける',
    leyendo: 'プロジェクトの .env を読み込んでいます…',
    escribiendo: '.env を書き込んでいます…',
    archivo: '変更されるファイル:',
    linea: '{n} 行目',
    antes: '変更前',
    despues: '変更後',
    nota: '変更されるのはこれらの行だけで、ファイルの残りは完全にそのままです。書き込む前に、現在の .env のコピーを WolfCore Dev のデータフォルダーに保存します。',
    confirmar: '変更を書き込む',
    hecho: {
      one: '{proyecto} は {destino} を指すようになりました。.env の {n} 行を変更しました。',
      few: '{proyecto} は {destino} を指すようになりました。.env の {n} 行を変更しました。',
      many: '{proyecto} は {destino} を指すようになりました。.env の {n} 行を変更しました。',
      other: '{proyecto} は {destino} を指すようになりました。.env の {n} 行を変更しました。',
    } satisfies FormasPlural,
    copiaGuardada: '以前の .env のコピーを保存しました。',
    cacheLaravel:
      'このプロジェクトは Laravel の設定をキャッシュしています（bootstrap/cache/config.php）。プロジェクトのフォルダーでこのコマンドを実行するまで、変更は反映されません。WolfCore Dev が代わりに実行することはありません。',
    falloTitulo: '.env を変更できませんでした',
    falloQueHacer:
      'ファイルは変更されていません。再試行するか、プロジェクトの .env でポートを手動で変更してください。',
    herramienta: 'データベースのバージョン変更',
    manualTitulo: 'これは手動で変更する必要があります',
    manualPasos:
      '{destino} を使うようにするには、{archivo} を開き、データベースのポートを {puertoDestino} にしてください（例: {ejemplo}）。データベース名、ユーザー、パスワードは同じです。',
    motivos: {
      no_confiado:
        'このプロジェクトは信頼済みになっていないため、WolfCore Dev はそのファイルを変更しません。ここから変更するにはこのプロジェクトを信頼するか、手動で変更してください。',
      wp_config:
        'このプロジェクトは接続情報を wp-config.php に保存しています。WolfCore Dev はこのファイルを変更しません。',
      sin_env: 'このプロジェクトには .env ファイルがありません。',
      env_local:
        'データベースサーバーは、.env より優先される .env.local で指定されています。WolfCore Dev はそのファイルを変更しません。',
      no_normal:
        'このプロジェクトの .env はリンクであるか、プロジェクトのフォルダーの外にあります。WolfCore Dev はリンクを通して書き込みません。',
      no_legible: '.env が大きすぎるか、安全に編集できない文字コードです。',
      sin_puerto:
        '.env にデータベースのポートが指定されていない（データベースエンジンの既定値を使用）ため、変更する行がありません。',
      valor_distinto:
        '.env に指定されたポートは {origen} のポート（{puertoOrigen}）ではありません。すでに変更済みかもしれません。',
    },
  },
};
