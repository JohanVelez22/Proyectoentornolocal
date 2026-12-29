import type { TextosR27 } from './es';

export const r27Ja: TextosR27 = {
  solucionar: {
    solucionar: '修正する',
    todo: (n: number): string => `すべて修正（${n}）`,
    env: '変数を開く（.env）',
    encargo: (x: string): string =>
      `プロジェクト ${x} のコードにある次の問題を修正してください。必要な部分だけを変え、何を変えたか説明してください：`,
    encargoRecorrido: (x: string): string =>
      `手順「${x}」がサイトで失敗します。動作するようにプロジェクトのコードを修正してください：`,
    queHara: '該当するファイルで「AI で編集」を開きます。保存前にすべての変更を確認できます。',
    claveLocal:
      'このファイルにはキーが書かれているため、インターネットには送信しません。このパソコンのモデルを選び、「送信」を押してください。',
    envNota:
      '.env を .gitignore に追加します。.env がすでにリポジトリにある場合は「git rm --cached .env」で外し、キーを変更してください。',
    historial: 'ここから行った修正',
    historialNota: 'もう一度確認して、表示されなくなったことを確かめてください。',
    verCambios: '変更を見る',
    pendiente: (n: number): string => `未決定 ${n} 件`,
    aplicado: '適用済み',
    resuelto: '確認済み：もう表示されません',
    sigue: '適用済みですが、まだ表示されます',
    sinCambios: '変更なし',
    volver: 'もう一度確認',
    vieneDe: (x: string): string => `修正中：${x}`,
    enCurso: 'このプロジェクトではすでに変更が進行中です。終わったら「送信」を押してください。',
  },
  permiso: {
    titulo: 'WolfCore Dev には許可が必要です',
    motivos: {
      hosts:
        'プロジェクトのドメインをこのコンピューターの hosts ファイルに書き込み、名前で開けるようにします。',
      cortafuegos:
        'WolfCore Dev のプログラムへの接続を許可していたファイアウォールの規則を変更します。',
      servicio: 'システムサービスを停止します。',
      proceso: 'システムに保護されたプロセスを閉じます。',
      memoria: 'システムが待機中に保持しているメモリを解放します。',
      variables: 'コンピューター全体の環境変数を変更します。',
      sistema: 'システムのコンポーネントをインストールまたは有効化します。',
      general: '先ほど要求されたシステムの変更を行います。',
    },
    windows:
      '「許可」を押すと、確認のため Windows のセキュリティ画面が開きます。そこに表示される「Windows PowerShell」は、WolfCore Dev が変更に使う Windows のツールで、コンソールは開きません。「はい」を押してください。',
    unix: '「許可」を押すと、システムの画面が開きパスワードを求められます。WolfCore Dev がパスワードを見ることはありません。',
    permitir: '許可',
  },
  comprobado: { resuelto: '確認しました：解決済みです', sigue: '確認しました：変化はありません' },
  editorIa: {
    ia: 'AI',
    mostrar: 'AI パネルを表示',
    ocultar: 'AI パネルを隠す',
    cambios: 'AI の変更',
    abrir: 'エディターで開く',
    sinGuardar: (x: string): string =>
      `${x} に未保存の変更があります。AI は保存済みの内容を読みます。先に保存してから質問してください。`,
    pista:
      'AI は開いているファイルを参照します。行を選んで Ctrl+L を押すと、その部分だけを質問できます。',
  },
  conexion: {
    mejoraClasica:
      '従来の方法（Lanczos）で拡大します。お使いのコンピューター上で鮮明に処理し、細部を作り出しません。',
    tipo: '何に接続しますか？',
    ssh: 'Linux または VPS（SSH）',
    rdp: 'Windows（デスクトップ）',
    buscar: 'サーバーを検索…',
    sinResultados: '一致するサーバーはありません。',
    grupo: 'グループ（任意）',
    grupoEjemplo: '顧客、本番環境…',
    guardarYRecordar: 'このサーバーを保存し、パスワードを記憶する（暗号化）',
    pantalla: '画面',
    pantallas: {
      completa: '全画面',
      monitores: 'すべてのモニター',
      ventana: (x: string): string => `${x} のウィンドウ`,
    },
    administrar: 'サーバーの管理セッションに入る',
    rdpAyuda:
      'システムのリモート デスクトップが専用のウィンドウで開き、クリップボードを共有します。サーバー側でリモート デスクトップが有効になっている必要があります。',
    abierto: {
      puesta: 'リモート デスクトップを開きました。入力したユーザーとパスワードでサインインします。',
      sistema:
        'リモート デスクトップを開きました。このサーバー用にすでに保存されていたパスワードを Windows が使います。変更するには Windows の資格情報マネージャーを開いてください。',
      pedira:
        'リモート デスクトップを開きました。表示されたウィンドウにパスワードを入力してください。',
    },
    faltan: 'サーバーとユーザーを入力してください。',
    archivos: {
      motivoSinCarpeta: 'まずフォルダーを開いてください。',
      motivoSinNombre: '名前を入力してください。',
      motivoSinRuta: '共有のアドレスを入力してください。',
      boton: 'ファイル',
      titulo: 'サーバーのファイル',
      carpeta: 'サーバーのフォルダー',
      arriba: '上のフォルダー',
      recargar: '再読み込み',
      nueva: '新しいフォルダー',
      subir: 'ファイルをアップロード',
      bajar: 'ダウンロード',
      renombrar: '名前の変更',
      nombre: '名前',
      vacia: 'このフォルダーは空です。',
      leyendo: 'フォルダーを読み込み中…',
      recortada: (x: number): string =>
        `ほかにもファイルがあります。最初の ${x} 件を表示しています。`,
      subidos: (x: number): string => `アップロードしたファイル: ${x}`,
      existe: (x: string): string => `「${x}」はすでにサーバーにあります。置き換えますか？`,
      reemplazar: '置き換える',
      omitir: 'スキップ',
      borrarTitulo: (x: string): string => `サーバーから「${x}」を削除`,
      borrarTexto: 'サーバーから削除され、元に戻せません。フォルダーは空の場合だけ削除できます。',
      dosPaneles: {
        paneles: '2ペイン',
        esteEquipo: 'このパソコン',
        servidor: 'サーバー',
        alServidor: 'サーバーにコピー',
        aqui: 'ここにコピー',
        copiados: 'コピー済み',
        elige: 'コピーするファイルを選んでください。',
        unidades: 'ドライブ',
        aPapelera: 'ごみ箱に移動します。そこから元に戻せます。',
        recursoRed: 'ネットワーク共有',
        quitar: '削除',
        conectar: 'Windows で接続',
        smbPista:
          '共有のアドレスを入力してください。システムがサインインを求めます。SMB1 は有効にしないでください。',
      },
    },
  },
  google: {
    agendaVacia: '送信できる自分の予定がまだありません。',
  },
};
