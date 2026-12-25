/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Ja: TextosR26 = {
  recorridos: {
    noMientrasCorre: '実行中は削除できません。',
    paraguas: {
      titulo: 'プロジェクトを確認',
      funcionamiento: '動作',
      seguridad: 'セキュリティ',
    },
    titulo: 'ツアー',
    intro:
      '人が操作するようにローカルサイトをたどるテストです。各ステップでスクリーンショットを残し、失敗した場合はどのステップでどう直すかをお知らせします。',
    aviso:
      'プロジェクトのローカルサイトに対してのみ実行されます。テスト用の認証情報は暗号化して別に保存され、ツアーのファイル内には決して含まれません。',
    sinRecorridos: 'このプロジェクトにはまだツアーがありません。',
    sinRecorridosNota:
      'ツアーを作成するか、AI に説明してください。読みやすい .md ファイルとして .wolfcore/recorridos 内に保存されるため、プロジェクトと一緒にバージョン管理できます。',
    paso: 'ステップ',
    pasos: 'ステップ',
    noSePudoLeer: 'このツアーを読み込めませんでした',
    correr: '実行',
    correrTodos: 'すべて実行',
    nuevo: '新しいツアー',
    generarIa: 'AI で生成',
    probarIa: 'AI でテスト',
    ia: {
      describe: 'テストしたい流れを普通の言葉で説明してください',
      marcador:
        '例：/login を開き、メールとパスワードを入力し、「ログイン」を押して「ダッシュボード」が表示されることを確認。',
      generar: '流れを生成',
      generado: '流れを生成しました。確認して試してください。',
      errorGenerar: '流れを生成できませんでした。もっと詳しく説明してみてください。',
      probar: '今すぐテスト',
      probado: '手順をテストして保存しました。確認してください。',
      errorProbar: 'テストを完了できませんでした。もっと詳しく説明してください。',
      avisoNubePaginas: 'ローカルページの内容が {proveedor} に送信されます。続けますか？',
    },
    informeAgente: '「AIでテスト」による作成',
    credenciales: {
      titulo: 'プロジェクトのテスト資格情報',
      descripcion:
        '「AIでテスト」がログインできるようにします。お使いの端末に暗号化して保存され、AIは名前で参照するだけで値は決して見ません。',
      campo: '名前（例: ユーザー名、パスワード）',
      valor: '値',
      vacias: 'まだテスト資格情報はありません。',
    },
    detener: '停止',
    borrar: '削除',
    confirmarBorrar: 'ツアー「{nombre}」を削除しますか？そのテスト用認証情報も削除されます。',
    corriendo: '「{nombre}」を再生中…',
    pasoActual: 'ステップ {n}',
    exito: 'すべてのステップに合格しました。',
    falloEn: 'ステップ {n} で失敗しました。',
    rechazado: '実行できませんでした：{motivo}',
    comoArreglar: '直し方',
    descripcionPaso: {
      ir: '{ruta} へ移動',
      pulsar: '「{objetivo}」をクリック',
      escribir: '「{campo}」に入力',
      escribirSecreto: '「{campo}」にテスト用認証情報を入力',
      verTexto: '「{texto}」が表示されることを確認',
      verEstado: 'レスポンスコード {codigo} を確認',
      esperar: '{ms} ms 待機',
    },
    evidenciaTitulo: 'スクリーンショット',
    borrarCapturas: 'スクリーンショットを削除',
    capturasBorradas: 'スクリーンショットを削除しました。',
    copiarInforme: 'レポートをコピー',
    informeCopiado: 'レポートをコピーしました。',
    nombreNuevo: '新しいツアー',
    nuevoCreado:
      'ツアーを作成しました。.wolfcore/recorridos で編集してステップを追加してください。',
    iaProximamente: 'ツアー向けの AI 支援は、まさにこのバージョンで登場します。',
  },
};
