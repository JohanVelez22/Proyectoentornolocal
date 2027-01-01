import type { TextosParciales } from '../es';
import { githubJa } from '../github/ja';
import { terminalRemotaJa } from '../terminalRemota/ja';
import { agendaJa } from '../agenda/ja';
import { editoresJa } from '../editores/ja';
import { piezasTerminalJa } from '../piezasTerminal/ja';
import { instalacionesJa } from '../instalaciones/ja';
import { exportarProyectoJa } from '../exportarProyecto/ja';
import { topologiaJa } from '../topologia/ja';
import { q10Ja } from '../q10/ja';
import { q8Ja } from '../q8/ja';
import { q11Ja } from '../q11/ja';
import { qa022Ja } from '../qa022/ja';
import { r11Ja } from '../r11/ja';
import { textosP8 } from '../p8';
import { r17Ja } from '../r17';
import { r18Ja } from '../r18';
import { r19Ja } from '../r19';
import { trasladoJa } from '../traslado/ja';
import { p10Ja } from '../p10/ja';
import { p4vozJa } from '../p4voz/ja';
import { p4Ja } from '../p4/ja';
import { p5Ja } from '../p5/ja';
import { p11aJa } from '../p11a/ja';
import { p11dJa } from '../p11d/ja';
import { r20Ja } from '../r20/ja';
import { r21Ja } from '../r21/ja';
import { p11cJa } from '../p11c/ja';
import { p2Ja } from '../p2/ja';
import { p3Ja } from '../p3/ja';
import { p6Ja } from '../p6/ja';
import { p7Ja } from '../p7/ja';
import { p11bJa } from '../p11b/ja';
import { p11eJa } from '../p11e/ja';
import { reporteJa } from '../reporte/ja';
import { q5bJa } from '../q5b/ja';
import { telegramPantallaJa } from '../telegramPantalla/ja';
import { p12Ja } from '../p12/ja';

/**
 * Claves añadidas después de la traducción inicial (D47 en adelante), en este idioma. Se fusionan
 * sobre el diccionario principal al cargar (ver `i18n/index.ts`); lo que falte sale en inglés.
 * Las claves pendientes las lista `node scripts/i18n-faltantes.mjs`.
 */
const p8Ja = textosP8('ja');

export const jaExtra: TextosParciales = {
  clienteHttpUi: {
    regionIdioma: '国別の言語（Accept-Language）',
    regionPlaceholder: '国を選択…',
    respuesta: 'レスポンス',
  },
  tarjetaProyecto: {
    detalles: '詳細',
    compartir: '共有',
  },
  guiaVideo: {
    noDisponible: 'このバージョンではこの動画を利用できません。',
  },
  tareas: {
    repoEjecutaResumen: 'リポジトリ内のものはそのまま実行されます',
  },
  app: { lema: 'すぐに使えるローカル環境' },
  resumenGlobal: {
    cortoApagado: 'すべて停止中',
    cortoEncendidos: (n) => `${n} 件が稼働中`,
    cortoErrores: (n) => `${n} 件でエラー`,
    cortoCargando: '接続中…',
    cortoSinConexion: 'オフライン',
    irAServicios: 'サービスを開く',
    /** Texto largo de la pastilla (D54c): con un solo error nombra el servicio. */
    errorServicio: (nombre: string) => `${nombre}: エラー`,
    variosErrores: (n: number) => `${n} 件のサービスでエラー`,
    irAlServicio: 'サービスへ移動',
    problemasInicio: (n: number) => `ホームに ${n} 件の問題`,
  },
  acciones: {
    aumentar: '増やす',
    disminuir: '減らす',
    irA: (destino: string) => `${destino}へ移動`,
    elegirOpcion: '選択してください',
    ejemploPrefijo: '例:',
    copiarCompleto: '全文をコピー',
  },
  errores: {
    uacHuerfano:
      'Windows の許可ウィンドウが表示された場合は、キャンセルしてください。もう何も実行されません。',
    codigos: {
      'acme.fallo': 'Let’s Encrypt への要求を完了できませんでした。',
      'acme.dns_sin_verificar':
        'Let’s Encrypt はまだ TXT レコード「_acme-challenge」を確認できません。ドメインの DNS に作成したか確認し、数分後にもう一度お試しください。',
      'acme.pedido_caducado': 'Let’s Encrypt への要求は期限切れです。最初からやり直してください。',
      ...terminalRemotaJa.codigos,
      ...agendaJa.codigos,
      ...p7Ja.codigos,
      ...editoresJa.codigos,
      ...githubJa.codigos,
      ...p11dJa.codigos,
      ...r20Ja.codigos,
      ...r21Ja.codigos,
      ...piezasTerminalJa.codigos,
      ...instalacionesJa.codigos,
      ...exportarProyectoJa.codigos,
      ...p11cJa.codigos,
      'contenedores.compose_proyecto_ajeno':
        'このComposeプロジェクトと同じ名前のコンテナーが、別のフォルダーから起動されています。プロジェクトが混ざらないよう、何も変更しません。',
      'contenedores.compose_proveedor':
        'この Compose ファイルは provider を宣言しています。Compose がプロジェクトフォルダー内のプログラムをこのパソコンで実行してしまうため、起動も停止も行いません。',
      'contenedores.no_detenido':
        '削除できるのは停止中のコンテナーだけです。先に停止してください。',
      'contenedores.imagen_en_uso': 'このイメージはコンテナーが使用しているため、削除できません。',
      'contenedores.sin_archivo_compose':
        'このプロジェクトのフォルダーに compose.yaml も docker-compose.yml もありません。',
      'contenedores.sin_compose':
        '{motor} では Compose を利用できません。エンジンの Compose プラグインをインストールしてください（Docker Desktop には含まれています）。',
      'ia.uso_destino_existe':
        '同じ名前のファイルが既にあります（.csv を追加しました）。上書きしないよう別の名前を選んでください。',
      'ia.uso_no_guardado':
        'AI の使用履歴を保存できませんでした。ディスクの空き容量とデータフォルダーの権限を確認してください。',
      'ia.uso_sin_confirmar': 'AI の使用履歴を削除する前に確認してください。元に戻せません。',
      'herramientas.juego_invalido': 'スニペットのデータが無効です：{campo}。',
      'herramientas.juego_sin_runtime':
        '{lenguaje} がインストールされていません。「バージョン」からインストールしてください。',
      'herramientas.juego_ocupado': 'すでにスニペットを実行中です。',
      'herramientas.juego_no_lanza':
        'インタープリターを起動できませんでした。そのバージョンがまだインストールされているか確認してください。',
      'herramientas.voz_ruta_voz':
        '音声をインストールしたフォルダーのパスに、音声プログラムが扱えない文字（別の文字体系の文字など）が含まれています。アプリのデータフォルダーを、そのような文字のないパスに移してください。',
      'herramientas.transcripcion_ruta_modelo':
        'モデルをインストールしたフォルダーのパスに、文字起こしプログラムが扱えない文字（別の文字体系の文字など）が含まれています。アプリのデータフォルダーを、そのような文字のないパスに移してください。',
      'herramientas.motor_sin_confirmar': 'インストールする前にダウンロードの確認が必要です。',
      'herramientas.motor_desconocido':
        'そのパッケージはカタログにないか、インストールされていません。',
      'herramientas.motor_ocupado': 'すでにインストール中です。完了するまでお待ちください。',
      'herramientas.salida_invalida': 'このファイル形式では保存できません。',
      'herramientas.ocr_fallo': '画像の文字を読み取れませんでした。',
      'herramientas.ocr_ocupada': 'すでに読み取り中です。完了するまでお待ちください。',
      'herramientas.ocr_sin_motor': 'このウィンドウでは画像の読み取りは利用できません。',
      'herramientas.ocr_imagen_grande':
        '画像が大きすぎて読み取れません（{ancho}×{alto} px、上限 {maximo}）。',
      'herramientas.ocr_idioma': 'インストール済みの言語から1〜3つ選んでください。',
      'herramientas.ocr_idioma_no_instalado':
        '言語「{idioma}」はインストールされていません。読み取る前にインストールしてください。',
      'herramientas.ocr_plazo': '読み取りに {segundos} 秒以上かかったため、キャンセルしました。',
      'herramientas.ocr_cancelada': '読み取りをキャンセルしました。',
      'herramientas.ocr_opciones': '読み取りオプションが無効です。',
      'herramientas.voz_fallo': 'テキストを音声に変換できませんでした。',
      'herramientas.voz_ocupada': 'すでに変換中です。完了するまでお待ちください。',
      'herramientas.voz_sin_motor': '音声プログラムがインストールされていません。',
      'herramientas.voz_no_instalada': 'その音声はインストールされていません。',
      'herramientas.voz_texto_vacio': '聞きたいテキストを入力してください。',
      'herramientas.voz_texto_largo':
        'テキストが長すぎて一度に変換できません（最大 {maximo} 文字）。',
      'herramientas.voz_plazo': '変換に {segundos} 秒以上かかったため、キャンセルしました。',
      'herramientas.voz_cancelada': '変換をキャンセルしました。',
      'herramientas.transcripcion_fallo': '音声を文字起こしできませんでした。',
      'herramientas.transcripcion_ocupada': 'すでに文字起こし中です。完了するまでお待ちください。',
      'herramientas.transcripcion_sin_motor': '文字起こしプログラムがインストールされていません。',
      'herramientas.transcripcion_sin_modelo': '選択したモデルがインストールされていません。',
      'herramientas.transcripcion_formato':
        'この音声形式は文字起こしできません。対応形式：{formatos}。',
      'herramientas.transcripcion_archivo': 'その音声を読み込めませんでした。',
      'herramientas.transcripcion_grande': '音声が長すぎるか大きすぎます（上限 {maximo}）。',
      'herramientas.transcripcion_vacia': '音声が空か、話し声がありません。',
      'herramientas.transcripcion_plazo':
        '文字起こしに {segundos} 秒以上かかったため、キャンセルしました。',
      'herramientas.transcripcion_cancelada': '文字起こしをキャンセルしました。',
      'grabacion.config_invalida': '録画の設定が無効です。',
      'grabacion.sin_confirmar': '録画する内容を先に確認してください。',
      'grabacion.ocupada': 'すでに録画中です。',
      'grabacion.fuente_invalida':
        'その画面またはウィンドウは利用できなくなりました。一覧を更新してください。',
      'grabacion.area_invalida': '選択した領域が無効です。選び直してください。',
      'grabacion.no_disponible': 'このパソコンでは画面を録画できません。',
      'grabacion.permiso_denegado':
        'システムが画面の録画を許可していません。システム設定で許可してください。',
      'grabacion.sin_grabacion': '保存する録画がありません。',
      'grabacion.trozo_invalido': 'レコーダーが無効なデータを送信して停止しました。',
      'grabacion.escritura_fallo':
        '録画をディスクに書き込めませんでした。空き容量を確認してください。',
      'grabacion.destino_invalido': 'その場所には保存できません。',
      'grabacion.destino_existe': '同じ名前のファイルがすでにあります。上書きしません。',
      'herramientas.wsl_faltan_requisitos':
        'ディストリビューションに必要なプログラム（{faltan}）がありません。ガイドのコマンドでインストールし（Linux のパスワードを求められます）、もう一度お試しください。',
      'herramientas.wsl_instalacion_fallo':
        '公式インストーラーが正常に完了しませんでした（コード {codigo}）。お客様のファイルは変更されていません。インターネット接続を確認して、もう一度お試しください。',
      'herramientas.config_sin_confirmar':
        '続行する前に変更を確認してください。何も書き込まれていません。',
      'herramientas.tema_invalido':
        'Oh My Posh のテーマが無効か、ダウンロード後に変更されました。テーマをもう一度ダウンロードしてください。',
      'herramientas.path_respaldo_distinto':
        'バックアップは表示後に変更されたため、適用されませんでした。もう一度開いて確認してください。',
      'herramientas.path_respaldo_ajeno':
        'このバックアップは今回のセッションのものではないため、ワンクリックでは適用されません。提案として開き、通常の手順で保存してください。',
      'herramientas.path_invalido':
        'PATH の {entrada} 番目のエントリが無効です（{razon}）。何も保存していません。',
      'herramientas.path_largo':
        '結果の PATH は {longitud} 文字で、上限は {maximo} です。エントリを減らして再度お試しください。',
      'herramientas.path_cambiado':
        '編集中に PATH が変更されました（別のプログラムが変更）。再読み込みして変更をやり直してください。',
      'herramientas.path_sin_confirmar': 'PATH を変更する確認がありません。',
      'herramientas.path_sin_respaldo':
        '復元できるバックアップがないか、事前のバックアップを保存できませんでした。何も変更していません。',
      'herramientas.path_cancelado':
        '管理者権限の確認がキャンセルされました。システムの PATH は変更されていません。',
      'herramientas.path_no_guardado': 'PATH を保存できませんでした（{motivo}）。',
      'herramientas.descomprimir_invalido':
        'ファイルが破損しているか、有効な圧縮ファイルではありません。',
      'herramientas.descomprimir_necesita_7zip':
        'この形式（単体の .gz、.bz2、.xz、.cab、.iso など）はここでは開けません。ZIP、7z、RAR、tar.gz、tar.bz2、tar.xz は開けます。',
      'herramientas.descomprimir_formato':
        'この Windows では {formato} ファイルを安全に開けません。「tar」プログラムが対応していないか、内容を読み取れませんでした。別の形式を試すか、Windows を更新してください。',
      'herramientas.descomprimir_sin_confirmar': '展開の確認がありません。',
      'herramientas.descomprimir_peligroso':
        'アーカイブに危険なパスが含まれるか改ざんされています。何も展開していません（{nombre}）。',
      'herramientas.descomprimir_cifrado':
        'アーカイブはパスワード保護されており、このツールでは開けません。',
      'herramientas.descomprimir_metodo':
        'アーカイブはこのツールが対応していない圧縮方式を使っています。',
      'herramientas.descomprimir_demasiado':
        'アーカイブが安全上限（{limite}、最大 {maximo}）を超えています。ファイルを信頼できる場合は「詳細」で上げられます。',
      'herramientas.descomprimir_pisa':
        '既に存在し上書きされるファイルがあります（{cantidad}）: {lista}。上書きの確認がありません。',
      'herramientas.descomprimir_conflicto':
        'フォルダになる場所にファイルがあります（またはその逆）: {nombre}。',
      'herramientas.descomprimir_destino': '保存先フォルダが無効です（ファイルです）。',
      'herramientas.descomprimir_ocupado': '既に展開が進行中です。',
      ...p11aJa.errores,
      ...p11eJa.errores,
      'chat.argumento_invalido': '無効な引数: {campo}。',
      'chat.no_existe': 'その会話はもう存在しません。',
      'chat.no_guardado':
        'チャットの履歴を保存できませんでした。ディスクの空き容量とデータフォルダーの権限を確認してください。',
      'chat.mensaje_vacio': 'メッセージを入力するか、画像を添付してください。',
      'chat.mensaje_largo': 'メッセージが長すぎます（最大 {maximo} 文字）。',
      'chat.datos_sensibles':
        'メッセージにキーや機密情報が含まれているようです（{cantidad} 件）。送信前に削除するかどうか選んでください。',
      'chat.nube_sin_aceptar':
        '送信する前に、次のクラウドの注意事項に同意してください: {proveedores}。',
      'chat.sin_modelo':
        '利用できるローカルモデルがありません。AI › ローカルでインストールするか、クラウドのプロバイダーを選んでください。',
      'chat.sin_vision':
        'このモデルは画像に対応していません。画像に対応したモデルを選ぶか、画像を削除してください。',
      'chat.imagen_invalida': '画像が無効です。5 MB までの PNG、JPEG、WebP を使用してください。',
      'chat.imagen_grande': '画像のピクセル数が多すぎます（最大 {megapixeles} メガピクセル）。',
      'chat.demasiadas_imagenes': '1 件のメッセージに添付できる画像は最大 {maximo} 枚です。',
      'chat.reservado':
        'プロジェクトの保護のため、その情報はお伝えできません。WolfCore Dev の使い方なら喜んでご説明します。',
      'chat.nombre_archivo':
        'このコンピューターでは使えないファイル名があります。モデルにもっと簡単な名前を頼んでください。',
      'chat.fuera_de_normas':
        'この質問はチャットのルールの対象外です。WolfCore Dev についてのヘルプは Zen-Pas に聞いてください。',
      'chat.ocupado': 'この会話はすでに返信を待っています。',
      'chat.demasiadas': '処理中の返信が多すぎます。待つか、いずれかを停止してください。',
      'chat.sin_respuesta':
        'モデルから返信がありませんでした。もう一度試すか、別のモデルを選んでください。',
      'chat.combo_sin_opciones':
        'コンボ内に今使えるプロバイダーがありません（キーまたはモデルがありません）。',
      'voz.sin_via': '音声入力はオフです。AI › 音声でオンにしてください。',
      'voz.audio_invalido': '録音した音声が正しくありません。もう一度お試しください。',
      'voz.audio_largo': '音声が {segundos} 秒を超えています。',
      'voz.sin_texto': '音声から何も聞き取れませんでした。',
      'voz.formato_local':
        'ローカルの文字起こしはこの音声形式に対応していません。AI › 音声でプロバイダーを選んでください。',
      'voz.nube_sin_aceptar':
        '音声がこのパソコンの外に送られることを AI › 音声で承諾してください。',
      'voz.nube_sin_confirmar':
        '保存する前に、音声がパソコンの外に送られることへの同意にチェックを入れてください。',
      'voz.sin_modelo': 'AI › 音声で文字起こしモデルを入力してください。',
      'voz.proveedor_sin_audio': 'このプロバイダーは音声の文字起こしに対応していません。',
      'voz.argumento_invalido': '音声の設定に無効な値があります: {campo}。',
      'voz.ocupado': '別の音声入力を文字起こし中です。終わるまでお待ちください。',
      'voz.proveedor_sin_voz': 'そのプロバイダーは音声（テキスト読み上げ）を提供していません。',
      'voz.texto_invalido': '読み上げるテキストが正しくありません。',
      'voz.lectura_sin_proveedor': 'AI › 音声 でプロバイダーの音声が選ばれていません。',
      'voz.lectura_nube_sin_aceptar':
        'AI › 音声 で、テキストがこのパソコンの外に送られることに同意してください。',
      'voz.lectura_nube_sin_confirmar':
        '先に注意事項に同意してください。読み上げるテキストはこのパソコンの外に送られます。',
      'telegram.archivo_grande': 'Telegram のファイルが大きすぎます。',
      'telegram.pin_formato': 'PIN は 6〜12 桁の数字にしてください。',
      'telegram.pin_incorrecto': 'PIN が正しくありません。ロックまであと {restantes} 回です。',
      'telegram.pin_bloqueado':
        'PIN の誤りによりリモート操作がロックされています。{minutos} 分後に再試行するか、PIN をリセットしてください。',
      'telegram.pin_existe':
        'PIN はすでにあります。変更するには現在の PIN で「PIN を変更」を使ってください。',
      'telegram.sin_pin': 'まずセキュリティ（PIN）で PIN を作成してください。',
      'telegram.codigo_incorrecto': 'コードが正しくありません。あと {restantes} 回です。',
      'telegram.codigo_caducado':
        'コードの期限切れ、使用済み、または試行回数の上限です。新しいコードを要求してください。',
      'telegram.codigo_limite':
        '直近 1 時間にすでに 3 件のコードを要求しました。{minutos} 分お待ちください。',
      'telegram.codigo_requerido': '復旧用メールに送られたコードを入力してください。',
      'telegram.sin_correo': '復旧用メールが登録されていません。',
      'telegram.correo_envio':
        'メールを送信できませんでした。「メール」でプロバイダーを確認してください。',
      'telegram.seguridad_no_guardada':
        '試行をディスクに保存できませんでした。安全のため PIN は確認していません。データフォルダーの空き容量と権限を確認してください。',
      'telegram.autorizacion_requerida':
        '復旧用メールを変更または削除するには、現在の PIN か、そのメールに送られたコードを入力してください。',
      'chat.sin_confirmar': '続行する前に、ダイアログで操作を確認してください。',
      'chat.documento_tipo':
        'この種類のファイルは添付できません。PDF、DOCX、XLSX、テキスト、またはコードを使用してください。',
      'chat.documento_grande': 'ドキュメントが大きすぎます（最大 {maximo}）。',
      'chat.documento_invalido': 'ドキュメントが破損しているか、名前が示す種類ではありません。',
      'chat.documento_peligroso':
        'ドキュメントが改ざんされているようです（ZIP 爆弾または許可されていない内容）。開きませんでした。',
      'chat.documento_cifrado':
        'PDF はパスワードで保護されています。保護を解除してから、もう一度添付してください。',
      'chat.documento_complejo':
        'ドキュメントが大きすぎるか複雑すぎて読み取れません。一部だけでお試しください。',
      'chat.documento_vacio':
        'ドキュメントに読み取れるテキストがありません。スキャンの場合は、ツールの「画像からテキスト」をご利用ください。',
      'chat.documento_ocupado':
        '別のドキュメントの読み取りまたは変換が進行中です。しばらくお待ちください。',
      'chat.documento_caducado':
        'ドキュメントの準備が切れました。削除して、もう一度添付してください。',
      'chat.demasiados_documentos':
        'ドキュメントが多すぎます。1 件のメッセージにつき最大 {maximo} 件です。',
      'chat.documentos_sin_confirmar':
        'ドキュメントの内容が {proveedores} に送信されることを先に確認してください。',
      'telegram.token_invalido':
        'このテキストは Telegram のトークンに見えません。123456789:AAH… のような形式です（@BotFather が発行します）。',
      'telegram.token_rechazado':
        'Telegram はこのトークンを受け付けません。全体をコピーしたか確認するか、@BotFather に新しいトークンを依頼してください。',
      'telegram.sin_chat':
        '先にチャットをリンクしてください：ボットに /start を送り、ここで承認します。',
      'telegram.sin_token': '先にボットのトークンを保存してください。',
      'telegram.sin_red': 'Telegram に接続できませんでした。インターネット接続を確認してください。',
      'telegram.plazo': 'Telegram が時間内に応答しませんでした。もう一度お試しください。',
      'telegram.respuesta_rara': 'Telegram が予期しない応答を返しました（コード {estado}）。',
      'telegram.limite': 'Telegram は続行する前に {segundos} 秒待つよう求めています。',
      'telegram.conflicto':
        '別のプログラムがこのボットのメッセージを読み取っています（または Webhook が有効です）。WolfCore Dev 専用のボットを使ってください。',
      'telegram.sin_confirmar': '続行する前に、ダイアログで操作を確認してください。',
      'telegram.chat_no_pendiente':
        'そのチャットは保留リストにありません。もう一度ボットに /start を送ってもらってください。',
      'telegram.ya_vinculado':
        'すでにチャットが連携されています。別のチャットを承認する前に連携を解除してください。',
      'telegram.argumento_invalido': '無効な引数: {campo}。',
      'wsl.sin_confirmar': '続行する前に、ダイアログで操作を確認してください。',
      'wsl.virtualizacion_apagada':
        'このコンピューターのファームウェア（BIOS/UEFI）で仮想化が無効になっています。そこで有効にしてから、もう一度お試しください。',
      'wsl.ocupado': 'WSL のインストールがすでに進行中です。',
      'wsl.reinicio_fallo':
        '再起動の予約も取り消しもできませんでした。予約されていなかった場合は、取り消すものはありません。',
      'edicion.sin_confirmar': '続行する前に、ダイアログで操作を確認してください。',
      'edicion.sin_entender':
        'Windows がライセンス認証されない状態になることを確認するチェックボックスをオンにしてください。',
      'edicion.no_es_home':
        'この Windows はもう Home エディションとして表示されないため、何も変更していません。',
      'edicion.no_leida': 'Windows のエディションを読み取れなかったため、何も変更していません。',
      'edicion.ocupado': 'エディションに関する操作がすでに進行中です。',
      'red.red_cambio':
        '検索中にネットワークが変わったため、停止しました。もう一度検索してください。',
      'proyectos.paso_generar_no_omitible':
        '公式コマンドでプロジェクトを作成する手順はスキップできません。',
      'proyectos.sin_venv':
        '.venv 仮想環境がありません。先に「仮想環境を作成」を実行してください。',
      'ia.reglas_bloque_alterado':
        'WolfCore Dev のブロック（マーカーの間）はここから変更・削除・追加できません。外側だけを編集してください。',
      'ia.reglas_secreto':
        '新しいテキストにキーや秘密情報が含まれているようです。保存しません。これらのファイルは通常リポジトリに公開されます。',
      'ia.plantillas_grande':
        'ファイルが {maximo} KB を超えています。テンプレートファイルではないようなので、何もインポートしていません。',
      'ia.plantillas_clave':
        'ファイルにキーのフィールド（「{campo}」）があります。安全のため何もインポートしていません。テンプレートにキーは含まれません。',
      'ia.plantillas_url':
        '「{nombre}」のアドレスが安全な http(s) ではないか、その種類の公式アドレスではありません。何もインポートしていません。',
      'ia.plantillas_nombre_repetido':
        '名前「{nombre}」が 2 回出てきます。インポートするには変更してください。',
      'ia.plantillas_nombre_existe':
        '「{nombre}」という名前のプロバイダーがすでにあります。インポートするには別の名前を付けてください。',
      'ia.plantillas_invalidas':
        'テンプレートファイルが無効か、不要なもの（キー、安全でないアドレス、余分な項目）を含んでいます。何もインポートされませんでした。',
      'ia.plantillas_sin_confirmar':
        'プロバイダーのテンプレートをインポートすることを確認してください。',
      'conversor.rango_invalido':
        '指定したページが正しくありません。文書内の番号を 1-3, 5 のように指定してください。',
      'conversor.pocos_pdf': '結合には 2～50 個の PDF が必要です。',
      'herramientas.fuente_no_es_tuya':
        'このフォントはユーザー用にインストールされていません。削除できるのはユーザーのフォントだけです。',
      'plantillas.sin_archivos':
        '保存できるファイルがありません。すべて除外されました（例: .env、vendor、node_modules）。',
      'herramientas.politica_directiva':
        'PowerShell の実行ポリシーは組織のポリシーで設定されているため、ここでは変更できません。',
      'herramientas.fuente_fallo':
        'フォントをインストールできませんでした。インターネット接続を確認して、もう一度お試しください。',
      'doctor.puerto_huerfano':
        '{servicio} のポート {puerto} を、残っていた WolfCore Dev のプロセス ({proceso}) が使っています。',
      'doctor.puerto_mismo':
        '{servicio} は WolfCore Dev の外ですでに起動しています（{programa}）。そのまま使うか、閉じて WolfCore Dev に管理させてください。',
      'respaldo_nube.carpeta_invalida':
        'このフォルダーは使用できません。存在する通常のフォルダーを選んでください（リンク、ドライブのルート、WolfCore Dev のデータフォルダーは不可）。',
      'respaldo_nube.no_escribe':
        '選択したフォルダーに書き込めませんでした。フォルダーが存在し、書き込み権限があるか確認してください。',
      'respaldo_nube.verificacion':
        'バックアップが検証に失敗したため、保存されませんでした。以前のコピーは削除されていません。',
      'respaldo_nube.archivo_invalido':
        'このファイルは WolfCore Dev のバックアップではありません。',
      'copias.sin_destino': 'バックアップの保存先を選んでください。',
      'copias.en_curso': 'バックアップを実行中です。終わるまでお待ちください。',
      'copias.fallo': 'バックアップを作成できませんでした。',
      'copias.nada_que_copiar': '選択した内容ではバックアップする対象がありません。',
      'copias.nada_que_restaurar': '復元する対象を選んでください。',
      'copias.proyecto_sin_carpeta': 'プロジェクトのフォルダーが存在しません。',
      'copias.demasiado_grande': 'バックアップが大きすぎます (上限 {maximo} GB)。',
      'copias.no_escribe':
        'バックアップのフォルダーに書き込めませんでした。存在するか、書き込み権限があるか確認してください。',
      'copias.verificacion': 'バックアップが検証に失敗したため、保存されませんでした。',
      'copias.no_encontrada': 'そのバックアップは保存先にありません。',
      'copias.copia_danada':
        'バックアップが破損しているか変更されています。何も復元されていません。',
      'copias.contrasena_requerida': 'バックアップのパスワードを入力してください。',
      'copias.contrasena_incorrecta': 'パスワードが正しくありません。何も復元されていません。',
      'copias.contrasena_debil': 'パスワードは {minimo} 文字以上にしてください。',
      'copias.clave_ilegible':
        '保存されたバックアップの鍵を読み取れませんでした。もう一度入力してください。',
      'copias.sin_cifrado_sistema':
        'このコンピューターでは暗号化した鍵を保存できません (システムの暗号化が利用できません)。',
      'copias.confirmacion': '続けるには復元を確認してください。',
      'copias.no_preparada': '復元するにはバックアップをもう一度開いてください。',
      'copias.sin_carpeta': '復元先のフォルダーを選んでください。',
      'copias.destino_existe':
        '同じ名前のフォルダーまたはファイルが既に存在します。何も書き込まれていません。',
      'copias.instancia_apagada':
        'データベースを使うには WolfCore Dev のインスタンス {instancia} を起動してください。',
      'copias.instancia_incompatible':
        'データベースのエンジンがインスタンス {instancia} と異なります。',
      'copias.s3_invalido': 'S3 ストレージの「{campo}」が無効です。',
      'copias.s3_sin_https':
        'S3 のエンドポイントは HTTPS を使う必要があります (127.0.0.1 と [::1] のみ例外)。',
      'copias.s3_sin_claves': 'S3 のアクセスキーまたはシークレットキーがありません。',
      'copias.s3_credenciales': 'ストレージがアクセスキーを拒否しました。',
      'copias.s3_no_existe': 'そのストレージにバケットが存在しません。',
      'copias.s3_red':
        'S3 ストレージに接続できませんでした。エンドポイントとネットワークを確認してください。',
      'copias.s3_respuesta': 'S3 ストレージがエラーを返しました ({estado})。',
      'copias.sin_cifrar':
        'バックアップを暗号化する設定なのに、このバックアップは暗号化されていません: 出所を確認できません。',
      'copias.nombre_no_coincide':
        'バックアップが名前と一致しません (日付、コンピューター、種類が異なります)。何も復元されていません。',
      'wsl.no_disponible': 'このコンピューターでは WSL を利用できません。',
      'wsl.distro_invalida': 'そのディストリビューションは存在しないか、開けません。',
      'herramientas.ohmyposh_no_instalado':
        'Oh My Posh がインストールされていません。先にインストールしてください。',
      'herramientas.ohmyposh_alterado':
        'Oh My Posh プログラムがインストール後に変更されたため、プロファイルには書き込みません。もう一度インストールしてください。',
      'herramientas.mejora_sin_gpu':
        'Vulkan 対応の GPU が見つかりません。従来の方法を使用します（AI ではありません）。',
      'herramientas.redimension_medida': 'リサイズのサイズ指定が正しくありません。',
      'herramientas.redimension_salida':
        '結果（{ancho}×{alto} px）が安全な上限（{maximo}）を超えます。',
      'herramientas.svg_invalido': 'SVG に保存できない要素が含まれています。',
      'herramientas.mejora_entrada_grande':
        '画像（{ancho}×{alto} px）はこの倍率で高画質化するには大きすぎます。結果が {maximo} を超えます。',
      'herramientas.mejora_no_instalada': 'AI 高画質化プログラムがインストールされていません。',
      'herramientas.mejora_fallo': '高画質化プログラムが画像を処理できませんでした。',
      'herramientas.mejora_plazo':
        '高画質化に {segundos} 秒以上かかったため、キャンセルされました。',
      'herramientas.mejora_cancelada': '高画質化をキャンセルしました。',
      'herramientas.mejora_ocupada': '高画質化がすでに実行中です。終了するまでお待ちください。',
      'bd.diagrama_invalido': '図を保存できませんでした。内容が無効です。',
      'ia.combo_cambio':
        'プレビュー後に .env が変更されました。コンボを適用する前にもう一度プレビューをご確認ください。',
      'ia.combo_quita_clave':
        '.env の AI ブロックには保存済みのキーが含まれています。コンボを適用するとそのキーが削除されます。削除してよいか、別途ご確認ください。',
      'ia.reglas_sin_confirmar': 'ルールをプロジェクトのファイルに書き込むことを確認してください。',
      'ia.reglas_cambio':
        'プレビュー後にファイルが変更されました。書き込む前にもう一度プレビューをご確認ください。',
      'ia.reglas_marcas_rotas':
        'ファイル内の WolfCore Dev のマーカーが不完全または重複しています。手動で修正してください。何も変更していません。',
      'ia.reglas_demasiado_grande': 'ファイルが大きすぎます（1 MiB 超）。変更していません。',
      'ia.combo_invalido':
        'コンボが無効です。名前、プロバイダー、モデル、エージェント、予備をご確認ください。',
      'ia.combo_no_existe': 'コンボは既に存在しません。',
      'lobo.pregunta_invalida': '800 文字以内で質問を入力してください。',
      'lobo.datos_sensibles':
        '質問にキーまたはシークレットが含まれているようです。何も送信されませんでした。',
      'lobo.nube_sin_confirmar':
        'クラウドプロバイダーを使うには、先に注意事項を承諾してください。質問はこのコンピューターの外に送信されます。',
      'lobo.sin_modelo_local':
        '利用できるローカルの Ollama モデルがありません。Ollama を起動してモデルをインストールするか、クラウドプロバイダーを選択してください。',
      'lobo.sin_respuesta': 'アシスタントから応答がありませんでした。もう一度お試しください。',
      'lobo.demasiadas': 'Zen-Pas は既に質問を処理中です。完了を待つか、キャンセルしてください。',
      'lobo.argumento_invalido': '無効な値です（{campo}）。',
      'ia.combo_sin_confirmar':
        'コンボをプロジェクトの .env ファイルに適用することを確認してください。',
      'ia.combo_datos_sensibles':
        'テキストにキーまたは機密情報が含まれているようです。プロバイダーには何も送信していません。',
      'actualizador.sin_clave':
        'アップデートは無効です。このバージョンには公開鍵が設定されていません。',
      'actualizador.firma_invalida':
        '新しいバージョンの署名を確認できませんでした（存在しない、一致しない、または別の鍵のものです）。何もダウンロードもインストールもされていません。',
      'actualizador.url_no_permitida':
        '新しいバージョンが GitHub 以外のダウンロードを指しています。拒否され、何もインストールされませんでした。',
      'doctor.copia_aislada_antigua':
        'WolfCore Dev のデータの分離されたコピーがあります（MSIX パッケージ内で実行したときのもの）。実際のフォルダーではなく、古いデータが含まれている可能性があります。確認し、不要なら手動で削除してください。',
      'asistentes.cli_inactiva':
        '{asistente} を接続するには wolf コマンドが必要です。設定から PATH に追加して、もう一度お試しください。',
      'cli.mcp_apagado':
        'WolfCore Dev の MCP サーバーはオフです。「設定 › MCP サーバー」でオンにして、もう一度お試しください。',
      'actualizador.sin_actualizacion':
        'この操作に対応する準備済みの更新はありません。もう一度更新を確認してください。',
      'actualizador.version_invalida': '指定されたバージョンは無効です。',
      'actualizador.integridad':
        'ダウンロードが公開されたチェックサム（sha512）と一致しません。破棄され、何もインストールされませんでした。',
      'actualizador.sin_red':
        '更新の確認またはダウンロードのために GitHub に接続できませんでした。接続を確認してください。',
      'actualizador.respaldo':
        '更新前のバックアップを作成できなかったため、何もインストールされませんでした。空き容量を確保して、もう一度お試しください。',
      'actualizador.fallo': '更新を完了できませんでした。後でもう一度お試しください。',
      'doctor.entorno_virtualizado':
        'WolfCore Dev は分離されたコピー（MSIX パッケージ）の中で実行されています。たとえば別のアプリのターミナルから起動した場合です。データは実際のフォルダーではなく、分離されたコピーに保存されます。いったん閉じて、スタート メニューから開いてください。',
      'php.parche_rama_en_cambio':
        'PHP {rama} は現在バージョンを切り替えています。完了するまでお待ちのうえ、もう一度お試しください。',
      'php.parche_procesos_ilegibles':
        'PHP のプロセスが動作中かどうかを確認できませんでした。何も変更していません。',
      'php.parche_espacio_ilegible':
        'ディスクの空き容量を確認できませんでした。更新は準備していません。',
      'php.parche_destino_invalido':
        'PHP の更新用フォルダーが正しくありません。何もインストールしていません。',
      'php.parche_sin_novedad': 'PHP {rama} はすでに利用可能な最新のパッチです。',
      'php.parche_no_arranca':
        '新しい PHP {rama} のパッチは php.ini では起動しません。破棄し、すべて元のままです。',
      'php.parche_sin_espacio':
        'PHP の更新を準備するための空き容量が足りません。約 {necesarios} MB が必要ですが、残りは {libres} MB です。',
      'php.parche_sin_confirmar': 'PHP の切り替えが確認されていません。何も変更していません。',
      'php.parche_no_preparado':
        'PHP {rama} 用に準備されたパッチはまだありません。先に準備してください。',
      'php.parche_sin_anterior': 'PHP {rama} には戻れる以前のバージョンが保存されていません。',
      'php.parche_en_uso':
        'PHP {rama} のプロセスがまだ実行中です（たとえばプロジェクトのもの）。終了してからもう一度お試しください。何も変更していません。',
      'php.parche_revertido':
        'PHP {rama} の切り替えを完了できませんでした。すべて元に戻し、以前のバージョンが引き続き動作しています。',
      'php.parche_no_revertido':
        'PHP {rama} の切り替えを完了できず、完全に元に戻すこともできませんでした。サービスと PHP のログをご確認ください。',
      'bd.vector_sin_bases': 'データベースを 1 つ以上選択してください。',
      'bd.vector_demasiadas': '1 回の操作に含まれるデータベースが多すぎます。',
      'bd.vector_ocupado': '別の pgvector 操作が実行中です。終了するまでお待ちください。',
      'bd.vector_confirmacion': '操作を確認して続行してください。',
      'bd.vector_no_instalado':
        'pgvector がインストールされていません。「データベース」の「pgvector をインストール」を使用してください。',
      'asistentes.no_existe': 'このアシスタントには対応していません。',
      'asistentes.no_instalado': '{asistente} はインストールされていません。',
      'asistentes.no_compatible': '{asistente} はまだ接続できません。',
      'asistentes.enlace_rechazado':
        '{archivo} はリンク（シンボリックリンクまたはジャンクション）のため、変更しませんでした。',
      'asistentes.vista_desfasada':
        'プレビューの後にファイルが変更されました。プレビューをもう一度ご確認ください。',
      'asistentes.sin_carpeta': '{asistente} の設定フォルダーがありません。',
      'asistentes.entrada_no_editable':
        '{archivo} の wolfcore エントリーは、安全に編集できない形式です。お手数ですが、手動で編集してください。',
      'discos.sin_lectura': 'ディスクの健全性を読み取れませんでした。もう一度お試しください。',
      'discos.sin_eventos': 'ディスクのイベントを読み取れませんでした。',
      'discos.admin_cancelado': '管理者の許可が取り消されました。何も読み取っていません。',
      'discos.admin_tiempo': '管理者の許可が時間内に応答されませんでした。何も読み取っていません。',
      'discos.admin_fallo': '管理者権限でディスクの健全性を読み取れませんでした。',
      'doctor.disco_atencion': 'ディスク {modelo} に注意が必要です。',
      'doctor.disco_critico':
        'ディスク {modelo} は危険な状態です。できるだけ早くバックアップを取ってください。',
      'servicios.no_encendio':
        '{nombre} を起動できませんでした。サービスとそのログを確認してください。',
      'tuneles.binario_alterado':
        'インストール済みの {nombre} のファイルは、インストール時に検証したものと異なるため、使用されません。「サービス」から再インストールしてください。',
      'tuneles.sitio_no_confiable': p12Ja.codigos['tuneles.sitio_no_confiable'],
      'clientehttp.peticion_invalida': 'リクエストのデータが無効です: {campo}。',
      'clientehttp.variable_sin_definir': '変数「{nombre}」は、現在の環境で定義されていません。',
      'clientehttp.secreto_faltante':
        '保存されたシークレット値がありません。もう一度入力して、リクエストまたは環境を保存してください。',
      'clientehttp.secreto_no_guardado':
        'シークレット値を保存できませんでした。改行を含めることや 16 KB を超えることはできず、システムの暗号化が利用可能である必要があります。',
      'clientehttp.url_invalida': 'URL が無効です。',
      'clientehttp.url_con_credenciales':
        'URL にユーザー名やパスワードを含めることはできません。認証タブを使用してください。',
      'clientehttp.protocolo': 'http:// と https:// の URL のみ使用できます。',
      'clientehttp.cabecera_invalida': 'ヘッダー「{nombre}」が無効です。',
      'clientehttp.cuerpo_grande': 'リクエスト本文が 1 MB を超えています。',
      'clientehttp.plazo': 'リクエストが {segundos} 秒のタイムアウトを超えました。',
      'clientehttp.cancelado': 'リクエストをキャンセルしました。',
      'clientehttp.sin_conexion':
        '接続できませんでした（{motivo}）。アドレスとポートを確認し、サーバーが起動していることを確かめてください。',
      'clientehttp.certificado': 'サーバー証明書を検証できませんでした（{motivo}）。',
      'clientehttp.demasiadas_redirecciones': 'リダイレクトが {max} 回を超えて連続しています。',
      'clientehttp.curl_invalido': 'このテキストは有効な curl コマンドではありません。',
      'clientehttp.curl_grande': 'curl のテキストが大きすぎます（最大 64 KB）。',
      'clientehttp.no_existe': 'この項目はもう存在しません。',
      'clientehttp.limite': '保存できる項目数の上限に達しました。',
      'ejemplohttp.no_arranca': 'サンプルサーバーを起動できませんでした。',
      'laboratoriogit.sin_git': 'このコンピューターには Git がインストールされていません。',
      'laboratoriogit.orden_invalida': 'そのコマンドはラボの一覧にありません。',
      'laboratoriogit.nombre_invalido':
        '名前に使用できるのは、英字、数字、ハイフン、アンダースコアのみです（30 文字まで）。',
      'laboratoriogit.mensaje_invalido':
        'メッセージは 1 行で、200 文字以内にし、「-」で始めないでください。',
      'laboratoriogit.archivo_invalido': 'そのファイルは練習用ファイルではありません。',
      'laboratoriogit.contenido_invalido': '内容は 2000 文字以内のテキストにしてください。',
      'laboratoriogit.ruta_insegura':
        'ラボのフォルダーが想定されたものではないため、操作しません。',
      'laboratoriogit.fallo_sistema':
        'システムがラボのフォルダーの準備または使用を許可しませんでした。「ラボをリセット」をお試しください。',
      'buscar.ruta_vetada': 'そのフォルダーには WolfCore Dev のデータがあるため、検索されません。',
      'buscar.resultado_caducado': 'その結果はもう利用できません。もう一度検索してください。',
      'buscar.resultado_invalido': 'その結果を開けません。',
      'diff.raiz_invalida': '存在し、リンクではない 2 つのフォルダーを選択してください。',
      'diff.ruta_vetada': 'そのフォルダーには WolfCore Dev のデータがあるため、比較されません。',
      'diff.cancelado': '比較をキャンセルしました。',
      'diff.plazo': '比較に {segundos} 秒を超える時間がかかったため、キャンセルしました。',
      'diff.memoria': '比較に必要なメモリが多すぎる（{maximo} 超）ため、キャンセルしました。',
      'diff.ocupado': '比較がすでに実行中です。キャンセルするか、終わるまでお待ちください。',
      'diff.caducado': 'その比較はもう利用できません。もう一度比較してください。',
      'diff.archivo_invalido': 'そのファイルはもう比較できません。変更されたか、なくなっています。',
      'diff.fallo': '比較に失敗しました。',
      'red.sin_confirmar': '続行する前に、ダイアログで操作を確認してください。',
      'red.rango_no_permitido':
        '探索できるのは、最大 254 台のプライベートネットワーク（10.x、172.16 から 172.31、192.168.x）のみです。',
      'red.sin_adaptador': '探索できる使用中のネットワークがありません。',
      'red.red_publica': 'パブリックネットワークでは、他の機器を探索しません。',
      'red.perfil_desconocido':
        'ネットワークがプライベートかパブリックかを確認できなかったため、他の機器は探索しません。',
      'red.ocupado': 'マイネットワークの別の操作がすでに実行中です。完了するまでお待ちください。',
      'red.equipo_no_valido': 'ローカルネットワークのプライベート IPv4 アドレスのみ使用できます。',
      'red.equipo_desconocido':
        'その機器は一覧にありません。ネットワークをもう一度読み取ってください。',
      'red.mac_invalida': 'MACアドレスが正しくありません。',
      'red.alias_invalido': 'その機器名は使えません。',
      'red.conocidos_llenos': '保存した機器が多すぎます。',
      'red.recurso_no_valido': 'そのリソースは、機器の一覧にありません。',
      'red.carpeta_no_valida': 'その共有フォルダーは、ここから削除できません。',
      'red.lectura_fallo': 'このコンピューターのネットワークを読み取れませんでした。',
      'red.quitar_fallo': 'フォルダーの共有を停止できませんでした。',
      'red.velocidad_fallo': '速度を測定できませんでした。接続を確認してください。',
      'red.ip_publica_fallo': 'パブリック IP を取得できませんでした。接続を確認してください。',
      'compartir.confirmacion_requerida':
        'インターネットでの共有は、WolfCore Dev のウィンドウで確認する必要があります。',
      'compartir.topes_invalidos':
        '上限が無効です。1 ファイルの上限は 1～4096 MB、合計は 1～16384 MB で、1 ファイルの上限は合計を超えられません。',
      'compartir.ftp_sin_red':
        'このコンピューターはローカル ネットワークに接続されていないため、FTP で共有する相手がいません。',
      'compartir.ftp_sin_puerto':
        '共有用 FTP の空きポートがありません（2122–2141）。使用中のプログラムを閉じてください。',
      'contenedores.sin_maquina':
        'Podman のマシンがありません。まず「コンテナー」で作成してください。',
      'contenedores.maquina_existe':
        'Podman にはすでにマシンがあります。別のマシンは作成しません。',
      'contenedores.maquina_ocupada': 'Podman マシンの操作がすでに実行中です。',
      'contenedores.maquina_fallo':
        'Podman はマシンの操作を完了できませんでした(コード {codigo})。表示された Podman のメッセージを確認してください。',
      'contenedores.maquina_plazo': 'Podman マシンの操作に時間がかかりすぎたため中止しました。',
      'contenedores.maquina_cancelada': 'Podman マシンの操作をキャンセルしました。',
      'compartir.ftp_subir_archivo':
        'アップロードを許可するには、ファイルではなくフォルダーを共有してください。',
      'compartir.destino_sitio':
        'サイトやプロジェクトのフォルダー（およびその中）はファイルの受け取りに使えません。別のフォルダーを選んでください。',
      'ia.ollama_ajeno':
        'モデルをダウンロード・削除するには WolfCore Dev の Ollama を起動してください。この Ollama は別のプログラムが管理しています。',
      'compartir.ocupado': 'すでに何かを共有中です。先に共有を停止してください。',
      'compartir.ruta_invalida': '存在するフォルダーまたはファイルを選択してください。',
      'compartir.duracion_invalida': '15 分、1 時間、24 時間、7 日のいずれかを選択してください。',
      'compartir.proveedor_invalido':
        'そのトンネルには対応していません。Cloudflare または ngrok を使用してください。',
      'compartir.raiz_unidad':
        'ドライブのルートは共有されません。その中のフォルダーを選択してください。',
      'compartir.carpeta_usuario':
        '個人フォルダー全体（またはそれを含むフォルダー）は共有されません。サブフォルダーを選択してください。',
      'compartir.carpeta_datos': 'WolfCore Dev のデータフォルダーは共有されません。',
      'compartir.sitio_datos_reales':
        '実データを持つサイト（またはその中のもの）は共有されません。',
      'compartir.carpeta_secretos':
        'そのフォルダーには鍵（.ssh、.aws、.git など）があるため、共有されません。',
      'compartir.carpeta_sistema': 'システムフォルダーは共有されません。',
      'compartir.archivo_sensible':
        'そのファイルはシークレットや実データを含んでいる可能性があるため、共有されません。',
      'compartir.carpeta_perfil':
        'ユーザーのプログラムのデータ（AppData、.claude、.config など）は共有されません。',
      'compartir.archivo_grande':
        'そのファイルは大きすぎて確認できず、メディアファイルでもパッケージでもないため、共有されません。',
      'compartir.tunel_sin_url':
        'トンネルが {segundos} 秒以内にアドレスを返しませんでした。もう一度お試しください。',
      'compartir.tunel_cerrado': 'トンネルは、開き終わる前に閉じました。',
      'compartir.fallo': '共有できませんでした。',
      'inspector.puerto_invalido':
        '{min}〜65535 のポートを選ぶか、空欄にして空いているポートを使ってください。',
      'inspector.puerto_ocupado':
        'ポート {puerto} は使用中です。別のポートを選ぶか、空欄にしてください。',
      'inspector.inactivo': 'インスペクターは待ち受けていません。先に「開始」を押してください。',
      'inspector.peticion_no_existe':
        'そのリクエストはもうありません。消去されたか、メモリ上限で削除されました。',
      'inspector.respuesta_invalida':
        '応答が無効です（{campo}）。ステータス（200〜599）、ヘッダー、本文（64 KB まで）を確認してください。',
      'inspector.metodo_no_reenviable': '{metodo} メソッドは再送できません。',
      'inspector.cuerpo_no_reenviable':
        '本文が切り詰められているかバイナリのため、そのまま再送できません。',
      'inspector.confirmacion_requerida':
        'インスペクターをインターネットに公開するにはウィンドウでの確認が必要です。何も開いていません。',
      'inspector.secreto_invalido': 'Webhook のシークレットを貼り付けてください（1〜1024 文字）。',
      'inspector.fallo': 'インスペクターの操作を完了できませんでした。',
      'disco.raiz_invalida': '存在して読み取れるフォルダーまたはドライブを選択してください。',
      'disco.cancelado': '分析をキャンセルしました。',
      'info.ruta_invalida': 'パスが無効です。絶対パスで、かつローカルのパスを指定してください。',
      'info.no_existe': 'ファイルまたはフォルダが存在しません。',
      'info.sin_ruta':
        'この項目はディスク上のファイルではありません（たとえば、添付ファイルや zip の中身）。先にフォルダーに保存してください。',
      'info.enlace': 'リンクです。代わりにリンク先のファイルまたはフォルダを選択してください。',
      'info.hash_grande': 'ファイルが {maximo} MB を超えているため、ハッシュは計算しません。',
      'disco.plazo': '分析に {minutos} 分を超える時間がかかったため、キャンセルしました。',
      'disco.memoria': '分析に必要なメモリが多すぎます（{maximo} 超）。',
      'disco.ocupado': '分析がすでに実行中です。キャンセルするか、終わるまでお待ちください。',
      'disco.caducado': 'その分析はもう利用できません。もう一度分析してください。',
      'disco.entrada_invalida':
        'そのフォルダーはもう存在しないか、変更されています。もう一度分析してください。',
      'disco.fallo': '分析に失敗しました。',
      'reverb.no_laravel': 'Reverb は Laravel プロジェクトでのみ利用できます。',
      'reverb.no_confiado': p12Ja.codigos['reverb.no_confiado'],
      'reverb.sin_paquete':
        'laravel/reverb パッケージがありません。composer require laravel/reverb でインストールしてください。',
      'reverb.sin_confirmar': 'Reverb を有効にすることを確認してください。',
      'reverb.sin_activar': '先にプロジェクトで Reverb を有効にしてください。',
      'env.meilisearch_no_disponible':
        'Meilisearch がインストールされていません。サービスからインストールしてください。',
      'env.redis_no_disponible':
        'Redis がインストールされていません。サービスからインストールしてください。',
      'bd.lentas_confirmar':
        'スロークエリログの変更はサーバー全体に影響するため、確認が必要です。何も変更していません。',
      'bd.lentas_umbral_invalido': '時間は 0.1 秒から 60 秒の間で指定してください。',
      'bd.lentas_motor_no_soportado':
        'スロークエリを変更できるのは、WolfCore Dev が管理する MySQL、MariaDB、PostgreSQL のみです。',
      'bd.lentas_literal_no_permitido':
        'SQL は値付きでは表示されません。データベースに実データがあるか、クエリを既知のデータベースに結び付けられません。',
      'bd.lentas_entrada_no_existe':
        'そのクエリはもうログにありません。もう一度読み込んでください。',
      'bd.lentas_fallo':
        'スロークエリログを読み取れないか、変更できませんでした。サーバーが起動していることを確認してください。',
      'bd.registro_confirmar':
        'クエリログはサーバー全体に影響するため、確認が必要です。何も変更していません。',
      'bd.registro_motor_no_soportado': 'クエリログは MySQL、MariaDB、PostgreSQL 用です。',
      'bd.registro_no_gestionada':
        'WolfCore Dev が管理するサーバーでのみ使えます。外部のサーバーでは別のプログラムの設定を変えてしまいます。',
      'bd.registro_minutos_invalidos': '自動停止は {min}〜{max} 分の範囲で指定してください。',
      'bd.registro_fallo':
        'クエリログを読み取れないか変更できませんでした。サーバーが起動しているか確認してください。',
      'bd.explorador_motor_no_soportado':
        'データエクスプローラーは MySQL、MariaDB、PostgreSQL に対応しています。',
      'bd.explorador_base_no_existe': 'そのサーバーにデータベースが存在しません。',
      'bd.explorador_tabla_no_valida': '参照するテーブルを選んでください。',
      'bd.explorador_tabla_no_existe': 'そのデータベースにテーブルが存在しません。',
      'bd.explorador_filtro_no_valido': 'フィルターまたは並び順が正しくありません。',
      'bd.explorador_sql_vacio': 'クエリを入力してください。',
      'bd.explorador_una_sentencia': '書き込みは1回につき1文だけ実行してください。',
      'bd.explorador_solo_lectura':
        '読み取りモードではクエリ（SELECT、WITH、SHOW、DESCRIBE、EXPLAIN、TABLE、VALUES）のみ使えます。データを変更するには書き込みモードを使ってください。',
      'bd.lector_no_disponible':
        '読み取りモードを開けません：読み取り専用ユーザーを利用できません。',
      'bd.pgadmin_no_disponible': 'ここから pgAdmin を開けません。',
      'bd.pgadmin_no_reparado':
        'pgAdmin を修復できませんでした。開いている場合は閉じてから、もう一度お試しください。',
      'bd.pgadmin_clave_perdida':
        'pgAdmin のパスワードが失われました。「pgAdmin をリセット」で最初からやり直してください。',
      'bd.pgadmin_restablecer_innecesario':
        'pgAdmin はパスワードを紛失したときのみ再設定できます。',
      'herramienta.dbeaver_no_disponible': 'ここから DBeaver を開けません。',
      'bd.esquema_base_no_existe': 'そのサーバーにデータベースが存在しません。',
      'bd.esquema_motor_no_soportado': 'スキーマビューアーは MySQL、MariaDB、PostgreSQL 用です。',
      'bd.esquema_lectura_fallo':
        'データベースのスキーマを読み取れませんでした。サーバーが起動していることを確認してください。',
      'captura.atajo_invalido':
        'そのショートカットは無効です。Ctrl、Alt、Shift、Super のいずれかを、英字、数字、F キーと組み合わせてください。',
      'captura.atajo_no_permitido':
        'そのショートカットは使用できません。Ctrl または Super を別の修飾キーと組み合わせてください（Shift なしの Ctrl+Alt は AltGr となり @ の入力に支障が出ます）。Ctrl+C や Alt+F4 などの一般的なショートカットは避けてください。',
      'captura.atajo_ocupado': 'ショートカット {atajo} はすでに別のプログラムで使用されています。',
      'captura.no_disponible': 'このコンピューターでは画面キャプチャを利用できません。',
      'captura.permiso_denegado': '画面録画の権限がありません。',
      'captura.sin_imagen': 'キャプチャする画像がありません。',
      'captura.imagen_invalida': 'キャプチャ画像が無効です。',
      'disco.sin_confirmar': '続行する前に、ダイアログでクリーンアップを確認してください。',
      'disco.categoria_invalida': 'そのクリーンアップのカテゴリは存在しません。',
      'disco.ruta_vetada':
        'このカテゴリは保護されたパス（データ、バックアップ、プロジェクト、FlyEnv）に触れるため、何もクリーンアップしていません。',
      'disco.sin_analisis':
        'クリーンアップの前にもう一度分析してください。分析の期限が切れたか、見つかりません。',
      'disco.ocupada': '分析またはクリーンアップがすでに実行中です。',
      'disco.sin_registro': 'クリーンアップのログを作成できなかったため、何も削除していません。',
      'apps.sin_confirmar': '続行する前に、ダイアログでアンインストールを確認してください。',
      'apps.id_invalido': 'そのアプリはアンインストールできるアプリの一覧にありません。',
      'dns.sin_confirmar': '続ける前に、ダイアログで DNS の変更を確認してください。',
      'dns.id_invalido': 'そのネットワーク接続は無効です。',
      'dns.proveedor_invalido': 'その DNS プロバイダーは利用できません。',
      'editor.sin_confirmar': '続行する前に保存を確認してください。',
      'editor.confirmacion_reforzada':
        'このファイルはシークレットを含んでいるか、実データを持つサイトのものです。追加の確認を行って保存してください。',
      'editor.ruta_invalida': 'ファイルのパスが無効です。',
      'editor.no_existe': 'ファイルが存在しません。',
      'editor.no_regular': '編集できるのは通常のファイルのみです。',
      'editor.ruta_vetada':
        'そのファイルは WolfCore Dev のデータフォルダー内にあるため、エディターで開いたり保存したりできません。',
      'editor.archivo_env': '.env ファイルはエディターではなく、プロジェクトの変数から管理します。',
      'editor.demasiado_grande': 'ファイルがエディターで扱うには大きすぎます（最大 {maximo}）。',
      'editor.binario': 'ファイルはテキストではなくバイナリのため、ここでは編集できません。',
      'editor.codificacion':
        'ファイルが UTF-8 ではないため、破損を避けるためエディターでは開きません。',
      'editor.no_abierto':
        'そのファイルはエディターで開かれていません（またはバージョンが変わりました）。もう一度開いてください。',
      'editor.eol_mixto':
        'ファイルに複数の改行コードが混在しています。保存するには、改行コードの統一を確認してください。',
      'editor.contenido_invalido': '内容が有効なテキストではありません。',
      'editor.huella_invalida':
        '開いているファイルのフィンガープリントがありません。もう一度開いてください。',
      'editor.archivo_cambiado':
        'ファイルを開いた後、エディターの外で変更されました。再読み込みするか、上書きを確認してください。',
      'editor.copia_fallo':
        'バックアップコピーを作成できなかったため（{codigo}）、何も保存していません。',
      'editor.lectura_fallo': 'ファイルを読み取れませんでした（{codigo}）。',
      'editor.escritura_fallo':
        'ファイルを保存できませんでした（{codigo}）。元のファイルには手を加えていません。',
      'doctor.reparacion_tiempo':
        '管理者の許可が時間内に応答されませんでした。何も変更されていません。',
      'memoria.sin_confirmar': '続行する前に、ダイアログで操作を確認してください。',
      'memoria.modo_invalido': 'その解放レベルは存在しません。',
      'memoria.no_disponible':
        'ここではメモリの解放を利用できないか、システムを読み取れませんでした。',
      'conversor.ocupado':
        '変換がすでに実行中で、もう 1 件が待機中です。終わるまでお待ちください。',
      'doctor.firewall_reglas_acotadas':
        'WolfCore Dev のプログラム用のルールが {cantidad} 件あり、ローカルネットワークに限定されています（プライベートプロファイルのみ、ローカルサブネット、特定のポート）。サイトを共有するためにアプリ自身が推奨するルールと同じものです。表示のみで、ここからは削除されません。',
      'doctor.firewall_almacen_inseguro':
        'ルールの保護されたコピーを信頼できません（権限または内容が表示時と異なります）。ルールは作成も変更もされていません。',
      'doctor.firewall_quitadas':
        'WolfCore Dev は以前に {cantidad} 件のファイアウォールルールを削除し、コピーを保存しました。必要な場合は再作成できます。',
      'doctor.firewall_parcial':
        '一部のルールは削除されましたが、そうでないものもあります。一覧の表示後に変更された、WolfCore Dev のものではない、または Windows が削除を許可しませんでした。一覧を確認してください。',
      'doctor.firewall_sin_cambios':
        'ルールは変更されていません。表示された内容と一致しなくなったか、変更できませんでした。',
      'doctor.firewall_registro_fallido':
        'ルールのコピーを 保護されたレジストリキー HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos に保存できなかったため、何も変更していません。',
      'catalogo.paquete_invalido':
        'ダウンロードしたパッケージは安全ではありません（フォルダー外のパス、リンク、または過大なサイズ）。',
      'catalogo.extraccion_fallo':
        'ダウンロードした .7z パッケージを読み取れないか、展開できませんでした。',
      'runtimes.falta_runtime':
        'このプロジェクト用に {nombre} がインストールされていません。サービスからインストールしてください。',
      'runtimes.falta_jdk':
        'このプロジェクト用の JDK がインストールされていません。サービスから Java をインストールしてください。',
      'runtimes.instalacion_incompleta':
        '{nombre} のインストールが不完全です。サービスから再インストールしてください。',
      'procesos.escucha_publica':
        'このプロセスは {direccion}:{puerto}（{programa}）で待ち受けており、ネットワークに公開されています。127.0.0.1 でのみ待ち受けられるため、停止しました。',
      'procesos.escucha_publica_livereload':
        'このプロセスは {direccion}:{puerto}（{programa}）で待ち受けており、ネットワークに公開されています。127.0.0.1 でのみ待ち受けられるため、停止しました。これは Spring DevTools の LiveReload です。spring.devtools.livereload.enabled=false で無効にしてください。',
      'procesos.escucha_publica_inspector':
        'このプロセスは {direccion}:{puerto}（{programa}）で待ち受けており、ネットワークに公開されています。127.0.0.1 でのみ待ち受けられるため、停止しました。これは Node のインスペクターです。--inspect=127.0.0.1 を使用してください。',
    },
  },
  inicio: {
    tiles: {
      hostsSinRegistrar: (n: number) => (n > 0 ? '件のドメインが未登録' : ''),
    },
    servicios: { irA: (nombre) => `${nombre} サービスへ移動` },
    tuneles: { irA: (nombre) => `${nombre} プロジェクトへ移動` },
  },
  servicios: {
    estadoConProceso: (estado: string, pid: number) => `${estado}（プロセス ${pid}）`,
    sinParaEncenderTodo:
      '保留中のものはありません。Nginx、PHP、プロジェクトのデータベースはすでに起動しているか、インストールされていません。その他のサービスは、それぞれの「起動」ボタンで起動してください。',
    franjaExternos: {
      texto:
        'Web サーバーと PHP はまだインストールされていません。外部のエンジンを自動的に検出しました。',
      accion: 'Nginx と PHP をインストール',
    },
    externos: {
      titulo: 'お使いのコンピューターで検出',
      ayuda: '別のプログラムが管理しているため、WolfCore Dev は表示のみ行います。',
    },
    borrarDatos: { que: { meilisearch: 'Meilisearch のすべてのインデックス' } },
    ftp: {
      redLocalAyuda:
        'オフの間は、このコンピューターからのみ接続できます（127.0.0.1）。各プロジェクトのアクセスは、プロジェクト画面で有効にします。',
      compartir: {
        enlace: 'フォルダーまたはファイルを共有…',
        ayuda:
          'FTP はトンネル経由では共有されません。暗号化されておらず、トンネルは HTTP のみを通すためです。インターネットで公開するには「フォルダーまたはファイルを共有」（HTTP、読み取り専用）を使用してください。FTP はローカルネットワーク内に限られます。',
      },
    },
    datosConexion: '接続情報',
    avisoPanel:
      'パネルは貼り付けたキーをこのブラウザーに保存します。プライベート ウィンドウで使うか、終了後にサイト データを削除し、共有ブラウザーでは使わないでください。',
    abrirPanel: 'Web パネルを開く',
    grupos: {
      complementos: 'アドオン',
    },
    gruposAyuda: {
      complementos: 'サービスに付属するプログラム：FTP、データベース管理ツール。',
    },
  },
  bd: {
    pgvector: {
      ayuda:
        'pgvector を使うと「ベクトル」（文章や画像の意味を表す数値のリスト）を保存・検索でき、AI を使った検索に役立ちます。PostgreSQL ではデータベースごとに拡張機能を持つため、データベース単位で有効にします。',
      variasBoton: '複数のデータベースで有効化',
      variasTitulo: '複数のデータベースで pgvector を有効化',
      variasTexto:
        'このインスタンスのデータベースから、拡張機能を作成するものを選んでください。すでに有効なものは変更されません。',
      truncado:
        '最初の 200 件のデータベースのみ表示しています。1 回の操作で扱える数を超えています。',
      variasVacio: 'このインスタンスにはまだデータベースがありません。',
      seleccionarTodas: 'すべて選択',
      quitarSeleccion: '選択を解除',
      yaLaTiene: '有効済み',
      datosReales: '実データ',
      variasConfirmarTitulo: '有効化の確認',
      variasConfirmarTexto: (n: number) =>
        `選択したデータベース（${n}）に pgvector 拡張機能を作成します。データの削除や変更は行いません。`,
      variasActivar: (n: number) => `選択したデータベースで有効化（${n}）`,
      informeTitulo: 'データベースごとの結果',
      estados: {
        activada: '有効化しました',
        yaEstaba: 'すでに有効でした',
        error: 'エラー',
        quitada: '削除しました',
        requiereAviso: '未変更：実データ',
      },
      motivos: {
        dependencias: '拡張機能を使用しているオブジェクトがあります',
        sistema: 'システムデータベースです',
        nombreNoValido:
          '名前が WolfCore Dev では使用できません（小文字、数字、アンダースコアのみ）',
        sinPgvector: 'pgvector がインストールされていません',
        noExiste: 'データベースが存在しません',
        permiso: '権限がありません',
        conexion: 'PostgreSQL との接続が切れました',
        enUso: 'データベースが使用中です',
        otro: 'PostgreSQL が操作を拒否しました',
      },
      realesTexto: (n: number) =>
        `選択したデータベースのうち ${n} 件は実データを含むため、変更していません。これらでも pgvector を有効にする場合は、明示的に確認してください。拡張機能はデータを削除しませんが、最新のバックアップをおすすめします。`,
      realesBoton: '実データのデータベースでも有効化',
      cerrar: '閉じる',
      plantilla: {
        titulo: '新しいデータベース',
        explicacion:
          'PostgreSQL のテンプレートである template1 に拡張機能を作成します。以後に作成するデータベースには含まれ、既存のデータベースは変わりません。',
        estadoSi: '有効：新しいデータベースに pgvector が含まれます',
        noSePudo: '確認できませんでした',
        estadoNo: '無効：新しいデータベースに pgvector は含まれません',
        activar: '新しいデータベースでも有効化',
        quitar: '新しいデータベースから削除',
        confirmarActivarTitulo: '新しいデータベースで pgvector を有効化',
        confirmarActivarTexto:
          'template1 に拡張機能を作成します。今後作成するデータベースには含まれ、既存のデータベースは変わりません。いつでも削除できます。',
        confirmarQuitarTitulo: '新しいデータベースから pgvector を削除',
        confirmarQuitarTexto:
          'template1 から拡張機能を削除します。新しいデータベースには含まれなくなり、すでに使用中のデータベースは変わりません。',
        activadaOk: '新しいデータベースで pgvector を有効にしました',
        quitadaOk: '新しいデータベースから pgvector を削除しました',
        yaEstaba: '変更なし：すでにその状態でした',
      },
      errorBases: 'データベースの状態を読み取れませんでした',
    },
    dialogoConexion: {
      tituloServicio: 'Meilisearch への接続',
      notaMeilisearch:
        'プロジェクトで使うには、変数 (.env) → ブロックを追加 → Meilisearch の順に操作します。キーを伏せたプレビューが表示され、確認が必要です。このキーはこのコンピューター専用です。',
    },
  },
  instalar: {
    catalogoFijo:
      'オフライン: WolfCore Dev に同梱の一覧です。新しいバージョンが含まれていない場合があります。',
    catalogoCache: (h: number) =>
      h < 1
        ? 'オフライン: 1 時間以内に保存した一覧です。新しいバージョンが含まれていない場合があります。'
        : `オフライン: ${h} 時間前に保存した一覧です。新しいバージョンが含まれていない場合があります。`,
    ngrokCuenta: {
      titulo: 'ngrok アカウントを接続する',
      intro: 'トンネルを開くには、ngrok にアカウントの authtoken が必要です。',
      paso1: 'ngrok のダッシュボードにサインインし、authtoken をコピーしてください。',
      abrirPanel: 'ngrok のダッシュボードを開く',
      paso2: 'この欄に貼り付けてください。',
      etiqueta: 'ngrok の authtoken',
      marcador: 'ここに authtoken を貼り付けます',
      paso3: '保存してください。このコンピューター上で暗号化して保管されます。',
      guardar: 'authtoken を保存',
      borrar: 'authtoken を削除',
      guardado: (f) => `authtoken を保存しました（末尾 ${f}）。`,
      sinGuardar: 'authtoken はまだ保存されていません。',
      nota: 'WolfCore Dev は、トンネルのプロセスの環境変数 NGROK_AUTHTOKEN だけを通じて ngrok に渡し、データフォルダー内の専用の設定を使用します。ユーザーの ngrok.yml には一切書き込まず、コマンドラインも使用しません。',
    },
    servicios: {
      ngrok: { nombre: 'ngrok', detalle: 'お客様のアカウントによる公開トンネル（ngrok）' },
      meilisearch: {
        nombre: 'Meilisearch',
        detalle: 'Laravel Scout 向けの検索（github.com/meilisearch）',
      },
    },
  },
  sitios: {
    tipos: {
      rails: 'Rails（ローカルポート）',
      springboot: 'Spring Boot（ローカルポート）',
      aspnet: 'ASP.NET Core（ローカルポート）',
      go: 'Go（ローカルポート）',
      rust: 'Rust（ローカルポート）',
      bun: 'Bun（ローカルポート）',
      deno: 'Deno（ローカルポート）',
    },
    tiposCortos: {
      rails: 'Rails',
      springboot: 'Spring Boot',
      aspnet: 'ASP.NET',
      go: 'Go',
      rust: 'Rust',
      bun: 'Bun',
      deno: 'Deno',
    },
  },
  tunel: {
    tokenCambiar: '変更',
    tokenGuardadoOk: 'トークンをこのコンピューターに暗号化して保存しました。',
    guardarSinToken: 'トークンがありません。保存するには貼り付けてください。',
    guardarSinCuenta: '保存するには、Cloudflare アカウントを接続してください。',
    sinAtar: '未連動',
    sinAtarAyuda:
      'このトンネルを WolfCore Dev の終了に連動させることができませんでした。アプリが異常終了すると開いたままになる場合があります。次にアプリを起動したときに自動的に閉じられます。',
    ngrokAyuda:
      'ngrok は「サービス」からインストールするか（公式ダウンロード、SHA-256 を検証済み）、このコンピューターに既にあるものをお使いください。authtoken も同じ場所の「ngrok アカウントを接続する」で保存します。ngrok のグローバル設定には手を加えません。',
    sinConfianza: p12Ja.confianza.tunel,
  },
  tuneles: {
    compartido: {
      titulo: '現在共有中のフォルダーまたはファイル',
      dejar: '共有を停止',
    },
    manuales: '手動トンネル：フォルダーと FTP…',
    manualesAyuda: 'cloudflared と ngrok の手順ガイド（FTP と TCP の注意付き）。',
    dominiosAyuda: 'すべてのプロジェクトのドメインとサブドメインの一覧。',
    irAProyectos: 'プロジェクトへ移動',
    compartir: {
      enlace: 'フォルダーまたはファイルを共有…',
      ayuda: 'サイトを作らずに、フォルダーまたは 1 つのファイルを公開します（読み取り専用）。',
    },
  },
  reverb: {
    titulo: 'Reverb',
    modificado:
      'このプロジェクトの Reverb プロセスには WolfCore Dev のコマンドがありません（別のホスト、プログラム、ポート）。有効にすると、127.0.0.1 のみで待ち受ける標準のものに置き換わります。',
    ayuda: 'Laravel WebSockets（127.0.0.1 のみ）。',
    puerto: (p) => `ポート ${p}`,
    interruptor: (dominio) => `${dominio} の Reverb をオンまたはオフにする`,
    activarTitulo: 'Reverb を有効にしますか？',
    activarTexto: (dominio) =>
      `${dominio} で「php artisan reverb:start」を実行します。空いているポートの 127.0.0.1 のみで待ち受けます。プロジェクトのコードは、そのプロジェクトの PHP で実行されます。`,
    desactivarTitulo: 'Reverb を無効にしますか？',
    desactivarTexto:
      'プロセスを停止し、プロジェクトから削除します。.env の REVERB_* 変数は変更されません。',
    activar: '有効にする',
    desactivar: '無効にする',
    proponer: 'REVERB_* 変数を提案',
    tituloError: 'Reverb',
    estados: { apagado: '停止中', iniciando: '起動中', encendido: '稼働中', error: '失敗' },
  },
  ftpSitio: {
    compartirNota:
      'FTP はローカルネットワーク専用です。パスワードとファイルを暗号化せずに送るため、インターネットのトンネルでは共有されません。',
    compartirIr: 'フォルダーまたはファイルを一時リンクで共有',
  },
  ia: {
    plantillas: {
      abrirArchivo: '.json ファイルを開く…',
      oPegar: 'または、エクスポートしたファイルのテキストを貼り付けます：',
      guardadoArchivo: (n: number) => `テンプレートをファイルに保存しました（${n} 件、キーなし）。`,
      vistaPrevia: (n: number) => `${n} 件のプロバイダーをキーなしで追加します：`,
      yaExiste:
        'この名前のプロバイダーがすでにあります。インポートするには別の名前を付けてください。',
      nuevoNombre: (nombre: string) => `「${nombre}」の新しい名前`,
      exportar: 'テンプレートをエクスポート',
      importar: 'テンプレートをインポート',
      exportado: (n: number) => `テンプレートをコピーしました（${n}）。キーは含まれません。`,
      titulo: 'プロバイダーのテンプレートをインポート',
      pegar: 'エクスポートしたテキストをここに貼り付けます',
      revisar: '確認',
      sinClaves:
        'テンプレートにはキーが含まれません。各プロバイダーが自分のキーを求めます。ファイルに不審なもの（キー、安全でないアドレス）があれば、全体が拒否されます。',
      importarN: (n: number) => `${n} 件をインポート`,
      importado: (n: number) =>
        `${n} 件をインポートしました（キーなし：各自のキーを追加してください）。`,
    },
    dialogo: {
      nombreObligatorio: 'プロバイダー名を入力してください。',
      urlInvalida:
        'アドレスは https:// で始めてください。暗号化なしで使えるのは http://127.0.0.1（ご自身のコンピューター）だけで、ユーザー名・空白・パラメーターは使えません。',
      claveLarga: 'キーが長すぎます（最大 512 文字）。キーだけを貼り付けたか確認してください。',
      claveMalFormada: 'キーに空白、改行、アクセント付きの文字は使えません。',
      avanzado: '詳細設定',
    },
    guia: {
      titulo: 'クイックガイド: クラウド AI',
      queEs:
        'クラウドプロバイダーとは、自社のサーバーで AI モデルを動かしている会社です。このパソコンにモデルをインストールする代わりに、ご自身のアカウントでインターネット経由で利用します。',
      apiKey:
        'API キーは、プロバイダーから発行される長いパスワードです。WolfCore Dev はこのパソコンに暗号化して保存し、設定ファイルには書き込まず、再表示もしません。',
      plantilla: 'このテンプレートを使う',
      openrouter:
        '1 つのアカウントと 1 つのキーで、さまざまな会社の多数のモデルを利用できます。無料のものもあります。いろいろ試すのに便利です。',
      nvidia:
        'build.nvidia.com のカタログで、OpenAI 互換のインターフェースです（https://integrate.api.nvidia.com/v1）。キーはそのサイトで申請します。',
      omniroute:
        'ご自身のパソコンで動くゲートウェイ（npm パッケージ「omniroute」、MIT ライセンス）で、1 つのローカルアドレスから複数のプロバイダーにリクエストを振り分けます: http://127.0.0.1:20128/v1。',
      comprobando: 'OmniRoute を確認中…',
      instalado: 'インストール済み（バージョン {version}）。',
      instaladoSinVersion: 'インストール済み。',
      noInstalado:
        'インストールが見つかりません。WolfCore Dev がこのコマンドで代わりにインストールできます:',
      comprobar: '再確認',
      anadir: 'OmniRoute をプロバイダーとして追加',
      anadido: 'OmniRoute はすでにプロバイダー一覧にあります。',
      anadidoOk:
        'OmniRoute を追加しました。アクセスキーがまだありません。OmniRoute のダッシュボードで作成し、プロバイダーの編集時に貼り付けてください。',
      cuandoTitulo: 'どれが向いている？',
      cuandoOpcion: '選択肢',
      cuandoSi: 'こんな方に向いています',
      cuandoLocalNombre: 'ローカルモデル',
      cuandoFilas: {
        gemini: 'カード不要で無料から、Google のモデル（AI Studio）を使い始めたい方。',
        groq: 'gpt-oss-120b などのオープンモデルを無料プランで使いたい方。',
        openrouter:
          '1つのアカウントとキーで、さまざまな会社の多くのモデルを試したい方（「:free」付きは無料です）。',
        mistral:
          'Mistral のモデルを使いたく、支払いがあってもよい方（API の無料利用はなくなりました）。',
        cerebras:
          'gpt-oss-120b のような大きなオープンモデルを 5 USD のクレジットで試したい方（支払い方法の登録が必要です）。',
        huggingface:
          'すでに Hugging Face を使っていて、従量課金または PRO アカウントの月次クレジットでモデルを使いたい方。',
        cloudflare: '先払いなしで、1日あたりの無料枠（1日 10,000 ニューロン）を使いたい方。',
        nvidia:
          'すでに NVIDIA のアカウントがある、またはそのモデルを使いたい方（テスト用の利用は無料です）。',
        omniroute:
          '複数のプロバイダーや無料枠を使っていて、すべてを1つのローカルアドレスにまとめたい方。',
        local:
          '何もパソコンの外に出したくない、またはインターネットや利用枠に頼りたくない方：もう一方のタブで Ollama か LM Studio を使ってください。',
      },
      omni: {
        paso1: '1. インストール',
        paso2: '2. 起動',
        paso3: '3. パネルでキーを作成',
        paso4: '4. プロバイダーとして追加',
        iniciar: 'OmniRoute を起動',
        iniciarAyuda:
          'WolfCore Dev がバックグラウンドで 127.0.0.1 のみに起動し（他のコンピューターからは見えません）、アプリを閉じると停止します。',
        arrancando: 'OmniRoute を起動しています… 初回は最大 1 分ほどかかることがあります。',
        detener: '停止',
        gestionado: '実行中: WolfCore Dev が {host}:{puerto} で起動しました。',
        ajeno:
          '{host}:{puerto} で何かが応答していますが、WolfCore Dev が起動したものではありません（ここからは停止できません）。ご自身の OmniRoute であれば、手順 3 に進んでください。',
        terminal: 'コマンド付きでターミナルを開く',
        comandoAyuda:
          'または、ご自身でターミナルから起動してください（ボタンはすでに 127.0.0.1 に限定します）:',
        errorProceso: 'OmniRoute は起動中に停止しました。ログの最後の行を確認してください。',
        registro: 'OmniRoute のログ（最後の行）',
        sinAtar: 'WolfCore Dev の終了と連動できませんでした。終了する前に停止してください。',
        panel: 'OmniRoute のパネルを開く',
        panelAyuda:
          'パネルで「Endpoints」を開き、API キーを作成してコピーしてください。初回はアクセス用パスワードの作成を求められます。',
        clave: 'OmniRoute の API キー',
        claveAyuda:
          '必須：OmniRoute のパネルで作成したキーを貼り付けてください。ほかのキーと同様にこのコンピューターに暗号化して保存され、二度と表示されません。',
        anadirProbar: '追加して接続をテスト',
        guardarProbar: 'キーを保存してテスト',
        sigueSinResponder: '確認しました: {host}:{puerto} はまだ応答しません。',
        responde: '確認しました: {host}:{puerto} で何かが応答しています。',
        claveAuto:
          '空欄のままにすると WolfCore Dev が生成したキーを使います。パネルで作成した別のキーを貼り付けることもできます。暗号化して保存され、二度と表示されません。',
        claveWolf:
          'WolfCore Dev はキー必須で起動しました。専用のキーを生成し、このコンピューターに暗号化して保存し、プロバイダーに自動で設定します。パネルで別のキーを作成する必要はありません。',
        ajenoSinControl:
          'WolfCore の管理外で動作しています。キーを必須にしていない場合、このコンピューター上のどのプログラムでも使用できます。',
      },
      documentacion: 'ドキュメント',
    },
    pestanas: {
      etiqueta: 'AI のセクション',
      agentes: 'エージェント',
      nube: 'クラウド',
      local: 'ローカルモデル',
    },
    nube: {
      agregarAyuda:
        'ご自身のキーでクラウドAIサービスを登録します。上のガイドは同じフォームを入力済みで開きます。ガイドにないサービスにはこのボタンを使ってください。',
    },
  },
  iaProyecto: {
    hostPrivado:
      'ベース URL がローカルネットワーク上のコンピューターまたはリンクローカルアドレスを指しています。キーがそのコンピューターに送信されます。お客様のもので、信頼できることをご確認ください。',
    pestanas: {
      uso: '使用量',
      combos: 'コンボ',
      reglas: 'ルール',
    },
    reglas: {
      editarAyuda:
        'ここではファイルのそれ以外の部分を変更できます。WolfCore Dev のブロック（マーカーの間）は編集できず、そのまま残ります。書き込む前に変更点を表示し、日付付きのコピーを保存します。',
      estadoExiste: (kb: string) => `あり · ${kb}`,
      estadoNuevo: '存在しません：保存時に作成されます',
      guardarCambios: '変更を保存',
      editorEtiqueta: 'ファイルの内容',
      titulo: 'プロジェクト用の AI ルール',
      proyecto: 'プロジェクト',
      archivo: 'ファイル',
      vistaPrevia: 'プレビューを表示',
      cambios: '変更内容',
      acciones: {
        borrar: 'ファイルを削除します。WolfCore Dev のルールだけが入っていました。',
        crear: 'ブロックを含むファイルを作成します。',
        agregar: 'ブロックを末尾に追加します。',
        reemplazar: '既存のブロックを更新します。',
        quitar: 'ブロックを削除します。',
        sin_cambios: '変更する内容はありません。',
      },
      copia: '書き込む前に、現在のファイルの日付付きコピーを保存します。',
      escribir: 'プロジェクトに書き込む',
      quitar: 'プロジェクトから削除',
      confirmarEscribir: (archivo: string) => `${archivo} にルールを書き込みますか？`,
      confirmarQuitar: (archivo: string) =>
        `${archivo} から WolfCore Dev のブロックを削除しますか？`,
      hecho: (archivo: string) => `${archivo} を更新しました。`,
      hechoCopia: '以前のファイルのコピーを保存しました。',
      sinProyectos: 'プロジェクトはまだありません。',
    },
    combos: {
      salud: {
        sinDatos: '未測定',
        sano: '正常に応答',
        lento: '遅い',
        falla: '失敗',
        medir: '測定',
        ayuda:
          'モデル一覧（あなたのデータは送信しません）とコンボのテストで測定します。このセッション中のみ有効です。',
      },
      titulo: 'AI コンボ',
      intro:
        'コンボは、プロバイダー、モデル、エージェントをまとめたもので、メインが失敗した場合の予備プロバイダーも指定できます。プロジェクトの .env に一括で適用されます。キーはコンボに保存されず、.env にも書き込まれません。暗号化ストアに残ります。',
      nuevo: '新しいコンボ',
      vacio: 'コンボはまだありません。',
      sinProveedores: '先にクラウドタブでプロバイダーを追加してください。',
      sinModelo: 'プロバイダーのモデル',
      sinAgente: 'エージェントなし',
      proveedorBorrado: 'プロバイダーは削除されました',
      respaldosEtiqueta: '予備',
      editar: '編集',
      borrar: '削除',
      aplicar: 'プロジェクトに適用',
      probar: 'チェーンをテスト',
      form: {
        estrategias: {
          prioridad: '優先',
          rapida: '最速',
          rotacion: 'ローテーション',
        },
        estrategia: '戦略',
        estrategiaAyuda:
          '優先：指定した順。最速：最も早く応答したものから開始（「測定」とテストで計測）。ローテーション：毎回異なるものから開始。',
        plazo: '各プロバイダーを待つ時間（秒）',
        plazoAyuda:
          'プロバイダーが固まってこの時間内に応答しない場合は、次に切り替えます（3〜60）。',
        tituloNuevo: '新しいコンボ',
        tituloEditar: 'コンボを編集',
        nombre: '名前',
        proveedor: 'プロバイダー',
        modelo: 'モデル',
        modeloAyuda: '空の場合：プロバイダーのモデルを使用します。',
        agente: 'エージェント',
        respaldos: '予備プロバイダー',
        respaldosAyuda:
          '前のプロバイダーがクォータ、残高、タイムアウト、エラーで失敗した場合、順番に試します。プロバイダーごとに 1 回のみ試行します。',
      },
      borrarTitulo: (nombre: string) => `コンボ「${nombre}」を削除しますか？`,
      borrarTexto: '削除されるのはコンボのみです。プロバイダーとそのキーは変わりません。',
      aplicarDialogo: {
        quitaClave:
          '.env の現在の AI ブロックには「プロジェクトで使用」で書き込まれたキーがあります。コンボを適用すると .env から削除されます（日付付きのコピーには残ります）。',
        quitarClave: '.env からキーを削除する',
        titulo: (nombre: string) => `「${nombre}」を適用`,
        proyecto: 'プロジェクト',
        bloque: '.env に書き込まれるブロック',
        existeEnv: '.env は既に存在します。日付付きのコピーを保存します。',
        sinEnv: '.env を作成します。',
        conflictos: (claves: string) => `.env では既に ${claves} が別の値で定義されています。`,
        reemplazar: 'これらの変数を置き換える',
        avisoClave: (proveedor: string) =>
          `このブロックは ${proveedor} のキーを書き込みません。プロジェクトで必要な場合は、クラウドタブの「プロジェクトで使用」をご利用ください。確認が求められます。`,
        escribir: '.env に書き込む',
        hecho: '.env を更新しました。',
        hechoCopia: '以前の .env のコピーを保存しました。',
      },
      prueba: {
        titulo: 'テストメッセージ',
        texto:
          'ごく短いテストメッセージをプロバイダーのチェーンで送信します。アカウントのトークンを消費します。プロジェクトの内容は送信されません。',
        enviar: '送信',
        respondio: (nombre: string) => `${nombre} が応答しました。`,
        respondioRespaldo: (nombre: string) => `予備プロバイダーが応答しました：${nombre}。`,
        fallo: '応答したプロバイダーはありません。',
        intentos: {
          ok: '応答しました',
          limite: 'クォータ切れ',
          sin_saldo: '残高切れ',
          plazo: '時間内に応答なし',
          sin_red: '接続なし',
          error: 'サーバーエラー',
          sin_clave: 'キー未保存',
          sin_modelo: 'モデルなし',
          tope: '制限時間に到達',
        },
      },
    },
  },
  iaLocal: {
    progreso: {
      quedan: (t) => `残り ${t}`,
      resumenTiempos: (total, manifiesto, descarga, verificacion, guardado) =>
        `所要時間 ${total}：マニフェスト ${manifiesto}、ダウンロード ${descarga}、検証 ${verificacion}、保存 ${guardado}。`,
    },
    compat: {
      capacidades: {
        vision: 'ビジョン',
        herramientas: 'ツール',
        razonamiento: '推論',
        codigo: 'コード',
        embeddings: '埋め込み',
        contextoLargo: '長いコンテキスト',
        aviso: '機能は既知のモデルの表から取得します。表にないモデルには何も表示されません。',
      },
      etiquetas: {
        recomendado: 'おすすめ',
        liviano: '軽量',
        equilibrado: 'バランス型',
        pesado: '重い',
        dificil: 'このPCでは困難',
      },
      sugerenciaVram:
        'お使いのコンピューター向け: 約 {b}B までのモデルが、グラフィックスカードのメモリに収まります。',
      sugerenciaRam: 'お使いのコンピューター向け: 約 {b}B までのモデルが、RAM 上で動作します。',
      sugerenciaPequena: 'お使いのコンピューター向け: 非常に小さいモデル（1B 未満）のみ。',
      sugerenciaDesconocida:
        'お使いのコンピューターのハードウェアを読み取れなかったため、おすすめはありません。',
      aviso: 'これは目安です。どのモデルでもダウンロードできます。',
      comprobando: 'コンピューターを確認しています…',
      niveles: {
        recomendado: 'おすすめ',
        lento: '遅い場合があります',
        'no-cabe': '収まりません',
        desconocido: 'データなし',
      } as Record<string, string>,
      motivos: {
        'cabe-vram':
          'グラフィックスカードのメモリに余裕を持って収まります（必要量 約 {necesario}、利用可能 {disponible}）。',
        'justo-vram':
          'グラフィックスカードに収まりますが、ぎりぎりです（必要量 約 {necesario}、利用可能 {disponible}）。',
        'solo-ram':
          'グラフィックスカードには収まらず、RAM 上で動作します（必要量 約 {necesario}、利用可能 {disponible}）。動作は遅くなります。',
        'cabe-ram':
          'RAM に余裕を持って収まります（必要量 約 {necesario}、利用可能 {disponible}）。',
        'ram-justo':
          'RAM に収まりますが、ぎりぎりです（必要量 約 {necesario}、利用可能 {disponible}）。遅い場合があります。',
        'cpu-limite':
          'RAM には余裕を持って収まりますが（必要量 約 {necesario}、利用可能 {disponible}）、使えるグラフィックスカードがないため CPU の計算は遅くなります。遅い場合があります。',
        'sin-memoria':
          '約 {necesario} のメモリが必要ですが、お使いのコンピューターでは約 {disponible} です。',
        'sin-disco': 'ダウンロードするためのディスクの空き容量が足りません（残り {disponible}）。',
        'tamano-desconocido':
          'モデルのサイズを確認できませんでした（Ollama のレジストリに接続できません）。',
        'equipo-desconocido': 'お使いのコンピューターのメモリを読み取れませんでした。',
      } as Record<string, string>,
    },
    descargar: {
      coincidencias: '一致するモデル',
      sinCoincidencias:
        '一致する既知のモデルはありません。ollama.com/library の正確な名前を入力できます。',
      confirmarTexto:
        'ダウンロードはいつでもキャンセルできます。ダウンロード済みの分は破棄されます。',
      tamano: (t) => `ダウンロードサイズ: ${t}。`,
      tamanoDesconocido:
        'サイズを確認できませんでした（Ollama のレジストリに接続できません）。モデルは通常 1 GB から 40 GB 以上です。',
      libre: (l) => `モデル用ディスクの空き容量: ${l}。`,
      libreDesconocido: 'ディスクの空き容量を測定できませんでした。',
      sinEspacio: (t, l) =>
        `空き容量が足りません。モデルには ${t} が必要ですが、空きは ${l} だけです。容量を空けるか、より小さいモデルを選んでください。`,
    },
  },
  proyectos: {
    github: {
      comprobando: 'GitHub への接続を確認しています…',
    },
    asistente: { ruby: 'Ruby', maven: 'Maven', gradle: 'Gradle' },
    tarjeta: {
      abrirBaseAdminer: (base: string) => `Adminer で「${base}」を開く`,
      opcionPgAdmin: 'pgAdmin で開く',
      verEnBases: 'データベースで表示',
      conectarRedis: 'Redis に接続',
      redisYaConectado: (url: string) => `.env はすでに ${url} を使っています。`,
      redisDistintaTitulo: 'REDIS_URL には別の値があります',
      redisDistintaTexto: (url: string) =>
        `同じ行で ${url} に置き換えます。先にプレビューを表示し、.env のコピーを保存します。`,
      redisDistintaConfirmar: '変更を確認',
    },
  },
  panel: {
    actividadDisco: {
      titulo: 'ディスク',
      unidad: 'ドライブ',
      activo: 'アクティブ',
      ayudaActivo: 'アクティブな時間：ドライブが読み取りまたは書き込みをしていた時間の割合です。',
      lectura: '読み取り',
      escritura: '書き込み',
      tipo: '種類',
      tipoAyuda:
        'ドライブの種類と接続方式です。Windows はフォームファクター（M.2 か 2.5 インチか）を報告しません。NVMe SSD はほぼ必ず M.2 です。',
      noDisponible: 'このシステムではディスクのアクティビティを表示できません。',
      graficaActivo: (unidad: string, valor: string) =>
        `ディスク ${unidad} の過去 5 分間のアクティブな時間のグラフ。現在 ${valor}`,
      graficaTransferencia: (unidad: string, lectura: string, escritura: string) =>
        `ディスク ${unidad} の過去 5 分間の読み取りと書き込みのグラフ。読み取り ${lectura}、書き込み ${escritura}`,
    },
    insignias: { memoriaAlta: 'メモリ使用量が多い' },
    discos: {
      salud: 'ディスクの健全性',
      titulo: 'ディスク容量',
      leyendo: 'ディスクを読み取り中…',
      sistema: 'システム',
      datos: 'WolfCore のデータ',
      ambos: 'システムと WolfCore のデータ',
      libre: (unidad, libre, pct) => `${unidad} 空き ${libre}（${pct} %）`,
      poco: '空き容量が少なくなっています',
      casiLleno: '空き容量がほとんどありません',
      liberar: '容量を空ける',
      versiones: '未使用のバージョンを整理',
      temporales: 'WolfCore の一時ファイルとキャッシュを整理',
      ocupaMas: '容量を多く使っているものを確認',
    },
    alertas: {
      externo: (servicio: string, programa: string) =>
        `${servicio} は WolfCore Dev の外ですでに起動しています（${programa}）。そのまま使うか、閉じて WolfCore Dev に管理させてください。`,
      grupo: (n) => `見つかった問題（${n}）`,
      verTodos: (n) => `${n} 件すべてを表示`,
      verMenos: '表示を減らす',
      masAcciones: 'その他の操作',
    },
    procesos: { resto: 'その他のサービス' },
  },
  captura: {
    copiarTexto: 'キャプチャ内のテキストをコピー（画像からテキスト、このパソコン内で処理）',
    textoCopiado: (n: number) => `テキストをコピーしました（${n} 文字）`,
    textoSinMotor: '画像の読み取りは利用できません。',
    textoSinIdioma:
      'キャプチャの文字を読み取るには、「ツール › 画像からテキスト」で言語をインストールしてください。',
    textoVacio: 'キャプチャの中にテキストが見つかりませんでした。',
    errorTexto: 'キャプチャの文字を読み取れませんでした。',
    grabacion: {
      errores: {
        permiso:
          'システムが録画を許可しませんでした。画面収録（またはマイク）の許可を与えてから再試行してください。',
        sin_fuente:
          '選択した画面またはウィンドウはなくなりました。一覧を更新して選び直してください。',
        codec: 'このパソコンでは WebM 動画をエンコードできません。',
        escritura: '録画をディスクに書き込めませんでした。空き容量を確認してください。',
        otro: 'エラーのため録画が停止しました。可能であれば、それまでの録画は保持されています。',
      },
      calidades: {
        baja: '低',
        media: '中',
        alta: '高',
      },
      ayuda:
        '画面全体、ウィンドウ、または領域を WebM または MP4 動画として録画します。すべてこのパソコン内で完結し、どのサービスにも送信されません。確認なしに録画が始まることはありません。',
      noDisponible: 'このパソコンでは現在、画面を録画できません。',
      queGrabar: '録画する対象',
      pantalla: '画面全体',
      ventana: 'ウィンドウ',
      area: '領域',
      actualizarLista: '一覧を更新',
      sinPantallas: '画面が見つかりませんでした。',
      sinVentanas: '録画できる開いているウィンドウがありません。',
      elegirArea: '領域を選択…',
      otraArea: '別の領域を選択…',
      areaAyuda: '画面上をドラッグして、録画する四角形を指定します。',
      areaElegida: (ancho, alto) => `選択した領域：${ancho}×${alto} px`,
      opciones: 'オプション',
      audioSistema: 'システム音声',
      audioSoloWindows: 'システム音声の録音は Windows でのみ可能です。',
      microfono: 'マイク',
      microfonoDispositivo: 'マイクデバイス',
      microfonoPredeterminado: 'システムの既定',
      buscarMicrofonos: 'マイクを検索',
      microfonoAyuda:
        '検索ではデバイス名を読み取るためにマイクを一瞬だけ使用します。何も録音されません。',
      fps: 'フレームレート',
      calidad: '品質',
      cuentaAtras: '3 秒のカウントダウン',
      excluirWolf: '録画から WolfCore を除外',
      excluirAyuda:
        'WolfCore のウィンドウ（と浮動インジケーター）は動画に映りません。ご自身には引き続き表示されます。',
      atajoDetener: '停止のショートカット',
      pulseAtajo: 'キーを押してください…',
      cambiar: '変更',
      atajoAyuda: 'ショートカットは録画中のみ登録され、終了すると解除されます。',
      topeDuracion: '最大の長さ',
      minutos: '分',
      topeTamano: '最大サイズ',
      privacidad:
        '選択した画面に表示されるものはすべて録画されます（パスワード、メッセージ、通知を含む）。見せたくないものは開始前に閉じてください。',
      iniciar: '録画を開始…',
      formatoNota:
        'WebM（VP9 または VP8、音声は Opus）で保存します。MP4 への変換には ffmpeg が必要ですが、WolfCore Dev のカタログにはまだないため、変換もダウンロードも行いません。',
      alternativaTitulo: '代替手段：お使いのシステムの録画機能',
      confirmarTitulo: '録画を開始しますか？',
      confirmarTexto:
        '録画される内容を確認してください。「録画を開始」を押したときだけ始まります。',
      si: 'はい',
      no: 'いいえ',
      confirmarDetener: '停止方法',
      confirmarDetenerValor: (atajo) => `インジケーターの停止ボタンまたは ${atajo}`,
      confirmarLimite: '次の上限で自動停止',
      confirmarLimiteValor: (minutos, mb) => `${minutos} 分または ${mb} MB`,
      empezar: '録画を開始',
      cancelar: 'キャンセル',
      enCursoTitulo: '録画中',
      grabando: '録画中',
      enPausa: '一時停止中',
      guardando: '保存中…',
      preparando: '準備中…',
      pausar: '一時停止',
      reanudar: '再開',
      detener: '停止',
      cercaDuracion: 'まもなく時間の上限に達し、自動的に停止します。',
      cercaTamano: 'まもなくサイズの上限に達し、自動的に停止します。',
      atajoEnCurso: (atajo) => `停止のショートカット：${atajo}`,
      atajoOcupado: 'ショートカットは別のプログラムが使用中です。停止ボタンを使用してください。',
      terminadaTitulo: '録画が完了しました',
      recuperadaTitulo: '前回のセッションから復元した録画',
      guardadaEn: '保存先：',
      sinGuardar: 'まだ保存されていません。一時フォルダーにあります。',
      verVista: 'プレビューを開く',
      guardar: '名前を付けて保存…',
      descartar: '破棄',
      nueva: '新しい録画',
    },
    guiaArea: 'ドラッグして録画する領域を選択します。Esc で取り消します。',
    guiaTexto: 'ドラッグしてテキストを読み取る範囲を選びます。Esc でキャンセル。',
    errorArea: 'その領域は小さすぎます。別の領域を選んでください。',
    realce: {
      titulo: '文字の強調',
      ninguno: 'なし',
      contorno: '縁取り',
      sombra: '影',
    },
    barra: '描画ツール',
    herramientas: {
      recuadro: '四角形',
      flecha: '矢印',
      linea: '線',
      resaltador: '蛍光ペン',
      texto: 'テキスト',
      pixelar: 'モザイク',
      pixelarAyuda: 'モザイク（機密データには不向きです。「塗りつぶし」を使用してください）',
      ocultar: '塗りつぶし',
      ocultarAyuda: '単色で塗りつぶして隠す（機密データにはこちらを推奨）',
    },
    deshacer: '元に戻す',
    rehacer: 'やり直す',
    copiar: 'コピー',
    copiarAyuda:
      'クリップボードにコピーします。Windows のクリップボードは、履歴に残したり他のデバイスに同期したりすることがあります。',
    guardar: '保存…',
    alConversor: '画像コンバーターに送る',
    cerrar: 'キャンセル（Esc）',
    nuevaSeleccion: '選択し直す',
    color: '色',
    grosor: '太さ',
    formato: '形式',
    cargando: 'キャプチャを準備中…',
    guiaRegion: 'ドラッグして範囲を選択します。Esc でキャンセルします。',
    guiaVentana: 'キャプチャするウィンドウを選択してください。Esc でキャンセルします。',
    sinVentanas: 'キャプチャできるウィンドウがありません。',
    textoPlaceholder: '入力して Enter を押してください',
    copiada: 'クリップボードにコピーしました',
    guardada: (archivo) => `${archivo} に保存しました`,
    errorCargar: 'キャプチャを開けませんでした。',
    errorCopiar: '画像をコピーできませんでした。',
    errorGuardar: '画像を保存できませんでした。',
    errorConversor: '画像をコンバーターに送れませんでした。',
    errorVentana: 'そのウィンドウをキャプチャできませんでした。',
    dimensiones: (ancho, alto) => `${ancho}×${alto} px`,
    panel: {
      cuentaPantalla: (segundos: number): string =>
        `${segundos} 秒後に画面全体を撮影します。そのとき見えているものすべて（他のプログラムも）が写ります。`,
      pestanas: 'キャプチャまたは録画',
      pestanaCaptura: 'キャプチャ',
      pestanaGrabacion: '録画',
      ayuda:
        'すべての処理はこのコンピューター上で行われます。キャプチャはどのサービスにもアップロードされず、保存するまでディスクにも書き込まれません。WolfCore Dev のウィンドウは、画像に写らないよう一時的に隠れます。',
      region: '範囲',
      regionAyuda: '画面上をドラッグして範囲を選択します。',
      ventana: 'ウィンドウ',
      ventanaAyuda: '開いているウィンドウから 1 つ選びます。',
      pantalla: '全画面',
      pantallaAyuda: 'カーソルがある画面です。',
      atajoActivo: (atajo) => `グローバルショートカットが有効です: ${atajo}（範囲）。`,
      atajoInactivo: 'グローバルショートカットはありません。設定で有効にしてください。',
      noDisponible: 'このコンピューターでは画面キャプチャを利用できません。',
      permisoDenegado:
        '画面録画の権限がありません。システム設定で WolfCore Dev に対して有効にしてください。',
      ocupada: 'すでにキャプチャを実行中です。',
    },
    ajustes: {
      titulo: '画面キャプチャ',
      descripcion:
        '範囲、ウィンドウ、全画面を、簡易エディターでキャプチャします。完全にローカルで動作し、ユーザーが決めるまで何もアップロードも保存もされません。',
      activar: 'グローバルショートカット',
      activarAyuda:
        '既定ではオフです。オンにすると、他のプログラムが使用していない場合にのみ登録され、WolfCore Dev を閉じると解除されます。',
      atajo: 'キーの組み合わせ',
      grabar: '変更',
      grabando: 'キーの組み合わせを押してください…',
      grabandoAyuda:
        'Ctrl または Super を別の修飾キー（例: Ctrl+Alt+Shift）と、英字、数字、F キーのいずれかと組み合わせてください。Ctrl+C などの一般的なショートカットは避けてください。',
      formato: '保存時の形式',
      activado: (atajo) => `ショートカット ${atajo} を有効にしました。`,
      desactivado: 'ショートカットを無効にしました。',
      ocupado: (atajo) =>
        `ショートカット ${atajo} はすでに別のプログラムで使用されているため、何も変更していません。別の組み合わせをお試しください。`,
      ocupadoInicio:
        '保存されたショートカットはすでに別のプログラムで使用されており、登録されませんでした。別の組み合わせを選んでください。',
      sinPermiso:
        'macOS では画面録画の権限が必要です。初めてキャプチャするときに確認が表示されます。',
      formatoGuardado: '形式を保存しました。',
    },
  },
  ajustes: {
    telegram: {
      activoAyudaConectado:
        'オン：WolfCore Dev は Telegram に接続されています。Telegram へ接続するだけで、ポートは開きません。',
      activoAyudaSinConexion: 'オンですが、まだ Telegram に接続されていません。',
      vinculoTitulo: '連携済みチャット',
      vinculoAyuda:
        'ボットを使えるのはプライベートチャット1つだけです。ご自身の Telegram アカウントからボットに /start を送ると、ここに表示されるので承認してください。承認するまで、ボットは何もしません。',
      esperando: '誰かがボットに /start を送るのを待っています…',
      pendientesTitulo: '/start を送ったチャット',
      sinUsuario: '@ユーザー名なし',
      aprobar: '承認',
      descartar: '破棄',
      aprobarTitulo: 'このチャットを連携しますか？',
      aprobarTexto:
        '{nombre}（{usuario}、id {id}）は、サービスの状態の確認、起動と停止（確認あり）、Zen-Pas への質問ができるようになります。ご自身の場合のみ承認してください。',
      aprobarConfirmar: 'はい、私のチャットです',
      vinculado: '{nombre}（{usuario}、id {id}）と連携済みです。',
      desvincular: '連携を解除',
      desvincularTitulo: 'このチャットの連携を解除しますか？',
      desvincularTexto:
        'ボットはこのチャットへの返信と通知をやめます。あとで別のチャットを連携できます。',
      desvincularConfirmar: '連携を解除',
      avisosTitulo: 'Telegram に送る通知',
      avisosAyuda:
        'ベルと同じ通知のうち、チェックしたものだけです。同じ種類は1分に1件、全体で1時間に20件まで。本文にパスやキーは含まれません。',
      iaTitulo: 'Zen-Pas への質問',
      iaAyuda:
        'チャットに書いた自由な文章には Zen-Pas が答えます。ルールとシークレット保護は同じです。',
      iaModelo: '回答に使うモデル',
      iaLocal: 'ローカルモデル（Ollama）',
      iaNube:
        'このモデルはクラウドで動作します。質問の文章はコンピューターの外へ送信されます。ボットは初回に知らせ、「はい」を待ちます。',
      iaNubeAceptada: 'このモデルについては、すでにこの注意を承諾済みです。',
      ignorados: '他のチャットから無視したメッセージ：{n}',
      registroTitulo: 'ローカルの記録',
      registroAyuda:
        '連携したチャットの受信・送信内容です。トークンやキーは含まれません。このコンピューターにのみ保存されます。',
      registroVacio: 'まだ記録はありません。',
      registroBorrar: '記録を消去',
      sentidoRecibido: '受信',
      sentidoEnviado: '送信',
      sentidoSistema: 'システム',
      errorGuardar: 'Telegram の変更を保存できませんでした',
      titulo: 'Telegram',
      descripcion:
        'WolfCore Dev の通知をスマートフォンで受け取り、プライベートチャットからサービスを操作できます。ポートは開きません。アプリは Telegram へ接続するだけです。',
      estadoConectado: '接続済み',
      estadoDesconectado: '未接続',
      estadoError: 'エラー',
      estadoSinConfigurar: '未設定',
      pasosTitulo: 'ボットの作り方（最初の一度だけ）',
      paso1: '1. Telegram で @BotFather（青い認証マーク付き）を探し、/newbot と送ります。',
      paso2:
        '2. ボットの名前を決め、次に「bot」で終わるユーザー名（例：my_wolfcore_bot）を決めます。',
      paso3:
        '3. @BotFather がトークン（123456789:AAH… のような一行）を返します。コピーしてください。トークンを持つ人はボットを操作できます。共有しないでください。',
      paso4:
        '4. 下に貼り付けて「保存してテスト」を押します。暗号化してこのコンピューターに保存され、二度と表示されません。',
      tokenEtiqueta: 'ボットのトークン',
      tokenPlaceholder: '123456789:AAH…',
      tokenFormato: 'Telegram のトークンに見えません。数字、コロン、英字で、空白は含みません。',
      guardarProbar: '保存してテスト',
      cambiar: '変更',
      probar: 'テスト',
      quitar: 'トークンを削除',
      cancelar: 'キャンセル',
      tokenGuardado: 'トークンを保存済み（暗号化）',
      botEs: 'ボットは @{usuario} です。',
      abrirBot: 'Telegram で t.me/{usuario} を開き、/start と送ってください。',
      probarOk: 'Telegram が応答しました。ボット @{usuario} は動作しています。',
      quitarTitulo: 'Telegram のトークンを削除しますか？',
      quitarTexto:
        '暗号化されたトークンを削除し、チャットの連携を解除します。ボットは動作しなくなります。再び使うにはトークンを貼り付け直す必要があります。',
      quitarConfirmar: 'トークンを削除',
      activo: 'Telegram を有効化',
      activoAyuda: 'オフの間、WolfCore Dev は Telegram に接続しません。',
    },
    herramientas: {
      pathAbrirVariables: '環境変数を開く',
    },
    indiceAria: '設定のセクション',
    avisos: {
      tipos: {
        'salud-disco': 'ディスクの健全性の通知',
        'copia-seguridad': 'バックアップの通知',
        github: githubJa.tipoAviso,
      },
    },
  },
  avisos: {
    verSaludDiscos: 'ディスクの健全性を見る',
    hacerRespaldo: '今すぐバックアップ',
  },
  herramientas: {
    diff: {
      vacio: '比較するテキストを入力するか読み込んでください。',
    },
    analizadorUrl: {
      copiarConClave: 'コピー（パスワードを含む）',
      copiarSinClave: 'パスワードなしでコピー',
      avisoSinTls:
        '暗号化されていないスキーム（http、ws、ftp）です。ネットワーク上の内容は読み取りや改ざんが可能です。',
      avisoCredenciales:
        'この URL にはユーザー名またはパスワードが含まれています。共有したり、人目に付く場所に残したりしないでください。見た人が利用できてしまいます。',
      avisoHomografo:
        '名前に複数の文字体系が混在しているか、ラテン文字に似た文字が使われています（{etiquetas}）。別のサイトになりすました同形異字の可能性があります。',
      avisoRastreo: 'トラッキング用のリンクのようです：{claves}。',
      avisoEsquema: 'スキームがなかったため https:// とみなしました。',
      quitarRastreo: 'トラッキングを削除',
      resultado: '結果の URL',
      componente: 'コンポーネントのエンコード／デコード',
      componenteAyuda:
        'パラメーターの値やパスのセグメントに便利です（パーセントエンコード：スペース = %20）。',
      codificar: 'エンコード',
      decodificar: 'デコード',
      decodificarMal: '有効な % シーケンスではないため、デコードできません。',
      ayuda:
        'URL を貼り付けると、パーツごとに確認し、パラメーターを編集し、トラッキングや不審なリンクを検出できます。すべてこのコンピューター内で処理され、ネットワーク要求は一切送信されません。',
      entrada: '解析する URL',
      limpiar: 'クリア',
      invalida: '有効な URL ではないようです。',
      larga: 'URL が長すぎます（最大 {maximo} 文字）。',
      esquema: 'スキーム',
      usuario: 'ユーザー',
      clave: 'パスワード',
      host: 'ホスト',
      hostUnicode: 'Unicode 表記',
      puerto: 'ポート',
      puertoDefecto: '{puerto}（スキームの既定）',
      ninguno: '（なし）',
      ruta: 'パス',
      segmentos: 'セグメント（デコード済み）',
      fragmento: 'フラグメント',
      parametros: 'クエリパラメーター',
      colClave: 'キー',
      colValor: '値',
      anadir: 'パラメーターを追加',
      quitar: 'パラメーター {clave} を削除',
    },
    areaJuego: {
      abrirArchivo: 'ファイルを開く…',
      guardarArchivo: '名前を付けて保存…',
      guardado: '{archivo} に保存しました。',
      salida: '標準出力',
      salidaError: '標準エラー出力',
      sinSalida: '（空）',
      truncada: '{tope} に切り詰めました。表示されている以上の出力があります。',
      codigoSalida: '終了コード',
      tiempo: '所要時間',
      finPlazo: '制限時間 {segundos} 秒を超えたため中断しました。',
      finDetenido: '完了前に停止しました。',
      senal: 'シグナル {senal} で終了しました。',
      vacio: '実行するコードを入力してください。',
      editorAria: 'スニペットのコード',
      ayuda:
        'コードの断片を書き、言語を選んで「実行」を押します。プロジェクトを作らずに練習や確認ができます。',
      aviso:
        'コードは、お使いのコンピューター上で、あなたの権限で実行されます。ファイルの読み取り・変更・削除やネットワークの利用が可能です。隔離された環境（サンドボックス）ではありません。理解できるコードだけを実行してください。',
      nota: '実行ごとに専用の一時フォルダー（終了時に削除）と最小限の環境（WolfCore Dev の変数やキーなし）を使い、同時に実行できるスニペットは 1 つだけです。',
      lenguaje: '言語',
      version: 'バージョン',
      predeterminada: '{version}（既定）',
      sinRuntime: '{lenguaje} のバージョンがインストールされていません。',
      irVersiones: 'バージョンへ移動',
      ejecutar: '実行',
      ejecutando: '実行中…',
      detener: '停止',
      atajo: 'Ctrl+Enter で実行',
      plazo: '制限時間（秒）',
      entrada: '標準入力（任意）',
      entradaAyuda: 'プログラムが標準入力で受け取るテキスト。',
      ejemplo: 'サンプル',
      ejemploHola: 'Hello world',
      ejemploBucle: 'ループ',
      ejemploFuncion: '関数',
      modos: 'プレイグラウンドのモード',
      modoEditor: 'エディター',
      modoRetos: 'チャレンジ',
      retos: {
        titulo: '学習チャレンジ',
        intro:
          '練習用の短い問題です。答えを選んで解説を読んでください。何も実行せず、インターネットも使いません。',
        lenguaje: '言語',
        nivel: 'レベル',
        niveles: {
          todos: 'すべて',
          facil: 'やさしい',
          medio: 'ふつう',
          dificil: 'むずかしい',
        },
        tipos: {
          imprime: '何が出力される？',
          completa: '空欄を埋める（___）',
          error: 'エラーは何行目？',
          orden: '正しいコマンドを選ぶ',
        },
        puntos: 'ポイント',
        racha: '連続正解',
        aciertos: '正解',
        record: '記録',
        recordValor: (puntos, racha) => `${puntos} pt · 連続 ${racha}`,
        progreso: (n, total) => `${total} 問中 ${n} 問目`,
        tabla: (nombre) => `テーブル ${nombre}`,
        debeImprimir: '出力されるべき内容:',
        linea: (numero) => `${numero} 行目`,
        sinFilas: '（行なし）',
        correcto: (puntos) => `正解！ +${puntos} ポイント`,
        incorrecto: (respuesta) => `違います。正解は: ${respuesta}`,
        siguiente: '次のチャレンジ',
        terminado: (n, total, puntos) =>
          `このラウンドは終了: ${total} 問中 ${n} 問正解、${puntos} ポイント。`,
        otraVez: 'もう一度',
        nota: '記録はこのコンピューターにだけ保存されます。解説はスペイン語と英語です。',
      },
    },
    vozATexto: {
      ayuda:
        'whisper.cpp で音声ファイルや自分の声を文字起こしします。処理はすべてこのパソコン内で行われ、音声もテキストも外に出ることはありません。',
      avisoTiempo:
        '対応するグラフィックスカードがない場合、文字起こしはプロセッサで行われ、特に small モデルでは音声の長さの何倍もかかることがあります。最小モデルははるかに速いですが、誤りが増えます。',
      fuente: '文字起こしする音声',
      zona: '音声ファイルをドロップまたは選択',
      formatos:
        '対応形式：{formatos}。M4A、AAC、動画は先に変換が必要です。このバージョンには音声変換機能はありません。',
      elegir: '音声を選択…',
      cambiar: '変更…',
      indicador: '● 録音中：マイクがオンです',
      grabacionLista: '録音ができました（{t}）。「文字起こし」を押してください。',
      sinMicrofono:
        'マイクを使用できませんでした。Windows の「設定 › プライバシー › マイク」でアクセスが許可されているか、マイクが接続されているか確認してください。',
      muyCorta: '録音が短すぎます。話している間はボタンを押し続けてください。',
      modelo: 'モデル',
      idioma: '音声の言語',
      automatico: '自動検出',
      sinMotor: '文字起こしするには、まずプログラムとモデルを 1 つ以上インストールしてください。',
      transcribir: '文字起こし',
      transcribiendo: '文字起こし中…',
      resultado: '文字起こしの結果（修正できます）',
      vacio: '音声に話し声が検出されませんでした。',
      info: '所要時間 {segundos} 秒',
      detectado: '検出された言語：{idioma}',
      copiar: 'コピー',
      copiado: 'テキストをコピーしました。',
      guardarTxt: '.txt として保存…',
      guardarSrt: '字幕 .srt を保存…',
      guardado: '{ruta} に保存しました。',
      motorTitulo: 'whisper.cpp プログラム',
      motorBloqueado:
        'このプログラムには検証できる公式ハッシュがないため、インストールされません。',
      modelosTitulo: 'モデル（1 つ以上インストール）',
      modelosAyuda:
        '最小モデルは最も速い反面、誤りが最も多くなります。small モデルはより正確ですが、サイズが大きく遅くなります。各モデルはご依頼のときだけダウンロードされます。',
      primeroPrograma: 'モデルを使うには、先に whisper.cpp プログラムをインストールしてください。',
      descripciones: {
        tiny: '最小：最速。短いメモや低スペックのパソコン向け。',
        base: 'ベース：日常使いに向く、速度と精度のバランス。',
        small: 'スモール：より高精度。長い口述や複数言語向け。',
        'medium-q5_0': 'ミディアム：少ないメモリで高精度（圧縮版）。',
        'large-v3-turbo-q5_0': 'ターボ圧縮版：大型モデルに近い精度。RAM 16 GB 以上のパソコン向け。',
        'large-v3-turbo': 'ターボ完全版：最高精度。重く、より多くのメモリが必要。',
      },
      niveles: {
        rapido: '高速',
        equilibrado: 'バランス',
        preciso: '高精度',
        muyPreciso: '超高精度',
      },
      recomendado: 'このパソコンにおすすめ',
      ram: 'RAM ≈ {ram}',
      modelos: {
        'medium-q5_0': 'Medium (q5_0)',
        'large-v3-turbo-q5_0': 'Large-v3 Turbo (q5_0)',
        'large-v3-turbo': 'Large-v3 Turbo',
        tiny: '最小（tiny）',
        base: '標準（base）',
        small: '小（small）',
      },
      empezarGrabar: 'クリックして録音',
      detenerGrabar: '停止',
      tope: '最大 {m} 分。Esc でも停止します',
      privacidad:
        'マイクを使うのは「クリックして録音」を押してから「停止」（または Esc）を押すまでです。録音はウィンドウのメモリーにだけあり、保存されず、このコンピューターの外にも出ません。',
    },
    textoAVoz: {
      ayuda:
        'ニューラル音声（sherpa-onnx で動く Kokoro と Piper）でテキストを音声にします。すべてこのコンピューター上で行われ、テキストは外部に送信されません。',
      voz: '音声',
      sinVoz: '始めるには、下で音声をインストールしてください。',
      texto: 'テキスト',
      placeholder: '聞きたいテキストを入力または貼り付け…',
      contador: '{n} / {max} 文字',
      velocidad: '速度：{v}×',
      escuchar: '再生',
      generando: '生成中…',
      detener: '停止',
      guardarWav: '.wav として保存…',
      guardado: '{ruta} に保存しました。',
      duracion: '音声の長さ {segundos} 秒',
      noSuena: 'このウィンドウでは音声を再生できませんでした。',
      motorTitulo: '音声プログラム（sherpa-onnx）',
      vocesTitulo: '音声（1 つ以上インストール）',
      vocesAyuda:
        'Kokoro はより自然に聞こえ、Piper の音声は軽量です。各音声は必要なときだけダウンロードされます。',
      calidad: '品質：{q}',
      probar: '音声を試す',
      primeroPrograma:
        '音声を使うには、先に音声プログラム（sherpa-onnx）をインストールしてください。',
      calidades: {
        x_low: '非常に低い',
        low: '低い',
        medium: '中',
        high: '高い',
      },
    },
    imagenATexto: {
      capturar: '画面の範囲をキャプチャ',
      capturaPermiso: '画面をキャプチャする権限がありません。',
      capturaOcupada: 'すでにキャプチャが開いています。',
      capturaNoDisponible: '画面キャプチャを開けませんでした。',
      modo: '画像の内容',
      modos: {
        texto: 'テキスト',
        codigo: 'コード・シリアル',
        tabla: '表・段組み',
        linea: '1 行',
      },
      modosAyuda: {
        texto: '段落、文書、スクリーンショット。',
        codigo:
          'プロダクトキー、シリアル番号、コード：辞書を使わず、許可した文字だけを読み取ります。',
        tabla: '列をスペースでそろえたまま読み取ります。',
        linea: 'タイトルや入力欄のような 1 行のテキスト。',
      },
      listaBlanca: '許可する文字',
      listaBlancaAyuda:
        'A-Z や 0-9 のような範囲と個別の文字。末尾のハイフンはハイフンとして扱います。',
      patron: '想定する内容',
      patrones: {
        alfanumerico: '英字と数字',
        digitos: '数字のみ',
        letras: '英字のみ',
      },
      corregir: 'よくある取り違えを直す（0/O、1/I/l、5/S、8/B）',
      corregido: 'よくある取り違えを修正済み',
      preprocesar: '読み取る前に画像を補正',
      preprocesarAyuda:
        '小さな文字を拡大し、傾きを直し、ノイズを除去し、暗い背景の明るい文字を変換します。',
      verProcesada: '補正後の画像を表示',
      ocultarProcesada: '補正後の画像を隠す',
      preparando: '画像を準備中…',
      procesado: {
        escala: '×{n} に拡大',
        sinEscala: '元のサイズ',
        invertida: '色を反転',
        girada: '{grados}° 補正',
        sinRuido: 'ノイズ除去',
        noDisponible: 'この画像は大きすぎて補正できません。そのまま読み取ります。',
      },
      codigos: 'QR コードとバーコードも読み取る',
      copiarAuto: '完了したらテキストをクリップボードにコピー',
      copiadoAuto: 'テキストを読み取り、クリップボードにコピーしました。',
      dudosas: '不確かな単語を強調表示（{n}）',
      resaltar: '不確かな単語を強調したテキスト',
      confianzaPalabra: '信頼度：{confianza}%',
      codigosTitulo: '読み取ったコード',
      enlacesTitulo: '見つかったリンクと連絡先',
      tipos: {
        url: 'リンク',
        correo: 'メール',
        telefono: '電話',
      },
      abrir: '開く',
      historial: '最近の読み取り',
      historialAyuda:
        'このセッションのメモリにだけ保持します。ディスクには保存されず、アプリを閉じると消去されます。',
      borrarHistorial: '履歴を消去',
      restaurar: '表示してコピー',
      atajo: 'グローバルショートカット「キャプチャして読み取る」',
      atajoAyuda:
        '{atajo} を押すと、どのプログラムからでも画面の範囲を選び、そのテキストをここで読み取れます。オンにした場合にのみ登録されます。',
      atajoOcupado: '{atajo} は別のプログラムが使用中のため、オンにできませんでした。',
      atajoActivado: 'ショートカットをオンにしました。',
      atajoDesactivado: 'ショートカットをオフにしました。',
      ayuda:
        'Tesseract で画像やスクリーンショットの文字を読み取ります。処理はすべてこのパソコン内で行われ、画像が外に出ることはありません。',
      zona: '画像をドロップ、選択、または貼り付け（Ctrl+V）',
      elegir: '画像を選択…',
      cambiar: '変更…',
      pegar: 'クリップボードから貼り付け',
      sinImagenPortapapeles: 'クリップボードに画像がありません。',
      nombrePegada: '貼り付けた画像',
      nombreCaptura: 'スクリーンショット',
      idiomas: 'テキストの言語（最大3つ）',
      sinIdiomas: '読み取るには、上の「言語データ」で言語を少なくとも1つインストールしてください。',
      leer: 'テキストを読み取る',
      leyendo: '読み取り中…',
      cancelar: 'キャンセル',
      consejo:
        '鮮明でまっすぐ、コントラストの高い文字ほどよく読み取れます。傾いた写真やぼやけた写真は失敗しやすくなります。',
      resultado: '読み取ったテキスト（修正できます）',
      vacio: '画像の中にテキストが見つかりませんでした。',
      info: '平均信頼度：{confianza}% · {segundos} 秒',
      copiar: 'コピー',
      copiado: 'テキストをコピーしました。',
      guardar: '.txt として保存…',
      guardado: '{ruta} に保存しました。',
      datosTitulo: '言語データ（少なくとも 1 つインストール）',
      datosAyuda:
        '各言語は小さな任意のダウンロードで、公式配布元が公開するハッシュで検証されます。依頼しない限り何もダウンロードされません。',
    },
    motoresLocales: {
      instalar: 'インストール',
      quitar: '削除',
      instalado: 'インストール済み',
      instaladoVersion: 'インストール済み（バージョン {version}）',
      bloqueado: 'ブロック中：公式のハッシュがありません',
      preparando: '準備中…',
      descargando: 'ダウンロードして検証中… {pct}%',
      cancelar: 'ダウンロードをキャンセル',
      confirmarTitulo: '{nombre} をダウンロード',
      confirmarTexto:
        '公式の配布元から {tam} をダウンロードし、インストール前にハッシュで検証します。これは任意です。他には何もダウンロードされず、その後の操作がパソコンの外に出ることもありません。',
      confirmarSi: 'ダウンロード',
      quitarTitulo: '{nombre} を削除',
      quitarTexto: 'このパソコンから削除されます。いつでも再インストールできます。',
      quitarSi: '削除',
      listo: '{nombre} をインストールしました。',
      quitado: '{nombre} を削除しました。',
    },
    promptWsl: {
      titulo: 'WSL で（Windows 内の Linux）',
      intro: p12Ja.wsl.intro,
      sinWsl:
        'このパソコンでは WSL の準備がまだできていません。先に「WSL」ツールで準備してください。',
      sinDistros: 'WSL にはまだディストリビューションがインストールされていません。',
      distro: 'ディストリビューション',
      programa: 'プログラム',
      usuario: 'Linux ユーザー',
      porDefecto: '既定',
      necesarios: '必要なプログラム',
      hay: 'あり',
      falta: 'なし',
      faltan: (l: string) =>
        `ディストリビューションに不足: ${l}。WSL のターミナルでインストールし（Linux のパスワードを求められます）、ここに戻ってください:`,
      instalado: (n: string) => `${n} はこのユーザーにインストール済みです。`,
      noInstalado: (n: string) => `${n} はこのユーザーにはインストールされていません。`,
      comandoOficial: 'ディストリビューション内で実行される公式コマンド:',
      aplicar: 'WSL で適用',
      confirmarTitulo: (n: string, d: string) => `${d} に ${n} をインストール`,
      confirmarTexto:
        '上に表示した公式インストーラーを、管理者権限なしでディストリビューション内で実行します。GitHub からプログラムをダウンロードし、すでにシェルの設定ファイルがある場合はインストーラー自身がコピーを残してから新しいファイルを作ります。数分かかることがあります。',
      confirmarSi: 'はい、インストールする',
      instalando: 'インストール中…（数分かかることがあります）',
      instaladoOk: 'インストールしました。テーマを選べます。',
      yaEstaba: 'すでにインストール済みでした。',
      temas: 'テーマ',
      sinTemas: 'プログラムをインストールするとテーマが表示されます。',
      temaAyuda: '一部のテーマ（agnoster など）は、ターミナルに Nerd Font が必要です。',
      elegirTema: 'テーマを選択',
      temaEnUso: (n: string) => `使用中のテーマ: ${n}`,
      quitar: 'テーマを削除',
      abrirTerminal: 'このディストリビューションで新しいターミナルを開く',
      sinUsuarios: 'このディストリビューションの /home にユーザーが見つかりません。',
    },
    fuenteTerm: {
      titulo: 'ターミナルでフォントを使う',
      ayuda:
        'ターミナルは自動ではフォントを切り替えません。ここでは Windows Terminal と VS Code の設定のキーを 1 つだけ変更して設定します。ほかには触れません。',
      fuente: '使用するフォント',
      sinFuentes: 'まず上の一覧から Nerd Font をインストールしてください。',
      sinArchivo: '設定が見つかりません（プログラムが未インストールか、一度も開かれていません）。',
      noEditable:
        'このファイルは安全に編集できません（カンマや波かっこの誤りなど）。何も書き込まれません。手動で確認してください。',
      actual: (f: string) => `現在のフォント: ${f}`,
      sinFuente: 'フォント未設定',
      usar: (n: string) => `${n} で使う`,
      propias: (n: number) =>
        `独自のフォントを持つプロファイル: ${n} 件。これらには反映されません。`,
      yaUsa: 'すでにこのフォントを使っています。',
      notaVsCode: 'VS Code では新しいフォントを先頭に置き、以前のものは代替として残します。',
    },
    temasOmp: {
      titulo: 'テーマ',
      ayuda:
        'Oh My Posh の公式テーマを選んでください。プレビューは近似です。実際のアイコンは Nerd Font が描画します。',
      buscar: 'テーマを検索',
      porOmision: '既定のテーマ',
      enUso: (n: string) => `このプロファイルで使用中のテーマ: ${n}`,
      elegido: (n: string) => `選択したテーマ: ${n}`,
      sinResultados: '一致するテーマはありません。',
      faltan:
        '公式テーマはまだダウンロードされていません（同じ公式リリースの約 150 KB。ハッシュを検証します）。',
      descargar: 'テーマをダウンロード',
      descargando: 'ダウンロード中…',
      alterados:
        'ダウンロードしたテーマがダウンロード後に変更されたため、使用されません。もう一度ダウンロードしてください。',
      descargados: 'テーマをダウンロードしました。',
      siguiente:
        'テーマを選んだら「プロファイルのプレビュー」を押すと、書き込まれる内容を正確に確認できます。',
      lista: '利用できるテーマ',
      aproximada: '近似表示',
      sinPrograma: 'テーマを選ぶには、先に Oh My Posh をインストールしてください。',
    },
    archivoAjeno: {
      vistaPrevia: '変更のプレビュー',
      leyenda: '− の行は削除され、+ の行は追加されます。それ以外は変わりません。',
      sinCambios: 'すでにこの状態です。変更はありません。',
      escribir: '変更を書き込む',
      deshacer: '元に戻す',
      deshacerAviso: (c: string) =>
        `ファイル全体が最新のバックアップ（${c}）に戻ります。その後の変更も元に戻ります（プレビューのとおり）。`,
      volverCopia: 'バックアップに戻す',
      hecho: '完了しました。',
      hechoCopia: (c: string) => `完了しました。バックアップ: ${c}`,
      hechoDeshacer: '完了しました。ファイルは最新のバックアップに戻りました。',
      nuevaTerminal:
        '変更を確認するには新しいターミナルを開いてください。すでに開いているものには反映されません。',
      abrirNueva: '新しいターミナルを開く',
      archivo: 'ファイル',
      diffEtiqueta: 'ファイルの差分',
    },
    descomprimir: {
      estados: {
        enlace: '作成しない（リンク）',
        especial: '作成しない（特殊）',
        cifrada: 'パスワード付き',
        metodo: '非対応の方式',
        ruta: '危険なパス',
        duplicada: '名前の重複',
      },
      bloqueos: {
        ruta: 'アーカイブに危険なパス（絶対パス、「..」、ネットワークパス、Windows の予約名、「:」ストリーム）が含まれています。改ざんされているため、何も展開しません。',
        duplicada:
          '重複した名前（大文字小文字は区別しない）があります。展開時にファイルを上書きする手口です。何も展開しません。',
        cifrada: 'パスワード保護されたファイルが含まれており、このツールでは開けません。',
        metodo: 'このツールが対応していない圧縮方式を使っています。',
        entradas: 'エントリ数が設定した上限を超えています（詳細）。',
        bytes: '展開すると設定した上限を超えるサイズになります（詳細）。',
        proporcion: '展開後/圧縮後の比率が不審です。圧縮爆弾の疑いがあります。',
      },
      ayuda:
        '圧縮ファイル（ZIP、7z、RAR、tar.gz、tar.bz2、tar.xz）を選ぶか、ここにドロップしてください。展開前に、すべての内容がサイズ付きで表示されます。保存先フォルダー以外には何も書き込まれず、確認なしに上書きされることもありません。',
      zona: '圧縮ファイルをここにドロップ',
      elegir: 'ファイルを選択…',
      cambiar: '変更…',
      destino: '保存先',
      destinoNueva: 'ファイルと同じ場所の新しいフォルダ: {nombre}',
      elegirCarpeta: '別のフォルダを選択…',
      usarNueva: '新しいフォルダを使う',
      contenido: '内容',
      resumen: 'ファイル {archivos} 個、フォルダ {carpetas} 個',
      omitidos: '作成されないシンボリックリンクまたは特殊ファイル: {n}。',
      colNombre: '名前',
      colTam: 'サイズ',
      mas: 'ほか {n} 件は表示されません。',
      pisaTitulo: '{n} 個のファイルが上書きされます',
      pisaTexto:
        'これらのファイルは保存先フォルダーに既にあり、圧縮ファイルにも同じ名前のファイルがあります。',
      pisaConfirmar: 'はい、これら {n} 個のファイルを上書きする',
      avanzado: '詳細: 安全のための上限',
      limitesAyuda:
        '圧縮「爆弾」（小さなファイルが展開すると数 GB になるもの）への備えです。ファイルを信頼できる場合のみ値を上げてください。',
      limiteMb: '合計サイズの上限 (MB)',
      limiteEntradas: 'エントリ数の上限',
      limiteProporcion: '最大比率（展開後 / 圧縮後）',
      extraer: '展開',
      extrayendo: '展開中…',
      cancelar: 'キャンセル',
      progreso: '{hechos} / {total} ファイル · {bytes}',
      listo: '{ruta} に展開しました: {archivos} ファイル ({bytes})。',
      cancelado:
        'キャンセルしました。展開済みの分は {ruta} に残っています（{archivos} ファイル、{bytes}）。',
      formatos:
        'ZIP、7z、RAR、tar.gz（tgz）、tar.bz2、tar.xz を開けます。ZIP はアプリ自身が読み込み、それ以外は Windows に付属の「tar」プログラムが読み込みます（古い Windows 10 では 7z や RAR を読めない場合があり、その際はお知らせします）。',
      contrasena:
        'パスワード付きのファイルはここでは開けません。作成したプログラムでパスワードを外してください。',
    },
    registroPasos: {
      titulo: '実行した内容',
      ok: '成功',
      fallo: '失敗',
      noEjecutado: '未実行',
      desconocido: '不明',
    },
    promptTerminal: {
      intro:
        '「プロンプト」はコマンドを入力する行です。Oh My Posh、Oh My Zsh、Oh My Bash を使うと、色やアイコン、Git の情報が表示されます。お使いのシステムを選んで手順に従ってください。コマンドは公式のもので、ご自身のターミナルに貼り付けます。Windows では WolfCore Dev からも、プレビューと確認つきで実行できます。',
      sistema: 'お使いのシステム',
      detectar: 'お使いのシステムを検出',
      detectarAyuda:
        'このコンピューターのオペレーティングシステム（現在お使いのもの）を自動で選びます。',
      detectado: (n) => `検出されたシステム：${n}`,
      esteEquipo: 'このコンピューター',
      notaWsl:
        'WSL をお使いの場合は「Linux」を選び、ディストリビューション（たとえば Ubuntu）の中で手順を進めてください。',
      shell: 'お使いのシェル',
      shellAyuda:
        'どちらか分からない場合は、ターミナルで「echo $SHELL」を実行してください。結果が zsh か bash で終わります。',
      hacerloAqui: 'WolfCore Dev から設定する',
      hacerloMano: 'コマンドで手順を進める',
      requisitosTitulo: '1. 必要なものを確認する',
      reqWin:
        'winget が必要です。最新の Windows 10 / 11 には付属しています。次のコマンドで確認できます。',
      reqMac:
        'Zsh と Git が必要です。macOS には標準で含まれています（Git は Xcode のコマンドラインツールと一緒に入ります）。次のコマンドで確認してください。',
      reqZshLinux:
        'Zsh、Git、curl、unzip が必要です。お使いのディストリビューション用の行でインストールしてください（apt：Debian / Ubuntu、dnf：Fedora）。',
      reqBash:
        'Bash 4 以上、Git、curl、unzip が必要です。バージョンを確認し、足りないものはディストリビューション用の行でインストールしてください（apt：Debian / Ubuntu、dnf：Fedora）。',
      instalarTitulo: '2. インストールする',
      instWin: 'Windows 公式のインストーラー winget で Oh My Posh をインストールします。',
      instZsh:
        'Oh My Zsh の公式インストーラーを実行します。プロジェクトのスクリプトをダウンロードして実行し、現在の .zshrc のコピーを保存します。事前に確認したい場合は、公式ページで内容を読めます。',
      instBash:
        'Oh My Bash の公式インストーラーを実行します。プロジェクトのスクリプトをダウンロードして実行し、現在の .bashrc のコピーを保存します。事前に確認したい場合は、公式ページで内容を読めます。',
      fuenteTitulo: '3. Nerd Font をインストールする',
      fuenteTexto:
        'プロンプトのアイコンには Nerd Font（たとえば Meslo）が必要です。ないとアイコンの代わりに四角が表示されます。インストール後、ターミナルの設定でそのフォントを選んでください。',
      fuenteWin: 'Windows では、Oh My Posh のインストール後に（管理者権限は不要）：',
      fuenteMac: 'macOS では Homebrew で：',
      fuenteLinux:
        'Linux では、Nerd Fonts プロジェクトから Meslo をダウンロードし、ご自身のユーザーだけにインストールして、フォントキャッシュを更新します。',
      activarTitulo: '4. 有効にしてテーマを選ぶ',
      actWin:
        'PowerShell のプロファイルを開き、末尾に次の行を追加して保存し、新しいターミナルを開きます。',
      actZsh:
        '「~/.zshrc」を開き、ZSH_THEME の行を好みのテーマに変更して（テーマは公式ページにあります）、新しいターミナルを開きます。',
      actBash:
        '「~/.bashrc」を開き、OSH_THEME の行を好みのテーマに変更して（テーマは公式ページにあります）、新しいターミナルを開きます。',
      volverTitulo: '5. 元に戻す方法',
      volWin:
        'プロファイルから oh-my-posh の行を削除し（または上のパネルの「ブロックを削除」を使い）、必要ならアンインストールします。',
      volZsh:
        'このコマンドは Oh My Zsh を削除し、以前の .zshrc を復元します。その後、新しいターミナルを開いてください。',
      volBash:
        'このコマンドは Oh My Bash を削除し、以前の .bashrc を復元します。その後、新しいターミナルを開いてください。',
      volShell: 'インストーラーがシェルを Zsh に変更し、Bash に戻したい場合：',
      oficial: '公式サイト',
      aviso:
        'ガイドのコマンドはお使いのターミナルで実行され、WolfCore Dev では実行されません。公式プロジェクトのスクリプトをダウンロードして実行するものもあるため、貼り付ける前にお読みください。WolfCore Dev のボタン（Windows のみ）は、常にプレビューとお客様の確認のうえで書き込みます。',
      pasoFuente: '1. フォント（Nerd Font）',
      pasoTema: '2. Oh My Posh のテーマ',
      pasoApariencia: '3. Windows Terminal の外観',
    },
    contrasenas: {
      pestanaGenerar: '生成',
    },
    fuentesNerd: {
      titulo: 'Nerd Font を選ぶ',
      ayuda:
        'Nerd Fonts の公式リリースからダウンロードし、SHA-256 のフィンガープリントを確認して、あなたのユーザーだけにインストールします（管理者権限は不要）。その後、ターミナルやエディターの設定で選んでください。',
      vistaPrevia: 'プレビュー',
      sinVistaPrevia:
        '実際のプレビューはインストール後に表示されます。それまではシステムの等幅フォントで表示します。',
      instalada: 'インストール済み',
      delSistema: 'システムにインストール済み',
      noInstalada: '未インストール',
      instalar: 'インストール',
      instalando: 'ダウンロードとインストール中…',
      quitar: '削除',
      quitarTitulo: (nombre: string) => `${nombre} を削除しますか？`,
      quitarTexto:
        '削除されるのはあなたのユーザーのコピー（レジストリ値とユーザーのフォントフォルダー）だけで、システム側には触れません。ターミナルが使用中の場合は、再起動後に反映されます。',
      instaladaOk: (nombre: string) =>
        `${nombre} をインストールしました。ターミナルの設定で選んでください。`,
      quitadaOk: (nombre: string) => `${nombre} を削除しました。`,
      soloUsuario: 'システムにインストールされたフォントはここから削除できません。',
      buscar: 'フォントを検索…',
      filtro: '表示するフォント',
      todas: (n) => `すべて（${n}）`,
      soloInstaladas: 'インストール済み',
      sinResultados: '検索に一致するフォントはありません。',
      peso: '各フォントにダウンロードサイズを表示しています。',
      quitarVariantes:
        'このフォントでは、ユーザーにインストールされた Mono と Propo の派生も削除されます。',
    },
    wsl: {
      comprobando: '確認中…',
      noSePudoComprobar: '確認できませんでした',
      rebHora: '再起動の予定時刻：',
      dlgComando: '実行されるコマンド：',
      comprobar: '再確認',
      rebTitulo: '再起動が必要です',
      rebTexto:
        'WSL の有効化を完了するには、Windows の再起動が必要です。先に作業内容を保存してください。WolfCore Dev が自動で再起動することはありません。',
      rebMasTarde: '後で再起動',
      rebAhora: '今すぐ再起動…',
      rebRecordatorio:
        'わかりました。都合のよいときに再起動してください。それまで WSL は動作しません。',
      rebDlgTitulo: 'コンピューターの再起動',
      rebDlgTexto:
        'コンピューターは 60 秒後に再起動し、Windows は変更を保存せずにアプリを閉じます。今すぐ作業内容を保存して閉じてください。それまでの間は、ここから取り消せます。',
      rebDlgBoton: '60 秒後に再起動',
      rebProgramado: '60 秒後に再起動するよう予約しました。',
      rebCancelar: '再起動を取り消す',
      rebCancelado: '再起動を取り消しました。',
      listoTitulo: 'WSL の準備ができました',
      listoTexto:
        'WSL はインストールされ、動作しています。ディストリビューション内でターミナルを開けます。',
      listoSinDistro:
        'WSL は動作していますが、ディストリビューションがありません。手順 2 で選んで「WSL をインストール…」を押してください。',
      listoPrimera:
        'ディストリビューションをインストールした直後に一覧に表示されない場合は、スタート メニューから一度開き（例：「Ubuntu」）、ユーザー名とパスワードを設定して初期設定を完了してください。',
      paso2Intro:
        'インストールする内容を選んでください。確認していただいた後に初めて、WolfCore Dev が管理者権限で「wsl.exe --install」を実行します。Windows 側で機能を自分で有効にすることもできます。',
      queInstalar: 'インストールする内容',
      soloMotor: 'WSL のみ（ディストリビューションなし。後で選びます）',
      abrirCaracteristicas: '「Windows の機能」を開く',
      instalar: 'WSL をインストール…',
      dlgTitulo: 'WSL のインストール',
      dlgInstalara: 'インストール内容：',
      dlgEfecto:
        'WSL に必要な Windows の機能が有効になり、選択した内容がダウンロードされます。数分かかることがあり、インターネット接続が必要です。',
      dlgUac:
        'Windows が管理者権限（UAC）を要求します。その権限で実行されるのは、Windows の System32 フォルダーにある wsl.exe に引数「--install」を付けたものだけです。',
      dlgReinicio:
        '完了後に再起動が必要になる可能性が高いです。WolfCore Dev がコンピューターを勝手に再起動することはありません。いつ再起動するかはご自身で決められます。',
      dlgEntiendo: '管理者権限が要求されること、再起動が必要になる場合があることを理解しました',
      dlgBoton: '管理者権限でインストール',
      resInstalado:
        'インストールが完了しました。Windows が求める場合は、再起動して WSL を完了させてください。',
      resCancelado: '管理者権限の確認が取り消されたため、何もインストールされていません。',
      resTiempo: '待機時間が切れました。どこまで進んだかは不明です。「再確認」を押してください。',
      resFallo: 'インストールが正常に終了しませんでした。下の記録を確認してください。',
      etapaNoInstalado: 'WSL はまだインストールされていません',
      etapaVirtualizacionApagada: '仮想化を有効にする必要があります',
      etapaReinicioPendiente: 'コンピューターの再起動が必要です',
      etapaSinDistribucion: 'WSL はインストール済みですが、ディストリビューションがありません',
      etapaListo: 'WSL の準備ができました',
      paso1: '1. 要件を確認する',
      paso2: '2. WSL をインストールする',
      paso3: '3. コンピューターを再起動する',
      paso4: '4. WSL を使う',
      reqArchivo: 'プログラム wsl.exe',
      reqMotor: 'WSL エンジン',
      reqMaquinaVirtual: '仮想マシン プラットフォーム',
      reqSubsistema: 'Linux 用 Windows サブシステム',
      reqVirtualizacion: 'ファームウェア（BIOS/UEFI）の仮想化',
      reqReinicio: 'Windows の再起動が保留中',
      valEncontrado: '見つかりました',
      valNoEncontrado: '見つかりません',
      valResponde: '応答あり',
      valNoResponde: '応答なし',
      valActivada: '有効',
      valDesactivada: '無効',
      valSi: 'はい',
      valNo: 'いいえ',
      valDesconocido: '不明',
      reqNota:
        '「不明」と表示される項目は、管理者権限なしでは読み取れませんでした。問題があるという意味ではありません。',
      virtApagada:
        'ファームウェア（BIOS/UEFI）で仮想化が無効になっているため、WSL は動作できません。これは Windows からは変更できません。再起動してファームウェアの設定画面（通常は起動時に Del、F2、F10 キー）を開き、「Intel Virtualization Technology」または「SVM Mode」（AMD）を有効にしてください。',
      intro:
        'WSL を使うと Windows の中で Linux を利用できます。このガイドが手順を案内し、確認なしにコンピューターを変更することはありません。',
      noDisponible: 'このコンピューターでは WSL を利用できません。',
      sinDistribuciones: 'WSL にディストリビューションがインストールされていません。',
      distribucion: 'ディストリビューション',
      estado: '状態',
      version: 'バージョン',
      porDefecto: '既定',
      interna: 'Docker Desktop の内部用：開きません',
      abrirTerminal: 'ターミナルを開く',
      puertos:
        'WSL はディストリビューションのポートを自動で 127.0.0.1 に公開します。WolfCore Dev はポートを開いたり転送したりしません。',
      abierta: 'ターミナルを開きました。',
      windowsTitulo: 'Windows のオプション',
      windowsTexto:
        'WSL の状態にかかわらずいつでも使えます。「Windows の機能」ウィンドウを開くか、管理者として PowerShell で WSL をインストールします（Windows が許可を求めます。先にここで確認します）。',
      instalarPs: 'PowerShell で WSL をインストール（管理者）…',
      comandoPs: '同じ処理のコマンド（管理者の PowerShell で自分で実行する場合）:',
      caracteristicasNo:
        '「Windows の機能」を開けませんでした。ご自身で開いてください。［スタート］をクリックし、「Windows の機能」と入力して「Windows の機能の有効化または無効化」を選びます。',
    },
    edicionWindows: {
      puntoDlgTitulo: '復元ポイントの作成',
      puntoDlgTexto:
        'Checkpoint-Computer で復元ポイントを作成するため、Windows が管理者権限（UAC）を要求します。他は何も変更されません。システムの保護が無効の場合は作成されません。',
      puntoDlgBoton: '管理者権限で作成',
      dlgTitulo: 'Windows Home から Pro への変更',
      dlgPasos: '管理者権限の確認（UAC）は 1 回だけで、次の順に実行されます。',
      dlgClave:
        'このキーは Microsoft が公開しているエディション アップグレード用の汎用キーです。ライセンスではなく、Windows のライセンス認証も行いません。',
      dlgReinicio:
        '変更の最後には、WolfCore Dev ではなく Windows 自身（changepk.exe）が再起動を行い、完了後すぐに始まることがあります。確認する前に作業内容を保存してください。',
      dlgEntiendo:
        'ライセンスを購入するまで Windows のライセンス認証が行われないことを理解しました',
      dlgBoton: '管理者権限で Pro に変更',
      resHecho:
        '手順を実行しました。完了するために、Windows がコンピューターを再起動するか、再起動を求めます。作業内容を保存してください。',
      resCancelado: '管理者権限の確認が取り消されたため、何も変更されていません。',
      resTiempo:
        '待機時間が切れました。変更がどこまで進んだかは不明です。エディションを確認してください。',
      resFallo: '変更が正常に終了しませんでした。下の記録を確認してください。',
      aviso:
        'Microsoft が公開しているエディション アップグレード用の汎用キー（ライセンスではありません）を使って、エディションを Pro に変更します。正規の Windows Pro ライセンスを購入して入力するまで、Windows は Pro のままライセンス認証されない状態になります。',
      antesTitulo: '始める前に',
      antesTexto:
        '作業内容を保存して閉じてください。変更中に Windows が再起動します。先に復元ポイントを作成することをおすすめします。',
      puntoBoton: '復元ポイントを作成',
      puntoAyuda:
        '管理者権限を要求します。Windows のドライブでシステムの保護が有効な場合にのみ機能します。',
      puntoCreado: '復元ポイントを作成しました。',
      puntoApagada:
        '作成できませんでした。システムの保護が無効になっているようです。「システムの保護」で有効にするか、復元ポイントなしで自己責任で続行できます。',
      puntoCancelado: '管理者権限の確認が取り消されたため、復元ポイントは作成されていません。',
      puntoTiempo:
        '待機時間が切れました。作成されたかどうかは不明です。「システムの保護」で確認してください。',
      puntoFallo: '復元ポイントを作成できませんでした。',
      cambiar: 'Windows Pro に変更…',
      releer: 'エディションを再確認',
      intro:
        'このコンピューターの Windows エディションを表示し、Home の場合は Pro への変更を案内します。エディションの確認に管理者権限は不要です。',
      edicion: 'エディション',
      home: 'Windows Home',
      pro: 'Pro 以上',
      otra: 'その他のエディション',
      noLeida: 'Windows のエディションを読み取れませんでした。',
      guiaHome:
        'このコンピューターは Windows Home です。ここから Pro に変更できますが、先に内容をお読みください。',
      pasos:
        '完了して再起動すると、Windows は Pro のままライセンス認証されていない状態になります。認証するには、正規の Windows Pro ライセンスを購入し、[設定] › [ライセンス認証] で入力してください。',
      abrir: 'ライセンスの購入または入力（ライセンス認証）',
      noAbrio: '開けませんでした。設定 › システム › ライセンス認証を開いてください。',
      yaPro: 'このコンピューターはすでに Pro 以上のエディションです。',
      sinClaves:
        'WolfCore Dev には認証回避ツールやサードパーティ製ツールは含まれず、プロダクト キーを求めたり保存したりすることもありません。使用するのはエディション変更用の Microsoft 公開の汎用キーのみで、これはライセンスではありません。',
      version: 'バージョン',
      compilacion: (c: string) => `ビルド ${c}`,
      soloIdiomaTitulo:
        'Windows Home Single Language: Pro への切り替えは失敗することが多くあります',
      soloIdiomaTexto:
        'このエディション（Home Single Language）は多くのノートパソコンに最初からインストールされています。Windows Pro の汎用キーを使うと、このエディションは汎用キーによるアップグレードに対応していないため、Windows は通常エラーを表示して変更を拒否します。選択肢は次のとおりで、いずれも必須ではありません。',
      soloIdiomaOpciones: [
        'とにかく試す：失敗しても何も壊れず、バージョンによっては成功します。',
        'Windows Pro のライセンスを購入し、［設定］›［ライセンス認証］に入力する：Windows がそのライセンスでアップグレードします。',
        'Pro の機能が不要であれば Home のまま使う：WSL 2 と Docker Desktop は Home でも動作します。',
      ],
      proteccionTitulo: 'システムの保護',
      proteccionQue:
        'システムの保護は、システムの状態のコピー（復元ポイント）を保存する Windows の機能です。エディションの変更がうまくいかなかった場合、このコピーで元の状態に戻せます。',
      proteccionPorque:
        'エディションを変更する前に有効にしておくことが重要です。無効のままでは復元ポイントを作成できず、問題が起きても戻るためのコピーがありません。',
      proteccionEstado: '状態',
      proteccionActiva: '有効',
      proteccionApagada: '無効',
      proteccionDesconocida: '確認できませんでした',
      proteccionReleer: 'もう一度確認',
      proteccionDirectiva:
        'このコンピューターのポリシー（組織または管理者による設定）で無効になっています。Windows の画面からは有効にできません。',
      proteccionPasosTitulo: '有効にする方法',
      proteccionPasos: [
        'Win + R キーを押し、SystemPropertiesProtection と入力して Enter キーを押します（または下のボタンを使います）。',
        '「保護設定」で C: ドライブ（システム）を選択します。',
        '「構成…」をクリックします。',
        '「システムの保護を有効にする」を選択します。',
        '「最大使用量」はディスクの 5% から 10% の間に設定します。',
        '「OK」をクリックしてウィンドウを閉じます。その後「もう一度確認」をクリックします。',
      ],
      proteccionAbrir: 'システムの保護を開く',
      proteccionNoAbrio:
        '開けませんでした。Win + R キーを押し、SystemPropertiesProtection と入力して Enter キーを押してください。',
      puntoTitulo: '復元ポイント',
      puntoNecesitaProteccion:
        '最初に上の「システムの保護」を有効にしてください。無効のままでは復元ポイントを作成できず、権限の要求も行われません。',
      puntoReciente:
        '最近の復元ポイントがすでに存在します。Windows は 24 時間に 1 つしか作成しません。このポイントで元に戻せるため、続行できます。',
    },
    ohMyPosh: {
      politicaRebaja:
        '注意: 現在のポリシーは既定より厳格です（AllSigned、または明示的に設定済み）。RemoteSigned に変更すると、お使いのユーザーのセキュリティが下がります。ローカルのスクリプトに署名が不要になります。',
      politica: 'PowerShell の実行ポリシー',
      politicaBloquea: (politica: string) =>
        `PowerShell がプロファイルの実行を許可していないため（現在のポリシー: ${politica}）、Oh My Posh は表示されません。`,
      politicaDirectiva:
        'このポリシーは組織のグループ ポリシーで設定されているため、WolfCore Dev では変更できません。',
      politicaCorregir: '自分のプロファイルを許可する（RemoteSigned、自分のユーザーのみ）',
      politicaExplica:
        'ポリシーは、お使いのユーザーに対してのみ（管理者権限なしで）RemoteSigned に変更されます。プロファイルなどご自身のスクリプトは実行でき、インターネットからダウンロードしたスクリプトには引き続き署名が必要です。コンピューターや他のユーザーの設定は変更されません。',
      politicaSi: 'はい、自分のユーザーに対して変更する',
      politicaHecha:
        '完了: PowerShell でプロファイルを実行できるようになりました。新しいターミナルを開いて確認してください。',
      politicaSigue:
        'ポリシーが引き続きプロファイルをブロックしています。コンピューターの別の規則が設定している可能性があります。新しいターミナルでお試しください。',
      fuenteInstalar: 'Meslo フォントをインストール',
      fuenteInstalando: 'フォントをインストール中…',
      fuenteInstalada:
        'フォントをインストールしました。ターミナルの設定で「MesloLGM Nerd Font」を選び、新しいターミナルを開いてください。',
      fuenteAviso:
        'このボタンは Oh My Posh 自身で、GitHub 上の公式 Nerd Fonts プロジェクトから Meslo フォント（Nerd Font）をダウンロードし、管理者権限なしで自分のユーザーにのみインストールします。インターネット接続が必要です。',
      fuenteSitio: 'nerdfonts.com を開く',
      abrirTerminal: 'ターミナルを開く',
      intro:
        'Oh My Posh は PowerShell に色付きで Git 情報を表示するプロンプトです。WolfCore Dev は公式リリースからダウンロードし（ハッシュ検証済み）、プロファイルにはマーク付きのブロックを 1 つだけ書き込みます。プレビューとバックアップ付きです。',
      programa: 'プログラム',
      instalado: (version: string) => `インストール済み（バージョン ${version}）`,
      noInstalado: '未インストール',
      alterado:
        'インストール後にファイルが変更されたため、使用されません。もう一度インストールしてください。',
      instalar: 'Oh My Posh をインストール',
      instalando: 'インストール中…',
      perfil: 'PowerShell プロファイル',
      perfilNoInstalado: '未インストール',
      vistaPrevia: 'プロファイルのプレビュー',
      sinCambios: '変更なし：プロファイルはすでにこの状態です。',
      poner: 'プロファイルに書き込む',
      quitar: 'ブロックを削除',
      aplicado: 'プロファイルを更新しました。新しいターミナルを開いて確認してください。',
      copia: (ruta: string) => `以前のプロファイルのコピー：${ruta}`,
      fuente: 'Nerd Font フォント',
      fuenteDetectada: 'このコンピューターには Nerd Font がインストールされています。',
      fuenteNo: 'Nerd Font が見つかりません。ないと Oh My Posh のアイコンが四角で表示されます。',
      fuenteGuia:
        '手動で行う場合は、PowerShell で次のコマンドを実行する（管理者権限は不要）か、nerdfonts.com からフォントをダウンロードしてください。その後、ターミナルの設定でそのフォントを選びます。',
      nota: 'WolfCore Dev はプロファイルを実行しません。WolfCore Dev のマークの間にブロックを書き込むだけで、ほかは変更しません。',
      hayBloque: 'このプロファイルにはすでに WolfCore Dev のブロックがあります。',
    },
    conversor: {
      motorAyudaResumen: 'WolfCore Dev 単体でできる変換と LibreOffice で増える変換',
      necesitaMotor: 'LibreOffice が必要',
      aproximada: 'レイアウトが変わる場合があります',
      variasPaginas: '複数ページの PDF は、1 ページ 1 画像の .zip として保存されます。',
      avisoMotor:
        'この変換には LibreOffice が必要です。下でダウンロードする（任意のエンジン）か、別の変換を選んでください。',
      cancelar: '変換をキャンセル',
      pdfTitulo: 'PDF ツール',
      pdfAyuda:
        'すべてこのパソコン上で行われ、常に新しいファイルが作られます。元のファイルは変更されません。',
      unir: 'PDF を結合',
      unirAyuda: '複数の PDF を一覧の順に 1 つにまとめます。',
      dividir: 'PDF を分割',
      dividirAyuda: 'PDF をページまたは範囲で分割します。複数になる場合は .zip にまとめます。',
      comprimir: 'PDF を圧縮',
      comprimirAyuda: 'より軽く保存し直します。軽くならない場合は何も作りません。',
      rotar: 'PDF を回転',
      rotarAyuda: 'すべてのページ、または指定したページだけを回転します。',
      agregarPdf: 'PDF を追加',
      subir: '上へ',
      bajar: '下へ',
      paginas: 'ページ（省略可）',
      paginasAyuda: '例: 1-3, 5。空欄はすべてのページ（分割では 1 ページずつ）。',
      grados: '回転',
      unirBoton: '結合して保存…',
      dividirBoton: '分割して保存…',
      rotarBoton: '回転して保存…',
      motorTitulo: 'LibreOffice エンジン（任意）',
      motorSistema: 'このパソコンにインストールされている LibreOffice を使用中です。',
      motorPropio: (v: string) =>
        `WolfCore Dev がダウンロードした LibreOffice（${v}）を使用中です。`,
      motorNinguno:
        'LibreOffice エンジンがありません。WolfCore Dev 単体でできる変換のみ利用できます。',
      motorAyuda:
        'エンジンがなくても WolfCore Dev 単体で、Word から HTML・Markdown・テキスト、Excel と CSV の相互変換、Markdown・HTML から PDF、PDF からテキスト・JPG・PNG、画像どうしの変換ができます。LibreOffice があれば、Word から PDF・ODT、Excel から PDF・ODS・HTML、PowerPoint から PDF、ODS から Excel・PDF・CSV、PDF から Word（レイアウトは変わる場合があります）も使えます。',
      motorOficial:
        'The Document Foundation の公式 MSI をダウンロードし、SHA-256 のフィンガープリントを確認して、インストールせずに展開します（管理者権限は不要）。',
      motorDescargar: (mb: number) => `LibreOffice をダウンロード（${mb} MB）`,
      motorDescargando: 'ダウンロードと準備中…数分かかることがあります。',
      motorQuitar: 'ダウンロードしたエンジンを削除',
      motorListo: 'LibreOffice の準備ができました。',
      motorQuitado: 'エンジンを削除しました。',
      cuadriculaGrados90: '右へ 90°',
      cuadriculaGrados180: '180°',
      cuadriculaGrados270: '左へ 90°',
      avisoLibreOfficeResumen: 'この変換はインストール済みの LibreOffice を使用します',
    },
    bom: {
      explicacionResumen: 'BOM のあるファイルを表示し、クリーンアップ前にコピーを保存します',
    },
    certificados: {
      nombreInvalido: (nombre: string): string =>
        `「${nombre}」は有効な名前でも IP でもありません。アクセント記号のない英字、数字、ハイフンを使ってください（空白や記号は不可）。`,
      comodinInvalido: (nombre: string): string =>
        `「${nombre}」は有効なワイルドカードではありません。先頭に *. を付け、2 つ以上の部分からなるドメインにしてください（例: *.misite.test）。`,
      ipInvalida: (nombre: string): string =>
        `「${nombre}」は有効な IP ではありません。各数字は 0 から 255 までです。`,
      demasiadoLargo: (nombre: string): string =>
        `「${nombre}」が長すぎます。全体で 253 文字まで、ドットで区切った各部分は 63 文字までです。`,
      sinCa:
        'WolfCore Dev の認証局（CA）がありません。証明書を発行するにはインストールしてください。',
      instalarCa: 'CA をインストール',
      explicacionResumen: 'WolfCore Dev のローカル CA で証明書に署名します',
    },
    entorno: {
      editorPath: {
        riesgoCarpeta:
          'このフォルダーは管理者権限のないプログラムでも変更できます。システムの PATH に追加するのは危険です。',
        abrirRespaldo: 'バックアップを提案として開く',
        respaldoAjeno:
          'このバックアップは以前のセッションのものなので、ワンクリックでは適用されません。提案として開き、通常の手順（プレビュー、「はい」、管理者の許可）で保存してください。',
        rutaRealDe: '実際のパス：{ruta}',
        deshacerVista: '確認すると、次の内容が保存されます：',
        razones: {
          vacia: '空',
          punto_y_coma: '「;」を含む',
          comillas: '引用符を含む',
          control: '制御文字を含む',
          caracteres: '無効な文字を含む（< > | ? *）',
          porcentaje: '対になっていない「%」',
          larga: '長すぎる',
        },
        ayuda:
          '各行は PATH のフォルダです。「値」は保存されている内容（%変数% を含む）、「実際のパス」は展開した結果です。「保存」を押すまで変更は保存されません。',
        ambitoUsuario: 'ユーザー',
        ambitoSistema: 'システム',
        sistemaAviso:
          'システムの PATH はこのコンピューターの全ユーザーに影響します。ここでは閲覧のみです。変更するには「編集」を押し、保存時に「はい」で確認して Windows の管理者権限を許可してください。',
        editarSistema: '編集',
        colValor: '値',
        colReal: '実際のパス',
        colEstado: '状態',
        noExiste: '存在しません',
        repetida: '重複',
        sinVariable: '未定義の変数',
        red: 'ネットワークパス（未確認）',
        subir: '上へ',
        bajar: '下へ',
        editar: '編集',
        borrar: '削除',
        aceptar: 'OK',
        anadirCarpeta: 'フォルダを追加…',
        anadirEscrita: 'またはパスか %変数%\\フォルダ を入力',
        anadir: '追加',
        quitarInexistentes: '存在しないものを削除（{n}）',
        quitarRepetidas: '重複を削除（{n}）',
        recargar: '再読み込み',
        abrirVariables: '環境変数を開く',
        resultado: '結果',
        longitud: '{n} / {max} 文字',
        longitudAviso: '{n} 文字を超えています。古いプログラムの一部は切り捨てます。',
        excede: '上限の {n} 文字を超えているため保存できません。エントリを減らしてください。',
        cambios: '変更',
        agregada: '追加',
        quitada: '削除',
        movida: '移動',
        sinCambios: '未保存の変更はありません。',
        invalida: '無効なエントリ: {razon}',
        guardar: '保存',
        cancelar: 'キャンセル',
        deshacer: '直前の保存を元に戻す',
        respaldoFecha: '最後のバックアップ: {fecha}',
        guardado: '保存しました。以前の値の日付付きバックアップを作成しました。',
        terminales:
          '既に開いているターミナルには反映されません。新しいターミナルを開いてください。',
        sistemaTitulo: 'システムの PATH を変更しますか？',
        sistemaTexto:
          'このコンピューターの全ユーザーに影響します。Windows が管理者権限を求めます。事前に現在の値の日付付きコピーを保存し、ここから元に戻せます。',
        sistemaSi: 'はい、システムの PATH を変更する',
        deshacerTitulo: '直前の保存を元に戻しますか？',
        deshacerTexto:
          '{fecha} のバックアップの値に戻します。現在の値もバックアップされるため、もう一度元に戻せます。',
        deshacerSi: 'はい、元に戻す',
        vacio: 'PATH は空です。',
      },
      discos: {
        repuestoValor: '{n} %（メーカーの警告しきい値: {u} %）',
        ficha: {
          estimadoWolf: 'WolfCore の推定値',
          estados: {
            ok: '正常',
            atencion: '注意',
            critico: '重大',
            sinDato: 'データなし',
          },
          recomendacion: {
            excelente: '特に対処は不要です。いつもどおりバックアップを続けてください。',
            buena: '重要なデータのバックアップを続け、ときどきこの画面を確認してください。',
            regular: '早めにバックアップを取り、このディスクをより頻繁に確認してください。',
            mala: '今すぐ重要なデータをすべてバックアップし、交換を計画してください。',
            noDisponible:
              'データがないため具体的な推奨はできません。いつもどおりバックアップを取ってください。',
          },
          explicacion: {
            excelente:
              'ディスクは非常に良好な状態です。Windows は問題を検出しておらず、摩耗の兆候もありません。',
            buena:
              'ディスクは問題なく動作しています。使用に伴う通常の摩耗はありますが、心配はありません。',
            regular:
              'ディスクに警告があります（摩耗、温度、エラー）。まだ動作しますが、注意が必要です。',
            mala: 'ディスクに深刻な故障の兆候があります。いつ動作しなくなってもおかしくありません。',
            noDisponible:
              'Windows からこのディスクを評価するのに十分なデータが得られませんでした。管理者権限での読み取りをお試しください。',
          },
          niveles: {
            excelente: '優秀',
            buena: '良い',
            regular: '普通',
            mala: '不良',
            noDisponible: '利用不可',
          },
          salud: '健全性',
          rendimiento: 'パフォーマンス',
          estimado: '推定',
          tiempoEncendido: '通電時間（日）',
          escrito: '総書き込みデータ量',
          escritoMotivo:
            'Windows は、完全な S.M.A.R.T. 読み取りプログラムがないとこの値を提供しません。このツールは、これを取得するために何かをインストールしたり、追加の権限を求めたりしません。',
          vidaRestante: '推定残り寿命（年）',
          vidaAgotada: '使い切り',
          vidaSinBase: 'まだ推定できません。測定された摩耗が 0 % か、データが不足しています。',
          vidaHdd: '該当なし：ハードディスクは摩耗を報告しません。',
          vidaUsada: '使用済み寿命',
          estimacion:
            '健全性とパフォーマンスは、Windows が提供する情報（状態、温度、エラー、摩耗）から算出した目安です。メーカーの数値でも速度テストでもありません。',
          rendimientoSin: '温度やエラーの読み取りがないため、推定の根拠がありません。',
          atributos: 'Windows が提供する属性（S.M.A.R.T. 相当）',
          colAtributo: '属性',
          colValor: '値',
          colEstado: '状態',
        },
        titulo: 'ディスクの健全性',
        intro:
          'Windows が報告する各ディスクの状態を、何もインストールせずに表示します。読み取り専用で、ディスクの内容は一切変更されません。',
        actualizar: '更新',
        leerAdmin: '管理者権限で読み取る',
        leerAdminAyuda:
          'このボタンを押したときにのみ、Windows が許可（UAC）を求めます。データを読み取るだけで、自動で実行されることはありません。',
        sinDiscos: 'Windows は物理ディスクを報告しませんでした。',
        numeroDisco: 'ディスク {n}',
        unidades: 'ドライブ: {u}',
        sinUnidades: 'ドライブ文字なし',
        formato: {
          particion: 'パーティション テーブル',
          sistemaArchivos: 'ファイル システム',
          ayuda: {
            gpt: 'GPT は新しい形式です。2 TB を超えるディスクや多数のパーティションに対応し、UEFI で起動するコンピューターが使います。',
            mbr: 'MBR は古い形式です。2 TB までとプライマリ パーティション 4 つまでしか使えず、従来の BIOS で起動するコンピューターが使います。',
            raw: 'RAW: ディスクが初期化されていません（パーティション テーブルがまだありません）。',
          },
        },
        datosWolf: 'WolfCore Dev のデータ',
        proyectos: 'プロジェクト',
        tipoDesconocido: '種類は不明',
        veredictos: {
          bien: '良好',
          atencion: '注意',
          critico: '危険',
          no_disponible: '取得不可',
        },
        motivos: {
          repuesto_bajo:
            'NVMe の予備領域の残りが {repuesto} % に低下しました（メーカーの警告は {umbralRepuesto} %）。',
          errores_medio:
            'この NVMe ドライブでは、メディアおよびデータ整合性エラーが {medio} 件記録されています。',
          aviso_nvme:
            'この NVMe ドライブが独自の重大警告を出しました（予備領域不足、温度、信頼性低下、または読み取り専用）。',
          estado_warning: 'Windows が「Warning」（警告）の状態を報告しています。',
          estado_unhealthy: 'Windows が「Unhealthy」（異常）の状態を報告しています。',
          estado_operacional: '動作状態が障害を示しています（{estado}）。',
          errores_sin_corregir:
            '訂正されていないエラーがあります（読み取り: {lectura}、書き込み: {escritura}）。',
          prediccion_fallo: 'ディスクが故障を予測しています（SMART）。',
          desgaste: '消耗度は {desgaste}% です（しきい値: {umbral}%）。',
          temperatura: '温度は {temperatura} °C です（上限: {limite} °C）。',
          errores_corregidos_suben:
            '訂正済みの読み取りエラーが前回の読み取りより増えています（合計 {cantidad} 件）。',
        },
        contadores: {
          repuesto: '予備領域の残り（NVMe）',
          usoVida: '使用済み寿命（NVMe）',
          erroresMedio: 'メディアおよび整合性エラー（NVMe）',
          datosLeidos: '総読み取りデータ量（NVMe）',
          apagados: '不正なシャットダウン（NVMe）',
          temperatura: '温度',
          desgaste: '消耗度',
          lecturaCorregidos: '訂正済みの読み取りエラー',
          lecturaNoCorregidos: '未訂正の読み取りエラー',
          escrituraCorregidos: '訂正済みの書き込みエラー',
          escrituraNoCorregidos: '未訂正の書き込みエラー',
          horas: '通電時間',
          prediccion: '故障の予測',
        },
        noDisponible: '取得不可',
        noDisponibleMotivo: '取得不可（{motivo}）',
        motivoSin: {
          admin: '管理者権限が必要です',
          bus: 'この接続方式（USB または RAID）ではカウンターを取得できません',
          no_soportado: 'ディスクまたはそのコントローラーが対応していません',
          no_leidos: 'Windows が値を返しませんでした',
        },
        prediccionSin: {
          sin_acceso: '管理者権限が必要です',
          no_disponible: 'このコンピューターでは提供されていません',
        },
        prediccionSinFallo: '故障の予測なし',
        prediccionFallo: '故障が予測されています',
        bienSoloEstado: '良好（Windows が報告する状態のみ）',
        noAplicaHdd: '該当しません（HDD）',
        ultimoDatoAdmin: '管理者権限での最新データ：{fecha}',
        ultimoDatoContadores: 'カウンターの最新データ：{fecha}',
        horasValor: '{n} 時間',
        criterios: {
          titulo: '判定はどのように決まりますか？',
          critico:
            '危険: Windows が Warning または Unhealthy の状態か動作上の障害を報告している、訂正されていないエラーがある、またはディスクが故障を予測している。',
          atencion:
            '注意: 消耗度が {desgaste}% 以上、温度がメーカーの最大値を超えている（最大値がない場合は SSD と NVMe で {ssd} °C 以上、HDD で {hdd} °C 以上）、または訂正済みの読み取りエラーが前回の読み取りより増えている。',
          bien: '良好: 状態が Healthy で、上記のいずれにも当てはまらない。',
          noDisponible: '取得不可: Windows がそのディスクの十分なデータを提供しなかった。',
        },
        sinAdmin: {
          titulo: '管理者にしか見えないデータがあります',
          texto:
            'Windows は、温度・使用時間・読み取りエラーを管理者権限のあるプログラムにしか渡しません。そのため「パフォーマンス」などが「利用不可」と表示されます。ディスクの故障ではありません。',
          conocido:
            '権限がなくても分かること：モデル、種類、接続方式、容量、パーティション、健全性の状態（上）。',
        },
        leidoAdmin: '管理者権限でデータを読み取りました。',
        requiereAdminAviso:
          '一部のデータには管理者権限が必要です。上のボタンで読み取れます。そのときにのみ Windows が許可を求めます。',
        nota: 'この結果は目安であり、保証ではありません。良好でも故障を防げるわけではありません。大切なデータはバックアップしてください。',
        privacidad: 'シリアル番号や固有の識別子は読み取らず、表示もしません。',
      },
      eventosDisco: {
        titulo: 'ディスクのイベント',
        intro:
          '過去 {dias} 日間の Windows の System ログにあるディスク関連の記録です。読み取り専用。',
        actualizar: 'イベントを更新',
        copiar: 'イベントをコピー',
        copiado: 'イベントをコピーしました',
        vacio: '過去 {dias} 日間にディスクのイベントはありません。',
        sinDisco: 'ディスクは不明',
        disco: 'ディスク {n}',
        unidad: 'ドライブ {u}',
        gravedad: {
          info: '情報',
          aviso: '警告',
          critico: '危険',
        },
        explicaciones: {
          disco_7: 'ディスクに不良ブロックがあります。',
          disco_11: 'コントローラーがディスクのエラーを検出しました。',
          disco_51: 'ページング処理中にディスクでエラーが発生しました。',
          disco_52: 'ディスクが故障すると予測しています。',
          disco_55: 'ドライブのファイルシステムで破損が検出されました。',
          disco_129: 'ディスクのコントローラーが応答しなかったため、Windows がリセットしました。',
          disco_98: 'Windows がボリュームを確認し、正常な状態です。',
          disco_140:
            'システムがボリュームのトランザクション ログにデータを書き込めませんでした。破損が発生する可能性があります。',
          disco_153: 'ディスクの操作が失敗し、再試行されました。',
          disco_157: 'ディスクが予期せず切断されました。',
        },
        tope: '表示するイベントは最大 {n} 件です。',
        cabeceraCopia: 'ディスクのイベント（過去 {dias} 日間）',
      },
      equipo: {
        titulo: 'お使いのコンピューター',
        copiarResumen: '概要をコピー',
        resumenCopiado: '概要をコピーしました',
        privacidad: '概要にはシリアル番号や一意の識別子は含まれません。',
        desconocido: '不明',
        sinGpu: '検出されませんでした',
        so: 'オペレーティングシステム',
        cpu: 'プロセッサ',
        ram: 'メモリ (RAM)',
        gpu: 'グラフィックスカード',
        placa: 'マザーボード',
        disco: 'ドライブ {u}',
        compilacion: 'ビルド {n}',
        nucleosHilos: '{n} コア、{h} スレッド',
        ramDetalle: '合計 {total}、空き {libre}',
        vram: 'VRAM {v}',
        discoDetalle: '{total} 中 {libre} 空き',
        ssd: 'SSD',
        nvme: 'SSD NVMe',
        hdd: 'HDD',
        resumenTitulo: 'コンピューターの概要 · WolfCore Dev {v}',
        resumenTituloSinVersion: 'コンピューターの概要 · WolfCore Dev',
      },
    },
    infoArchivo: {
      tipos: {
        excel: 'スプレッドシート',
        word: '文書',
        powerpoint: 'プレゼンテーション',
        pdf: 'PDF 文書',
        imagen: '画像',
        audio: '音声',
        video: '動画',
        comprimido: '圧縮ファイル',
        codigo: 'コード',
        texto: 'テキスト',
        ejecutable: 'プログラムまたはスクリプト',
        basedatos: 'データベース',
        carpeta: 'フォルダー',
        otro: 'ファイル',
      },
      cambiar: 'ファイルを変更',
      sueltaOtro: 'または別のファイルやフォルダーをここにドロップしてください。',
      zona: 'ファイルまたはフォルダをここにドロップすると、情報を表示します。読み取りのみで、何も変更しません。',
      soltarEnVentana: 'ドロップして情報を表示します',
      ruta: 'パス',
      mime: 'MIME タイプ',
      creado: '作成日時',
      accedido: '最終アクセス日時',
      atributos: '属性',
      soloLectura: '読み取り専用',
      oculto: '隠しファイル',
      ninguno: 'なし',
      dimensiones: 'サイズ（ピクセル）',
      sensible: '機密ファイルです。詳細は表示しますが、内容は表示しません。',
      esArchivo: 'ファイル',
      esCarpeta: 'フォルダ',
      tamanoTotal: '合計サイズ',
      archivos: 'ファイル数',
      carpetas: 'サブフォルダ数',
      analizando: 'フォルダを分析中…',
      cancelar: 'キャンセル',
      cancelado: '分析をキャンセルしました。',
      abrirDisco: 'ディスク使用量で開く',
      incompleto: '一部の項目は集計されていません（リンク、アクセス拒否、大きすぎるフォルダ）。',
      raizUnidadTitulo: 'ドライブ全体を分析しますか？',
      raizUnidadTexto:
        '{ruta} というドライブ全体を分析します。すべての内容を調べるため、時間がかかることがあります。続行しますか？',
      raizUnidadAnalizar: '分析する',
    },
    chmod: {
      permisos: 'パーミッション',
      propietario: '所有者',
      grupo: 'グループ',
      otros: 'その他',
      leer: '読み取り (r)',
      escribir: '書き込み (w)',
      ejecutar: '実行 (x)',
      especiales: '特殊ビット',
      setuid: 'setuid: 所有者の権限で実行されます',
      setgid:
        'setgid: グループの権限で実行されます。フォルダーでは、その中に新しく作られるものがグループを引き継ぎます',
      sticky: 'sticky: フォルダー内で削除できるのは所有者のみです',
      habituales: 'よく使う値',
      octal: '8進数',
      simbolico: 'シンボリック',
      octalInvalido: '0〜7の数字を3桁または4桁で入力してください（例: 755）。',
      simbolicoInvalido: 'rwxr-xr-x のような9文字を入力してください。',
      ejemplo: '例',
      archivo: 'ファイル名',
      archivoPorDefecto: 'ファイル',
      nota: 'Windows では適用されません。Linux および macOS のサーバー向けです。',
      avisoOtros:
        'サーバーのどのユーザーでも変更できてしまいます。「その他」に書き込み権限を与えないでください。',
    },
    lista: {
      ...p8Ja.lista,
      terminalRemota: terminalRemotaJa.lista,
      grabadorTerminal: r21Ja.terminal.lista,
      grabadorVoz: r21Ja.voz.lista,
      agenda: agendaJa.lista.agenda,
      reloj: agendaJa.lista.reloj,
      editorPdf: editoresJa.lista,
      utilidadesTerminal: piezasTerminalJa.lista,
      github: r19Ja.githubFicha,
      editarIa: r19Ja.editarIaFicha,
      crearImagenes: r19Ja.crearImagenesFicha,
      revisarProyecto: r19Ja.revisarFicha,
      saludDiscos: {
        nombre: 'ディスクの状態',
        descripcion: '各ディスクの状態、イベント、判定の仕組み。',
      },
      analizadorUrl: {
        nombre: 'URL アナライザー',
        descripcion:
          'URL を分解し、パラメーターを編集し、トラッキングや不審なリンクを見つけます。すべてこのコンピューター内で完結します。',
      },
      areaJuego: {
        nombre: 'コードの練習場',
        descripcion: p11eJa.juego.descripcion,
      },
      vozATexto: {
        nombre: '音声からテキスト',
        descripcion:
          'whisper.cpp で音声ファイルや自分の声を文字起こしします。このパソコンの外には何も送信しません。',
      },
      textoAVoz: {
        nombre: 'テキスト読み上げ',
        descripcion:
          'このパソコン上で sherpa-onnx により動く自然なニューラル音声でテキストを聞けます。',
      },
      imagenATexto: {
        nombre: '画像からテキスト（OCR）',
        descripcion:
          'Tesseract で画像やスクリーンショットの文字を読み取ります。このパソコンの外には何も送信しません。',
      },
      descomprimir: {
        nombre: '解凍',
        descripcion:
          '圧縮ファイル（ZIP、7z、RAR、tar.gz…）を開いて内容を確認し、悪意のあるアーカイブへの保護のもとで展開します。',
      },
      wsl: {
        nombre: 'WSL',
        descripcion: 'Linux ディストリビューションとその中のターミナル。',
      },
      portapapeles: r21Ja.portapapeles.lista,
      windowsSandbox: {
        nombre: 'テストマシン',
        descripcion:
          '閉じると消える使い捨てのマシンで試せます。Windows では Windows Sandbox、Linux では QEMU、macOS では UTM または QEMU を使います。',
      },
      edicionWindows: {
        nombre: 'Home から Pro へ',
        descripcion: 'Windows のエディションと、Pro への公式ガイド。',
      },
      ohMyPosh: {
        nombre: 'ターミナルのカスタマイズ',
        descripcion:
          'Nerd Font、Oh My Posh のテーマ、Windows Terminal の外観。Linux と macOS のガイド付き。',
      },
      chmod: {
        nombre: 'chmod パーミッション',
        descripcion: 'チェックボックス、8進数、シンボリック表記。Linux と macOS のサーバー向け。',
      },
      inspectorHttp: {
        nombre: 'Webhook インスペクター',
        descripcion: 'ローカルアドレスで HTTP リクエストと Webhook を受信して確認します。',
      },
      clienteHttp: {
        nombre: 'HTTP クライアント',
        descripcion: 'API を試せます。リクエスト、環境、コレクション、履歴。',
      },
      captura: {
        nombre: '画面キャプチャ',
        descripcion: '領域・ウィンドウ・画面をキャプチャして簡易編集、または動画として録画します。',
      },
      guiaTuneles: {
        nombre: 'トンネルガイド',
        descripcion: 'Cloudflare と ngrok を順を追って解説。コピーできるコマンド付き。',
      },
      guiaHttp: {
        nombre: 'HTTP ガイド',
        descripcion: 'ステータスコードとメソッド。検索と例付き。',
      },
      guiaGit: {
        nombre: 'Git と GitHub のガイド',
        descripcion: 'コマンドとワークフロー。安全に練習できるラボ付き。',
      },
      limpiezaDisco: {
        nombre: 'ディスククリーンアップ',
        descripcion:
          '一時ファイルと再生成できるキャッシュを分析して削除します。プレビューと確認付き。',
      },
      editor: {
        nombre: 'コードエディター',
        descripcion:
          'テキストファイルを編集します。ハイライト、バックアップコピー、確認付きの保存に対応。',
      },
      compartir: {
        nombre: 'フォルダーまたはファイルを共有',
        descripcion:
          'フォルダーまたはファイルを、読み取り専用の一時リンクでインターネットに公開します。',
      },
      miRed: {
        nombre: 'マイネットワーク',
        descripcion:
          'このコンピューターが共有しているフォルダー、ローカルネットワーク上の機器、速度テスト。リモート操作はありません。',
      },
      usoDisco: {
        nombre: 'ディスク使用量',
        descripcion:
          'ドライブやフォルダーで容量を使っているもの。ツリー、大きいファイルとフォルダー、拡張子別。',
      },
      diffCarpetas: {
        nombre: 'フォルダー比較',
        descripcion:
          '2 つのフォルダーを比較します。片方のみにあるもの、もう片方のみにあるもの、内容が異なるものを、ファイルごとの差分付きで表示。',
      },
      contrasenas: {
        descripcion:
          '安全なパスワードを生成し、パスワードの強度を測ります。すべてこのコンピューター内で行います。',
      },
      nit: {
        nombre: 'NIT のチェックディジット',
        descripcion:
          'コロンビアの NIT（DIAN）のチェックディジットを計算し、完全な NIT をコピーします。',
      },
      listaComas: {
        nombre: 'リスト ↔ カンマ区切り',
        descripcion:
          'リスト（Excel の列のように 1 行に 1 つ）を SQL 用のカンマ区切りの値に変換し、その逆も行います。',
      },
    },
    secciones: {
      codigo: 'コード',
      red: 'ネットワーク',
      seguridad: 'セキュリティ',
      archivos: 'ファイルとメディア',
      sistema: 'システム',
    },
    tarjetas: {
      ...p8Ja.tarjetas,
      clienteHttp: {
        nombre: 'HTTP クライアント',
        descripcion:
          'API のテストと Webhook の受信：リクエスト、コレクション、履歴、インスペクター。',
      },
      comparar: { nombre: '比較', descripcion: 'テキストとフォルダー。違いを並べて表示します。' },
      qr: {
        nombre: 'QR',
        descripcion:
          'テキストやリンクから作成します。ほかの人があなたの Wi-Fi に参加するときにも使えます。',
      },
      guias: {
        nombre: 'ガイド',
        descripcion: 'HTTP、トンネル、Git。例とコピーできるコマンド付き。',
      },
    },
    pestanas: {
      ...p8Ja.pestanas,
      diff: 'テキスト',
      diffCarpetas: 'フォルダー',
      qr: 'QR',
      qrWifi: 'Wi-Fi',
      clienteHttp: 'クライアント',
      inspectorHttp: 'Webhook インスペクター',
      guiaHttp: 'HTTP',
      guiaTuneles: 'トンネル',
      guiaGit: 'Git',
      optimizarWindows: '設定',
      inicioWindows: 'スタートアップ',
      appsWindows: 'Windows アプリ',
      servidoresDns: 'DNS サーバー',
    },
    grabar: {
      ayuda:
        'WolfCore Dev には独自のレコーダーはありません。システムに標準で付属しているものを開きます。動画は、そのツールが保存する場所に保存されます。',
      abrir: 'レコーダーを開く',
      abierta: 'Snipping Tool を開きました。画面の範囲を選んで「開始」を押してください。',
      noSePudo:
        'ここから Snipping Tool を開けませんでした。ガイドのショートカットのいずれかを使用してください。',
      guiaTitulo: 'お使いのシステムでの録画方法',
      guias: {
        windows: {
          titulo: 'Windows',
          pasos: [
            'Win + Shift + R を押すと、Snipping Tool で録画できます。',
            'Snipping Tool が最新でない場合は、Win + Alt + R を押して Xbox Game Bar で録画します。',
            '録画は、上部に表示されるバーのボタンで停止します。',
          ],
        },
        macos: {
          titulo: 'macOS',
          pasos: [
            'Cmd + Shift + 5 を押してキャプチャバーを開きます。',
            '画面全体と選択した部分のどちらを録画するかを選びます。',
            '「収録」を押し、終了するときはメニューバーの停止ボタンを押します。',
          ],
        },
        linux: {
          titulo: 'Linux',
          pasos: [
            '各デスクトップにはレコーダーが付属しています。GNOME では Ctrl + Alt + Shift + R、KDE では Spectacle を使います。',
            '何もない場合は、パッケージマネージャーから OBS Studio または SimpleScreenRecorder をインストールしてください。',
          ],
        },
      },
    },
    errores: {
      regex: (detalle) => (detalle ? `無効な式です: ${detalle}` : '無効な式です。'),
      regexDetalle: {
        corchete: '角かっこ「[」が閉じられていません。',
        parentesis: 'かっこ「(」が閉じられていません。',
        parentesisSobra: '閉じかっこ「)」に対応する開きかっこがありません。',
        nadaQueRepetir: '量指定子（「*」、「+」、「?」、「{}」）の前に繰り返す対象がありません。',
        barraAlFinal: 'パターンの末尾にバックスラッシュは置けません。',
        rangoInvertido: '文字クラスの範囲の順序が逆です（例: 「z-a」）。',
        cuantificador: '量指定子「{}」が不完全か、数値の順序が逆です。',
        grupo: 'グループの名前または形式が無効です。',
        escape: 'バックスラッシュのエスケープシーケンスが無効です。',
      },
    },
    busqueda: {
      excluir: 'さらに除外（カンマ区切り）',
      incluirPesadas: '重いフォルダーを含める（node_modules、vendor、.git など）',
      contexto: '前後の行数',
      grupoNombres: (n) => `名前で検索（${n}）`,
      grupoContenido: (n) => `内容で検索（${n}）`,
      carpeta: 'フォルダー',
      listaAria: '検索結果',
      atajos: '↑ ↓ で移動、Enter でエディターで開く、Esc でキャンセルまたはテキスト欄に戻ります。',
      sensible: (n) => `機密ファイル: ${n} 行目に一致があります（内容は表示されません）。`,
      mostrarMas: (n) => `さらに ${n} 件を表示`,
      linea: (n) => `${n} 行目`,
      sinGrupo: 'このグループには結果がありません。',
      topeBytes: '読み取りの上限に達しました。検索範囲を絞ってください。',
    },
    compartir: {
      instaladores:
        'プログラムやインストーラー（.exe、.msi）は、内容が実際にそうであれば、8 MB を超えても共有されます。',
      navegadorBloquea:
        'Chrome、Edge、SmartScreen は、あまり知られていないアドレスからのプログラム（.exe、.msi）のダウンロードを警告またはブロックすることがあります。これはダウンロードする側のブラウザーの保護機能であり、故障ではありません。相手は「保持」を選べます。または .zip に入れて送ることもできます。',
      clave: {
        pedir: 'リンクに加えてユーザー名とパスワードを要求する',
        usuario: 'ユーザー名',
        clave: 'パスワード',
        generar: '別のものを生成',
        copiar: 'パスワードをコピー',
        ayuda:
          'リンクを開いた人には、これらの情報を求めるブラウザーのダイアログが表示されます。情報はトンネル（HTTPS）経由で暗号化されて送られ、WolfCore Dev がログに書き込むことはありません。リンクとは別の方法で共有してください。',
      },
      explicacionResumen:
        'フォルダーやファイルを読み取り専用の一時リンクでインターネットに公開します',
      explicacion:
        'このコンピューター上のフォルダーまたはファイルを、一時リンクでインターネットに公開します。読み取り専用で、リンクを知っている人は誰でも閲覧とダウンロードができますが、アップロードや変更はできません。リンクには秘密のコードが含まれ、指定した時刻に失効し、WolfCore Dev を終了すると閉じられます。.env ファイル、鍵、.git フォルダー、実データを持つサイトは共有されません。',
      eleccion: '共有するもの',
      elegirCarpeta: 'フォルダーを選択…',
      elegirArchivo: 'ファイルを選択…',
      elegido: '選択済み',
      duracion: '共有を停止するまでの時間',
      duraciones: { m15: '15 分', h1: '1 時間', h4: '4 時間', h24: '24 時間', d7: '7 日' },
      recibir: {
        subcarpeta:
          'この中に新しく作る空のサブフォルダー（日付と時刻付きの「Recibidos」）に保存され、既存の内容と同じ場所には保存されません。',
        neutralizado: '.txt に名前を変更',
        neutralizadoAyuda:
          'フォルダーを表示しただけで Windows が開いたり解釈したりするため（ショートカット、desktop.ini など）、何も起きないよう .txt を付けました。',
        sinEspacio:
          'ディスクの空き容量が不足しているため、アップロードを拒否しました（常に 1 GB または 5% の空きを残します）。',
        avisoTunel:
          'トンネルによって 1 回の送信サイズが制限される場合があります。Cloudflare のクイックトンネルでは、上限が大きくても約 100 MB を超えるファイルは失敗することがあります。',
        resumen: 'フォルダーやファイルを一時リンクで公開するか、他の人からファイルを受け取ります',
        explicacion:
          '「ファイルを受け取る」では、リンクはアップロードページを開きます。リンクを持つ人は、設定した上限まで、選んだフォルダーにファイルを送れます。ファイル名は安全な形に整えられ、上書きはされず、各ファイルにはインターネットから来たことを示すマークが付き（Windows はダウンロードと同じく慎重に扱います）、実行可能な種類は表示されます。受け取りにも期限があり、WolfCore Dev の終了時に閉じます。',
        duracion: '受け取りを停止するまでの時間',
        dejar: '受け取りを停止',
        cierreAyuda:
          '期限切れまたは合計の上限に達すると自動的に閉じます。空きがあっても次のファイルが入らない場合は、期限切れになるか手動で閉じるまで開いたままです。',
        sinMarca: 'インターネットのマークなし',
        activar: '共有の代わりにファイルを受け取る',
        aviso:
          'リンクを知っている人は誰でも、設定した上限まで、選んだフォルダーにファイルをアップロードできます。届いたものにはウイルスが含まれている可能性があります。心当たりのないもの、特に実行可能と表示されたものは開かないでください。',
        destino: '保存先フォルダー',
        elegirDestino: '保存先フォルダーを選択…',
        topeArchivo: '1 ファイルの上限 (MB)',
        topeTotal: '合計の上限 (MB)',
        topesAyuda:
          '合計の上限または有効期限に達すると、受け取りは自動的に終了します。ファイル名は安全な形に整えられ、上書きはされません。同名がある場合は (1)、(2)… が付きます。',
        topeInvalido: '1 ファイルの上限を合計より大きくすることはできません。',
        iniciar: '受け取る…',
        vacioTitulo: 'ファイルを受け取っていません',
        vacioTexto:
          '送られてきたものを保存するフォルダーを選んでください。確認するまで何も公開されません。',
        confirmarTitulo: 'インターネットからファイルを受け取る',
        confirmarPregunta: 'インターネット上にアップロードページを開きますか？',
        confirmarAviso: (dur: string, total: string) =>
          `リンクの準備ができてから ${dur} の間、リンクを知っている人は誰でもこのフォルダーに最大 ${total} までアップロードできます。`,
        confirmarBoton: 'アップロードページを開く',
        activa: 'ファイルを受け取り中',
        contador: (archivos: number, recibido: string, total: string) =>
          `ファイル: ${archivos} · ${recibido} / ${total}`,
        porArchivo: (max: string) => `1 ファイル最大 ${max}`,
        abrirCarpeta: 'フォルダーを開く',
        recibidos: '受け取ったファイル',
        vacioRecibidos: 'まだ何も届いていません。',
        ejecutable: '実行可能',
        ejecutableAyuda:
          '実行可能と表示されたファイルは、開くとコードが実行されることがあります。予定していたもので、送信者を信頼できる場合にのみ開いてください。',
        col: { hora: '時刻', nombre: '名前', tamano: 'サイズ' },
        finTope: '上限に達したため、アップロードページとトンネルを閉じました。',
        venceFecha: (cuando: string, restan: string) => `${cuando} に期限切れ（${restan}）`,
      },
      tunel: 'トンネル',
      tuneles: {
        'cloudflare-rapido': 'Cloudflare（クイック、アカウント不要）',
        ngrok: 'ngrok（ご自身のトークンを使用）',
      },
      ngrokSinToken:
        'ngrok にはご自身のトークンが必要です。サイトのトンネルオプションで保存してください。',
      compartir: '共有…',
      modo: {
        enlace: 'リンク（トンネル）',
        ftp: 'ローカル ネットワーク (FTP)',
        activo: '有効',
        irFtp: 'FTP でローカル ネットワークに共有',
      },
      ftp: {
        avisoTitulo: 'FTP は暗号化されません',
        aviso:
          'ユーザー名、パスワード、ファイルは暗号化されずにネットワークを流れ、同じネットワークの誰でも見られる可能性があります。信頼できるネットワーク（自宅や職場）でのみ使用してください。インターネットや公共のネットワークでは、トンネル付きのリンクを使ってください。',
        explicacion:
          '共有中だけ FTP サーバーを開き、今回限りの新しいユーザー名とパスワードを使います。ローカル ネットワークのコンピューターは FTP クライアント（FileZilla、WinSCP、エクスプローラー）で接続します。',
        soloLectura:
          '既定では読み取り専用です。表示とダウンロードはできますが、変更や削除はできません。',
        permitirSubir: 'ファイルのアップロードを許可',
        permitirSubirAyuda:
          'アップロードされたものは共有フォルダー内の新しいサブフォルダー「Recibidos …」に入ります。安全な名前で、何も上書きせず、別のコンピューターから届いたものとして印を付け、以下の上限内で保存します。削除や名前の変更はされません。',
        subirSoloCarpeta: 'アップロードを許可するにはフォルダーを共有してください。',
        iniciar: 'FTP で共有…',
        abriendo: 'FTP を開いています…',
        activa: 'FTP でローカル ネットワークに共有中',
        direccion: 'アドレス',
        copiarDireccion: 'FTP アドレスをコピー',
        usuario: 'ユーザー',
        clave: 'パスワード',
        mostrarClave: '表示',
        ocultarClave: '非表示',
        qr: 'FTP アドレスの QR コード',
        qrAviso: 'アドレスだけを含みます。パスワードは接続時に入力します。',
        ayudaCliente:
          'もう一方のコンピューターで、エクスプローラーまたは FTP クライアント（パッシブ モード）でアドレスを開き、ユーザー名とパスワードを入力します。Windows がファイアウォールについて尋ねたら、プライベート ネットワークだけを許可してください。',
        subidaEn: (carpeta: string) => `「${carpeta}」フォルダーにアップロードできます。`,
        confirmarTitulo: 'FTP でローカル ネットワークに共有しますか？',
        confirmarPregunta:
          'ローカル ネットワークのコンピューターがこれを表示・ダウンロードできるようになります：',
        confirmarAviso: (duracion: string) =>
          `ユーザー名とパスワードを知っている人は ${duracion} の間接続できます。FTP は暗号化されないため、信頼できるネットワークでのみ使ってください。途中で共有を停止できます。`,
        confirmarAvisoSubir: (duracion: string, total: string) =>
          `ユーザー名とパスワードを知っている人は ${duracion} の間接続でき、最大 ${total} までアップロードできます。FTP は暗号化されないため、信頼できるネットワークでのみ使ってください。途中で共有を停止できます。`,
        confirmarBoton: 'FTP で共有',
        fin: {
          vencio: 'FTP を閉じました：時間切れです。',
          tope: 'FTP を閉じました：受け取りの上限に達しました。',
        },
        finRed:
          'FTP を閉じました。このコンピューターのネットワークが変わり(別のローカル IP)、アドレスが無効になりました。新しいアドレスを得るにはもう一度共有してください。',
        entradaBloqueada: '試行回数が多すぎるため、アドレスを 15 分間ブロック',
        intrusoPasv: '別のコンピューターがデータチャネルを使おうとしました(切断済み)',
        posibleIncompleto:
          'FTP では全体のサイズが分かりません。相手のコンピューターが途中で切断した場合、ファイルが不完全なことがあります。元のファイルとサイズを比べてください。',
        registroAyuda:
          'ネットワーク内のコンピューターのログイン、ダウンロード、アップロード（パスワードは記録しません）。',
        registroVacio: 'まだ誰も接続していません。',
        entrada: 'ログイン',
        entradaFallida: 'ログイン拒否',
        vacio: {
          titulo: 'FTP で共有しているものはありません',
          texto:
            'フォルダーまたはファイルを選んで、ローカル ネットワークのコンピューターと共有します。',
        },
      },
      sinFtp:
        'FTP はトンネル経由では共有されません。暗号化されておらず、トンネルは HTTP のみを通すためです。',
      vacio: {
        titulo: '共有中のものはありません',
        texto:
          'フォルダーまたはファイルを選ぶと、一時的な公開リンクが発行されます。確認するまでは何も公開されません。',
      },
      grandes:
        '8 MB を超えるテキストファイルや種類不明のファイルは、完全に確認できないため共有されません。画像、音声、動画、パッケージ（zip、7z、gz、pdf）は共有されます。一覧では印が付きます。',
      comprimidos:
        '圧縮ファイル（.zip、.7z、.gz）は中身を確認せず、そのまま共有されます。.env ファイルや鍵が含まれている場合は、それらも公開されます。',
      confirmar: {
        titulo: 'インターネットで共有',
        pregunta: 'これをインターネットで公開しますか？',
        rutaReal: '実際のパス（リンクを解決済み）',
        ruta: '正確なパス',
        aviso: (dur) =>
          `リンクの準備ができてから ${dur} の間、インターネットで公開されます。リンクを知っている人は誰でも、共有された内容を閲覧しダウンロードできます。`,
        boton: 'インターネットで共有',
      },
      abriendo: 'トンネルを開いています…',
      activa: '共有中',
      enlace: '公開リンク',
      copiar: 'リンクをコピー',
      qr: 'リンクの QR コード',
      vence: (hasta, restan) => `${hasta} に失効（${restan}）`,
      restan: (min) => (min <= 1 ? '残り 1 分未満' : `残り ${min} 分`),
      dejar: '共有を停止',
      fin: {
        vencio: '時間になりました。サーバーとトンネルを閉じました。',
        tunel: 'トンネルが閉じ、共有が停止しました。',
      },
      registro: {
        titulo: 'アクセス履歴',
        ayuda: '最新の 200 件をメモリ内にのみ保持します。リンクの秘密のコードは表示されません。',
        vacioTitulo: 'アクセスはまだありません',
        vacioTexto: '誰かがリンクを開くたびに、ここに表示されます。',
        col: { hora: '時刻', ip: 'IP', ruta: 'パス', codigo: 'コード' },
        sinPermiso: '（正しいコードなし）',
      },
    },
    miRed: {
      conexion: {
        titulo: 'お使いの接続',
        ayuda:
          'このコンピューターがネットワークに出る経路です。このコンピューター上で読み取り、ネットワークには何も送信しません。',
        leyendo: '接続を読み取っています…',
        sinConexion: '接続なし：ネットワークに出られるアダプターがありません。',
        tipos: {
          wifi: 'Wi-Fi',
          ethernet: 'イーサネット',
          vpn: 'VPN またはトンネル',
          otro: 'その他の接続',
        },
        enUso: '使用中',
        copiarIp: 'IP をコピー',
        velocidad: 'リンク速度',
        redWifi: 'Wi-Fi ネットワーク',
        red: 'ネットワーク',
        mascara: 'サブネット マスク',
        ipv6Local: 'リンクローカル IPv6',
        puerta: 'デフォルト ゲートウェイ',
        dns: 'DNS サーバー',
        asignacion: '割り当て',
        dhcp: '自動 (DHCP)',
        fija: '固定 (手動)',
        vence: (fecha: string) => `${fecha} までのリース`,
        perfil: 'ネットワーク プロファイル',
        masDetalles: '詳細',
        adaptador: 'アダプター',
        mac: 'MAC アドレス',
        servidorDhcp: 'DHCP サーバー',
        obtenida: 'リース取得日時',
        otras: (cantidad: number) => `その他のアクティブな接続 (${cantidad})`,
        sinSalida: 'このアダプターからはネットワークに出られません',
        ipPublica: 'パブリック IP',
        verIpPublica: 'パブリック IP を表示',
        ayudaIpPublica:
          'クリックすると、外部サービス (api.ipify.org) に問い合わせて、インターネット上でどの IP として見えるかを調べます。保存はしません。',
      },
      explicacionResumen:
        'どのコンピューターも操作せずにネットワークを確認できます。読み取りと照会のみ行います',
      explicacion:
        '機器を操作することなく、ネットワークの状況を確認できます。このコンピューターが共有しているフォルダー、ローカルネットワーク上の機器、速度テストを表示します。読み取りと照会のみを行い、リモート操作、リモートデスクトップ、他の機器での実行は一切ありません。',
      carpetas: {
        titulo: 'このコンピューターの共有フォルダー',
        ayuda:
          'ネットワーク上の他の機器がこのコンピューターで開ける内容です。Windows の管理用共有（C$、ADMIN$、IPC$）は非表示で、ここから削除することはできません。',
        mostrarAdministrativas: '管理用共有を表示',
        administrativa: '管理用',
        col: {
          nombre: '名前',
          ruta: 'フォルダー',
          descripcion: '説明',
          usuarios: '接続数',
          acciones: '操作',
        },
        dejar: '共有を停止',
        vacioTitulo: '共有しているフォルダーはありません',
        vacioTexto: 'このコンピューターのフォルダーはネットワークで共有されていません。',
        confirmar: {
          titulo: 'フォルダーの共有を停止',
          pregunta: (nombre: string) => `「${nombre}」の共有を停止しますか？`,
          efecto:
            '他の機器からこのフォルダーが見えなくなります。ファイルが削除されたり移動されたりすることはありません。',
          uac: '管理者権限が必要です。Windows にユーザーアカウント制御（UAC）の確認が表示されますので、許可してください。キャンセルした場合や時間内に応答しなかった場合は、何も変更されません。',
          entiendo:
            '管理者権限が要求されること、およびフォルダーの共有が停止されることを理解しました。',
          boton: '続行',
        },
        resultado: {
          quitada: (nombre: string) => `「${nombre}」は共有されなくなりました。`,
          cancelado: 'Windows の確認がキャンセルされました。何も変更されていません。',
          tiempo: 'Windows の確認を許可する時間が過ぎました。何も変更されていません。',
        },
      },
      equipos: {
        copiarIp: 'IP をコピー',
        origen: {
          dns: '逆引き DNS による名前',
          netbios: 'NetBIOS による名前',
          mdns: 'mDNS による名前',
          este_equipo: 'このコンピューターの名前',
        },
        estado: {
          enLinea: 'オンライン',
          soloArp: 'ARP テーブルにあり',
          esteEquipo: 'このコンピューター',
          puerta: 'ゲートウェイ',
          desconocido: '不明',
          suyo: 'あなたの端末',
          ayudaSoloArp:
            'このコンピューターは最近このホストと通信しましたが、ping に応答しませんでした。電源が切れているか、応答しない設定かもしれません。',
        },
        titulo: 'ローカルネットワーク上の機器',
        ayuda:
          'このコンピューターの ARP テーブル（すでに通信したことのある機器）を読み取ります。すぐに完了し、ネットワークには何も送信しません。',
        leer: 'ネットワークを読み取る',
        redActiva: '使用中のネットワーク',
        perfil: {
          privado: 'プライベートネットワーク',
          publico: 'パブリックネットワーク',
          dominio: 'ドメインネットワーク',
          desconocido: 'プロファイル不明',
        },
        publica:
          'パブリックネットワークでは、他の機器を探索しません。Windows でネットワークをプライベートに変更するには、「設定」›「ネットワークとインターネット」›「プロパティ」›「ネットワーク プロファイル」を開いてください。',
        tunel: '使用中のネットワークは VPN またはトンネルのため、他の機器は探索しません。',
        ipEsteEquipo: 'この機器の IP',
        perfilDesconocido:
          'ネットワークがプライベートかパブリックかを確認できなかったため、他の機器は探索しません。',
        sinRed: '探索できる使用中のプライベートネットワークがありません。',
        escanear: '機器を検索',
        progreso: (hechos: number, total: number) =>
          `${total} 件中 ${hechos} 件のアドレスを確認しました…`,
        escaneoListo: (cantidad: number, red: string) =>
          `${red} での検索が完了しました。一覧に ${cantidad} 台の機器があります。`,
        escaneoCancelado: (hechos: number, total: number) =>
          `${total} 件中 ${hechos} 件のアドレスを確認した時点で検索をキャンセルしました。`,
        vacioTitulo: '表示する機器がありません',
        vacioTexto:
          '「ネットワークを読み取る」をクリックすると、ネットワークに何も送信せずに、このコンピューターがすでに把握している機器を表示します。すでに読み取り済みの場合は「機器を検索」をお試しください。',
        col: {
          estado: '状態',
          ip: 'IP アドレス',
          nombre: '名前',
          mac: 'MAC',
          fabricante: 'メーカー',
        },
        ping: 'ping を実行',
        verCarpetas: 'フォルダーを表示',
        ayudaDesconocido:
          '自分の端末として登録していません。ネットワークへの侵入者かもしれません。',
        esMio: '自分の端末です',
        quitarConocido: '自分の端末から外す',
        alias: '別名',
        aliasTitulo: 'この機器に名前を付ける',
        aliasAyuda:
          'リストで見分けるための名前です（例:「アナのスマホ」「リビングのテレビ」）。このパソコンであなただけに表示されます。',
        bloquear: 'ルーターでブロック',
        guiaBloqueo: {
          titulo: 'この端末をルーターでブロックする',
          intro:
            '侵入者を締め出す確実な方法は、あなたのものであるルーターの管理画面です。こうすれば、パソコンが起動している間だけでなく、本当に締め出せます。WolfCore Dev は他の端末の接続を切りません（それは攻撃になります）。実際のブロックはルーターが行います。',
          pasos: [
            '下のボタンで端末の MAC アドレスをコピーします。',
            'ルーターの管理画面を開きます。たいていユーザー名とパスワードを求められます。ルーター本体のシールに記載されています。',
            '「アクセス制御」「MAC フィルタリング」または接続中の端末一覧を探します。',
            'その MAC をブロック一覧に追加するか、見知らぬ端末が入らないように Wi-Fi のパスワード（WPA2/WPA3）を変更します。',
          ],
          abrir: 'ルーターを開く',
          copiarMac: 'MAC をコピー',
          sinRouter:
            'このネットワークのルーターが一覧にありません。ネットワークをもう一度読み取ってください。',
          cerrar: '了解',
        },
        confirmar: {
          nombres:
            '名前を調べるため、見つかったコンピューターにだけ名前の問い合わせ（DNS、NetBIOS、mDNS）を送ります。同時に 16 件まで、1 秒あたり最大 40 アドレスです。',
          titulo: 'ネットワーク上の機器を検索',
          texto: (red: string, cantidad: number) =>
            `${red} の ${cantidad} 件のアドレスそれぞれに、速度を制限して順番に ping を送信し、機器を探します。`,
          adaptador: (nombre: string) => `ネットワーク アダプター: ${nombre}`,
          limites:
            '使用中のプライベートネットワークのみを探索します（最大 254 件のアドレス）。ポートのテストや機器へのアクセスは行いません。いつでもキャンセルできます。',
          boton: '機器を検索',
        },
      },
      ping: {
        resultado: (recibidos: number, enviados: number, media: number) =>
          `${enviados} 回中 ${recibidos} 回応答 · 平均 ${media} ms`,
        sinRespuesta: (enviados: number) => `${enviados} 回中 0 回 · 応答なし`,
      },
      recursos: {
        titulo: (ip: string) => `${ip} の共有フォルダー`,
        vacio: 'この機器は表示可能なフォルダーを共有していません。',
        ayuda:
          'エクスプローラーで開きます。機器がユーザー名とパスワードを要求する場合、要求するのはこのアプリではなく Windows です。',
        abrir: '開く',
        fallo: {
          denegado: '資格情報がないと、この機器のフォルダーは表示できません。',
          inaccesible: 'この機器に接続できませんでした。',
          error: 'この機器のフォルダーを照会できませんでした。',
        },
      },
      velocidad: {
        titulo: '速度テスト',
        ayuda: (mb: number) =>
          `インターネット接続のレイテンシー、ダウンロード速度、アップロード速度を測定します。約 ${mb} MB のデータを使用します。`,
        nota: 'このテストは、現在のお使いの接続の実際の速度を Cloudflare に対して測定します。プロバイダーと契約した速度（50、100、200 Mb など）より低くなることがあります。Wi-Fi、時間帯、接続中の他の機器が影響します。比較するには、パソコンをケーブルで接続してください。',
        medir: '速度を測定',
        fases: {
          latencia: 'レイテンシーを測定しています…',
          bajada: 'ダウンロード速度を測定しています…',
          subida: 'アップロード速度を測定しています…',
        },
        latencia: 'レイテンシー',
        bajada: 'ダウンロード',
        subida: 'アップロード',
        cancelada: '測定をキャンセルしました。それまでに測定できた結果を表示しています。',
        incompleta: '測定の 1 つが制限時間に達しました。その値は概算です。',
        confirmar: {
          titulo: '速度の測定',
          texto: (bajada: number, subida: number, total: number) =>
            `Cloudflare（speed.cloudflare.com）から約 ${bajada} MB をダウンロードし、約 ${subida} MB をアップロードします。合計で約 ${total} MB のデータを使用します。通信量に上限がある場合は、この使用量にご注意ください。`,
          privacidad:
            'お客様のデータは一切送信されません。アップロードされるのはゼロのデータだけです。いつでもキャンセルできます。',
          boton: '測定する',
        },
      },
    },
    usoDisco: {
      mapa: {
        ayuda:
          '各ブロックはフォルダーまたはファイルで、面積は使用量に比例します。フォルダーをクリックすると中に入れます。戻るには「1 つ上へ」または上のパスを使ってください。色はファイルの種類を示します。',
        subir: '1 つ上へ',
        entrar: 'このフォルダーに入る',
        camino: '現在の場所',
        sinBloques:
          'ここには描画するものがありません。フォルダーが空か、中身がすべて非常に小さいです。',
        tipos: 'ファイルの種類ごとの色',
        seleccion: (nombre: string, tamano: string, delActual: string, deTotal: string) =>
          `${nombre}: ${tamano}（現在のフォルダーの ${delActual}、全体の ${deTotal}）`,
        bloque: (nombre: string, tamano: string, porcentaje: string) =>
          `${nombre}, ${tamano}, ${porcentaje}`,
      },
      explicacionResumen: '何が容量を使っているか。名前とサイズを読み取るだけで、何も変更しません',
      explicacion:
        'ドライブやフォルダーで容量を使っているものを表示します。読み取るのは名前とサイズのみ（内容は読み取りません）で、リンクやジャンクションは辿らず、別のプロセスで動作します。何も削除、移動、変更しません。',
      unidades: 'ドライブ',
      unidad: (ruta, etiqueta) => (etiqueta ? `${ruta} ${etiqueta}` : ruta),
      espacioUnidad: (libre, total) => `${total} 中 ${libre} が空き`,
      sinUnidades: 'ドライブの一覧を読み取れませんでした。フォルダーを選択できます。',
      elegirCarpeta: 'フォルダーを選択…',
      analizando: '分析中…',
      leyendo: '読み取り中',
      progreso: (archivos, carpetas, bytes) =>
        `${archivos} 個のファイル · ${carpetas} 個のフォルダー · ${bytes}`,
      cancelar: 'キャンセル',
      cancelado: '分析をキャンセルしました。',
      resumen: (total, archivos, carpetas) =>
        `${total}（${archivos} 個のファイルと ${carpetas} 個のフォルダー）`,
      duracion: (segundos) => `${segundos} 秒かかりました。`,
      vistas: {
        mapa: 'マップ',
        arbol: 'ツリー',
        carpetas: 'フォルダー',
        archivos: 'ファイル',
        extensiones: '拡張子',
        barras: 'バー',
      },
      arbolAyuda:
        'サイズ順に並べています。合計の 0.5% 以上を占めるフォルダーとファイルのみ表示し、残りは「その他」にまとめています。',
      carpetasAyuda:
        '自身のサイズが大きい上位 50 個のフォルダーです。直下のファイルのサイズで、サブフォルダーは含みません。',
      archivosAyuda: '大きい順の上位 50 個のファイルです。',
      extensionesAyuda:
        '容量を多く使っている上位 20 個の拡張子です。残りは「その他の拡張子」にまとめます。',
      col: {
        tipo: '種類',
        uso: '使用量',
        nombre: '名前',
        tamano: 'サイズ',
        porcentaje: '全体に占める割合',
        archivos: 'ファイル数',
        ruta: 'パス',
        extension: '拡張子',
      },
      otros: (n) => `その他（小さなファイル ${n} 個）`,
      sinExtension: '（拡張子なし）',
      otrasExtensiones: 'その他の拡張子',
      expandir: (nombre) => `${nombre} を展開`,
      contraer: (nombre) => `${nombre} を折りたたむ`,
      abrir: 'エクスプローラーで開く',
      copiar: 'パスをコピー',
      denegada: '読み取れませんでした',
      avisos: {
        enlaces: (n) => `${n} 個のリンクまたはジャンクションは辿らず、0 として数えています。`,
        denegados: (n) =>
          `${n} 個の項目を読み取れませんでした（権限がないか、分析中に変更されました）。管理者権限がないと読み取れないシステムフォルダーがあります。このツールは管理者権限を要求しません。`,
        enlacesDuros: (n) =>
          `ハードリンクされたファイルの追加の名前 ${n} 個は、二重に数えていません。`,
        enlacesDurosIncompleto:
          'ハードリンクが多すぎて登録簿がいっぱいになりました。合計で一部のファイルが二重に数えられている可能性があります。',
        truncado: '最大の深さに達しました。数えられていないフォルダーがあります。',
        tamanoLogico:
          'サイズは論理サイズ（各ファイルが報告する値）で、ディスク上の実使用量ではありません。オンライン専用の OneDrive ファイル、圧縮ファイル、スパースファイルは異なる場合があります。',
        verEnlaces: '辿らなかったリンクを表示',
      },
      limpieza: {
        titulo: '容量を空ける',
        texto:
          'このツールは計測のみを行います。一時ファイルや再生成できるキャッシュ、未使用のサービスのバージョンを削除するには、既存の機能を使用してください。',
        temporales: 'ディスククリーンアップ',
        versiones: '未使用のバージョン（サービス）',
      },
      vacio: {
        titulo: '分析はまだありません',
        texto:
          'ドライブまたはフォルダーを選ぶと、容量を使っているものを確認できます。何も変更されません。',
      },
      sinContenido: {
        titulo: '数えるものがありません',
        texto: 'そのフォルダーには読み取れるファイルがありません。',
      },
      barras: {
        ayuda:
          '各行は表示中のフォルダー内のフォルダーまたはファイルで、大きい順に割合とサイズを表示します。フォルダー（› 付き）をクリックすると中に入り、「1 つ上へ」または上のパスで戻れます。ドーナツは内訳の要約です。',
        resto: (n: string, total: string) => `ほかに小さな項目が ${n} 件（合計 ${total}）`,
      },
    },
    diffCarpetas: {
      explicacionResumen: '2 つのフォルダーを、何も変更せずに比較します',
      explicacion:
        '2 つのフォルダーを、中身を変更せずに比較します。片方のみにあるもの、もう片方のみにあるもの、内容が異なるものを表示します。リンクは辿らず、別のプロセスで動作します。',
      carpetaA: 'フォルダー A',
      carpetaB: 'フォルダー B',
      elegir: 'フォルダーを選択',
      sinElegir: '未選択',
      comparar: '比較',
      comparando: '比較中…',
      cancelar: 'キャンセル',
      cancelada: '比較をキャンセルしました。',
      iguales: '2 つのフォルダーは同じです。',
      grupoSoloA: 'A のみ',
      grupoSoloB: 'B のみ',
      grupoDistintos: '相違あり',
      grupo: (nombre, n) => `${nombre}（${n}）`,
      vacio: 'なし',
      resumen: (a, b, iguales) =>
        `A: ${a} 個のファイル · B: ${b} 個のファイル · ${iguales} 個が同一`,
      truncado: '上限（ファイル数、深さ、サイズ）に達しました。一覧は完全ではありません。',
      recortado: (mostrados, total) =>
        `表示されている数より多くのファイルがあります（${total} 個中 ${mostrados} 個を表示）。`,
      sinComparar: (n) => `サイズが同じ大きなファイル ${n} 個は、内容を比較していません。`,
      omitidos: (n) => `リンク、ジャンクション、特殊な項目 ${n} 個をスキップしました。`,
      motivoTamano: 'サイズが異なる',
      motivoContenido: 'サイズは同じで内容が異なる',
      tamano: (a, b) => `A: ${a} · B: ${b}`,
      elegirArchivo: '一覧から「相違あり」のファイルを選ぶと、その差分を確認できます。',
      soloEnUno: (lado) => `このファイルは ${lado} にのみ存在します。`,
      cargando: 'ファイルを読み取り中…',
      binario: 'ファイルは異なりますが、テキストではないため差分は表示されません。',
      sensible:
        '機密ファイル（.env、鍵、実データ）です。内容は異なりますが、表示はされません。エディターで開くことはできますが、強化された確認が求められます。',
      tope: (kb) =>
        `ファイルは異なりますが、${kb} KB を超えているため、テキストの差分は表示されません。`,
      demasiadoDistinto: 'ファイルの違いが大きすぎるため、行ごとの差分は表示されません。',
      saltos: { lf: 'LF', crlf: 'CRLF', mixto: '改行コードが混在', ninguno: '改行なし' },
      saltosDistintos: (a, b) => `改行コード: A は ${a}、B は ${b} を使用しています。`,
      soloSaltos:
        '各行のテキストは同じです。改行コード（ファイル末尾のものを含む）または BOM のみが異なります。',
      resumenArchivo: (agregadas, quitadas) => `${agregadas} 行追加、${quitadas} 行削除`,
      truncadoArchivo: '最初の行のみ表示しています。',
      lineasIguales: (n) => `… 同一の ${n} 行 …`,
      abrirA: 'A をエディターで開く',
      abrirB: 'B をエディターで開く',
      atajos: '↑ ↓ で移動、Enter で差分を表示、Esc でキャンセルします。',
      listaAria: (grupo) => `ファイル: ${grupo}`,
      detalleAria: 'ファイルの差分',
    },
    clienteHttp: {
      mas: 'その他',
      pestanas: {
        etiqueta: 'HTTP クライアントのセクション',
        peticion: 'リクエスト',
        coleccion: 'コレクション',
        historial: '履歴',
        entornos: '環境',
      },
      entorno: '環境',
      sinEntorno: '環境なし',
      metodo: 'メソッド',
      url: 'URL',
      urlPlaceholder: 'https://api.example.test/path または {{base}}/path',
      enviar: '送信',
      enviarAtajo: '送信（Ctrl+Enter）',
      cancelar: 'キャンセル',
      nueva: '新規',
      guardar: 'コレクションに保存',
      nombre: '名前',
      nombrePlaceholder: 'リクエスト名',
      guardada: 'リクエストを保存しました',
      ayudaVariables: '{{variable}} を使うと、選択した環境の値を取り込めます。',
      secciones: {
        params: 'パラメーター',
        cabeceras: 'ヘッダー',
        cuerpo: '本文',
        auth: '認証',
        opciones: 'オプション',
      },
      par: {
        clave: '名前',
        valor: '値',
        agregar: '行を追加',
        quitar: '行を削除',
        activa: '行を有効にする',
        falta: 'シークレットがありません。送信するには入力してください。',
      },
      cuerpo: {
        tipo: '本文の種類',
        ninguno: 'なし',
        json: 'JSON',
        form: 'フォーム（urlencoded）',
        multipart: 'Multipart（テキストのみ）',
        raw: 'プレーンテキスト',
        tipoContenido: 'Content-Type',
        texto: '内容',
        multipartAyuda: 'テキストフィールドのみです。ディスク上のファイルは送信されません。',
      },
      auth: {
        tipo: '種類',
        ninguna: 'なし',
        bearer: 'Bearer',
        basic: 'Basic',
        apikey: 'API キー',
        token: 'トークン',
        usuario: 'ユーザー',
        clave: 'パスワード',
        nombre: 'ヘッダーまたはパラメーターの名前',
        en: '送信先',
        cabecera: 'ヘッダー',
        query: 'クエリ文字列',
        ayuda:
          '値はシステムによって暗号化して保存されます。コレクション、履歴、環境には参照のみが残ります。',
      },
      secreto: {
        guardado: '保存済み（暗号化）。入力すると置き換えられます。',
        mostrar: '表示',
        ocultar: '非表示',
        quitar: '削除',
        valor: '保存された値',
        porNombre: '名前がシークレットのように見えるため、暗号化して保存されます。',
      },
      opciones: {
        plazo: 'タイムアウト（秒）',
        plazoAyuda: '1 秒から 120 秒です。',
        ignorarCert: 'このリクエストでは証明書エラーを無視する',
        ignorarAviso:
          '危険: 接続が検証されなくなります。このリクエストとそのホストにのみ適用されます。WolfCore の .test サイトは、独自の CA ですでに検証されています。',
        limites:
          'レスポンスは最大 10 MB、リダイレクトは最大 10 回です。Cookie は保存せず、システムのプロキシも使用しません。',
      },
      respuesta: {
        enviando: '送信中…',
        estado: 'ステータス',
        tiempo: '所要時間',
        tamano: 'サイズ',
        cuerpo: '本文',
        cabeceras: 'ヘッダー',
        redirecciones: 'リダイレクト',
        vacioTitulo: 'レスポンスはまだありません',
        vacioTexto:
          'URL を入力して「送信」を押してください。リクエストは WolfCore Dev から送信されます。',
        binario: (bytes, tipo) => `${bytes} バイトのバイナリ、種類: ${tipo || '不明'}。`,
        sinCuerpo: 'レスポンスに本文がありません。',
        truncada: 'レスポンスが 10 MB を超えたため、途中で切り捨てられ、不完全です。',
        parcial: (mostrados) => `最初の ${mostrados} 文字を表示しています。`,
        sinRedirecciones: 'リダイレクトはありませんでした。',
        salto: (n) => `${n} 回目`,
        urlFinal: '最終 URL',
        certIgnorado: 'このリクエストでは証明書エラーを無視しました。',
        caWolf: 'WolfCore Dev の CA で検証されました。',
        copiar: '本文をコピー',
        copiado: '本文をコピーしました',
        formato: '整形した JSON',
        crudo: '元のテキスト',
      },
      curl: {
        copiar: 'curl としてコピー',
        incluir: '認証情報を含める',
        incluirAyuda:
          'オフの場合、シークレット値は <secreto> と出力されます。オンの場合、コマンドに実際の認証情報が含まれます。',
        copiado: 'curl コマンドをコピーしました',
        importar: 'curl をインポート',
        importarTitulo: 'curl コマンドをインポート',
        importarAyuda:
          'curl コマンドを貼り付けてください。テキストとして読み取るだけで、何も実行されません。認証情報は暗号化ストアに保存されます。',
        importarPlaceholder:
          "curl -X POST https://api.example.test/path -H 'Accept: application/json'",
        importarBoton: 'インポート',
        importada: 'リクエストをコレクションにインポートしました',
        avisos: {
          opcion_ignorada: (d) => `無視したオプション: ${d}`,
          archivo_ignorado: (d) => `ディスク上のファイルは読み取りません: ${d}`,
          inseguro_ignorado:
            '-k/--insecure は無視しました。必要な場合は、手動で「証明書エラーを無視する」をオンにしてください。',
          comando_cortado: 'シェル演算子（|、;、&、>）以降は無視しました。',
          sin_evaluar:
            'テキストに $(…)、バッククォート、シェル変数が含まれていました。これらは評価されず、テキストのまま残ります。',
          url_sin_esquema: 'URL にスキームがなかったため、http:// を使用しました。',
          varias_urls: (d) => `余分な引数を無視しました: ${d}`,
          cabecera_invalida: (d) => `無効なヘッダーを無視しました: ${d}`,
          secretos_guardados:
            'インポートした認証情報は暗号化して保存しました。コレクションには参照のみが残ります。',
        },
      },
      coleccion: {
        vacioTitulo: 'コレクションは空です',
        vacioTexto: 'リクエストを保存するか curl コマンドをインポートすると、手元に残せます。',
        abrir: '開く',
        borrar: '削除',
        borrada: 'リクエストを削除しました',
      },
      historial: {
        vacioTitulo: '履歴はありません',
        vacioTexto:
          '直近 100 件のリクエストがここに残ります。認証情報は含まれず、機密性の高いヘッダーは *** と表示されます。',
        abrir: '開く',
        limpiar: '履歴を消去',
        sinRespuesta: 'レスポンスなし',
      },
      entornos: {
        vacioTitulo: '環境はありません',
        vacioTexto:
          '環境では {{base}} や {{token}} などの変数を定義します。シークレットとして指定したものは暗号化して保存されます。',
        nuevo: '新しい環境',
        nombre: '環境名',
        variable: '変数',
        valor: '値',
        secreta: 'シークレット',
        agregar: '変数を追加',
        quitar: '変数を削除',
        guardar: '環境を保存',
        guardado: '環境を保存しました',
        borrar: '環境を削除',
        borrado: '環境を削除しました',
        usar: 'この環境を使用',
        activo: '使用中',
        sinNombre: '環境の名前を入力してください。',
      },
    },
    imagenes: {
      nombreCaptura: 'スクリーンショット',
      accionRedimensionar: 'リサイズ',
      accionVectorizar: 'SVG にベクター化',
      accionMejorar: 'AI で高画質化',
      redimModo: 'サイズの変更方法',
      porPixeles: 'ピクセル指定',
      porPorcentaje: '割合指定',
      porDpi: 'DPI 指定',
      anchoPx: '幅（px）',
      altoPx: '高さ（px）',
      mantener: '縦横比を維持する',
      porcentajeEtiqueta: '割合',
      dpiOrigen: '元の DPI',
      dpiDestino: '変換後の DPI',
      sufijoEtiqueta: 'コピーの接尾辞',
      copiaAviso: (s) =>
        `元の画像のそばに、接尾辞「${s}」を付けたコピーを保存します。元の画像は変更も上書きもされません。同じ名前がある場合は (1) が付きます。`,
      tamanoResultado: (a, b) => `結果：${a}×${b} px`,
      redimensionar: 'リサイズ',
      redimensionando: 'リサイズ中…',
      elegirLote: '複数の画像を選択…',
      loteElegidas: (n) => `${n} 枚の画像を選択済み`,
      loteProgreso: (h, total) => `${total} 枚中 ${h} 枚目`,
      loteResumen: (ok, mal) =>
        mal === 0
          ? `完了：${ok} 件のコピーを作成しました。`
          : `完了：${ok} 件のコピーを作成、${mal} 件でエラー。`,
      detener: '停止',
      copiaCreada: (archivo) => `コピーを作成しました：${archivo}`,
      midiendo: 'このコンピューターの速度を測定しています…',
      tiempoEstimado: (d) => `推定時間：${d}`,
      colores: '色数',
      detalle: 'ディテール',
      detalleBajo: '低',
      detalleMedio: '中',
      detalleAlto: '高',
      vectorizar: 'ベクター化',
      vectorizando: 'トレース中…',
      vectorAviso:
        'トレースの前に、長辺が 1200 px になるまで縮小します。ロゴ、イラスト、色数の少ないスクリーンショットに向いています。写真は再現性が低く、ファイルも大きくなることがあります。',
      trazados: (n) => `パス ${n} 本`,
      guardarSvg: 'SVG を保存',
      errorVectorizar:
        'この画像をベクター化できませんでした（ディテールが多すぎる可能性があります）。',
      sufijoVectorizada: '-vector',
      mejoraFactor: '倍率',
      mejoraTipo: '画像の種類',
      tipoFoto: '写真',
      tipoDibujo: 'イラスト',
      mejoraConIa: (gpu) =>
        `AI はお使いのグラフィックスカード（${gpu}）で実行されます。データはこのコンピューターの外に出ません。`,
      avisoNoInstalada:
        'AI 高画質化プログラムがインストールされていません。当面は従来の方法（Lanczos）を使用します。画像は拡大されますが、AI ではなく、新しいディテールは生成されません。',
      avisoSinGpu:
        'Vulkan 対応のグラフィックスカードが見つかりません。従来の方法（Lanczos）を使用します。画像は拡大されますが、AI ではなく、新しいディテールは生成されません。',
      avisoAlterada:
        '高画質化プログラムがインストール後に変更されたため、使用しません。従来の方法（Lanczos）を使用します。画像は拡大されますが、AI ではありません。',
      mejoraDescarga:
        '公式プログラム（プロジェクトの GitHub リリース）の任意ダウンロードです。SHA-256 フィンガープリントで検証され、サイズは数 MB です。画像がこのコンピューターの外に出ることはありません。',
      instalarMejora: '高画質化プログラムをインストール',
      instalandoMejora: 'インストール中…',
      mejoraHonesta:
        'AI はそれらしいディテールを加えますが、元の画像にない情報を復元するわけではありません。小さな文字や顔では特徴を作り出すことがあるため、結果を確認してください。',
      mejorar: '高画質化',
      mejorando: '高画質化中…',
      cancelarMejora: 'キャンセル',
      mejoraCancelada: '高画質化をキャンセルしました。',
      resultadoIa: (s) => `AI で高画質化しました（${s} 秒）。`,
      resultadoClasico: '従来の方法（Lanczos）で拡大しました。AI ではありません。',
      sufijoMejorada: '-enhanced',
    },
    nit: {
      explicacionResumen: 'チェックディジットの計算方法',
      explicacion:
        'DIAN は NIT の各桁を右から順に 3、7、13、17、19、23、29、37、41、43、47、53、59、67、71 で掛け、その積を合計して 11 で割ります。余りが 0 または 1 ならそれがチェックディジット、それ以外は 11 から余りを引いた値です。計算はこの場で行い、RUT は照会しません。',
      etiqueta: 'NIT（チェックディジットなし）',
      marcador: '例: 800.197.268',
      formatos:
        'ピリオド、カンマ、スペースを含めて入力できます。ハイフンと 1 桁（800197268-4）を付けると、その数字を検証します。',
      dv: 'チェックディジット',
      completo: '完全な NIT',
      copiar: 'NIT をコピー',
      copiarSinPuntos: (nit) => `${nit} をコピー`,
      dvCorrecto: (dv) => `入力した数字（${dv}）は正しいです。`,
      dvIncorrecto: (escrito, correcto) =>
        `入力した数字（${escrito}）は一致しません。正しくは ${correcto} です。`,
      errores: {
        caracteres:
          '数字のみを入力してください（ピリオド、カンマ、スペース、チェックディジット前のハイフンは使えます）。',
        largo: 'NIT は最大 15 桁です。',
        dv: 'ハイフンの後は 1 桁だけです。',
      },
      calculoTitulo: '計算を表示',
      calculo: (productos, suma, residuo, dv) =>
        `${productos} = ${suma}。${suma} を 11 で割った余りは ${residuo} なので、数字は ${dv} です。`,
      cedulaTitulo: 'セドゥラ（身分証）にはチェックディジットがありません。',
      cedula:
        'チェックディジットは NIT にのみ存在します。個人がセドゥラ番号を NIT として使う場合でも、この数字は NIT のもの（RUT に記載）で、セドゥラのものではありません。',
      privacidad: '入力した内容はこのコンピューターの外に出ず、保存もされません。',
    },
    listaComas: {
      explicacionResumen: '用途',
      explicacion:
        'Excel の列（1 行に 1 つ）を貼り付けると、SQL クエリ（WHERE id IN (…)）やセルにそのまま使えるカンマ区切りの値になります。カンマ、セミコロン、タブで区切られたテキストを貼り付けると、1 行に 1 つのリストになります。方向は自動で判定され、すべてこの場でオフラインで変換されます。',
      ejemplo:
        '例: 101、102、103 の列は「101,102,103」になり、「IN ( … ) で囲む」を使うと「IN (101,102,103)」になって、そのまま WHERE に貼り付けられます。',
      probarEjemplo: '例で試す',
      entrada: '入力テキスト',
      marcador: 'ここに Excel の列またはカンマ区切りのテキストを貼り付けます',
      salida: '結果',
      formas: {
        lineas: '1 行に 1 つ',
        tabulador: 'タブ区切り',
        puntoComa: 'セミコロン区切り',
        punto: 'ピリオド区切り',
        coma: 'カンマ区切り',
        uno: '1 つの要素',
        vacio: '空',
      },
      direcciones: {
        aComas: 'リスト → カンマ区切り',
        aLista: '区切り → リスト（1 行に 1 つ）',
      },
      estado: (forma, direccion) => `入力: ${forma}。変換: ${direccion}。`,
      forzada: '（手動で選択）',
      invertir: '方向を反転',
      automatica: '方向を自動に',
      intercambiar: '入れ替え',
      opciones: {
        separador: '区切り文字',
        comillas: '引用符',
        escapar: "内部の引用符をエスケープ（O'Brien → 'O''Brien'）",
        quitarDuplicados: '重複を削除',
        quitarVacios: '空の要素を削除',
        recortar: '空白を除去',
        ordenar: '並べ替え',
        envolverIn: 'SQL 用に IN ( … ) で囲む',
      },
      separadores: {
        coma: 'カンマ (,)',
        comaEspacio: 'カンマとスペース (, )',
        puntoComa: 'セミコロン (;)',
        punto: 'ピリオド (.)',
        tabulador: 'タブ',
        saltoLinea: '改行',
      },
      comillasOpciones: {
        auto: '自動',
        ninguna: 'なし',
        simples: "一重 ('SQL')",
        dobles: '二重 (")',
      },
      numeros:
        'すべての要素が数値です。「自動」で SQL モードの場合は引用符なしになります。列がテキストなら「一重」を選んでください。',
      elementos: (n) => `${n} 個の要素`,
      duplicados: (n) => `削除した重複: ${n}`,
      vacios: (n) => `削除した空の要素: ${n}`,
      copiar: '結果をコピー',
      sinResultado: '上にテキストを入力または貼り付けてください。',
      privacidad: '変換はすべてこのコンピューター内で行われ、外部に送信も保存もされません。',
    },
    aparienciaTerm: {
      titulo: 'アクリル効果と不透明度',
      ayuda:
        'Windows Terminal のすべてのプロファイルの既定値（useAcrylic と opacity）を変更します。書き込む前に変更を確認でき、日付付きのコピーを残し、この 2 つのキーだけを変更します。',
      sinTerminal:
        'Windows Terminal の設定が見つかりません。インストールされていないか、一度も開かれていません。Microsoft Store からインストールし、一度開いてから戻ってください。',
      acrilico: 'アクリル効果（半透明でぼかした背景）',
      opacidad: (n) => `不透明度: ${n}%`,
      muestraNota:
        'おおよそのプレビューです。実際のターミナルは Windows とデスクトップの背景によって変わります。',
      actual: (acrilico, opacidad) => `現在: アクリル ${acrilico}、不透明度 ${opacidad}%`,
      si: 'オン',
      no: 'オフ',
      sinArchivo: 'インストールされていないか、一度も開かれていません。',
      noEditable: 'settings.json を安全に編集できないため、変更しません。',
      aplicar: (nombre) => `${nombre} に適用`,
    },
  },
  doctor: {
    revisandoLento: (s: number) =>
      `${s} 秒間確認しています。ファイアウォールとウイルス対策の確認には最大 15 秒かかる場合があります。`,
    perfilesFirewall: {
      Private: 'プライベート',
      Public: 'パブリック',
      Domain: 'ドメイン',
      Any: 'すべて',
    },
    revisiones: {
      virtualizacion: '分離された環境',
      discos: 'ディスクの健全性',
    },
    evidencias: {
      proceso_aislado: 'パッケージ: {paquete}',
      copia_aislada: '分離されたコピー: {ruta}',
      disco_modelo: '{modelo}（ディスク {numero}）',
      disco_estado: 'Windows が {estado} の状態を報告しています。',
      disco_operacional: '動作状態: {estado}。',
      disco_errores: '未訂正のエラー: 読み取り {lectura} 件、書き込み {escritura} 件。',
      disco_prediccion: 'ディスクが故障を予測しています（SMART）。',
      disco_desgaste: '消耗度は {desgaste}% です（しきい値: {umbral}%）。',
      disco_temperatura: '温度は {temperatura} °C です（上限: {limite} °C）。',
      disco_corregidos: '訂正済みの読み取りエラーが増えています（合計 {cantidad} 件）。',
      disco_repuesto:
        'NVMe の予備領域の残りが {repuesto} % に低下しました（メーカーの警告は {umbralRepuesto} %）。',
      disco_medio:
        'この NVMe ドライブでは、メディアおよびデータ整合性エラーが {medio} 件記録されています。',
      disco_nvme:
        'この NVMe ドライブが独自の重大警告を出しました（予備領域不足、温度、信頼性低下、または読み取り専用）。',
      texto: '{texto}',
      puerto_dueno: 'ポート {puerto}: {proceso}（PID {pid}）',
      puerto_dueno_exe: 'ポート {puerto}: {proceso}（PID {pid}）— {ejecutable}',
      rango_reservado: '予約済みの範囲 {desde}-{hasta}（{puerto} を含む）',
      ca_vencida: 'CA の有効期限が {dias} 日前に切れました',
      ca_por_vencer: 'CA の有効期限は {dias} 日後に切れます',
      certificado_vencido: '{dominio} の証明書の有効期限が {dias} 日前に切れました',
      certificado_por_vencer: '{dominio} の証明書の有効期限は {dias} 日後に切れます',
      firefox_perfiles: '信頼が設定されていない Firefox プロファイル:',
      firefox_perfil: '{perfil}',
      firefox_perfil_abierto: '{perfil}（起動中）',
      firefox_perfil_fuera: '{perfil}（Firefox のフォルダー外）',
      hosts_ilegible: '{ruta}: 読み取れませんでした（{motivo}）',
      hosts_codificacion: '{ruta}: {codificacion} エンコード',
      hosts_bloques: '{ruta}: WolfCore Dev のブロックが {bloques} 個',
      hosts_sin_cierre: '{ruta}: WolfCore Dev のブロックに終了マーカーがありません',
      hosts_faltan: 'hosts にないもの: {dominios}',
      hosts_solo_lectura: '{ruta}: 読み取り専用属性',
      path_repetidas: '重複: {entradas}',
      path_delante: '{entrada} は WolfCore Dev のツールより前にあり、{programa} も含まれています',
      antivirus_sin_leer:
        'ウイルス対策ソフトが有効です。除外設定を読み取れませんでした（管理者権限が必要です）。',
      antivirus_sin_exclusion:
        'ウイルス対策ソフトが有効で、WolfCore Dev のデータフォルダーが除外されていません。',
      enlazador_ausente: 'Visual Studio Build Tools の C++ ツールが見つかりませんでした。',
      vcredist_ausente: 'Microsoft Visual C++ 2015-2022（x64）がインストールされていません。',
      firewall_no_comprobado:
        'ファイアウォールのルールを読み取れませんでした（管理者権限が必要な場合があります）。',
      firewall_reglas: 'WolfCore Dev: {propias} · WolfCore のテストの残り: {pruebas}',
      firewall_acotadas: 'ローカルネットワークに限定されたルール:',
      firewall_ajenas: '他のプログラムのルール:',
      firewall_quitadas: '復元できる削除済みのルール:',
    },
    ver: '表示',
    verPuertos: 'ポートを表示',
    detalle: {
      encontrado: '検出された内容',
      significa: '意味',
      arreglo: '対処方法',
      sinDetalle: '診断には、上の通知以外の詳細は保存されていません。',
      accesos: 'ショートカット',
    },
    guia: {
      puertoOcupado: {
        significa:
          'この WolfCore Dev のサービスが使用するポートで、すでに別のプログラムが待ち受けているため、サービスはそのポートを使用できません。',
        arreglo:
          'そのプログラムが不要であれば終了してください。必要な場合は、この通知の修復機能で WolfCore Dev のポートを空いているポートに変更してください（もう一方のプログラムには手を加えません）。',
      },
      proyecto: {
        significa:
          'プロジェクトがインストールされていないバージョンを必要としているか、プロセスの 1 つがエラーで停止したため、ブラウザーで開けません。',
        arreglo:
          '修復を使ってください。WolfCore Dev が公式チェックサム付きでバージョンをインストールし、プロジェクトに必要なものとプロセスを起動して、開けるか確認します。まだ失敗する場合は、プロジェクトへのリンクからそのカードに移動できます。',
      },
      puertoHuerfano: {
        significa:
          'WolfCore Dev のプロセス（自身のデータフォルダー内）が強制終了の後も残り、ポートを保持しているため、サービスが使えません。',
        arreglo: '「修復」を押すと、WolfCore Dev がそのプロセスを終了してサービスを再起動します。',
      },
      puertoMismo: {
        significa:
          'このサービスはすでに WolfCore Dev の外で起動しています（お客様または別のツールが起動しました）。動作はしますが、WolfCore Dev では管理されません。故障ではありません。',
        arreglo: 'そのままお使いいただくことも、終了して WolfCore Dev に管理させることもできます。',
      },
      puertoReservado: {
        significa:
          'Windows がポートの範囲（Hyper-V、WSL、または Docker）を予約しており、このサービスのポートがその範囲に含まれています。予約が続く間は、どのプログラムもそのポートを使用できません。',
        arreglo:
          'この通知の修復機能で、WolfCore Dev のポートを範囲の外へ移してください。範囲を解放するかどうかは、表示されるコマンドを使ってお客様が決定します。',
      },
      ca: {
        significa:
          'WolfCore Dev の証明機関は、ローカルサイトの HTTPS 証明書に署名します。有効期限が切れると、ブラウザーはそれらの証明書を信頼しなくなります。',
        arreglo:
          '修復機能で新しい証明機関を作成し、Windows で信頼したうえで、証明書を再発行してください（事前にコピーが保存されます）。',
      },
      certificado: {
        significa:
          'ローカルサイトの HTTPS 証明書の有効期限が近づいているか、すでに切れています。開くと、ブラウザーにセキュリティの警告が表示されます。',
        arreglo: '修復機能でサイトの証明書を再発行し、Nginx を再読み込みしてください。',
      },
      hosts: {
        significa:
          'WolfCore Dev は、ブラウザーがサイトを見つけられるように、サイトのドメインを Windows の hosts ファイルに登録します。このブロックがない、壊れている、または書き込めない場合、それらのドメインは開けなくなります。',
        arreglo:
          '修復機能が表示されている場合は、ご利用ください。WolfCore Dev のブロックだけを、事前にコピーを保存したうえで書き換え、ほかの行には手を加えません。',
      },
      firefox: {
        significa:
          'Firefox は独自の証明書ストアを使用しており、WolfCore Dev の証明機関を信頼しないため、HTTPS のサイトで警告が表示されます。',
        arreglo:
          'この通知の修復機能で、Firefox のプロファイルに対する信頼を有効にしてください。開いているプロファイルはスキップされるため、先に Firefox を終了してください。',
      },
      pathDuplicados: {
        significa:
          'ユーザーの PATH に WolfCore Dev のエントリが重複しています。問題は起きませんが、整理されていない状態です。',
        arreglo:
          '修復機能をご利用ください。重複した WolfCore Dev のエントリだけを削除し、以前の値のコピーを保存します。ほかのプログラムのエントリには手を加えません。',
      },
      pathAjeno: {
        significa:
          '同じプログラムを含む別のフォルダーが PATH で WolfCore Dev のフォルダーより前にあるため、ターミナルでは WolfCore Dev のものではなく、そちらのバージョンが使用されます。',
        arreglo:
          'WolfCore Dev がこれを自動で変更することはありません。WolfCore Dev のバージョンを使いたい場合は、Windows の環境変数で、そのエントリを移動または削除してください。',
      },
      disco: {
        significa:
          'Windows またはディスク自体が、故障や消耗の兆候（状態、未訂正のエラー、故障の予測、消耗度、温度）を報告しています。WolfCore Dev は通知するだけで、ディスクには一切手を加えません。',
        arreglo:
          '特に状態が重大な場合は、できるだけ早く大切なデータをバックアップし、ディスクの健全性を確認するツールで各項目を確認してください。WolfCore Dev はディスクを修復しません。',
      },
      entornoVirtualizado: {
        significa:
          'WolfCore Dev は、たとえば別のアプリのターミナルから起動されたため、分離されたコピー（MSIX パッケージ）の中で実行されています。データは実際のフォルダーではなく、そのコピーに保存されます。',
        arreglo: 'いったん終了し、Windows のスタート メニューから開き直してください。',
      },
      copiaAislada: {
        significa:
          'MSIX パッケージの中で実行されたときに作られた、WolfCore Dev のデータの分離されたコピーが残っています。実際のフォルダーではなく、古いデータが含まれている可能性があります。',
        arreglo:
          '上に表示されているフォルダーを確認し、不要であれば手動で削除してください。WolfCore Dev がこれを自動で削除することはありません。',
      },
      vcredist: {
        significa:
          'Microsoft Visual C++ 2015-2022 (x64) がありません。PHP やその他のサービスの起動に必要です。',
        arreglo:
          '修復機能で winget を使ってインストールするか（Microsoft のインストーラーが独自に許可を求めます）、Microsoft のページから手動でインストールしてください。',
      },
      enlazador: {
        significa:
          'Rust はインストールされていますが、Visual Studio Build Tools の C++ ツール（MSVC リンカー）がありません。cargo はビルドしたプログラムをリンクできません。',
        arreglo:
          '表示されるコマンドで、C++ ツールを含む Build Tools をインストールしてください。数 GB の容量があり、管理者権限が求められるため、実行するかどうかはお客様がお決めください。',
      },
      antivirus: {
        significa:
          'ウイルス対策ソフトが、PHP や各サービスが WolfCore Dev のデータフォルダーで読み取るすべてのファイルをスキャンするため、起動が遅くなることがあります。',
        arreglo:
          '表示されるコマンドで、データフォルダーをウイルス対策ソフトの除外対象に追加してください。WolfCore Dev がこれを自動で行うことはありません。',
      },
      fwReglas: {
        significa:
          'Windows のファイアウォールの通知を許可した際に、WolfCore Dev のプログラム（nginx、PHP、またはデータベース）がネットワークからの接続を受け付けられるようにするルールが作成されました。これらのプログラムは、ほかのコンピューターに対して開かれています。',
        arreglo:
          '修復機能で、チェックを付けたルールを 1 つずつ削除できます。ルールを再作成できるよう、保護されたコピーが保存され、ほかのプログラムのルールには一切手を加えません。管理者権限が求められます。',
      },
      fwNoComprobado: {
        significa:
          'Windows ファイアウォールのルールを読み取れなかったため、WolfCore Dev のプログラムがネットワークに対して開かれているかどうかがわかりません。',
        arreglo:
          'もう一度確認してください。それでも変わらない場合は、ルールの読み取りに管理者権限が必要な可能性があります。その間は、「セキュリティが強化された Windows Defender ファイアウォール」で確認できます。',
      },
      fwAjenas: {
        significa:
          'ほかのプログラム（FlyEnv、Laragon、XAMPP など）による、nginx、PHP、またはデータベース向けの受信ルールがあります。これらは WolfCore Dev のものではありません。',
        arreglo:
          '表示のみです。WolfCore Dev がこれらを削除することはありません。不要な場合は、「セキュリティが強化された Windows Defender ファイアウォール」からお客様ご自身で削除してください。',
      },
      fwAcotadas: {
        significa:
          'これらの WolfCore Dev のルールは、ローカルネットワーク（プライベート プロファイル、ローカル サブネット、特定のポート）に限定されています。アプリがサイトの共有用に推奨しているルールと同じものです。',
        arreglo: '対応は不要です。表示のみです。共有をやめるには、共有ツールをご利用ください。',
      },
      fwQuitadas: {
        significa:
          'WolfCore Dev は以前にファイアウォールのルールを削除し、保護されたコピーを保存しました。ネットワークからの接続を受け付けなくなったプログラムがある場合は、それが原因かもしれません。',
        arreglo:
          '修復機能で、チェックを付けたルールだけを、表示されているのと同じ内容で再作成できます。すべて正常に動作している場合は、対応は不要です。',
      },
      servicio: {
        significa: 'サービスがエラーで停止しており、お客様のプロジェクトに対応していません。',
        arreglo:
          '修復機能でもう一度起動してください。再び失敗する場合は、ログの末尾（上およびログの画面）に理由が記載されています（たとえばポートが使用中であることなど）。',
      },
    },
    dialogo: {
      reglas: '対象のルール: 変更したくないものはチェックを外してください。',
      sinSeleccion: '続行するには、ルールを 1 つ以上選択してください。',
      reglasNota:
        '確認と管理者権限がなければ、何も変更されません。表示後に変更されたルールはスキップされます。',
    },
    reparaciones: {
      firewall:
        'これらの受信ファイアウォールルールを、正確な名前で 1 件ずつ削除します。先に 保護されたレジストリキー HKLM\\SOFTWARE\\WolfCoreDev\\Cortafuegos にコピーを保存するため、再作成できます。他のプログラムのルールには一切触れません。',
      firewall_restaurar:
        '選択したルールを、保護されたコピー（etc/ のファイルではありません）から、表示されているものと同じプログラム、プロファイル、プロトコル、ポート、アドレスで再作成します。それらのプログラムは、再びネットワーク接続を受け付けられるようになります。',
    },
  },
  versiones: {
    soloUltima: 'Composer は常に最新バージョンがインストールされます。',
    parchePhp: {
      noBorrada: (version: string) =>
        `${version} のコピーを削除できませんでした（使用中のファイルがある可能性があります）。パッチ用フォルダーの容量を使い続けています。`,
      titulo: (rama: string, nueva: string) => `PHP ${rama} を ${nueva} に更新`,
      tituloVolver: (rama: string) => `PHP ${rama}: 前のバージョンに戻す`,
      cargando: 'パッチを確認しています…',
      fallaPlan: 'PHP のパッチを確認できませんでした',
      versiones: (actual: string, nueva: string) =>
        `現在のバージョン ${actual}、利用可能 ${nueva}。`,
      preparaTexto:
        'フィンガープリントを検証してダウンロードし、横に置きます。まだ何も変わりません。',
      preparar: '準備する',
      prepararFallo: 'パッチを準備できませんでした',
      preparado: (actual: string) =>
        `パッチを横に準備しました。切り替えを確定するまで、サイトは PHP ${actual} を使い続けます。`,
      copiaHecha: '更新を準備する前に、php.ini と拡張機能のコピーを作成しました。',
      extensionesCopiadas: (lista: string) => `サードパーティ拡張をパッチに移しました: ${lista}。`,
      avisosTitulo: '読み込めない可能性のある拡張',
      avisoApi: (archivo: string, api: string, apiPhp: string) =>
        `${archivo} は ${api} 用にビルドされており、この PHP は ${apiPhp} です。読み込めない可能性があります。拡張が自動で有効化・無効化されることはありません。`,
      sitiosAfectados: (rama: string, n: number) =>
        `次のサイトは PHP ${rama} を使用しており、再起動されます: ${n}`,
      sitiosMas: (n: number) => `他 ${n} 件`,
      sinSitios: (rama: string) => `PHP ${rama} を使用しているサイトはありません。`,
      enUso: 'PHP は使用中です。停止してから再び起動します。',
      noEnUso: 'PHP は停止中です。再起動するものはありません。',
      comprobacion:
        '切り替える前に、このバージョンの php.exe や php-cgi.exe が（プロジェクトのものも含めて）動作していないことを確認します。残っている場合は何も変更しません。',
      unaAnterior: (version: string) =>
        `以前のバージョンは 1 つだけ保存されます。切り替えると ${version} のコピーが削除されます。`,
      cambiar: (nueva: string) => `${nueva} に切り替える`,
      confirmarCambio: '切り替えを確定',
      deshacer: '途中で失敗した場合はすべて元に戻り、現在のバージョンが引き続き動作します。',
      cambiado: (rama: string, nueva: string) => `PHP ${rama} は ${nueva} になりました。`,
      volver: (anterior: string) => `前のバージョンに戻す（${anterior}）`,
      confirmarVolver: '戻すことを確定',
      cambioFallo: 'PHP を切り替えられませんでした',
      seccionTitulo: 'PHP を前のバージョンに戻す',
      seccionFila: (rama: string, actual: string) => `PHP ${rama}（現在 ${actual}）`,
    },
    avisoMaven:
      'WolfCore Dev は JDK で Maven を直接起動し、セキュリティのため .mvn/jvm.config や MAVEN_OPTS 変数は読み込みません。プロジェクトで必要な場合は、ターミナルから Maven を実行してください。',
    avisoRuby:
      'Ruby は Devkit（MSYS2）なしでインストールされ、PATH や Windows レジストリには触れません。インストーラーはありません。ビルド済みバイナリのないネイティブ拡張付きの gem には Devkit が必要です。これは手動の手順です。プロジェクトからターミナルを開き、「ridk install」を実行してください（コンピューターに MSYS2 をインストールし、インターネットからダウンロードします）。',
    avisoJdk:
      'Maven と Gradle は WolfCore Dev の JDK で動作しますが、まだインストールされていません。サービス一覧から Java（Temurin）をインストールしてください。',
    avisoMeilisearch:
      'Meilisearch はマイナーバージョンごとに独自のデータを持ちます。別のマイナーバージョンに切り替えると（例: 1.58 から 1.59）、インデックスと MEILISEARCH_KEY が新しくなります。再インデックスを行い、プロジェクトの .env を更新する必要があります。',
    servicios: {
      ngrok: 'ngrok',
      meilisearch: 'Meilisearch',
      ruby: 'Ruby',
      maven: 'Maven',
      gradle: 'Gradle',
    },
    anteriores: (n) => `以前のパッチ（${n}）`,
  },
  memoria: {
    subtitulos: {
      liviano: 'WolfCore Dev とそのサービスのみ',
      moderado: '開いている重要でないプログラムも対象',
      profundo: 'さらに Windows のファイルキャッシュも',
    },
    etiqueta: 'メモリを解放',
    tituloEtiqueta: 'RAM を解放',
    liberando: '解放しています…',
    niveles: {
      liviano: '軽量',
      moderado: '中程度',
      profundo: '徹底',
    },
    queHace: {
      liviano:
        'WolfCore Dev とそのサービスのワーキングセットを縮小します。Windows は必要に応じて再読み込みします。',
      moderado:
        '上記に加えて、開いている重要でないプログラムのワーキングセットも縮小します。Windows は必要に応じて再読み込みします。プログラムは閉じません。',
      profundo: '上記に加えて、Windows のファイルキャッシュとスタンバイリストを空にします。',
    },
    requiereAdmin: '管理者の許可が必要です',
    calculando: '計算しています…',
    noDisponible: '利用できません',
    sugerencia:
      'レベルにマウスを合わせるかフォーカスすると、内容と解放できる量の目安が表示されます。',
    liberaria: (cantidad: string) => `解放の目安: ≈ ${cantidad}`,
    liberariaHasta: (cantidad: string) => `最大 ≈ ${cantidad} を解放します`,
    procesosCifra: (cantidad: string) => `プロセスから ≈ ${cantidad}`,
    procesosCifraHasta: (cantidad: string) => `プロセスから最大 ≈ ${cantidad}`,
    listaEsperaCifra: (cantidad: string) => `スタンバイリスト（${cantidad}）が空きメモリになります`,
    avisoPantallaTitulo: '全画面表示を検出しました',
    avisoPantalla:
      'ゲームまたはアプリが全画面で動作中です。メモリを解放すると動作がカクつくことがあります。',
    notaEstimacion:
      '現在のメモリに基づく推定値です。実際の値は異なる場合があります。プログラムは閉じられず、何も失われません。',
    notaProfundo:
      '次に使うとき、必要なものを読み込み直すため、プログラムの応答が少し遅くなることがあります。',
    profundoTitulo: '「徹底」モードでメモリを解放',
    profundoTexto:
      'プロセスのメモリ、スタンバイリスト、Windows のファイルキャッシュを空にします。プログラムは閉じられず、何も失われません。',
    confirmarUac:
      'Windows が管理者の許可ウィンドウ (UAC) を表示します。続行するには許可してください。キャンセルした場合は、プロセスのみ解放されます。',
    continuar: '続行',
    cancelar: 'キャンセル',
    aumentoTitulo: '今回測定した増加量',
    nivelAplicado: (nivel: string) => `適用したレベル: ${nivel}。`,
    antes: '解放前の利用可能メモリ',
    despues: '解放後の利用可能メモリ',
    aumentoDisponible: '利用可能メモリの増加量',
    aumentoLibre: '空きメモリの増加量',
    procesos: (vaciados: number, omitidos: number) =>
      `解放したプロセス: ${vaciados}。スキップ: ${omitidos}。`,
    purga: {
      hecha: 'スタンバイリストとファイルキャッシュを空にしました。',
      cancelada: '管理者の許可がキャンセルされました。プロセスのみ解放しました。',
      tiempo: '管理者の許可が時間内に応答されませんでした。プロセスのみ解放しました。',
      sinCache:
        'スタンバイリストは空にしましたが、Windows はファイルキャッシュを空にできませんでした。',
      error: 'スタンバイリストを空にできませんでした。プロセスのみ解放しました。',
    },
    notaResultado:
      '「利用可能」は、空きメモリに Windows のスタンバイリストを加えたものです。これは今回測定した値で、Windows はこのメモリをすぐに再利用するため、他のプログラムが要求するとまた減ることがあります。',
    cerrar: '閉じる',
  },
  guias: {
    tunelesManuales: {
      carpetaAviso:
        'リンクを知っている人はフォルダー内のすべてを見られます。パスワード、キー、.env を含むものは共有しないでください。安全で期限付きにするには「ツール › 共有」を使います。',
      ftpTitulo: 'FTP サーバーを公開する（TCP）',
      ftpTcp:
        'FTP は Web ではなく TCP を使います。cloudflared の無料トンネル（trycloudflare.com）は HTTP しか転送しないため、FTP には使えません。ngrok では TCP が有効なアカウントが必要です（確認用のカードを求められることがあります）。cloudflared では自分のドメインのトンネルと、反対側での cloudflared access tcp が必要です。',
      ftpClaro:
        'FTP は暗号化されません。ユーザー名とパスワードが平文でインターネットを流れます。後で削除できるテスト用アカウントを使い、本番サーバーのものは絶対に使わないでください。',
      ftpPasivo:
        'また FTP は別のデータポート（パッシブモード）を開くため、トンネルで1つのポートだけではほぼ足りません。可能なら SFTP を使うか、フォルダーを Web で共有してください。',
      ftpEjemplo: 'ngrok の例（テスト用 FTP のポート 2121）：',
      titulo: '手動トンネル: ツール別のコマンド',
      intro:
        'ツールを選び、目的に合うコマンドをコピーしてください。どのコマンドもこのコンピューターの内容をインターネットに公開します。必要な間だけ使い、終わったら閉じてください。WolfCore Dev はどれも実行しません。',
      datos: 'コマンドの値',
      puerto: 'ローカルポート',
      sitio: 'サイト（.test）',
      carpeta: 'フォルダー',
      herramienta: 'トンネルツール',
      herramientas: {
        cloudflared:
          'cloudflared（Cloudflare）: 簡易トンネルは無料でアカウント不要。アドレスは毎回変わります。',
        ngrok:
          'ngrok 3: 無料アカウントとそのトークンが必要。リクエストインスペクターとファイルサーバーがあります。',
        expose: 'Expose（Beyond Code）: PHP と Laravel の .test サイト向け。アカウントが必要です。',
        tailscale:
          'Tailscale: 「serve」はプライベートネットワーク内の機器とだけ共有し、「funnel」はインターネットに公開します。',
      },
      casos: {
        puerto: {
          titulo: 'ローカルポートを共有',
          texto:
            'すでに 127.0.0.1 で待ち受けているアプリ（Vite、artisan serve の Laravel、Node など）。',
        },
        sitio: {
          titulo: '.test サイトを共有',
          texto:
            '.test ドメインの Apache または Nginx サイト。サーバーにはその名前の Host ヘッダーが必要です。',
        },
        carpeta: {
          titulo: 'フォルダーやファイルを共有',
          texto:
            'ファイルをダウンロードしてもらうため。読み取り専用で期限付きなら「ツール › 共有」を使ってください。',
        },
        clave: {
          titulo: 'パスワード付き',
          texto: 'リンクを開いた人は先に認証が必要です。',
        },
        prueba: {
          titulo: 'テスト用ポートをすぐ開く',
          texto: 'トンネルが動くか確かめる最小サーバーとそのトンネル。',
        },
        estado: {
          titulo: '状態やインスペクターを見る',
          texto: 'どのトンネルが開いていて、どんなリクエストが来ているか。',
        },
        cerrar: {
          titulo: '閉じる',
          texto: '終わったらトンネルを閉じ、アクセスできないようにします。',
        },
      },
      notas: {
        cfUrl: '起動のたびに変わる *.trycloudflare.com のアドレスを表示します。',
        cfHost:
          '--http-host-header が Host ヘッダーを書き換え、Apache や Nginx がそのサイトを返せるようにします。',
        servidorLocal:
          '1. フォルダーをローカルポートで配信します（127.0.0.1 のみ、Node.js が必要）。2. そのポートへのトンネルを開きます:',
        cfCorreo:
          'cloudflared には基本認証がありません。--allowed-mail を使うと、そのメールアドレスに届くコードを訪問者に求めます。',
        claveServidor:
          'またはローカルサーバー自体にパスワードを設定します。ブラウザーが入力を求めます。',
        servidorPrueba: 'Python の最小サーバー（そのポートで現在のフォルダーを配信）:',
        cfHola: 'または cloudflared に内蔵のテストサーバー:',
        cfMetricas:
          'トンネルが開いている間、メトリクスは http://127.0.0.1:20241/metrics にあります。',
        cfNombre: '名前付きトンネル（Cloudflare アカウントのもの）の場合:',
        ctrlC: '実行中のコンソールで押します:',
        ngrokToken: '最初の一度だけ: ngrok のトークンを保存します（dashboard.ngrok.com で確認）。',
        ngrokArchivoPolitica: 'これを .yml ファイルに保存します（ngrok のトラフィックポリシー）:',
        ngrokPolitica:
          'そのポリシーでトンネルを開きます（ngrok 3 では --host-header と --basic-auth は非推奨）:',
        ngrokArchivos:
          'ngrok にはファイルサーバーがあります。「file:」の後にスラッシュ 2 つと絶対パス。',
        ngrokInspector:
          'ngrok の Web インスペクターを開きます。各リクエストと応答、「Replay」で再送。',
        exposeInstalar: '最初の一度だけ: Expose のアカウントでログインします。',
        exposeSitio: 'Expose は .test サイトを名前で共有します。',
        exposeClave: 'Expose の基本認証（ユーザー:パスワード）:',
        exposePanel:
          'リクエスト一覧の Expose ダッシュボードを開きます（ngrok と同じ 4040 番ポート）。',
        tsFunnel:
          'https://<機器>.<ネットワーク>.ts.net で公開されます（Funnel は 443、8443、10000 番ポートのみ）。',
        tsServe: 'Tailscale ネットワーク内の機器だけ:',
        tsHost:
          'Tailscale は Host ヘッダーを書き換えません。Apache や Nginx で *.ts.net の名前をサイトの別名に加えるか、そのサイト専用のポートを使ってください。',
        tsArchivos: '管理者コンソールで絶対パスを指定します。フォルダーは一覧を表示します。',
        tsSinClave:
          'Funnel は公開されパスワードもありません。ネットワーク内だけで共有するなら serve を…',
        tsEstado: '公開中の内容:',
        tsCerrar:
          '--bg を付けると再起動後も有効です。reset で止めます（または元のコマンドに off を付けて再実行）。',
      },
      probar: (url) => `${url} を HTTP クライアントで試す`,
      nota: 'コマンドは 2026 年 12 月に cloudflared、ngrok、Expose、Tailscale の公式ドキュメントで確認しました。動かない場合は各ドキュメントを確認してください。変更されることがあります。',
      avisoPuerto: 'ポートは 1〜65535 の整数にしてください。直すまでコマンドには 8080 を使います。',
      avisoSitio:
        'サイトに使えるのは英字、数字、ピリオド、ハイフンだけです（例: miapp.test）。直すまでコマンドには miapp.test を使います。',
      avisoCarpeta:
        'フォルダーは C:\\ruta\\carpeta のようなパスにし、引用符や $ ` % ! & | ; < > ^ を含めないでください。直すまでコマンドには例のパスを使います。',
    },
    plantillasTuneles: {
      plantillas: {
        tcpAviso:
          '注意: トンネルが開いている間、そのポートはインターネットからアクセスできます。終わったらすぐに閉じてください。',
        httpTitulo: 'Web ページ (HTTP)',
        http: 'これは WolfCore Dev が代わりに行います。サイトを開いて「共有」を使ってください。どのプロバイダーでも使え、いちばん簡単なのは Cloudflare クイックです。',
        tcpTitulo: '任意のポート (TCP)',
        tcp: 'Web 以外の独自サービス用です。TCP トンネルを提供するプロバイダーだけが対応します（ngrok は確認済みアカウントとプランによる、Tailscale はプライベートネットワーク内）。8080 をご自身のポートに置き換えてください。',
        ftpTitulo: 'テスト用 FTP',
        ftp: 'FTP はデータ用に第 2 のチャネルを使います。TCP トンネル経由ではパッシブモードかつ固定のデータポートでしか動かず、パスワードは暗号化されずに流れます。テストには空のサイトを使い、可能なら SFTP (SSH) を選んでください。',
        bdTitulo: 'データベース',
        bd: '信頼できる相手にしばらくデータを見せるときに便利です。インターネットに公開したデータベースにはすぐにログイン試行が来ます。強力なパスワードと読み取り専用ユーザーを使い、終わったらトンネルを閉じてください。プライベートネットワークならさらに安全です。',
        sshTitulo: 'SSH',
        ssh: '外部からこのパソコンにログインできるようにします。鍵または強力なパスワードでのみ使い、終わったらトンネルを閉じてください。Cloudflare では接続する側に cloudflared が必要で、ngrok の TCP には確認済みアカウントが必要です。',
      },
      proveedores: {
        cloudflareRapido:
          'Cloudflare クイック: HTTP/HTTPS のみで、アカウントは不要です。使うたびにアドレスが変わり、可用性の保証もありません。TCP、FTP、データベース、SSH には使えません。',
        cloudflareNombre:
          'Cloudflare 名前付き: Cloudflare のアカウントとドメインが必要です。HTTP を公開します。SSH や TCP では、接続する側が cloudflared（または WARP）と Cloudflare Access を使う必要があり、どのクライアントでも開ける公開ポートではありません。',
        ngrok:
          'ngrok: HTTP は無料アカウントで使えます。TCP トンネル（SSH、データベース、FTP）には確認済みアカウントが必要で、制限はプランによります。アドレスとポートは変わることがあります。',
        expose:
          'Expose: HTTP はご自身のアカウントで使えます。TCP トンネルはプランによります。当てにする前にドキュメントを確認してください。',
        tailscale:
          'Tailscale: Serve はプライベートネットワーク内のデバイスとだけ共有します（相手も Tailscale を使っていれば SSH、データベース、FTP に使えます）。Funnel はインターネットに公開し、主に HTTPS 向けです。',
      },
      valores: {
        si: '可',
        no: '不可',
        cond: '条件付き',
      },
      titulo: 'Web ページ以外を共有する',
      ahora:
        '現在、WolfCore Dev が開くのはサイトの HTTP トンネルだけです。TCP、FTP、データベース、SSH については、このガイドがターミナルで実行するコマンドを示します。WolfCore Dev がそれを実行したり、代わりにポートを開いたりすることはありません。',
      matrizTitulo: '各プロバイダーでできること',
      colProveedor: 'プロバイダー',
      colBd: 'データベース',
      leyenda:
        '条件付き: ご利用のプラン・アカウント、または接続する側も専用プログラムを使うか、プライベートネットワークにいるかによります。各プロバイダーの注記をご覧ください。',
      comandoNota: 'ご自身でターミナルから実行してください。WolfCore Dev は実行しません。',
      seguridad:
        '強力なパスワードなしでデータベース、SSH、FTP をインターネットに公開しないでください。開けっぱなしにせず、終わったら閉じてください。可能なら Tailscale のようなプライベートネットワークを使ってください。',
    },
    tuneles: { titulo: 'トンネルガイド', copiar: 'コマンドをコピー' },
    http: {
      buscar: '番号、名前、テキストで検索',
      familia: '分類',
      todas: 'すべて',
      verMetodos: 'メソッド',
      verCodigos: 'ステータスコード',
      resultados: (n) => `${n} 件の結果`,
      vacio: '検索に一致するものはありません。',
      seguro: '安全',
      noSeguro: '安全でない',
      idempotente: '冪等',
      noIdempotente: '冪等でない',
      noEstandar: '非標準',
      broma: 'ジョークコード（RFC 2324）',
      causas: 'よくある原因',
      solucion: '対処方法',
      ejemplo: '例',
      copiarEjemplo: '例をコピー',
      probar: '試す',
      probarTitulo: 'この例を HTTP クライアントで試す（「送信」を押すまで何も送信されません）',
      servidorActivo: (puerto) =>
        `ガイドまたは HTTP クライアントを使用している間、サンプルサーバーが 127.0.0.1:${puerto} で動作します。このコンピューターからのみアクセスでき、画面を離れるか、10 分間使われないと停止します。`,
      sinTraduccion: 'この言語には翻訳されていません。英語で表示しています。',
      familias: {
        '1xx': '1xx 情報レスポンス',
        '2xx': '2xx 成功',
        '3xx': '3xx リダイレクト',
        '4xx': '4xx クライアントエラー',
        '5xx': '5xx サーバーエラー',
      },
    },
    git: {
      sim: {
        retos: {
          init: '空のリポジトリを作成してください。',
          primerCommit:
            '最初のコミットを行ってください。ファイルを作成し、git add でステージして、git commit -m で保存します。',
          rama: '新しいブランチを作成して切り替えてください。',
          commitEnRama:
            '新しいブランチでコミットしてください（別のファイルを作成し、ステージしてコミット）。',
          fusionar: 'main に戻り、git merge で新しいブランチをマージしてください。',
          deshacer:
            'main の最後のコミットを、変更を残したまま取り消してください（git reset --soft HEAD~1）。',
        },
        intro:
          'リスクなしで git を練習できます。このシミュレーターはメモリ上だけで動き、パソコン内のリポジトリやファイルには一切触れません。コマンドを入力すると図が変わります。',
        prompt: 'コマンドを入力します（例: git init）',
        ejecutar: '実行',
        reiniciar: '最初からやり直す',
        terminal: '練習用ターミナル',
        salidaVacia: 'git が出力する内容がここに表示されます。git init を試してください。',
        ayudaTitulo: '対応コマンド',
        ayudaTexto:
          'git の init、add、commit、branch、switch、checkout、merge、log、status、reset と、作業用ファイルを用意する touch、echo テキスト > ファイル、cat、ls、rm に対応しています。help で一覧を表示します。',
        diagrama: 'コミットとブランチの図',
        diagramaVacio:
          'まだコミットがありません。ファイルを作成して git add でステージし、最初のコミットを行ってください。',
        diagramaAyuda: '各円がコミットです。ラベルはブランチと HEAD（作業中の位置）を示します。',
        retosTitulo: 'ガイド付きチャレンジ',
        retoNumero: 'チャレンジ {n}/{total}',
        retoHecho: 'チャレンジ達成！',
        todosHechos: 'すべてのチャレンジを達成しました。自由に試すか、最初からやり直してください。',
        verPista: 'ヒントを見る',
        ocultarPista: 'ヒントを隠す',
        saltar: 'このチャレンジをスキップ',
      },
      verSimulador: 'シミュレーター',
      buscar: 'トピックまたはコマンドを検索',
      verGuia: 'ガイド',
      verLaboratorio: 'ラボ',
      todos: 'すべて',
      grupos: {
        basico: '基本',
        ramas: 'ブランチ',
        deshacer: '取り消し',
        remotos: 'リモートとタグ',
        github: 'GitHub',
      },
      resultados: (n) => `${n} 件のトピック`,
      vacio: '検索に一致するものはありません。',
      ejemplo: '例',
      errores: 'よくある間違い',
      copiarEjemplo: '例をコピー',
      peligroso: '危険',
      sinTraduccion: 'この言語には翻訳されていません。英語で表示しています。',
      avisoGithub:
        'この部分は説明のみです。WolfCore Dev は、このガイドからアカウントの作成、GitHub へのサインイン、トークンの使用を行いません。例の名前や値は架空のものです。',
      irLaboratorio: 'ラボで練習する',
      lab: {
        intro:
          '練習用のリポジトリとローカルの「リモート」を、WolfCore Dev のフォルダー内に用意します。インターネットや GitHub は使用せず、プロジェクトや git の設定にも触れません。',
        sinGit: {
          titulo: 'Git がインストールされていません',
          texto:
            'ラボはシステムの git を使います。ボタンでインストールすると（winget、あなたのユーザーのみ）、WolfCore Dev を再起動せずに検出されます。',
        },
        cargando: 'ラボを準備中…',
        reiniciar: 'ラボをリセット',
        reiniciarAyuda: '練習用フォルダーだけを削除し、新品の状態に戻します。',
        reiniciado: 'ラボをリセットしました。',
        version: (v) => `git ${v}`,
        ordenes: 'コマンド',
        mensaje: 'コミットメッセージ',
        mensajePorDefecto: '練習用の変更',
        rama: 'ブランチ',
        etiqueta: 'タグ',
        archivo: 'ファイル',
        descripciones: {
          init: 'リポジトリを作成します',
          status: '何が変わったかを表示します',
          add: 'そのファイルをコミット用に準備します',
          addTodo: 'すべての変更を準備します',
          commit: '準備した内容をメッセージ付きで保存します',
          log: '履歴をツリー状に表示します',
          diff: 'まだ準備していない変更を表示します',
          diffStaged: 'すでに準備した変更を表示します',
          branch: 'ブランチの一覧を表示します',
          branchN: '移動せずにブランチを作成します',
          switch: 'そのブランチに切り替えます',
          switchC: 'ブランチを作成して切り替えます',
          merge: 'そのブランチを現在のブランチにマージします',
          mergeAbort: '進行中のマージを取り消します',
          stash: '変更をコミットせずに退避します',
          stashList: '退避した内容を一覧表示します',
          stashPop: '最後に退避した内容を元に戻します',
          restore: 'そのファイルの変更を破棄します',
          restoreStaged: 'そのファイルを準備済みから外します',
          resetSoft: '直前のコミットを取り消し、変更は残します',
          revert: '直前のコミットを打ち消すコミットを作成します',
          remoteAdd: 'ローカルのリモート「origin」を接続します',
          remoteV: '設定済みのリモートを表示します',
          fetch: '更新を取得しますが、マージはしません',
          pull: '更新を取得してマージします',
          push: 'ブランチをリモートに送信します',
          pushTags: 'タグをリモートに送信します',
          tag: 'タグの一覧を表示します',
          tagN: '現在のコミットにそのタグを付けます',
        },
        grupos: {
          basico: '基本',
          ramas: 'ブランチ',
          guardar: '保存と取り消し',
          remoto: 'ローカルのリモート',
        },
        archivos: {
          titulo: '練習用ファイル',
          ayuda: '編集できるのはこれらのファイルのみで、テキストは 2000 文字までです。',
          guardar: 'ファイルを保存',
          guardado: 'ファイルを保存しました。',
          areaTexto: (n) => `${n} の内容`,
        },
        salida: '出力',
        salidaVacia: 'コマンドを押すと、git の応答がここに表示されます。',
        codigo: (n) => (n === 0 ? '正常に終了しました' : `コード ${n} で終了しました`),
        truncada: '出力が途中で切り捨てられました。',
        historial: '履歴',
        historialVacio:
          'コミットはまだありません。git init、git add、git commit を実行してください。',
        conflicto: {
          titulo: 'ガイド付き演習: コンフリクト',
          intro:
            '2 つのブランチが同じ行を変更します。コンフリクトがどのように現れ、どう解決するかを確認します。',
          paso: (n, total) => `ステップ ${n} / ${total}`,
          ejecutar: 'このステップを実行',
          hecho: '完了',
          reempezar: 'やり直す',
          esperado: 'Git がコンフリクトを報告しました。このステップでは想定どおりの結果です。',
          elegir: {
            mia: 'main のものを残す（緑）',
            otra: 'rama-a のものを残す（赤）',
            ambas: '両方を残す',
          },
          final: '完了: コンフリクトを解決しました。履歴を確認してみましょう。',
          pasos: [
            {
              titulo: 'ラボを準備する',
              texto:
                'ラボをリセットし、colores.txt（「color: azul」）で最初のコミットを作成します。',
            },
            {
              titulo: 'rama-a で行を変更する',
              texto: 'rama-a ブランチを作成し、行を「color: rojo」に変更してコミットします。',
            },
            {
              titulo: 'main で同じ行を変更する',
              texto: 'main に戻り、行を「color: verde」に変更してコミットします。',
            },
            {
              titulo: 'マージを試す',
              texto:
                'rama-a を main にマージします。Git はどちらの行を残すか判断できず、コンフリクトが残ります。',
            },
            {
              titulo: 'バージョンを選ぶ',
              texto:
                '行のどちらのバージョンを残すかを選びます。colores.txt にはコンフリクトマーカーが入った状態になります。',
            },
            {
              titulo: '解決を確定する',
              texto: 'colores.txt をステージ（add）し、マージを完了させるコミットを作成します。',
            },
          ],
          progreso: (n, total) => `${total} ステップ中 ${n} 完了`,
          queHace: '何をするか',
          porQueTitulo: 'なぜ',
          porQue: [
            '練習には少なくとも 1 つのコミットがあるリポジトリが必要です。2 つのブランチの共通の出発点です。',
            'ブランチは別の作業の流れです。ここでの変更はマージするまで main に影響しません。',
            'その間に main も進み、同じ行を変更します。こうして衝突が生まれます。',
            'git merge は 2 つの履歴をまとめようとします。両方が同じ行を変えたので、自分では決められず止まります。',
            '衝突の解決とは、ファイルを編集して最終的なテキストを残し、<<<<<<<、=======、>>>>>>> の印を消すことです。',
            'git add で衝突を解決済みにし、コミットでマージを完了します。履歴に 2 つのブランチの合流が表示されます。',
          ],
          ordenes: 'このステップのコマンド',
          escribe: (archivo, texto) => `${archivo} に書き込み:「${texto}」`,
          reinicia: 'ラボをリセット（練習用フォルダーだけを削除）',
          eligeAntes: '先に行のバージョンを選んでください。',
          resultado: 'git の応答',
          sinResultado: '「このステップを実行」を押すと、ステップの横に git の応答が表示されます。',
          fallo:
            'コマンドが予期せず失敗しました。出力を読み、「最初からやり直す」を試してください。',
          anterior: '前へ',
          siguiente: '次へ',
        },
        modos: 'ラボのモード',
        modoGuiado: 'ガイド付き演習',
        modoLibre: '自由練習',
      },
    },
    exportar: {
      boton: 'エクスポート',
      pdf: 'PDF',
      word: 'Word (.docx)',
      preparando: 'ドキュメントを準備しています…',
      hecho: 'ガイドをエクスポートしました',
      tituloHttp: 'HTTP ステータスコードとメソッドのガイド',
      tituloGit: 'Git と GitHub のガイド',
    },
  },
  editorCodigo: {
    intro: (mb) =>
      `最大 ${mb} MB のテキストファイルに対応した、ハイライト付きの軽量エディターです。ファイルはシステムのダイアログで選択します。保存の際は必ず確認が表示され、先に WolfCore Dev のデータフォルダーにコピーを残します。`,
    abrir: 'ファイルを開く…',
    abriendo: '開いています…',
    guardar: '保存',
    guardando: '保存中…',
    recargar: 'ディスクから再読み込み',
    vacio: 'ファイルを開くと編集を始められます。',
    sinCambios: '変更なし',
    conCambios: '未保存の変更あり',
    posicion: (linea, columna) => `${linea} 行、${columna} 列`,
    areaTexto: (nombre) => `コードエディター: ${nombre}`,
    salirTeclado: 'キーボードでエディターから抜けるには、Esc を押してから Tab を押します。',
    guardado: 'ファイルを保存しました。',
    copiaPrevia: (ruta) => `バックアップコピー: ${ruta}`,
    cancelar: 'キャンセル',
    enlaceDuro:
      'このファイルはディスク上で複数の名前を持っています（ハードリンク）。保存するとそのリンクが切れ、他の名前には古い内容が残ります。',
    saltosMixtos: {
      aviso:
        'このファイルには複数の改行コードが混在しています。保存すると、すべて LF に統一されます。',
      aceptar: '改行コードの統一に同意します',
    },
    envGestor: {
      aviso:
        '.env ファイルは、シークレット用のフローを備えたプロジェクトの変数で編集します。このボタンはプロジェクトのルートにある .env を開きますが、開こうとしたファイルとは別のものかもしれません。',
      boton: 'プロジェクトのルートの .env を開く',
    },
    huellaPerdida:
      '保存しましたが、新しいフィンガープリントを読み取れなかったため、ファイルを再読み込みしました。',
    confirmarGuardar: {
      titulo: '変更を保存',
      texto: (nombre) =>
        `${nombre} を書き込もうとしています。その前に、ディスク上の現在の内容のコピーを WolfCore Dev のデータフォルダーに保存します。`,
      boton: 'バックアップコピーを作成して保存',
    },
    refuerzo: {
      abrirTitulo: '機密ファイル',
      guardarTitulo: '機密ファイルを保存',
      secreto:
        'このファイルにはシークレット（秘密鍵、トークン、認証情報）が含まれている可能性があります。内容が画面に表示されます。',
      datosReales:
        'このファイルは、実データを持つとマークされたサイトのものです。誤った変更は実際の情報に影響する可能性があります。',
      instruccion: (nombre) => `続行するには、ファイル名を入力してください: ${nombre}`,
      etiqueta: 'ファイル名',
      abrirBoton: 'このまま開く',
      guardarBoton: 'このまま保存',
    },
    cambioExterno: {
      titulo: 'ファイルがエディターの外で変更されました',
      texto:
        '開いた後に別のプログラムが変更したため、何も保存していません。再読み込みする（変更は失われます）か、ここにある内容で上書きできます。',
      recargar: '再読み込みして変更を破棄',
      sobrescribir: '上書き…',
      sobrescribirTitulo: 'ファイルを上書き',
      sobrescribirTexto:
        '別のプログラムによる変更は失われます。現在の内容はバックアップコピーに残ります。',
      sobrescribirBoton: 'はい、上書きする',
      volver: '戻る',
    },
    descartar: {
      titulo: '未保存の変更',
      texto: 'エディターに未保存の変更があります。続行すると失われます。',
      confirmar: '変更を破棄',
      seguir: '編集を続ける',
    },
    cm: {
      'Control character': '制御文字',
      'Selection deleted': '選択範囲を削除しました',
      'Go to line': '行へ移動',
      go: '移動',
      Find: '検索',
      Replace: '置換',
      next: '次へ',
      previous: '前へ',
      all: 'すべて',
      'match case': '大文字と小文字を区別',
      regexp: '正規表現',
      'by word': '単語単位',
      replace: '置換',
      'replace all': 'すべて置換',
      close: '閉じる',
      'current match': '現在の一致',
      'on line': '行',
      'replaced match on line $': '$ 行目の一致を置換しました',
      'replaced $ matches': '$ 件の一致を置換しました',
      'folded code': '折りたたまれたコード',
      unfold: '展開',
      to: '〜',
    },
  },
  limpiezaDisco: {
    analizandoLargo:
      'ディスクを分析しています。30 秒ほどかかることがあります。いつでもキャンセルできます。',
    nadaQueLiberar:
      '選択した項目では空き容量が増えません（0 B）。クリーンアップするものはありません。',
    intro:
      'まず分析して、各項目のサイズを表示します。確認するまでは何も削除されず、自動で、またはバックグラウンドで実行されることもありません。',
    analizar: '分析',
    analizando: '分析中…',
    cancelarAnalisis: 'キャンセル',
    analisisCancelado: '分析をキャンセルしました。完了したカテゴリのみ表示しています。',
    ilegibles: (n: number) =>
      `${n} 件の項目を読み取れなかったため（権限がない、または使用中）、スキップしました。`,
    vacio: 'クリーンアップするものはありません。',
    categorias: {
      temp: {
        nombre: '一時ファイル',
        ayuda:
          'TEMP フォルダー内の、24 時間より古いファイルです。完全に削除されますが、自動的に再生成されます。',
      },
      'cache-chrome': {
        nombre: 'Google Chrome のキャッシュ',
        ayuda:
          '各プロファイルのキャッシュフォルダーのみが対象です。Cookie、パスワード、履歴には触れません。',
      },
      'cache-edge': {
        nombre: 'Microsoft Edge のキャッシュ',
        ayuda:
          '各プロファイルのキャッシュフォルダーのみが対象です。Cookie、パスワード、履歴には触れません。',
      },
      'cache-brave': {
        nombre: 'Brave のキャッシュ',
        ayuda:
          '各プロファイルのキャッシュフォルダーのみが対象です。Cookie、パスワード、履歴には触れません。',
      },
      'cache-firefox': {
        nombre: 'Firefox のキャッシュ',
        ayuda:
          '各プロファイルの cache2 フォルダーのみが対象です。Cookie、パスワード、履歴には触れません。',
      },
      'wolfcore-descargas': {
        nombre: 'WolfCore Dev のダウンロードキャッシュ',
        ayuda: '使われなくなった単体のアーカイブです。ごみ箱に移動します。',
      },
      'wolfcore-registros': {
        nombre: 'WolfCore Dev のログ',
        ayuda: '30 日より古いログです。ごみ箱に移動します。',
      },
      prefetch: {
        nombre: 'Windows Prefetch',
        ayuda:
          '任意です。Windows が再生成しますが、WolfCore Dev を管理者として実行する必要があります。',
      },
      papelera: {
        nombre: 'ごみ箱',
        ayuda: 'すべてのドライブのごみ箱を空にします。元に戻せません。',
      },
    },
    bloqueos: {
      'navegador-abierto':
        'ブラウザーが開いているか、バックグラウンドで動作しています。キャッシュを消去するには完全に終了してください（Edge では、スタートアップ ブーストとバックグラウンド拡張機能もオフにしてください）',
      'requiere-admin': 'WolfCore Dev を管理者として実行する必要があります',
      'ruta-vetada': '保護されたパスのため、クリーンアップしません',
      'temp-no-seguro':
        'TEMP 変数が、ユーザーの一時フォルダーではないフォルダー（ドキュメント、ドライブ全体、ネットワークパスなど）を指しています。クリーンアップしません',
    },
    borradoDefinitivo: '完全に削除されます（自動的に再生成されます）',
    borradoPapeleraVaciar: '完全に削除され、元に戻せません',
    borradoPapelera: 'システムのごみ箱に移動します',
    archivos: (n) => `${n} 個のファイル`,
    carpetas: 'フォルダー別',
    truncado:
      '時間がかかりすぎないよう、分析は上限（ファイル数、走査したフォルダー数、または時間）で停止しました。表示されている以上の項目があります。',
    marcadas: (n, t) => `${t} 件中 ${n} 件のカテゴリを選択`,
    total: (b) => `約 ${b} を解放できます`,
    limpiando: 'クリーンアップ中…',
    progresoArchivos: (a, b) => `${b} 件中 ${a} 件のファイルを処理しました`,
    progresoBytes: (a, b) => `約 ${b} のうち ${a} を解放しました`,
    limpiar: '選択した項目をクリーンアップ',
    confirmarTitulo: 'これらのカテゴリをクリーンアップしますか？',
    confirmarTexto: (n) => `${n} 件のカテゴリをクリーンアップします。`,
    vaciarPapeleraAviso: 'ごみ箱を空にすると元に戻せません。',
    confirmarDefinitivo: 'TEMP とキャッシュは完全に削除されます（自動的に再生成されます）。',
    confirmarPapelera: 'WolfCore Dev のログとダウンロードはごみ箱に移動します。',
    confirmarPrefetch:
      'Prefetch: Windows が再生成しますが、最初の数回はプログラムの起動が少し遅くなる場合があります。',
    confirmar: 'はい、クリーンアップする',
    cancelar: 'キャンセル',
    detener: 'クリーンアップを停止',
    resultadoTitulo: '結果',
    liberado: (b) => `解放: ${b}`,
    enPapelera: (b) => `そのうち ${b} はごみ箱にあります（ごみ箱を空にすると容量が戻ります）。`,
    saltados: (n) => `${n} 個のファイルをスキップしました`,
    cancelado: 'クリーンアップをキャンセルしました。すでに削除されたものは元に戻りません。',
    topeEjecucion:
      '今回の実行の上限（ファイル数または時間）に達しました。続けるには、もう一度分析してクリーンアップしてください。',
    registroFallido:
      'クリーンアップのログに書き込めなくなったため、クリーンアップを停止しました。削除されたものは、その時点までログに記録されています。',
    motivos: {
      'en-uso': '使用中',
      enlace: 'リンクまたはリパースポイント（辿りません）',
      protegido: '保護されています（.env、FlyEnv など）',
      cambio: '分析後に変更されました',
      'sin-papelera': '利用できるごみ箱がありません',
      ilegible: '読み取れませんでした',
      error: '削除中にエラーが発生しました',
    },
    verRegistros: 'ログを表示',
    registroEn: (r) => `このクリーンアップのログ: ${r}`,
    otraVez: 'やり直す',
    protegidas:
      'データ、バックアップ、プロジェクト、データベース、.env ファイルには一切触れません。リンクは辿らず、この一覧のパス以外にも触れません。',
    analizandoProgreso: (hechas: number, total: number) =>
      `分析済みのカテゴリ：${total} 件中 ${hechas} 件。各カテゴリは完了し次第、下に表示されます。`,
  },
  temasUi: {
    modo: 'テーマの選び方',
    modoFijo: 'テーマを選ぶ',
    modoSistema: 'システムに合わせる',
    modoSistemaAyuda:
      'システムのライト／ダークモードに合わせてテーマが切り替わります。ライトモード用にライトのテーマを、ダークモード用にダークのテーマをクリックしてください。',
    paraClaro: 'ライトモード',
    paraOscuro: 'ダークモード',
    buscar: 'テーマを検索',
    sinResultados: '検索に一致するテーマはありません。',
    grupos: { claro: 'ライト', oscuro: 'ダーク', degradado: 'グラデーション' },
    grupoDegradadoAyuda:
      '背景はやわらかなグラデーション、その上は不透明なカードなので文字はくっきり読めます。',
    nombres: {
      claro: 'WolfCore ライト',
      oscuro: 'WolfCore ダーク',
      aurora: 'オーロラ',
      atardecer: '夕焼け',
      oceano: '海',
      bosque: '森',
      lavanda: 'ラベンダー',
      medianoche: '真夜中',
    },
    elegir: (nombre: string) => `テーマ ${nombre} を使う`,
    activo: '使用中',
    origen: (nombre: string, licencia: string) => `${nombre} パレット · ${licencia}`,
    propio: 'WolfCore のテーマ',
    acentoDelTema: 'テーマの色',
    cristalSoloWolfcore: 'WolfCore のライトとダークのテーマでのみ使えます。',
    masTemas: 'その他のテーマ…',
    personalizar: 'リストをカスタマイズ',
    personalizarAyuda:
      '表示したいテーマにチェックを入れてください。非表示にしたテーマはギャラリーとメニューから消えます。いつでも再表示できます。',
    listo: '完了',
    conteo: (visibles: number, total: number) => `${total} 件中 ${visibles} 件を表示`,
    mostrarTodos: 'すべて表示',
    enLista: (nombre: string) => `${nombre} テーマをリストに表示`,
    oculto: '非表示',
    fijo: '固定',
    fijoBase: 'WolfCore の基本テーマは常に表示されます。',
    fijoActivo: '使用中のテーマは非表示にできません。',
    fijoSistema: '「システムに合わせる」で使われているため、非表示にできません。',
  },
  grabacionExtra: {
    resolucion: '出力解像度',
    resoluciones: {
      original: '元のまま',
      '2160': '4K (2160p)',
      '1440': '1440p',
      '1080': '1080p',
      '720': '720p',
      '480': '480p',
    },
    esquinas: { 'inf-der': '右下', 'inf-izq': '左下', 'sup-der': '右上', 'sup-izq': '左上' },
    tamanos: { pequena: '小', mediana: '中', grande: '大' },
    agrandar: '元が小さいときは拡大する',
    agrandarAyuda:
      'オフの場合、選んだ解像度より小さい元はそのサイズで録画されます（拡大しても細部は増えません）。',
    estimacionSinOrigen: '録画する対象を選ぶと、1 分あたりの推定サイズが表示されます。',
    formato: '形式',
    mp4NoDisponible: 'このコンピューターでは MP4 を使えません：WebM で録画します。',
    formatoAyuda:
      'WebM（VP9 と Opus）は常に使えます。MP4（H.264 と AAC）はアプリ自身がエンコードし、外部プログラムは不要で、ほぼすべてのプレーヤーで再生できます。',
    camara: 'Web カメラを重ねる',
    camaraAyuda:
      '既定のカメラを使います。システムが許可を求めることがあります。録画中だけオンになります。',
    camaraEsquina: 'カメラの位置',
    camaraTamano: 'カメラの大きさ',
    soloWindows: 'Windows のみ',
    windowsMac: 'Windows と macOS',
    clicsNota:
      'クリックの強調表示とキー表示は使えません：アプリの外では、別のプログラムなしにシステムがそれらを確実に読み取らせないためです。',
    formatoNota:
      'WebM で保存します。対応していれば MP4 でも保存できます。プレビューで先頭と末尾をカットし、短い GIF を書き出せます。すべてこのコンピューターで行われ、何もアップロードされません。',
    alternativaNota: 'お好みで、システムにも独自の録画機能があります：',
    editar: 'カットと書き出し',
    inicio: '開始（秒）',
    fin: '終了（秒）',
    marcarInicio: 'ここを開始に',
    marcarFin: 'ここを終了に',
    rangoInvalido: '終了より前の開始を、0.5 秒以上の間隔で選んでください。',
    recortar: 'カット',
    recortarAyuda:
      '選んだ区間を録画し直し（その長さだけ時間がかかります）、保存していない録画と置き換えます。',
    recortada: '完了：録画をカットしました。',
    cancelar: 'キャンセル',
    gif: 'GIF',
    gifFps: 'フレーム／秒',
    gifAncho: '幅',
    gifExportar: 'GIF を書き出す…',
    gifGuardado: 'GIF の保存先：',
    errorEdicion: '完了できませんでした。短い区間で試してください。',
    vistaFormatoNota: 'WebM はブラウザーと VLC で、MP4 はほぼすべてのプレーヤーで開けます。',
    estimacion: (ancho: number, alto: number, fps: number, tamano: string) =>
      `出力 ${ancho}×${alto}、${fps} fps：1 分あたり約 ${tamano}。`,
    recortando: (pct: number) => `カット中… ${pct}%`,
    gifAyuda: (max: number) => `選んだ区間から最大 ${max} 秒、音声なし。`,
    gifProgreso: (n: number, total: number) => `フレーム ${n} / ${total}…`,
    gifRecortado: (max: number) =>
      `区間が ${max} 秒を超えています：GIF は最初の ${max} 秒だけを使います。`,
  },
  preferencias: {
    efectoCristal: 'ガラス効果',
    efectoCristalAyuda:
      'やわらかなグラデーションの背景とわずかに半透明な面。文字がくっきり見えるよう、ぼかしは使いません。コンピューターが透明度を下げるよう求めると自動でオフになります。',
    traduccionParcial: '一部翻訳',
    idiomas: {
      vi: 'Tiếng Việt',
      th: 'ไทย',
      sv: 'Svenska',
      cs: 'Čeština',
      ro: 'Română',
      el: 'Ελληνικά',
    },
    asistente: 'ウェルカムツアー',
    asistenteAyuda:
      '主な画面（サービス、プロジェクト、データベース、ツール、Doctor）のツアーをもう一度見ます。',
    asistenteAbrir: 'ツアーを見る',
    avanzadas: '詳細セクションを表示',
    avanzadasAyuda:
      'コンテナーなど、あまり使わない画面をサイドバーに追加します。Ctrl+K でも開けます。',
    animacionInicio: '起動アニメーション',
    animacionInicioAyuda:
      'アプリを開くときに、ロゴを光る線で描きます。クリックするとスキップできます。Windows でアニメーションの軽減が設定されている場合は、短いフェードのみ表示されます。',
  },
  paleta: {
    irAServicio: (nombre) => `${nombre} サービスへ移動`,
    irAProyecto: (nombre) => `${nombre} プロジェクトへ移動`,
    versionesDe: (nombre) => `${nombre} のバージョン`,
    asistente: 'ウェルカムツアーを見る',
  },
  env: { bloques: { meilisearch: 'Meilisearch（キー付き）' } },
  estadosVacios: {
    basesSinMotor: {
      titulo: 'データベースエンジンがまだありません',
      texto:
        'サービスから MySQL、MariaDB、PostgreSQL、MongoDB をインストールすると、プロジェクトのデータベースを作成して管理できます。',
      accion: 'サービスへ移動',
      externos: (n: string) =>
        `このPCには別のプログラムの ${n} がありますが、WolfCore Dev は外部のエンジンを管理しません。ここでデータベースを作成・バックアップ・復元するには「サービス」から専用のエンジンをインストールしてください。`,
    },
    serviciosVacio: {
      titulo: 'インストール済みのサービスがありません',
      texto:
        'サービス（Nginx、PHP、データベースなど）が、サイトを動かすものです。まず Nginx と PHP、またはデータベースから始めましょう。',
      accion: 'サービスをインストール',
    },
    registrosSinFuentes: {
      titulo: 'ログはまだありません',
      texto:
        'サービス、サイト、プロセスが最初の 1 行を書き込むと、ログが表示されます。サービスを起動してから戻ってきてください。',
      accion: 'サービスへ移動',
    },
    registrosElegir: {
      titulo: 'ログを選択',
      texto: '上のセレクターでソースを選ぶと、その内容をリアルタイムで追えます。',
      accion: '',
    },
    depuracionVacio: {
      titulo: 'ダンプはまだ届いていません',
      texto:
        'サイトが dump()、dd()、wd() を実行すると、ダンプがすぐにここに表示されます。サイトを開いて、そのコードを実行してください。',
      accion: '',
    },
    depuracionApagado: {
      titulo: 'キャプチャはオフです',
      texto:
        'キャプチャをオンにすると、サイトの dump() や dd() の呼び出しが、ブラウザーを使わずにここに届きます。オンにして、サイトを起動してください。',
      accion: 'キャプチャをオンにする',
    },
    depuracionElegir: {
      titulo: 'ダンプを選択',
      texto: '一覧からダンプを選ぶと、その内容、ファイル、送信元 URL を確認できます。',
      accion: '',
    },
    erroresVacio: {
      titulo: 'ログにエラーはありません',
      texto:
        'PHP、Nginx、プロジェクトのエラーは、書き込まれ次第ここにまとめて表示されます。一覧が空なのは良い知らせです。',
      accion: '',
    },
    erroresElegir: {
      titulo: 'エラーを選択',
      texto: '一覧からエラーを選ぶと、そのトレースを確認し、ファイルをエディターで開けます。',
      accion: '',
    },
    doctorSinRevision: {
      titulo: 'チェックはまだ実行されていません',
      texto:
        'Doctor はポート、hosts、証明書、バージョンをチェックし、問題の直し方を案内します。最初のチェックを実行してください。',
      accion: '今すぐチェック',
    },
    doctorSinHallazgos: {
      titulo: '問題ありません',
      texto:
        '前回のチェックでは問題が見つかりませんでした。応答しなくなったものがある場合は、もう一度チェックしてください。',
      accion: 'もう一度チェック',
    },
    contenedoresVacio: {
      titulo: 'コンテナーはありません',
      texto:
        'このコンピューター上の Docker または Podman のコンテナーがここに表示されます。docker run または docker compose で作成してから、「更新」を押してください。',
      accion: '更新',
    },
    avisos: {
      titulo: '通知はありません',
      texto: 'サービスの停止、使用中のポート、期限が近い証明書などがここに表示されます。',
      accion: '',
    },
    instantaneas: {
      titulo: 'スナップショットはまだありません',
      texto:
        'スナップショットはこのデータベースの状態を保存し、問題が起きたときに元に戻せるようにします。上のボタンで最初のものを作成してください。',
      accion: '',
    },
    basesSinBases: {
      titulo: 'このサーバーには独自のデータベースがありません',
      texto: 'プロジェクト用のデータベースを作成するか、既存のダンプをインポートしてください。',
      accion: 'データベースを作成',
    },
    iaNube: {
      titulo: 'AI プロバイダーがまだありません',
      texto:
        'プロバイダー（OpenAI、Anthropic、OpenRouter など）を追加すると、エージェントがクラウドのモデルを使えます。キーはこのコンピューターに暗号化して保存されます。',
      accion: '独自のプロバイダーを追加',
    },
    iaSinModelos: {
      titulo: 'ローカルモデルがまだありません',
      texto: '下の一覧からモデルをダウンロードすると、オフラインで使用できます。',
      accion: '',
    },
    versiones: {
      titulo: '表示できるバージョンがありません',
      texto: '一覧は公式カタログからダウンロードされます。接続を確認して、一覧を更新してください。',
      accion: '一覧を更新',
    },
    buscar: {
      titulo: '一致するものがありません',
      texto:
        'フォルダー内に検索に一致するものがありません。別の言葉を試すか、「大文字と小文字を区別」のチェックを外すか、ファイルのフィルターを確認してください。',
      accion: '',
    },
  },
  asistenteInicio: {
    animacionNota:
      '起動時のロゴアニメーションが不要な場合は、「設定 › 外観」でオフにしてください。',
    titulo: 'ウェルカムツアー',
    saltar: 'スキップ',
    terminar: '始める',
    cerrar: 'ツアーを閉じる',
    reabrir: 'Esc を押すと終了します。「設定 › 外観」からもう一度見られます。',
    ir: (destino) => `${destino} へ移動`,
    pasos: {
      bienvenida: {
        titulo: 'WolfCore Dev へようこそ',
        texto:
          'ローカル開発環境を 1 つのウィンドウに集約しました。サービス、HTTPS 対応の .test サイト、データベース、メール、ツールを扱えます。このツアーは 1 分ほどで、コンピューターには何も変更を加えません。',
      },
      servicios: {
        titulo: 'サービス',
        texto:
          'ここで Nginx、PHP、データベースをスイッチで起動します。まだインストールされていない場合は、「バージョン」タブでチェックサムを検証しながらダウンロードします。',
      },
      proyectos: {
        titulo: 'プロジェクト',
        texto:
          '新しいプロジェクトを作成するか、フォルダーやリポジトリをインポートします。各サイトには、HTTPS 対応の専用の .test アドレスが付きます。',
      },
      bases: {
        titulo: 'データベース',
        texto:
          'データベースの作成、ダンプのインポートとエクスポート、バックアップと復元を、アプリを離れずに行えます。',
      },
      herramientas: {
        titulo: 'ツールと Ctrl+K',
        texto:
          'エディター、検索、比較、パスワード、画像などを、セクションごとにまとめています。どの画面でも Ctrl+K を押すと、必要なものにすぐ移動できます。',
      },
      doctor: {
        titulo: 'Doctor',
        texto:
          'ポート、hosts、証明書、バージョンをチェックし、問題の直し方を提案します。何かが応答しないときに開いてください。',
      },
      listo: {
        titulo: '準備完了',
        texto:
          'まずサービスを起動するか、最初のプロジェクトを作成しましょう。このツアーは「設定 › 外観」からもう一度見られます。',
      },
    },
  },
  perfiles: {
    avisos: { instancia_no_incluida: p11cJa.ui.respaldo.instanciaNoIncluida },
    asistente: {
      versiones: {
        sustituida: (v) => `カタログにはなくなったため、代わりに ${v} をインストールします。`,
      },
      resultado: {
        sustituida: (v) => `プロファイルのバージョンの代わりに ${v} をインストールしました。`,
      },
    },
    motivos: {
      version_sustituida:
        'そのバージョンはカタログにはなくなったため、同じマイナーバージョン（例: 8.3）の最新のものをインストールしました。',
    },
  },
  inspectorHttp: {
    intro:
      'このコンピューターのアドレスで Webhook やテストリクエストを受信し、すぐに確認できます。すべてメモリ内に保持され、エクスポートしない限りディスクには書き込まれません。',
    control: 'インスペクターの操作',
    escuchando: 'このコンピューターでのみ待ち受け中（127.0.0.1）',
    detenido: '停止中',
    puerto: 'ポート',
    puertoAuto: '自動',
    iniciar: '開始',
    detener: '停止',
    urlCubo: '送信先',
    copiarUrl: 'アドレスをコピー',
    tunelActivo: 'インターネットに公開中：',
    tunel: 'トンネルで公開',
    respuestaBoton: (codigo: number) => `レスポンス：${codigo}`,
    exportar: 'エクスポート',
    exportarJson: 'JSON',
    exportarHar: 'HAR（ブラウザーの開発者ツール）',
    exportado: 'ファイルを保存しました。機密性の高いヘッダーは非表示です。',
    limpiar: 'クリア',
    recuento: (n: number, tam: string) => `${n} 件のリクエスト · ${tam}`,
    tope: '保持できるのは最大 200 件のリクエストまたは 20 MB（古いものから削除）で、本文はリクエストごとに 1 MB までです。ツールまたはアプリを閉じると停止します。',
    vacioTitulo: 'まだ何も届いていません',
    vacioTextoActivo: '上のアドレスにリクエストを送信してください。ここにすぐ表示されます。',
    vacioTextoApagado: '「開始」を押すと、ローカルアドレスでリクエストを受信します。',
    ejemplo: 'ターミナルから試す',
    lista: '受信したリクエスト',
    detalle: 'リクエストの詳細',
    seleccione: 'リクエストを選択すると詳細が表示されます。',
    desde: (ip: string, hora: string) => `送信元 ${ip} · ${hora}`,
    copiarCurl: 'cURL としてコピー',
    curlCopiado: 'cURL をコピーしました。機密性の高い値は <secreto> になります。',
    curlConSecretos: '表示した機密性の高い値を含めて cURL をコピーしました。',
    pestanas: {
      cuerpo: '本文',
      cabeceras: 'ヘッダー',
      consulta: 'クエリ',
      firma: '署名',
      reenviar: '再送信',
    },
    sinCuerpo: 'このリクエストには本文がありません。',
    sinConsulta: 'このリクエストにはクエリパラメーターがありません。',
    verComo: '表示形式',
    vistas: { json: 'JSON', form: 'フォーム', texto: 'テキスト', hex: 'Hex' },
    tamanoCuerpo: (tam: string, tipo: string) => `${tam} · ${tipo}`,
    truncado: (tam: string) =>
      `本文は切り詰められました：${tam} のうち最初の 1 MB を保存しました。`,
    hexRecortado: (tam: string) => `最初の ${tam} を表示しています。`,
    oculta: '機密情報のため非表示',
    mostrar: '表示',
    ocultar: '非表示',
    firma: {
      esquema: '署名のプロバイダー',
      github: 'GitHub',
      stripe: 'Stripe',
      generica: 'HMAC-SHA256',
      cabecera: '署名を含むヘッダー',
      secreto: 'Webhook シークレット',
      verificar: '検証',
      ayuda:
        'GitHub は X-Hub-Signature-256、Stripe は Stripe-Signature に署名します。シークレットはこの検証にのみ使用され、保存やログ記録はされません。',
      ok: '有効な署名です。本文は改ざんされておらず、シークレットを知る送信者から送られました。',
      noCoincide: '署名がこのシークレットと一致しません。',
      sinCabecera: (c: string) => `このリクエストには ${c} ヘッダーがありません。`,
      truncado: '検証できません：本文が切り詰められています。',
      formato: '署名ヘッダーの形式が想定と異なります。',
      antigua: (s: number) =>
        `署名されたタイムスタンプは ${s} 秒前のものです。Stripe は 300 秒より古いものを拒否します。`,
    },
    reenviarAyuda:
      '同じメソッド、ヘッダー、本文で、入力した URL に送信します（http と https のみ、最大 10 秒）。',
    incluirSensibles: (n: number) => `機密ヘッダーを含める（${n}）`,
    incluirSensiblesAviso:
      'Authorization、Cookie、署名がそのまま送信先 URL に送られます。自分の URL の場合にのみ使用してください。',
    cabeceraNoValida: (n: string) =>
      `無効なヘッダー: ${n}。値にはラテン文字のみ使えます（「€」「✓」や絵文字は不可）。`,
    noReenviable: 'このリクエストは再送信できません：本文が切り詰められているか、バイナリです。',
    urlDestino: '送信先 URL',
    urlDestinoEj: '例: http://localhost:8000/webhook',
    reenviar: '再送信',
    respuestaTitulo: '送信者へのレスポンス',
    respuestaAyuda:
      'リクエストの送信者が受け取る内容：ステータスコード、ヘッダー、本文（最大 64 KB）。',
    codigo: 'ステータスコード',
    cabeceras: 'ヘッダー',
    cuerpo: '本文',
    guardarRespuesta: 'レスポンスを保存',
    respuestaGuardada: 'レスポンスを保存しました。',
    tuneles: {
      titulo: 'Webhook インスペクター',
      inactivo:
        'インスペクターは待ち受けていません。ツール › HTTP クライアント › Webhook インスペクター で開始してから、もう一度「トンネルで公開」を押してください。',
      texto: (p: number) =>
        `このコンピューターのポート ${p} で待ち受けています。トンネルを使うと公開アドレスが割り当てられ、GitHub、Stripe などのサービスから実際の Webhook を受信できます。`,
      puerto: 'ローカルポート',
      publica: '公開アドレス',
      proveedor: 'プロバイダー',
      abrir: 'トンネルを開く',
      abriendo: '開いています…',
      cerrar: 'トンネルを閉じる',
      volver: 'インスペクターに戻る',
      detener: 'インスペクターを停止',
      nota: 'インスペクターを停止するか、アプリを閉じるとトンネルは閉じます。',
      confirmarTitulo: 'インスペクターをインターネットに公開しますか？',
      confirmarTexto: (p: number) =>
        `アドレスを知っている人は誰でも、このコンピューターのポート ${p} にリクエストを送信でき、設定したレスポンスを受け取ります。コンピューターのそれ以外の部分は公開されません。`,
    },
  },
  registroSql: {
    boton: 'クエリログ',
    titulo: (nombre: string) => `クエリログ · ${nombre}`,
    descripcion:
      'サーバーが受け取るすべてのクエリを記録し、アプリケーションの動作をリアルタイムで確認できます。サーバー全体に適用される変更で、WolfCore Dev が管理するサーバーでのみ利用できます。',
    cargando: 'ログの状態を読み込んでいます…',
    estadoTitulo: 'ログの状態',
    estadoActivo: 'すべてのクエリを記録中',
    estadoApagado: 'ログはオフです',
    apagaEn: (min: number) => `${min} min 後に自動でオフになります。`,
    fines: {
      usuario: 'ユーザーがオフにしました。',
      plazo: '時間切れで自動的にオフになりました。',
      tope: 'サイズ上限に達したため自動的にオフになりました。',
      arranque: '自動で停止しました。前回のセッションから有効のままでした。',
      cierre: 'アプリの終了時にオフになりました。',
    },
    noGestionada:
      'このサーバーは WolfCore Dev の管理下にありません。ログをオンにすると別のプログラムの設定を変更することになるため、ここでは提供していません。',
    avisoSensible:
      'ログには各クエリが値（メールアドレス、ハッシュ化されたパスワード、個人データ）ごと保存され、すぐに大きくなります。必要な間だけ使用してください。自動でオフになり、サイズ上限があり、WolfCore Dev のログフォルダーに保存されます。',
    avisoSinValores:
      'このサーバーには実データを含むデータベースがあります。クエリは値を伏せて表示されます。ログは自動でオフになり、サイズ上限があります。',
    minutos: '自動オフまで (min)',
    activar: 'ログをオン',
    desactivar: 'ログをオフ',
    borrar: 'ログを削除',
    tamano: (actual: string, tope: string) => `ファイル: ${actual}（上限 ${tope}）`,
    confirmarTitulo: 'サーバー全体のログを変更しますか？',
    confirmarBorrarTitulo: 'ログファイルを削除しますか？',
    confirmarActivar: (nombre: string, min: number) =>
      `${nombre} は ${min} min の間、すべてのデータベースのすべてのクエリを記録し、その後自動でオフになります。`,
    confirmarDesactivar: (nombre: string) => `${nombre} はクエリの記録を停止します。`,
    confirmarBorrar: '記録されたクエリのファイルを削除します。この操作は元に戻せません。',
    confirmarBorrarPg:
      'PostgreSQL ではクエリはサービス自身のログに書き込まれます。起動メッセージも含めてすべて消去されます。この操作は元に戻せません。',
    confirmarBoton: 'はい、変更します',
    activado: 'ログをオンにしました。',
    desactivado: 'ログをオフにしました。',
    borrado: 'ログファイルを削除しました。',
    filtroTexto: 'テキストで絞り込み',
    filtroBase: 'データベース',
    filtroTipo: 'ステートメントの種類',
    umbral: '低速の基準 (ms)',
    pausar: '一時停止',
    seguir: '再開',
    limpiarVista: '表示をクリア',
    sinDuracion:
      'MySQL と MariaDB はこのログに実行時間を記録しません。低速なクエリには「スロークエリ」を使用してください。',
    sinCoincidencias: 'フィルターに一致するクエリはありません',
    vacioTitulo: 'まだクエリはありません',
    vacioActivo: 'アプリケーションを操作してください。数秒以内にここにクエリが表示されます。',
    vacioApagado: 'ログをオンにすると、クエリをリアルタイムで確認できます。',
    columnas: {
      hora: '時刻',
      base: 'データベース',
      tipo: '種類',
      duracion: '実行時間',
      sql: 'SQL',
    },
    tipos: {
      select: '読み取り',
      insert: '挿入',
      update: '更新',
      delete: '削除',
      ddl: '構造',
      transaccion: 'トランザクション',
      otra: 'その他',
    },
    lenta: '低速',
    sqlOculto: 'SQL は非表示（値なしでは表示できません）',
  },
  consultasLentas: {
    boton: 'スロークエリ',
    titulo: (motor) => `${motor} のスロークエリ`,
    descripcion: '指定した時間より長くかかったクエリを、遅い順に表示します。',
    cargando: 'スロークエリを読み込み中…',
    estadoTitulo: 'ログの状態',
    estadoActivo: (s) => `ログ記録はオンです。${s} 秒を超えるクエリを記録します。`,
    estadoApagado: 'ログ記録はオフです。',
    noGestionada:
      'このサーバーは WolfCore Dev が管理していません（例: 別のプログラムが起動したもの）。ここでは表示のみで、変更はできません。',
    umbral: '記録するクエリの時間（秒）',
    activar: 'ログ記録をオンにする',
    aplicarUmbral: '時間を変更',
    desactivar: 'ログ記録をオフにする',
    actualizar: 'ログを再読み込み',
    confirmarTitulo: 'スロークエリログを変更',
    confirmarActivar: (motor, s) =>
      `${motor} サーバー全体でログ記録をオンにし（${s} 秒を超えるクエリ）、設定に保存します。サーバー上のすべてのデータベースに影響します。`,
    confirmarDesactivar: (motor) =>
      `${motor} サーバー全体でログ記録をオフにし、設定に保存します。すでに記録されたものは保持されます。`,
    confirmarBoton: '変更を確定',
    cancelar: 'キャンセル',
    activado: 'スロークエリのログ記録をオンにしました',
    desactivado: 'スロークエリのログ記録をオフにしました',
    privacidad:
      'SQL は、実際の顧客データを含む可能性があるため、値を「?」に置き換えて表示します。これらはこのコンピューターの外に出ることはなく、アプリケーションのログにも書き込まれません。',
    columnas: {
      duracion: '所要時間',
      filas: '検査した行数',
      base: 'データベース',
      fecha: '日付',
      sql: 'クエリ',
      acciones: '操作',
    },
    sinBase: '紐付けなし',
    verLiteral: 'リテラルを表示',
    ocultarLiteral: 'リテラルを隠す',
    literalAviso: '値を含む SQL そのまま',
    sqlOculto: 'SQL は非表示です',
    sqlOcultoAyuda:
      '実データを危険にさらさずに、このクエリを表示することはできません。このサーバーには実データを持つデータベースがあるか、クエリを安全にデータベースへ紐付けられません。',
    copiar: 'コピー',
    copiado: 'クエリをコピーしました',
    truncado: (n) => `ログの末尾（直近の 5 MB）から、最も遅いクエリを最大 ${n} 件まで表示します。`,
    vacioTitulo: 'スロークエリはまだ記録されていません',
    vacioTextoApagado:
      'ログ記録をオンにしてサイトを使うと、指定した時間より長くかかったクエリがここに表示されます。',
    vacioTextoActivo:
      'これまでのところ、指定した時間を超えたクエリはありません。サイトを使ってから、ログを再読み込みしてください。',
  },
  esquemaBd: {
    boton: 'スキーマを表示',
    titulo: (base) => `${base} のスキーマ`,
    descripcion:
      '読み取り専用です。テーブル、カラム、キー、リレーションを表示します。テーブルのデータは読み取りません。',
    cargando: 'スキーマを読み取り中…',
    error: 'データベースのスキーマを読み取れませんでした。',
    reintentar: '再試行',
    buscar: 'テーブルを検索',
    tablas: (n) => `${n} 個のテーブル`,
    vista: 'ビュー',
    truncado: (n) => `一覧を ${n} 個のテーブルに絞りました。データベースにはさらにあります。`,
    sinResultados: '検索に一致するテーブルはありません。',
    elegir: '一覧からテーブルを選ぶと、カラム、キー、リレーションを確認できます。',
    columnas: 'カラム',
    indices: 'インデックス',
    sinIndices: 'このテーブルにはインデックスがありません。',
    relaciones: 'リレーション',
    sinRelaciones: 'このテーブルには他のテーブルとのリレーションがありません。',
    salientes: '参照先',
    entrantes: '参照元',
    alBorrar: '削除時:',
    alActualizar: '更新時:',
    irA: (tabla) => `テーブル ${tabla} へ移動`,
    col: { nombre: 'カラム', tipo: '型', nulo: 'NULL 可', defecto: '既定値', clave: 'キー' },
    si: 'はい',
    no: 'いいえ',
    pk: 'PK',
    unico: 'ユニーク',
    vacioTitulo: 'このデータベースにはテーブルがありません',
    vacioTexto:
      'テーブルを作成すると（たとえばプロジェクトのマイグレーションで）、ここに表示されます。',
    volverAlDiagrama: '図に戻る',
  },
  asistentes: {
    soloConfiguracion: '設定は見つかりましたが、プログラムは検出されませんでした',
    conectadoPuente: 'wolf mcp ブリッジで接続済み: WolfCore Dev が開いている間は動作します',
    motivoSinCli:
      'wolf コマンドが必要です。設定（wolf コマンドのセクション）から PATH に追加して、もう一度検出してください。',
    notaPuente:
      '「wolf mcp」ブリッジ経由で接続します。ファイルには起動コマンドだけが書かれ、トークンは書かれません。プログラムを単独で開いても動作します。WolfCore Dev を開き、MCP サーバーをオンにしておく必要があります。',
    pestana: 'アシスタントを接続',
    explicacion:
      '接続すると、お使いの AI アシスタント（Claude、Codex など）が WolfCore Dev のサービスを確認して操作できるようになります。重要な操作では、必ずお客様の確認をお尋ねします。',
    alcance:
      'WolfCore Dev は各プログラムの設定に、自身の「wolfcore」エントリだけを追加または削除します。書き込む前に日付付きのコピーを保存し、トークンをこれらのファイルに書き込むことはありません。',
    notaVariable:
      '動作させるには、WolfCore Dev からアシスタントを起動してください（AI › エージェント › 「プロジェクトで開く」）。',
    recargar: '再検出',
    conectado: '接続済み：WolfCore Dev（AI › エージェント）から起動してください',
    conectadoAppGrafica: '接続できるよう、WolfCore Dev（AI › エージェント）から起動してください',
    noSePudoLeer: '読み取れません',
    instalado: 'インストール済み（未接続）',
    noInstalado: '未インストール',
    noCompatible: 'まだ対応していません',
    motivoLocales:
      'トークンを平文で保存する必要が生じるため、安全な中継の仕組みが整うまで対応しません。',
    motivoAppGrafica:
      'グラフィカルなアプリで、AI › エージェントからはまだトークン付きで起動できません。起動できるようになるまで「接続」は無効です。',
    motivoIlegible: {
      invalido:
        '設定が正しくないため、WolfCore Dev は変更しません。修正するか、コピーから復元してください。',
      demasiado_grande:
        'ファイルが 5 MB を超えており、設定ファイルとは思われないため、WolfCore Dev は変更しません。',
      sin_acceso:
        'ファイルを開けませんでした（アクセス権がないか、通常のファイルではありません）。',
    },
    conectar: '接続',
    quitar: '切断',
    copiar: '設定をコピー',
    carpeta: '設定フォルダーを開く',
    archivo: '設定ファイル',
    cambios: 'ファイルでは次の内容が変わります。',
    omitidas: (n: number) => `… 変更のない ${n} 行 …`,
    titulo: (n: string) => `${n} を接続`,
    tituloQuitar: (n: string) => `${n} の接続を削除`,
    aceptarConectar: '接続',
    aceptarQuitar: '接続を削除',
    preparando: 'プレビューを準備しています…',
    archivoNuevo: 'ファイルはまだありません。新しく作成されます。',
    sinCambios: '変更するものはありません。すでにこの状態です。',
    copiaPrevia:
      '書き込む前に、日付付きのコピーをファイルの横に保存します（最新の 5 件を保持します）。',
    comentarios:
      '注意：「wolfcore」エントリ内のコメントは失われます。ファイルのそれ以外の部分は変わりません。',
    finalesMezclados:
      '注意：このファイルには異なる改行コード（CRLF と LF）が混在しており、全体を書き直す際に統一されます。',
    hConectado: (n: string) => `${n} を接続しました。`,
    hQuitado: (n: string) => `${n} の接続を削除しました。`,
    hSinCambios: '変更はありませんでした。',
    hCopia: (n: string) => `コピーを保存しました：${n}`,
    hTokenEscrito:
      'ファイルにトークンが平文で書かれていました。コピーでは伏せ字になり、ファイルからは削除されました。',
    hTokenSigue: (donde: string) =>
      `トークンはファイルの別の場所（「${donde}」）に平文のまま残っており、変更していません。お手数ですが手動で削除してください。直前のコピーでは伏せ字（***）になっています。`,
    hCopiada: '設定をコピーしました（トークンは含みません）。',
  },
  avisoPlegable: {
    verDetalles: '詳細を表示',
    ocultarDetalles: '詳細を非表示',
    tunelesRapidos: 'クイックトンネルの仕組み',
    seguridadBuzones: 'キャッチャーとセキュリティに関する注記',
    sinProveedores: 'リモート SMTP プロバイダーはまだありません',
  },
  agentes: {
    conectado: '接続済み',
    desconectar: '切断',
    notaMcpTitulo: 'エージェントが MCP で認証される仕組み',
  },
  actualizaciones: {
    titulo: 'アップデート',
    dialogoTitulo: 'WolfCore Dev の新しいバージョンがあります',
    versiones: (actual: string, nueva: string) =>
      `インストール済みのバージョン: ${actual}。新しいバージョン: ${nueva}。`,
    notas: '更新内容',
    smartscreen:
      'WolfCore Dev はまだコード署名証明書で署名されていないため、Windows が SmartScreen の警告を表示することがあります。ダウンロードは、インストール前にチェックサム（sha512）で検証されます。',
    respaldoSinBases:
      'インストールの前に、設定のバックアップが保存されます。データベースとパスワードは含まれません。必要な場合はデータベースのバックアップを別途作成してください。確認なしに何かがインストールされることはありません。',
    masTarde: '後で',
    omitir: 'このバージョンをスキップ',
    actualizarAhora: '今すぐ更新',
    instalar: 'インストールして再起動',
    descargando: (porcentaje: number) => `ダウンロード中… ${porcentaje}%`,
    lista:
      'アップデートはダウンロード済みで検証済みです。インストールすると WolfCore Dev は終了し、ウィザードなしでインストールされ（Windows が管理者の許可を求める場合があります）、自動的に再び起動します。',
    ajustes: {
      sinClave:
        'アップデートは無効です。このバージョンには公開鍵が設定されていないため、新しいバージョンが本物かどうかを確認できません。GitHub で公開されているバージョンを確認し、手動でインストールできます。',
      abrirPagina: 'バージョンのページを開く',
      reportar: '問題を報告する・機能をリクエストする',
      descripcion:
        'WolfCore Dev は GitHub で公式に公開されたバージョンの中からのみ新しいバージョンを探し、確認なしにインストールすることはありません。',
      buscarAlAbrir: '起動時に更新を確認する',
      buscarAhora: '今すぐ確認',
      alDia: 'WolfCore Dev は最新です。',
      ultima: (fecha: string) => `最終確認: ${fecha}`,
      nunca: 'まだ確認していません。',
      omitida: (version: string) => `スキップしたバージョン: ${version}`,
      volverAvisar: '再び通知する',
    },
  },
  diagramaBd: {
    boton: '図を表示',
    titulo: (base: string) => `${base} の図`,
    descripcion:
      '読み取り専用です。テーブル、キー、リレーションを、ズームとドラッグができる図として描画します。テーブルのデータは一切読み取りません。',
    ayuda:
      '背景をドラッグして移動し、マウスホイールで拡大・縮小してください。テーブルをクリックすると、そのリレーションが強調表示されます。',
    calculando: '図を計算しています…',
    error: 'データベースの図を描画できませんでした。',
    recortado: (mostradas: number, total: number) =>
      `${total} 件中 ${mostradas} 件のテーブルを表示しています（選択したテーブルに近いもの）。別のテーブルを選ぶと、そのリレーションとともに表示されます。`,
    fueraDeVista: (n: number) => `表示範囲外のテーブルとのリレーション：${n}`,
    enfocar: '中心のテーブル',
    buscar: 'テーブルを検索…',
    acercar: '拡大',
    alejar: '縮小',
    ajustar: 'ウィンドウに合わせる',
    lienzo: 'データベースのテーブルとリレーションの図',
    tabla: (nombre: string, columnas: number) => `テーブル ${nombre}（${columnas} 列）`,
    otrasColumnas: (n: number) => `その他の列：${n}`,
    fk: 'FK',
    leyenda:
      'PK: 主キー。FK: 外部キー。各線は、フィールドと参照先のフィールドを結びます。1:N は参照先テーブルの 1 行に多くの関連行があり得ること、1:1 は 1 行だけであることを表します。',
    esquema: 'スキーマ',
    todosEsquemas: 'すべてのスキーマ',
    exportarSvg: 'SVG を書き出す',
    exportarPng: 'PNG を書き出す',
    exportado: '図を保存しました。',
    errorExportar: '図を書き出せませんでした。',
    topeAlcanzado: (n: number) =>
      `読み取るテーブルの上限（${n} 件）に達しました。データベースにはさらにテーブルがありますが、図には表示されません。`,
  },
  /** Respaldo cifrado en una carpeta sincronizada (F9). */
  lobo: {
    abrirEnChat: 'チャットで開く',
    abrirEnChatAyuda:
      'Zen-Pas は WolfCore Dev についてのみ回答します。この質問は、プログラムやプロジェクトを見ないチャットでできます。',
    fijas: {
      saludo:
        'こんにちは。WolfCore Dev のアシスタント、Zen-Pas です。アプリの使い方、エラーや警告の意味の説明、改善のご提案ができます。何をお手伝いしましょうか。',
      gracias: 'どういたしまして。WolfCore Dev について他にもご不明な点があれば、いつでもどうぞ。',
      despedida: 'またお会いしましょう。必要なときは、オオカミのアイコンから呼び出してください。',
      ayuda:
        'Zen-Pas です。WolfCore Dev のアシスタントです。アプリのこと、プログラミング、そのほかの疑問など、何でも話しかけてください。ツールは持っていないので、自分で何かを変更したり実行したりはせず、やり方を説明するだけです。',
      sinModelo:
        'ご回答するには AI モデルが必要ですが、現在利用できるものがありません。方法 1（ローカル・非公開）：「サービス」で Ollama を起動し、「AI › ローカルモデル」でモデル（例：llama3.2）をインストールしてください。方法 2：下の選択欄でクラウドのプロバイダーを選んでください。',
    },
    titulo: 'Zen-Pas アシスタント',
    abrir: 'アシスタントの Zen-Pas を開く',
    cerrar: 'Zen-Pas を閉じる',
    ayudaMover: 'ドラッグするか矢印キーで移動できます。Esc でパネルを閉じます',
    soloLectura:
      '読み取り専用：Zen-Pas はマニュアルとアプリの状態を参照しますが、何も変更・実行しません。',
    conversacion: 'Zen-Pas との会話',
    vacio: 'WolfCore Dev の使い方、エラーの意味、プログラミングの質問など、何でも聞いてください。',
    rechazo:
      'お答えできるのは WolfCore Dev に関することだけです。アプリについて質問してみてください。',
    irA: (pantalla: string) => `${pantalla} へ移動`,
    fuentes: 'マニュアルの出典',
    viaLocal: (modelo: string) => `${modelo} がこのコンピューターで回答しました`,
    viaNube: (nombre: string) =>
      `${nombre} が回答しました（質問はコンピューターの外に送信されました）`,
    nuevaConversacion: '新しい会話',
    ocultar: {
      boton: 'アシスタントを隠す',
      ayuda: 'Zen-Pas を隠します。「Zen-Pas に助けを求める」を押すか、設定から再び表示されます。',
      mostrar: 'アシスタント Zen-Pas を表示',
      descripcion:
        'アプリとそのエラーを説明する浮かぶオオカミです。見たくない場合は隠せます。Zen-Pas に助けを求めたり、ここでオンにすると戻ります。',
    },
    pensando: '考え中…',
    dondeSeProcesa: '処理される場所',
    local: 'このコンピューター（Ollama）',
    saleDelEquipo: 'コンピューターの外に送信',
    sinModeloLocal:
      'Ollama にモデルがインストールされていません。AI › ローカルモデルでインストールするか、クラウドプロバイダーを選択してください。',
    avisoNube: (nombre: string) =>
      `ご質問、マニュアルの一部、名前を含まない状態の概要が、このコンピューターから ${nombre} に送信されます。Zen-Pas がキーや .env ファイルを送信することはありません。`,
    aceptoNube: '質問がこのコンピューターの外に送信されることを理解しました',
    pregunta: 'ご質問',
    ejemplo: '例：データベースを作成するには？',
    cancelar: 'キャンセル',
    preguntar: '質問する',
    enmascarado: '秘密情報に見えたため、回答の一部を非表示にしました。',
  },
  copias: {
    titulo: 'バックアップ',
    integra:
      'バックアップは完全です: すべてのファイルが SHA-256 フィンガープリントと一致しました。暗号化されていないため、出所は確認できません。',
    sinCifrarTitulo: '暗号化されていないバックアップ',
    sinCifrarTexto:
      '暗号化されていません: 出所を確認できません。保存先に書き込める人なら誰でも置けたものです。自分のものだと分かっている場合だけ開いてください。',
    sinCifrarAbrir: 'それでも開く',
    soloNube: (n: number) =>
      n === 1
        ? 'クラウドのみのファイル 1 件はバックアップされませんでした (OneDrive にあり、ダウンロードされていません)。'
        : `クラウドのみのファイル ${n} 件はバックアップされませんでした (OneDrive にあり、ダウンロードされていません)。`,
    configuracion: '設定',
    descripcion:
      'プロジェクト、WolfCore Dev のデータベース、設定のバックアップを、同期フォルダー (OneDrive、Google Drive、Dropbox) または S3 互換ストレージに保存します。.env、鍵、node_modules は決して含みません。',
    sinConfigurar:
      'バックアップはまだ設定されていません。保存先、対象、実行タイミングを選んでください。',
    configurar: 'バックアップを設定',
    estados: {
      ok: '最新',
      error: '前回は失敗',
      sin: '未設定',
      curso: 'バックアップ中…',
      nunca: 'まだありません',
    },
    estado: '状態',
    ultima: '前回のバックアップ',
    proxima: '次回のバックアップ',
    nunca: 'まだありません',
    soloManual: '手動で実行したときだけ',
    correcta: '成功',
    fallida: (motivo: string) => `失敗: ${motivo}`,
    hacerAhora: '今すぐバックアップ',
    copiando: 'バックアップを作成中…',
    hecha: (n: number) => `バックアップを保存しました。${n} 件を保持します。`,
    omitidos: (n: number) =>
      `${n} 件の項目は含まれませんでした (例: サービスが停止しているデータベース)。`,
    destino: '保存先',
    incluir: '対象',
    cuando: 'タイミング',
    cifrado: '暗号化',
    cambiar: '変更',
    probar: '接続をテスト',
    probarOk: '接続に問題はありません。保存先に書き込めます。',
    servicios: {
      onedrive: 'OneDrive',
      'google-drive': 'Google Drive',
      mega: 'MEGA',
      pcloud: 'pCloud',
      box: 'Box',
      dropbox: 'Dropbox',
      otra: '別のフォルダー',
      s3: 'S3 互換',
    },
    opciones: {
      proyectos: 'プロジェクト',
      git: '各プロジェクトの .git フォルダー',
      bases: 'WolfCore Dev のデータベース',
      config: 'WolfCore Dev の設定',
    },
    ayudas: {
      proyectos: 'node_modules と vendor は除外。.env や鍵ファイルは決して含みません。',
      git: '各プロジェクトの Git 履歴 (容量が増えます)。',
      bases:
        '起動中の WolfCore Dev インスタンスのダンプ。他のプログラムの MySQL や PostgreSQL には一切触れません。',
      config: 'サイト、バージョン、設定 (鍵やシークレットは除く)。',
    },
    nadaIncluido: '何も選択されていません',
    frecuencias: { manual: '手動', diaria: '毎日', semanal: '毎週' },
    frecuencia: '頻度',
    hora: '時刻',
    dia: '曜日',
    dias: ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'],
    conservar: '保持する件数',
    conservarAyuda: 'このコンピューターの古いものから自動で削除されます (1〜100)。',
    resumenCuando: (frecuencia: string, hora: string, conservar: number) =>
      `${frecuencia} ${hora} · ${conservar} 件を保持`,
    resumenManual: (conservar: number) => `手動 · ${conservar} 件を保持`,
    programaAyuda:
      'バックアップは WolfCore Dev が開いているときに行われます。その時刻に閉じていた場合は、起動時に行われます。',
    cifrar: 'パスワードで暗号化',
    cifrarAyuda:
      'パスワードから導出した鍵による AES-256-GCM。パスワードがないと復元できません。安全な場所に保管してください。',
    sinCifrar: '暗号化なし',
    cifradaRecordada: '暗号化 · このコンピューターにパスワードを記憶',
    cifradaSinRecordar: '暗号化 · バックアップごとにパスワードを入力',
    contrasena: 'パスワード',
    contrasenaRepetir: 'パスワードを再入力',
    recordar: 'このコンピューターに記憶する (システムで暗号化)',
    recordarAyuda: 'スケジュールされたバックアップには記憶したパスワードが必要です。',
    contrasenaGuardada: 'パスワードを記憶済み ✓',
    olvidar: '削除',
    problemaCorta: (n: number) => `パスワードは ${n} 文字以上にしてください。`,
    problemaDistinta: '2 つのパスワードが一致しません。',
    pedirTitulo: 'バックアップのパスワード',
    pedirTexto: 'バックアップを暗号化するパスワードを入力してください。今回だけ使われます。',
    continuar: '続行',
    lista: '保存済みのバックアップ',
    listaVacia: 'この保存先にはまだバックアップがありません。',
    actualizar: '更新',
    alcances: { completa: '全体', proyecto: 'プロジェクト', base: 'データベース' },
    cifradaEtiqueta: '暗号化済み',
    deOtroEquipo: '別のコンピューター',
    restaurar: '復元…',
    asistente: {
      titulo: 'バックアップの設定',
      pasos: ['保存先', '対象', 'タイミングと暗号化'],
      atras: '戻る',
      siguiente: '次へ',
      guardar: '保存',
      destinoAyuda:
        'WolfCore Dev はバックアップごとに 1 つのファイルを保存先に書き込みます。同期フォルダーではクラウドのアプリがアップロードします。',
      detectadas: 'このコンピューターの同期フォルダー',
      otraCarpeta: '別のフォルダー…',
      carpetaElegida: '選択したフォルダー',
      s3: 'S3 互換ストレージ',
      s3Ayuda: 'AWS S3、Cloudflare R2、Backblaze B2、Wasabi、MinIO など。HTTPS のみ。',
      endpoint: 'エンドポイント',
      region: 'リージョン',
      bucket: 'バケット',
      prefijo: 'プレフィックス (任意)',
      estiloRuta: 'パス形式のアドレス',
      estiloRutaAyuda:
        'MinIO や多くの互換サービスではオンのままにします。プロバイダーが bucket.domain を求める場合はオフにします。',
      clave: 'アクセスキー',
      secreta: 'シークレットキー',
      guardada: '保存済み ✓',
      clavesAyuda: 'システムで暗号化して保存され、二度と表示されません。',
      ...r21Ja.nube.asistente,
      elegirDestino: '続けるには保存先を選んでください。',
      faltanClaves: 'アクセスキーとシークレットキーを入力してください。',
      incluirAyuda: '決して含まれないもの: .env、秘密鍵、ツールの認証情報、node_modules、vendor。',
      guardado: 'バックアップを設定しました。',
    },
    restaurarTitulo: (fecha: string) => `${fecha} のバックアップを復元`,
    abrir: 'バックアップを開く',
    abriendo: 'バックアップをダウンロードして検証しています…',
    contrasenaCopia: 'このバックアップは暗号化されています。パスワードを入力してください。',
    verificada: '検証済み: すべてのファイルが SHA-256 フィンガープリントと一致しました。',
    proyectos: 'プロジェクト',
    archivos: (n: number, tamano: string) => `${n} 個のファイル · ${tamano}`,
    bases: 'データベース',
    baseReemplaza: '既に存在します: 置き換えます (事前にスナップショットを保存)。',
    baseNueva: 'WolfCore Dev のインスタンスに作成します。',
    baseApagada: '復元するには WolfCore Dev のインスタンスを起動してください。',
    config: 'WolfCore Dev の設定',
    configAyuda:
      '.wolfperfil プロファイルとして保存されます。適用前に変更内容を確認するには「プロファイル」からインポートしてください。',
    carpeta: '復元先フォルダー',
    elegirCarpeta: 'フォルダーを選択…',
    sinCarpeta: 'フォルダーが選択されていません',
    carpetaAyuda: '各プロジェクトは新しいサブフォルダーに入ります。何も上書きされません。',
    nadaElegido: '復元する対象を選んでください。',
    confirmarTitulo: '今すぐ復元しますか？',
    confirmarProyectos: (n: number) => `${n} 件のプロジェクトを新しいフォルダーに復元します。`,
    confirmarBases: (n: number) =>
      `${n} 件のデータベースを WolfCore Dev のインスタンスに復元します。既存のものは先にスナップショットを保存します。`,
    confirmarConfig: '設定は後でインポートするプロファイルとして保存されます。',
    confirmar: '復元',
    restaurado: '復元が完了しました。',
    restauradoProyecto: (nombre: string, carpeta: string) => `${nombre} → ${carpeta}`,
    restauradoBase: (base: string) => `データベース ${base} を復元しました。`,
    restauradoConfig: (archivo: string) => `設定プロファイル: ${archivo}`,
    inicio: {
      ok: (hace: string) => `バックアップ: 前回 ${hace}`,
      error: (hace: string) => `バックアップ: 前回は失敗 (${hace})`,
      nunca: 'バックアップ: まだありません',
      curso: 'バックアップ: 作成中…',
      sin: 'バックアップ未設定',
    },
    menuProyecto: '今すぐクラウドにバックアップ',
    menuSinConfigurar: '先に「設定」でバックアップを設定してください。',
    menuHecha: (nombre: string) => `${nombre} のバックアップをクラウドに保存しました。`,
    respaldarNube: 'クラウドにも保存',
    respaldarNubeAyuda: (destino: string) =>
      `このデータベースのバックアップを次にも保存: ${destino}`,
    respaldarNubeHecha: 'クラウドのバックアップを保存しました。',
    respaldarNubeFallo:
      'ローカルのバックアップは完了しましたが、クラウドへのバックアップは失敗しました。',
  },
  respaldoNube: {
    titulo: 'クラウドへの暗号化バックアップ',
    descripcion:
      'WolfCore Dev は、Google Drive、OneDrive、Dropbox が同期するフォルダーに暗号化したファイルを保存します。どのクラウドにもサインインせず、パスフレーズも保存しません。パスフレーズがなければ誰もバックアップを開けません。',
    aviso: 'パスフレーズは安全な場所に保管してください。紛失するとバックアップは復元できません。',
    carpeta: '同期フォルダー',
    sinCarpeta: 'フォルダーがまだ選択されていません。',
    elegir: 'フォルダーを選択…',
    sugeridas: '検出されたフォルダー',
    copias: '保持するコピーの数',
    incluirBases: 'データベースを含める',
    incluirCa: 'CA と証明書を含める',
    frase: '暗号化のパスフレーズ',
    fraseRepetida: 'パスフレーズをもう一度入力',
    problemas: {
      frase_corta: (min: number) => `パスフレーズは ${min} 文字以上にしてください。`,
      distinta: '2 つのパスフレーズが一致しません。',
    },
    respaldar: '今すぐバックアップ',
    hecho: (copias: number) =>
      `バックアップを保存し、検証しました。フォルダー内のコピー数: ${copias}。`,
    listaTitulo: 'フォルダー内のバックアップ',
    vacia: 'このフォルダーにバックアップはありません。',
    verificar: '検証',
    restaurar: '復元…',
    verificado: 'このパスフレーズでバックアップを開けます。破損もありません。',
    pideFrase: '検証または復元するにはパスフレーズを入力してください。',
  },
  nav: {
    ayuda: 'ヘルプ',
    confianza: '証明書',
  },
  barra: {
    contraerBuscador: '検索を虫眼鏡に縮小',
    expandirBuscador: '検索を全体表示',
    plegarMenu: 'メニューを折りたたむ',
    desplegarMenu: 'メニューを展開',
    memoriaAyuda: '範囲を選びます: 軽量、中程度、徹底',
    discoEtiqueta: 'ディスク容量を解放',
    discoAyuda: '削除できる一時ファイルとキャッシュを探し、削除する前に一覧を表示します',
    atras: '戻る (Alt+←)',
    adelante: '進む (Alt+→)',
    volverA: (pantalla: string) => `${pantalla}に戻る`,
  },
  ayuda: {
    descripcion:
      'WolfCore Dev のマニュアル（検索付き）。どの画面でも F1 キーを押すと、その章が開きます。',
    buscar: 'マニュアルを検索…（例:「ポートを変更」「データベースを作成」）',
    capitulos: '章',
    resultados: (n: number) => `${n} 件の結果`,
    sinResultados: (q: string) =>
      `マニュアルに「${q}」は見つかりませんでした。別の言葉をお試しいただくか、Zen-Pas にお尋ねください。`,
    preguntarLobo: 'Zen-Pas に聞く',
    soloEspanol: '現在、マニュアルはスペイン語のみです。',
    exportar: {
      boton: 'エクスポート',
      capituloPdf: 'この章を PDF で',
      capituloWord: 'この章を Word（.docx）で',
      completoPdf: 'マニュアル全体を PDF で',
      completoWord: 'マニュアル全体を Word（.docx）で',
      preparando: 'ドキュメントを準備しています…',
      hecho: 'ドキュメントを保存しました',
    },
    masEnManual: 'マニュアルで詳しく見る →',
    capituloNoExiste: 'その章はありません。一覧から選んでください。',
    grupoManual: 'マニュアル',
  },
  depuracion: {
    elegirPhp: (dominio: string) => `${dominio} の PHP を選ぶ →`,
  },
  selectorModelo: {
    vision: 'ビジョン',
    grupoCombos: 'コンボ（バックアップ付きの複数プロバイダー）',
    comboEtiqueta: 'コンボ',
    etiqueta: 'モデル',
    automatico: '自動（最初に使える ローカルモデル）',
    grupoLocal: 'このコンピューター上',
    grupoNube: 'クラウド（質問がコンピューターの外に出ます）',
    nubeEtiqueta: 'クラウド',
    local: 'ローカル',
    nube: 'クラウド',
    usando: '使用中: {modelo}（{donde}）',
    ollamaApagado: 'Ollama が起動していません。',
    encender: '起動しますか？（AI › ローカル）',
    sinModelos: 'ローカルモデルがインストールされていません。',
    instalar: 'インストールしますか？（AI › ローカル）',
    buscar: 'もう一度探す',
  },
  acercaDe: {
    queEs:
      'WolfCore Dev は Windows のローカル開発環境をまとめて管理します。サービス、HTTPS 付き .test サイト、データベース、トンネル、ツール、AI を 1 つのアプリで扱えます。',
    licenciaPrograma: 'WolfCore Dev は MIT ライセンスで配布されています。',
    notasTitulo: (v: string) => `バージョン ${v} の新機能`,
    sinNotas: 'このバージョンにはノートがありません。',
    anteriores: '以前のバージョン',
    creditosTitulo: 'クレジットとサードパーティのライセンス',
    creditosTexto:
      'WolfCore Dev はフリーソフトウェアを土台にしています。この一覧は、アプリに同梱される本番用の依存パッケージとそのライセンスから生成されています。',
    verLicencias: (n: number) => `${n} 件の依存パッケージを表示`,
    ocultarLicencias: '一覧を隠す',
    buscarLicencia: '依存パッケージを検索…',
    sinCoincidencias: '一致するものはありません。',
    abrirManual: 'マニュアルを開く',
    abrirRepositorio: 'リポジトリとリリース',
  },
  plantillas: {
    renombrar: {
      titulo: 'テンプレートの名前を変更',
      hecha: (nombre: string) => `テンプレート名を「${nombre}」に変更しました。`,
      error: 'テンプレート名を変更できませんでした',
    },
    carpeta: {
      titulo: 'フォルダーからのテンプレート',
      intro:
        'プロジェクトのフォルダーを選んでください。ファイルのコピーが、新しいプロジェクトを始めるためのテンプレートとして保存されます。.env、vendor、node_modules、.git、鍵、秘密情報を含みそうなファイルは含まれません。',
      elegir: 'フォルダーを選ぶ',
      cambiar: 'フォルダーを変更',
      sinElegir: 'フォルダーがまだ選ばれていません。',
    },
    lista: {
      desdeCarpeta: 'フォルダーから作成',
      editarEtiqueta: (nombre: string) => `テンプレート ${nombre} の名前を変更`,
    },
  },
  capacidadesModelo: {
    aria: 'モデルの機能',
    detalle: 'Ollama による系列・サイズ・量子化・コンテキスト',
    segunOllama: 'Ollama による情報です。',
    estimada: 'モデル名からの推定です（Ollama では確認されていません）。',
    contexto: (n: string) => `コンテキスト ${n}`,
    ayuda: (nombre: string, descripcion: string, origen: string) =>
      `${nombre}：${descripcion}。${origen}`,
    nombres: {
      vision: '画像認識',
      audio: '音声',
      herramientas: 'ツール',
      codigo: 'コード',
      razonamiento: '推論',
      embeddings: '埋め込み',
      contextoLargo: '長いコンテキスト',
    },
    descripciones: {
      vision: '画像を理解します',
      audio: '音声を理解します',
      herramientas: 'アプリのツール（関数）を呼び出せます',
      codigo: 'プログラミングとコード補完向けです',
      razonamiento: '回答前に段階的に推論します',
      embeddings: '検索用にテキストをベクトルに変換します（会話向けではありません）',
      contextoLargo: '長いテキストを一度に扱えます',
    },
  },
  graficoUso: {
    titulo: (tokens: boolean) =>
      tokens ? '日別・プロバイダー別のトークン' : '日別・プロバイダー別の推定コスト',
    metrica: '表示',
    tokens: 'トークン',
    coste: 'コスト',
    unidadTokens: 'トークン',
    dias90: '90 日',
    totalPeriodo: (tokens: string, coste: string) => `期間合計：${tokens} · 推定 ${coste}`,
    otros: 'その他',
    sinUso: 'この日のリクエストはありません',
    solicitudes: (n: number) => `${n} 件のリクエスト`,
    vacioTitulo: 'この期間の使用はありません',
    cargando: '使用履歴を読み込んでいます…',
  },
  panelDisco: {
    limpiezaCompleta: 'その他のクリーンアップ',
    buscando: 'クリーンアップできるものを探しています…',
    nada: '今、安全にクリーンアップできるものはありません。',
    recientes: '24時間以内の一時ファイルと使用中のものは対象外です。',
    limpiarX: (x: string) => `${x} をクリーンアップ`,
    todoEnUso:
      '何も解放されませんでした。ファイルが使用中です。該当プログラムを閉じて再試行してください。',
    soloPapelera: 'すべてごみ箱に移動しました。空にすると容量が戻ります。',
    ahoraLibres: (x: string) => `現在の空き容量は ${x} です。`,
    usados: (u: string, t: string) => `${t} 中 ${u} 使用`,
  },
  nuevoProyecto: {
    campos: {
      nombreNormalizado: (nombre: string): string =>
        `「${nombre}」として作成されます（アクセント記号なし、小文字、ハイフン区切り）。`,
      irAVersiones: 'バージョンへ',
    },
    terminal: {
      abrir: '完了したらフォルダーでターミナルを開く',
      cual: 'ターミナル',
    },
    faltaRuntime: (n: string) =>
      `${n} がありません。プロジェクトを作成する前に「サービス」からインストールしてください。`,
    categorias: {
      frontend: 'フロントエンド',
      backend: 'バックエンド',
      estatico: '静的',
    },
    tipos: {
      php: { nombre: 'PHP ページ', descripcion: 'すぐ使える index.php。ダウンロード不要です。' },
      node: { nombre: '最小の Node.js', descripcion: 'パッケージ不要の server.js です。' },
      rails: {
        nombre: 'Ruby on Rails',
        descripcion: 'Ruby · rails new',
      },
      dotnet: {
        nombre: '.NET',
        descripcion: '.NET · dotnet new web',
      },
      go: {
        nombre: 'Go',
        descripcion: 'Go · net/http',
      },
      rust: {
        nombre: 'Rust',
        descripcion: 'Rust · Axum 0.8',
      },
      flask: {
        nombre: 'Flask',
        descripcion: 'Python · pip install flask',
      },
      django: {
        nombre: 'Django',
        descripcion: 'Python · django-admin startproject',
      },
      nest: {
        nombre: 'NestJS',
        descripcion: 'Node · nest new',
      },
      express: {
        nombre: 'Express',
        descripcion: 'Node · Express 5',
      },
      nuxt: {
        nombre: 'Nuxt',
        descripcion: 'Node · nuxi init',
      },
      next: {
        nombre: 'Next.js',
        descripcion: 'Node · Next.js 16',
      },
      astro: {
        nombre: 'Astro',
        descripcion: 'Node · create-astro',
      },
      angular: {
        nombre: 'Angular',
        descripcion: 'Node · ng new',
      },
      svelte: {
        nombre: 'Svelte',
        descripcion: 'Node · sv create',
      },
      vue: {
        nombre: 'Vue',
        descripcion: 'Node · create-vue',
      },
      react: {
        nombre: 'React',
        descripcion: 'Node · create-vite',
      },
    },
  },
  chat: {
    pestana: 'チャット',
    lista: '会話',
    nueva: '新しい会話',
    listaVacia: 'まだ会話はありません。最初のメッセージを入力してください。',
    sinTitulo: '無題の会話',
    renombrar: '名前を変更',
    renombrarTitulo: '会話の名前',
    borrar: '削除',
    borrarTitulo: 'この会話を削除しますか？',
    borrarTexto: '「{titulo}」をこのコンピューターから削除します。この操作は元に戻せません。',
    borrarTodo: 'すべて削除',
    borrarTodoTitulo: 'チャットの履歴をすべて削除しますか？',
    borrarTodoTexto: 'このコンピューターからすべての会話を削除します。この操作は元に戻せません。',
    cancelar: 'キャンセル',
    cerrar: '閉じる',
    exportar: '.md にエクスポート',
    exportado: '会話をエクスポートしました。',
    exportadoEl: 'WolfCore Dev からエクスポート:',
    con: '使用:',
    usted: 'あなた',
    modelo: 'モデル',
    sinAcceso:
      'このチャットはプログラム、プロジェクト、ファイルを見ることができません。ここに入力、貼り付け、添付したものだけが対象です。ファイルや文書を作成し、リマインダーやメモを準備できます（確定するのはあなたです）。',
    vacioTitulo: '何でも話しかけてください',
    vacioTexto:
      '上でモデルを選んでメッセージを入力してください。テキストの貼り付けや、文書（PDF、Word、Excel、テキスト、コード）の添付ができます。画像対応モデルなら画像も添付できます。',
    sug1: '簡単な例で概念を説明してください',
    sug2: 'フォーマルなメールの作成を手伝ってください',
    sug3: 'この文章を確認して改善してください：',
    sug4: '小さなプロジェクトのアイデアをください',
    escribir: 'メッセージを入力…',
    enviar: '送信',
    detener: '停止',
    reintentar: '再試行',
    copiar: 'コピー',
    copiado: 'コピーしました',
    copiarCodigo: 'コードをコピー',
    codigo: 'コード',
    atajo: 'Enter で送信 · Shift+Enter で改行',
    pensando: '考え中…',
    razonamiento: 'モデルの推論',
    incompleta: '返信は完了前に停止しました。',
    cortada: 'プロバイダーの長さ制限により返信が途中で切れました。',
    respondioRespaldo: 'コンボのバックアップが応答しました。',
    enEsteEquipo: 'このコンピューター上',
    saleDelEquipo: 'クラウド: テキストはこのコンピューターの外に送られます',
    adjuntar: '画像を添付',
    sinVision:
      'このモデルは画像に対応していません。画像を添付するには「ビジョン」ラベルのあるモデルを選んでください。',
    imagenTipo: 'PNG、JPEG、WebP、GIF の画像のみ使用できます。',
    imagenTamano: '画像が {mb} MB を超えています。',
    imagenMaximo: '1 件のメッセージに添付できる画像は最大 {n} 枚です。',
    imagenesMax: '最大 {n} 枚、1 枚あたり {mb} まで（PNG、JPEG、WebP、GIF）。',
    imagenesEnviadas: '送信した画像: {n} 枚（履歴には保存されません）。',
    quitarImagen: '画像を削除',
    secretosTitulo: 'メッセージにキーや機密情報が含まれているようです',
    secretosTexto:
      'コンピューターの外に送ったものは取り戻せません。送信前にメッセージから削除するか、承知の上でそのまま送信できます。',
    secretosNota:
      '誤検出の可能性があります（長い識別子など）。履歴にキーは保存されず、保存時に伏せ字になります。',
    secretoClave: 'キーまたはトークン',
    secretoRotulado: 'パスワードまたは秘密の値',
    secretoPrivada: '秘密鍵',
    secretoOpaca: '疑わしい長い文字列',
    secretoLargo: '{n} 文字',
    quitarYEnviar: '削除して送信',
    enviarAsi: 'そのまま送信',
    nubeTitulo: 'このメッセージはコンピューターの外に送信されます',
    nubeTexto:
      'このチャットで入力した内容（と画像）は、インターネット経由で {proveedores} に送信されます。プロバイダーが保存する場合があり、プランによっては利用料金が発生することがあります。望まない場合はローカルモデルを選んでください。',
    nubeNota: '確認はプロバイダーごとに 1 回だけです。同意はいつでも取り消せます。',
    nubeAceptar: '理解しました。続行',
    nubeRevocar: 'クラウドの同意を取り消す',
  },
  grabadora: {
    vista: {
      titulo: '録画が完了しました',
      recuperada: 'この録画は、完了前に閉じられた前回のセッションのものです。',
      topeDuracion: '時間の上限で停止しました。',
      topeTamano: 'サイズの上限で停止しました。',
      cortadaPorError: 'エラーで中断されましたが、それまでの録画は保持されています。',
      reproductor: '録画プレーヤー',
      sinVideo: '動画を読み込めませんでした。',
      duracion: '長さ',
      tamano: 'サイズ',
      formato: '形式',
      guardadaEn: '保存先：',
      rutaCopiada: 'パスをコピーしました。',
      errorAccion:
        '完了できませんでした。保存の場合は、別の名前やフォルダーを選び、空き容量を確認してください。',
      confirmarDescartar: '録画を破棄しますか？削除され、元に戻せません。',
      descartarSi: 'はい、破棄',
      no: 'いいえ',
      guardar: '名前を付けて保存…',
      copiarRuta: 'パスをコピー',
      abrirCarpeta: 'フォルダーを開く',
      descartar: '破棄',
      cerrar: '閉じる',
      formatoNota:
        'WebM はブラウザーと VLC で開けます。MP4 への変換には ffmpeg が必要ですが、WolfCore Dev のカタログにはまだありません。',
    },
    titulo: '画面の録画',
    empiezaEn: '開始まで',
    enPausa: '一時停止中',
    grabando: '録画中',
    guardando: '保存中…',
    preparando: '準備中…',
    pausar: '一時停止',
    reanudar: '再開',
    detener: '停止',
    cancelar: 'キャンセル',
    atajo: '停止のショートカット',
    atajoOcupado: 'ショートカットは使用中です。停止を使用してください',
    cercaDuracion: '時間の上限に近づいています',
    cercaTamano: 'サイズの上限に近づいています',
    audioSistema: 'システム音声',
    microfono: 'マイク',
    pantalla: '画面',
    ventana: 'ウィンドウ',
    area: '領域',
  },
  iaUso: {
    titulo: 'AI 使用履歴',
    descripcion:
      'WolfCore Dev がモデルに送った各リクエスト：Zen-Pas、チャット、Telegram、テスト、コミットメッセージ。',
    privacidad:
      'このコンピューターにだけ保存され、質問や回答の文章、キーは一切含まれません。ここから外へは何も出ません。',
    periodo: '期間',
    dias7: '7 日間',
    dias30: '30 日間',
    origen: '送信元',
    origenTodos: 'すべての送信元',
    origenZenpas: 'Zen-Pas',
    origenChat: 'チャット',
    origenTelegram: 'Telegram',
    origenCombo: 'コンボのテスト',
    origenPrueba: 'プロバイダーのテスト',
    origenCommit: 'コミットメッセージ',
    actualizar: '更新',
    exportar: 'CSV を書き出す',
    borrar: '履歴を削除',
    solicitudes: 'リクエスト',
    conError: 'エラーあり：{n}',
    tokens: 'トークン',
    tokensEntrada: '入力',
    tokensSalida: '出力',
    tokensEstimados: '推定（1 トークン約 4 文字）のリクエスト：{n}',
    coste: 'コスト',
    costeEstimado: '推定',
    sinPrecioN: '価格表にない：{n}（集計外）',
    duracion: '平均所要時間',
    vacio: 'この期間のリクエストはまだありません。',
    graficaTitulo: '1 日あたりのトークン',
    graficaAria: '1 日ごとの入力・出力トークンのグラフ',
    graficaDia: '{dia}：{solicitudes} 件、入力 {entrada}、出力 {salida}',
    tablaTitulo: 'プロバイダーとモデル別',
    colProveedor: 'プロバイダー',
    colModelo: 'モデル',
    colSolicitudes: 'リクエスト',
    colErrores: 'エラー',
    colEntrada: '入力',
    colSalida: '出力',
    colCoste: '推定コスト',
    local: 'ローカル',
    sinPrecio: '価格なし',
    notaPrecios:
      'コストはアプリに組み込まれた価格表（日付：{fecha}）による推定で、100 万トークンあたりの米ドルです。価格は変わることがあり、お使いのアカウントでは別の料金の場合があります。請求書ではありません。ローカルモデルは 0 です。',
    retencion: '{dias} 日間保存し、古いものは自動で削除します。',
    borrarTitulo: 'AI の使用履歴を削除しますか？',
    borrarTexto: '保存されているすべてのリクエストを削除します。元に戻せません。',
    borrarConfirmar: '履歴を削除',
    borrado: '履歴を削除しました',
    exportado: 'CSV ファイルを保存しました',
    errorLeer: 'AI の使用履歴を読み込めませんでした',
  },
  contenedores: {
    errorDetectar: 'Docker または Podman の有無を確認できませんでした',
    compose: {
      avisoMontajeFuera:
        'このファイルは、プロジェクトフォルダーの外にあるパソコンのフォルダーをマウントします。コンテナーはそれらのファイルを読み取り、変更できます。',
      avisoCapAdd:
        'このファイルはシステム機能を追加します（cap_add）。コンテナーはパソコンに対して追加の権限を持ちます。',
      avisoDispositivos: 'このファイルはパソコンのデバイスへのアクセスを与えます（devices）。',
      avisoSecurityOpt:
        'このファイルはコンテナーの保護を無効にします（security_opt: unconfined、AppArmor、seccomp）。',
      avisoIpcHost: 'このファイルはパソコンのプロセス間メモリを共有します（ipc: host）。',
      avisoUsernsHost:
        'このファイルはパソコンのユーザーを使用します（userns_mode: host）。コンテナーはそれらから隔離されません。',
      avisoBuildSsh:
        'ビルドは SSH エージェントを使用します（build.ssh）。鍵が使われる可能性があります。',
      avisoBuildFuera:
        'ビルドはプロジェクトフォルダーの外のファイルを使用します（build.context または追加コンテキスト）。',
      avisoArchivoFuera:
        'このファイルは、プロジェクトフォルダーの外にある env_file、シークレット、設定を読み込みます。',
      bloqueadoProveedor:
        'このファイルは provider を宣言しています。Compose がプロジェクトフォルダー内のプログラムをこのパソコンで実行してしまうため、安全のためここからは起動も停止もできません。',
      explicacion:
        'Docker Compose は、プロジェクトのフォルダーにある compose.yaml または docker-compose.yml をもとに、複数のコンテナーをまとめて起動します。「停止して削除」はそれらのコンテナーを停止して削除しますが、ボリューム（データ）は決して削除しません。',
      vacioTitulo: 'Compose を使うプロジェクトはありません',
      vacioTexto:
        'フォルダーに compose.yaml または docker-compose.yml がある WolfCore Dev のプロジェクトがここに表示されます。',
      servicios: 'サービス',
      estadoCorriendo: '実行中',
      estadoDetenido: '停止中',
      estadoSinCrear: '未作成',
      resumen: (en: number, total: number) => `${total} 個中 ${en} 個が実行中`,
      levantar: '起動',
      bajar: '停止して削除',
      registros: 'ログ',
      archivo: (a: string) => `ファイル: ${a}`,
      sinCompose: (m: string) =>
        `${m} では Compose を利用できません。エンジンの Compose プラグインをインストールしてください（Docker Desktop には含まれています）。`,
      errorArchivo: 'Compose がファイルを読み取れませんでした:',
      confirmarLevantarTitulo: 'プロジェクトを起動しますか？',
      confirmarLevantar: (n: string, a: string) =>
        `プロジェクト「${n}」のファイル ${a} で「docker compose up -d」を実行します。ファイルの記述どおりに動作し、インターネットからイメージをダウンロードしたりコンテナーを作成したりすることがあります。ご自身で書いたファイルでない場合は内容を確認してください。`,
      confirmarBajarTitulo: 'プロジェクトを停止して削除しますか？',
      confirmarBajar: (n: string) =>
        `プロジェクト「${n}」のコンテナーを停止して削除します（「docker compose down」）。ボリュームとイメージは削除されず、データは保持されます。`,
      avisoSocket:
        'このファイルは Docker または Podman のソケットをマウントします。そのコンテナーは他のすべてのコンテナーを操作できます。',
      avisoPrivilegiado:
        'このファイルは特権コンテナー（privileged）を要求しています。お使いのコンピューターとほぼ同じ権限を持ちます。',
      avisoRedHost:
        'このファイルはコンピューターのネットワークを使います（network_mode: host）。コンテナーはネットワークから隔離されません。',
      avisoPidHost:
        'このファイルはコンピューターのプロセスを共有します（pid: host）。コンテナーから他のプロセスが見えます。',
      hechoLevantar: (n: string) => `プロジェクト「${n}」を起動しました。`,
      hechoBajar: (n: string) => `プロジェクト「${n}」を停止して削除しました。`,
    },
    volumenes: {
      aviso:
        'ボリュームはコンテナーのデータ（たとえばデータベース）を保存します。ここでは一覧表示のみで、WolfCore Dev がボリュームを削除することはありません。誤ってデータを失う心配はありません。',
      vacio: 'ボリュームはありません。',
      columnaNombre: '名前',
      columnaDriver: 'ドライバー',
    },
    imagenes: {
      vacioTitulo: 'イメージはありません',
      vacioTexto:
        'イメージはコンテナーの元になるひな形です。Docker または Podman がダウンロードまたはビルドすると、ここに表示されます。',
      columnaNombre: '名前',
      columnaEtiqueta: 'タグ',
      columnaTamano: 'サイズ',
      columnaEstado: '使用状況',
      enUso: '使用中',
      sinUso: '未使用',
      sinNombre: '（名前なし）',
      quitar: '削除',
      quitarEnUso: 'コンテナーが使用中のため削除できません',
      confirmarTitulo: 'イメージを削除しますか？',
      confirmar: (n: string) =>
        `このコンピューターからイメージ「${n}」を削除します。再び必要になったら、もう一度ダウンロードする必要があります。コンテナーとボリュームには触れません。`,
      hecho: (n: string) => `イメージ「${n}」を削除しました。`,
    },
    queSon:
      'コンテナーは、パソコン上で隔離されて動くパッケージ化されたアプリです（データベースやテスト用サーバーなど）。利用するには Docker または Podman が必要です。',
    pestanaContenedores: 'コンテナー',
    pestanaImagenes: 'イメージ',
    pestanaVolumenes: 'ボリューム',
    pestanaCompose: 'Compose',
    abrir: '開く',
    abrirEn: (u: string) => `${u} をブラウザーで開く`,
    columnaUso: 'CPU とメモリ',
    usoCelda: (cpu: string, mem: string) => `CPU ${cpu} · ${mem}`,
    borrar: '削除',
    borrarSoloDetenido: '削除できるのは停止中のコンテナーだけです',
    confirmarBorrarTitulo: 'コンテナーを削除しますか？',
    confirmarBorrar: (n: string) =>
      `コンテナー「${n}」を削除します。ボリューム（保存されたデータ）には触れません。元に戻せません。`,
    hechoBorrado: (n: string) => `「${n}」を削除しました。`,
    registroPausar: '一時停止',
    registroSeguir: '追従',
    registroCopiar: 'コピー',
    registroCopiado: 'ログをコピーしました。',
    registroPausado: (n: number) => `一時停止中：新しい ${n} 行が待機しています。`,
    registroTope: (n: number) => `表示するのは最新の ${n} 行までです。`,
  },
  multimedia: {
    pestana: '音声',
    adjuntar: '画像を添付',
    sinVision:
      'このモデルは画像を扱えません。ビジョン対応のモデル（「ビジョン」ラベル）を選んでください。',
    imagenesSinVision:
      '選択中のモデルは画像を扱えません。ビジョン対応のモデルを選ぶか、画像を外してから質問してください。',
    imagenTipo: 'このファイルは PNG、JPEG、WebP、GIF の画像ではありません。',
    imagenTamano: '画像が {mb} MB を超えています。',
    imagenMaximo: '1 通につき画像は {n} 枚までです。',
    imagenPixeles: '画像のピクセル数が多すぎます（{mp} メガピクセル超）。',
    quitarImagen: '画像を外す',
    imagenAdjunta: '添付画像',
    preguntaImagen: 'この画像には何が写っていて、WolfCore Dev では何を意味しますか？',
    dictar: 'マイクで音声入力',
    dictadoParar: '停止して文字起こし',
    dictadoCancelar: '音声入力を取り消す',
    grabando: '録音中',
    transcribiendo: '文字起こし中…',
    muyCorto: '録音が短すぎます。',
    sinMicrofono:
      'マイクを使えませんでした。接続されているか、Windows がデスクトップ アプリにマイクの使用を許可しているか確認してください。',
    configurarVoz: 'AI › 音声で設定',
    motivos: {
      desactivado: '音声入力は AI › 音声でオフになっています。',
      sinMotor:
        'ローカルの文字起こしプログラムがありません。ツール › 音声からテキストでインストールするか、AI › 音声でプロバイダーを選んでください。',
      sinModeloLocal:
        '文字起こしモデルがありません。ツール › 音声からテキストでインストールしてください。',
      sinProveedor: 'AI › 音声で文字起こしに使うプロバイダーを選んでください。',
      proveedorSinAudio: '選択中のプロバイダーは音声の文字起こしに対応していません。',
      sinModelo: 'AI › 音声でプロバイダーの文字起こしモデルを入力してください。',
      sinClave:
        '選択中のプロバイダーにはキーが保存されていません。AI › クラウドで追加してください。',
      nubeSinAceptar:
        '音声がこのパソコンからそのプロバイダーへ送られることを AI › 音声で承諾してください。',
      desconocido: '音声入力の状態を確認できませんでした。',
    },
    leer: '読み上げ',
    pausar: '一時停止',
    seguir: '再開',
    parar: '停止',
    bloqueCodigo: 'コードブロック',
    /** Lo que se dice con la voz de un proveedor en lugar de una ruta o una clave. */
    marcadoresLectura: { ruta: 'パス', clave: 'キー' },
    ajustes: {
      titulo: '音声',
      intro: 'Zen-Pas やチャットに声で質問し、回答を聞くことができます。音声は保存されません。',
      dictadoTitulo: '音声入力',
      dictadoIntro:
        'マイクに話した内容をどのように文字にするか（Telegram ボットのボイスメッセージも同じです）。',
      viaLocal: 'このパソコンで',
      viaProveedor: 'プロバイダーで',
      viaNinguna: 'オフ',
      localExplica: 'whisper.cpp がこのパソコン上で文字起こしします。音声は外に出ません。',
      faltaMotor:
        '文字起こしプログラム（whisper.cpp）がありません。公式のハッシュ付きで、ツール › 音声からテキストからインストールできます。',
      faltaModelo:
        '文字起こしモデルがありません。ツール › 音声からテキストでインストールしてください。',
      abrirVozATexto: '音声からテキストを開く',
      modeloLocal: 'モデル',
      automatico: '自動（インストール済みで最適なもの）',
      proveedorExplica:
        'AI › クラウドのうち、音声を文字起こしできるプロバイダー（OpenAI、Groq などの互換サービス）。アドレスがこのパソコン以外なら、音声は外部に送られます。',
      sinProveedores:
        '音声を文字起こしできるプロバイダーがありません。AI › クラウドで OpenAI か互換タイプ（例: Groq）を追加してください。',
      proveedor: 'プロバイダー',
      modelo: '文字起こしモデル',
      modeloEjemplo: '例: whisper-1',
      nube: 'クラウド',
      enEsteEquipo: 'このパソコン',
      avisoNube:
        '{proveedor} を使うと、入力した音声と Telegram ボットのボイスメッセージはこのパソコンからそのサービスへ送られます。',
      aceptoNube: '音声がこのパソコンの外に送られることを理解しました',
      coste:
        'プロバイダーが文字起こしを有料にしている場合、各入力は AI › 使用量に「価格なし」として表示されます（アプリの表には音声 1 分あたりの価格がありません）。',
      idioma: '音声入力の言語',
      idiomaApp: 'アプリの言語（{idioma}）',
      idiomaAuto: '自動検出',
      listo: '{quien} で音声入力できます。',
      guardar: '保存',
      guardado: '音声の設定を保存しました',
      sinGuardar: '保存していない変更があります。',
      lecturaTitulo: '読み上げ',
      lecturaIntroNatural:
        '回答は自然な音声またはシステムの音声でオフラインのまま読み上げます。コードブロックは読み上げません。',
      lecturaIntro:
        '回答は Windows の音声でオフラインのまま読み上げます。コードブロックは読み上げません。',
      lecturaAuto: '回答を自動で読み上げる（Zen-Pas とチャット）',
      voz: '声',
      vocesNaturales: '自然な音声',
      vocesSistema: 'システムの音声',
      descargarNaturales: '自然な音声をダウンロード',
      naturalesAyuda:
        '自然な音声はこのパソコン上で生成され、システムの音声よりずっと自然に聞こえます。何も入っていない場合はシステムの音声を使います。',
      vozAutomatica: '自動（アプリの言語）',
      probar: '声を試す',
      muestra: 'こんにちは、Zen-Pas です。回答はこのように読み上げられます。',
      sinVoces:
        'この言語の Windows 音声がないため、既定の声を使います。設定 › 時刻と言語 › 音声認識 で声を追加できます。',
      sinSintesis: 'このパソコンでは音声合成を使えません。',
      comoTranscribe: '文字起こしの方法',
      agregarProveedor: 'プロバイダーを追加',
      guardarSinProveedor: '保存するにはプロバイダーを追加してください。',
      guardarSinModelo: '保存するにはモデル名を入力してください。',
      guardarSinAviso:
        '保存するには、音声がこのコンピューターの外へ送られることを理解した旨にチェックしてください。',
      agregarAyudaDictado:
        'OpenAI と Groq は Whisper で文字起こしします。「プロバイダーを追加」で OpenAI を選ぶか、「互換」で Groq のテンプレートを選んでください。',
      sinAudioEtiqueta: '音声の文字起こし不可',
      sinAudioNota: '音声を文字起こしできません: {nombres}。',
      nubeLecturaTitulo: 'プロバイダーの音声（任意）',
      modeloVoz: '音声モデル',
      modeloVozEjemplo: '例: gpt-4o-mini-tts',
      vozNube: 'プロバイダーの音声',
      vozNubeEjemplo: '例: alloy',
      sinVozEtiqueta: '音声なし',
      sinVozNota: '音声を提供していません: {nombres}。',
      avisoNubeLectura:
        '{proveedor} を使うと、読み上げる回答のテキストがこのパソコンからそのサービスへ送られます。Zen-Pas とチャットの回答が対象で、ローカルモデルが書いた回答や、添付した文書から取った内容も含まれます。パスやキーに見えるものは送られません。',
      aceptoNubeLectura: 'テキストがこのパソコンの外に送られることを理解しました',
      costeLectura:
        'プロバイダーが音声に課金する場合、読み上げごとに AI › 使用状況 に記録されます。',
      guardarVozNube: 'プロバイダーの音声を保存',
      quitarVozNube: 'プロバイダーの音声を外す',
      vozNubeGuardada: 'プロバイダーの音声を保存しました',
      vozNubeQuitada: 'プロバイダーの音声を外しました。回答はこのパソコンで読み上げます。',
      vocesNube: 'プロバイダーの音声',
      listoLectura: '{quien} で読み上げできます。',
      motivosLectura: {
        sinConfigurar: 'プロバイダーの音声はありません。回答はこのパソコンで読み上げます。',
        sinProveedor: '選んだプロバイダーはもうありません。',
        proveedorSinVoz: '選んだプロバイダーは音声を提供していません。',
        sinModelo: 'プロバイダーの音声モデルを入力してください。',
        sinVoz: 'プロバイダーの音声を入力してください。',
        sinClave:
          '選んだプロバイダーにはキーが保存されていません。AI › クラウド で追加してください。',
        nubeSinAceptar:
          'テキストがこのパソコンからそのプロバイダーへ送られることに同意してください。',
      },
    },
  },
  panelDiagrama: {
    ayuda:
      '背景をドラッグして移動し、マウスホイールで拡大・縮小します。テーブルをクリック(または検索)すると中央に表示され、関連が強調され、右側に詳細が表示されます。',
    cerrar: 'パネルを閉じる',
    clavePrimaria: '主キー',
    claveForanea: (destino: string) => `${destino} への外部キー`,
    admiteNulo: 'NULL 可',
    noNulo: 'NOT NULL',
    porDefecto: (valor: string) => `既定値 ${valor}`,
    referenciaA: '参照先…',
    laReferencian: '参照元…',
    ninguna: 'なし。',
    verEnEsquema: 'スキーマで表示',
  },
  maquinaPodman: {
    sinMaquinaTitulo: 'Podman のマシンがありません',
    sinMaquina:
      'Windows では、Podman は軽量な仮想マシン(WSL 2)の中でコンテナーを実行します。このコンピューターにはまだマシンがないため、Podman は応答しません。',
    avisoCrear:
      'Podman マシンの公式イメージ(約 1 GB)をダウンロードし、WSL 2 で作成します。WSL がインストールされていない場合、Podman がインストールを試み、Windows が管理者権限や再起動を求めることがあります。',
    crear: 'Podman マシンを作成して起動',
    confirmarCrearTitulo: 'Podman マシンを作成しますか?',
    confirmarCrear:
      'Podman の既定の設定で「podman machine init --now」を実行します。数分かかることがあり、キャンセルできます。',
    apagadaTitulo: (nombre: string) => `Podman マシン「${nombre}」は停止しています`,
    apagada: '停止している間、Podman はコンテナーの一覧表示も実行もできません。',
    encender: 'マシンを起動',
    encendida: 'マシン稼働中',
    apagar: 'マシンを停止',
    confirmarApagarTitulo: 'Podman マシンを停止しますか?',
    confirmarApagar: (nombre: string) =>
      `マシン「${nombre}」を停止し、その中で動いているすべてのコンテナーも停止します。`,
    encendidaSinRespuesta:
      'マシンは稼働していますが、Podman はまだ応答していません。数秒待ってから「更新」をクリックしてください。',
    desconocidoTitulo: 'Podman マシンの状態を読み取れませんでした',
    desconocido:
      'Podman が「podman machine list」に応答しませんでした。インストールを確認して、もう一度お試しください。',
    reintentar: '再試行',
    cancelar: 'キャンセル',
    paciencia: '初回は約 1 GB をダウンロードします。数分かかることがあります。',
    operacion: {
      crear: 'Podman マシンを作成しています…',
      encender: 'Podman マシンを起動しています…',
      apagar: 'Podman マシンを停止しています…',
    },
    hecho: {
      crear: 'Podman マシンを作成して起動しました。',
      encender: 'Podman マシンを起動しました。',
      apagar: 'Podman マシンを停止しました。',
    },
    cpus: (n: number) => `CPU ${n} 個`,
    memoria: (gb: number) => `メモリ ${gb} GB`,
    disco: (gb: number) => `ディスク ${gb} GB`,
  },
  versionesAntiguas: {
    compilacion: {
      ts: 'TS',
      nts: 'NTS',
      ayuda: {
        ts: 'Thread Safe:PHP を Apache モジュールとして読み込むためのビルドです。WolfCore Dev は PHP を FastCGI(php-cgi)で実行します。迷ったら NTS をインストールしてください。両方とも同じフォルダーに入り、片方をインストールするともう片方は置き換えられます。',
        nts: 'Non Thread Safe:WolfCore Dev が使うビルドです(php-cgi による FastCGI)。両方とも同じフォルダーに入り、片方をインストールするともう片方は置き換えられます。',
      },
    },
    notas: {
      php74:
        'PHP 7.4 は 2022-11-28 にセキュリティ修正の提供が終了しました。Windows に 64 ビット版 Visual C++ 2015–2022(VC15)が必要です。このコンピューターで古いプロジェクトを保守する場合にのみ使用してください。',
    },
    mostrar: '古いバージョンを表示',
    aviso:
      'サポートが終了したバージョンも表示されます。セキュリティ修正はもう提供されません。テストや、それを必要とするプロジェクトの保守にのみ使用し、公開するものには決して使わないでください。',
  },
  servidorWebSitio: {
    puertoOcupado: (nombre: string, pid: number, puerto: number) =>
      `ポート ${puerto} は ${nombre} (PID ${pid}) が使用中です。解放されるまで Apache は起動できません。`,
    etiqueta: 'Web サーバー',
    nginx: 'Nginx',
    apache: 'Apache',
    resumenNginx: 'Nginx',
    resumenApache: 'Apache（.htaccess 対応、Nginx の背後）',
    mostrar: '設定',
    ocultar: '隠す',
    elegir: 'サイトの Web サーバー',
    explicacionNginx: 'Nginx がサイトを直接配信します。最も高速で推奨です。',
    explicacionApache:
      'Apache はプロジェクトの .htaccess ファイルを読み込みます。Nginx は前段に残るため、ドメイン、HTTPS、サブドメイン、ポートは変わりません。Apache はこのパソコン (127.0.0.1) でのみ待ち受けます。',
    noInstalado:
      'Apache がインストールされていません。サービス › インストールからインストールしてください（Apache Lounge、公式の SHA-256 で検証済み。Microsoft の Visual C++ 再頒布可能パッケージが必要です）。',
    irAServicios: 'サービスへ移動',
    estadoApache: (version: string, puerto: number) => `Apache ${version} · 127.0.0.1:${puerto}`,
    encendido: '稼働中',
    apagado: '停止中',
    verVista: 'Apache の設定を表示',
    ocultarVista: '設定を隠す',
    vistaAyuda: (ruta: string) =>
      `「httpd -t」が受け入れた場合のみ ${ruta} に書き込みます。以前の設定はコピーとして保存されます。`,
    copiar: 'コピー',
    copiado: '設定をコピーしました',
    aplicar: '適用',
    confirmarTitulo: 'Web サーバーを変更',
    confirmarApache: (dominio: string) =>
      `${dominio} は Apache で配信され、.htaccess が適用されるようになります。Nginx が稼働中の場合は Apache も起動します。`,
    confirmarNginx: (dominio: string) =>
      `${dominio} は再び Nginx のみで配信され、.htaccess は適用されなくなります。`,
    confirmar: '変更',
    cambiado: 'Web サーバーを変更しました。',
    falloApache: 'Apache が設定を受け入れませんでした',
    errorCargar: 'サイトの Web サーバーを読み取れませんでした',
  },
  pruebasSitio: {
    scripts: '実行される内容 (package.json)',
    codigoRepo: 'リポジトリのコードが実行されます（テストと、それが読み込むもの）。',
    corepack:
      '初回は corepack がプロジェクトのパッケージマネージャーをダウンロードすることがあります。',
    noConfiado: p12Ja.confianza.pruebas,
    etiqueta: 'テスト',
    sinEjecutar: '未実行',
    sinPruebas: '見つかりません',
    enCurso: '実行中…',
    mostrar: '表示',
    ocultar: '隠す',
    ejecutor: 'ランナー',
    ejecutores: {
      pest: 'Pest',
      artisan: 'Laravel (artisan test)',
      phpunit: 'PHPUnit',
      npm: 'npm',
      pnpm: 'pnpm',
      yarn: 'Yarn',
      pytest: 'pytest',
    },
    comando: 'コマンド',
    ayuda:
      'プロジェクトのフォルダーで、そのプロジェクトの PHP、Node、Python を使って実行します。ボタンを押すまで何も実行されません。',
    vacio:
      'テストが見つかりません。Pest と PHPUnit (vendor/bin)、php artisan test、package.json の「test」スクリプト、pytest を探します。',
    ejecutar: 'テストを実行',
    cancelar: 'キャンセル',
    salida: 'テストの出力',
    sinSalida: 'まだ出力はありません。',
    enmascarado: '出力内のパスワードとトークンは隠されます。',
    pasadas: (n: number) => `成功 ${n} 件`,
    fallidas: (n: number) => `失敗 ${n} 件`,
    duracion: (d: string) => `所要時間: ${d}`,
    ultimo: (fecha: string) => `前回: ${fecha}`,
    estado: {
      ok: '成功',
      fallo: '失敗あり',
      cancelada: 'キャンセル済み',
      error: '実行できませんでした',
    },
    errorCargar: 'テストの状態を読み取れませんでした',
  },
  insigniaCalidad: {
    baja: '品質: 低',
    media: '品質: 中',
    alta: '品質: 高',
  },
  vocesTts: {
    licencias: {
      'public-domain': 'パブリックドメイン',
      'no-card': '説明カード未公開',
      'see-card': '音声の説明カードを参照',
      'all-rights-reserved': 'すべての権利を留保',
    },
    retirada: 'カタログから削除済み',
    noComercial: '非商用利用のみ',
    niveles: {
      natural: '自然',
      alta: '高',
      media: '中',
      basica: '基本',
    },
    generos: {
      f: '女性の声',
      m: '男性の声',
    },
    licencia: 'ライセンス：{licencia}',
    kokoroTitulo: 'Kokoro の音声',
    masNatural: '最も自然',
    kokoroNombre: 'Kokoro 音声パック',
    kokoroDetalle: '{n} 種類の音声（{idiomas}）。1 回のダウンロードですべて使えます。',
    vocesIncluidas: '含まれる音声',
    piperTitulo: 'Piper の音声',
    piperAyuda:
      '音声ごとにダウンロードします。色付きのラベルは品質を示します: 緑は高、オレンジは中、赤は低。',
    filtroIdioma: '音声の言語',
    todos: 'すべての言語',
  },
  exploradorIa: {
    nube: {
      gratis: '無料',
      creditos: 'クレジット付き',
      pago: '有料',
      urlBase: 'アドレス',
      modelo: 'モデル',
      crearClave: 'キーを作成',
      cuenta:
        'アドレス内の ID_DE_CUENTA を、ご自身の Cloudflare アカウント ID に置き換えてください。',
      verificado: (fecha: string) => `公式ドキュメントでアドレスを確認した日: ${fecha}。`,
      limites: {
        gemini:
          'AI Studio の無料枠。カード不要で、1 分あたり・1 日あたりの上限はモデルにより異なります。',
        groq: '無料プラン。モデルごとに 1 分あたり・1 日あたりの上限があります。最新の上限はコンソールでご確認ください。',
        openrouter:
          '無料モデル(「openrouter/free」が自動で 1 つ選びます): 1 分 20 回、1 日 50 回(10 クレジット以上を購入すると 1 日 1000 回)。',
        mistral:
          'API の無料利用はなくなりました。キーはプリペイドのクレジットか Pro / Team プランでのみ使えます。',
        cerebras:
          '5 USD の試用クレジット(30 日で失効)。先に確認済みの支払い方法を登録する必要があります。',
        huggingface:
          '従量課金。無料アカウントはクレジットを購入します。PRO とチームのアカウントには毎月 2 USD が含まれます。',
        cloudflare:
          '1 日 10,000 ニューロンまで無料(00:00 UTC にリセット)。一部のモデルは支払い方法が必要です。',
        nvidia:
          'NVIDIA Developer Program でテストと試作用に無料で利用できます。最新の上限は build.nvidia.com でご確認ください。',
      },
    },
    explorador: {
      equipo: 'お使いのコンピューター',
      libre: 'モデル用の空き容量',
      discoModelos: 'モデルのディスク',
      discoLibre: '空き {libre}',
      queSignifica: '各ラベルの意味',
      significados: {
        conversar: '会話できるモデル。質問、文章作成、要約、翻訳ができます。',
        codigo: 'プログラミング向けに訓練されたモデル。コードを書き、説明し、修正します。',
        vision: 'テキストに加えて画像(写真、スクリーンショット、スキャンした文書)を理解します。',
        herramientas:
          '関数やプログラムを呼び出せます(検索、ファイル読み取りなど)。エージェントに必要です。',
        razonamiento: '回答の前に段階的に考えます。遅くなりますが、難しい問題では正確です。',
        embeddings:
          '会話はしません。文章を数値に変換して意味で検索します(セマンティック検索、RAG)。',
      },
      recomendados: 'お使いのコンピューターにおすすめ',
      recomendadosAyuda: 'メモリに余裕で収まり、スムーズに動作します。種類ごとに 1 つずつ。',
      campoOllama: 'モデル名',
      placeholderOllama: '名前を入力(例: llama3.2:3b)',
      campoLmStudio: 'Hugging Face を検索',
      placeholderLmStudio: '例: qwen3 や gemma',
      autores: '作者(カンマ区切り)',
      ordenar: '並べ替え',
      orden: {
        popularidad: '人気',
        tamano: 'サイズ',
      },
      filtrar: 'モデルを絞り込む',
      filtros: {
        conversar: '会話向け',
        codigo: 'コード',
        vision: '画像',
        herramientas: 'ツール',
        razonamiento: '推論',
        embeddings: '埋め込み',
        cabe: '自分のPCで動く',
      },
      veredicto: {
        fluido: '快適に動作',
        lento: '動くが遅い',
        no: '非推奨',
        desconocido: 'データなし',
      },
      descripcionOriginal: '元の説明（英語）',
      tamanos: (n: number) => `${n} サイズ`,
      sinTamano: 'サイズ不明',
      aprox: '約',
      cuantizacion: '量子化',
      descargar: 'ダウンロード',
      confirmarGrande: (tam: string) => `サイズは ${tam} です。ダウンロードしますか?`,
      confirmarDisco: (tam: string, libre: string) =>
        `サイズは ${tam} で、空きが ${libre} しか残りません。ダウンロードしますか?`,
      mostrando: (n: number, total: number) => `${total} 件中 ${n} 件を表示`,
      sinResultadosTitulo: '結果が見つかりません',
      sinResultados: '条件に合うモデルがありません。',
      mostrarMas: 'さらに表示',
      cargando: 'カタログを準備中…',
      errorBusqueda: 'Hugging Face を検索できませんでした。接続を確認してもう一度お試しください。',
      reintentar: '再試行',
      catalogoIncluido: (fecha: string, dias: number) =>
        `アプリ同梱のカタログ(${fecha} 取得、${dias} 日前)。`,
      catalogoActualizado: (fecha: string, dias: number) =>
        `カタログを ${fecha} に更新(${dias} 日前)。`,
      actualizarCatalogo: 'カタログを更新',
      catalogoListo: 'カタログを更新しました。',
      catalogoFallo: 'カタログを更新できませんでした。',
      archivoDescartado: '保存されていたカタログが無効だったため破棄しました。',
    },
  },
  sugerenciasIa: {
    titulo: 'おすすめ',
    capacidades: '機能',
    categorias: {
      general: '会話向け',
      codigo: 'プログラミング向け',
      vision: '画像を理解',
      razonamiento: '段階的に推論',
      embeddings: '埋め込み: 検索と RAG（会話不可）',
    },
    datos: (tam: string, ram: string) => `ダウンロード約 ${tam} · 推奨メモリ約 ${ram}`,
    instalado: 'インストール済み',
    descargando: 'ダウンロード中…',
    elegir: '選択',
    elegirDe: (n: string) => `${n} を選んでダウンロード`,
    fueraDeLista: 'このモデルはおすすめにありません。機能はダウンロード後にわかります。',
  },
  lmStudio: {
    titulo: 'LM Studio',
    encendido: '検出済み',
    apagado: '未検出',
    local: 'このコンピューター',
    comprobar: '再確認',
    descripcionEncendido:
      'LM Studio のローカルサーバーが 127.0.0.1:1234 で応答しています。そのモデルはチャットと Zen-Pas ですでに使えます。コンボで使うには、ローカルプロバイダーとして追加してください。',
    descripcionApagado: 'LM Studio のローカルサーバーが 127.0.0.1:1234 で応答していません。',
    sinModelos:
      'LM Studio に使えるモデルがありません。LM Studio でダウンロードまたは読み込んでください。',
    modelos: (n: number) => `LM Studio のモデル ${n} 件`,
    embedding: '埋め込み',
    usarEnCombos: 'コンボで使う',
    anadido: 'LM Studio をローカルプロバイダーとして追加しました。コンボで選択できます。',
    yaEstaba: 'LM Studio はすでにプロバイダーに含まれています。',
    irACombos: 'コンボへ',
    soloLectura:
      'モデルはここから LM Studio の CLI(lms)でダウンロードします。読み込みや削除は LM Studio で行ってください。',
  },
  reglasIa: {
    explicacion:
      'WolfCore は、Claude や Cursor などの AI アシスタント向けの指示ブロックをプロジェクトに追加します。あなた自身のテキストは変更されません。',
    estado: '状態',
    estados: {
      sin: 'ルールなし',
      alDia: 'ルールは最新',
      nueva: '新しいバージョンがあります',
      rotas: 'マーカーが壊れています',
    },
    anadir: 'WolfCore のルールを追加',
    actualizar: 'ルールを更新',
    quitar: 'WolfCore のルールを削除',
    abrirEditor: 'エディターでファイルを開く',
    cerrarEditor: 'エディターを閉じる',
    ayudaAlDia: 'このファイルのルールは、すでにこのバージョンの WolfCore Dev のものです。',
    ayudaRotas:
      'WolfCore Dev ブロックのマーカーが不完全か重複しています。ルールを追加・削除する前にエディターで修正してください。',
  },
  terminalRemota: terminalRemotaJa.ui,
  agenda: agendaJa.ui.agenda,
  reloj: agendaJa.ui.reloj,
  editorPdf: editoresJa.pdf,
  editorCodigoExt: editoresJa.codigo,
  instalaciones: instalacionesJa.ui,
  exportarProyecto: exportarProyectoJa.ui,
  piezasTerminal: {
    ui: piezasTerminalJa.ui,
    piezas: piezasTerminalJa.piezas,
    integraciones: piezasTerminalJa.integraciones,
  },
  p6: {
    grabacion: {
      nombrePantalla: (nombre: string, ancho: number, alto: number, principal: boolean) =>
        `${nombre} · ${ancho}×${alto}${principal ? ' · メイン' : ''}`,
      pantallaAyuda:
        'モニター全体を、表示されているすべての内容とともに録画します。モニターが複数ある場合は、サムネイルで目的のものを選んでください。',
      ventanaAyuda:
        '選んだウィンドウだけを録画し、デスクトップのほかの部分は含みません。モニター全体を録画するには、全画面のオプションを選んでください。',
      sinMiniatura: 'プレビューなし',
    },
    captura: {
      seleccionar: '選択',
      seleccionarAyuda: '選択：注釈を選んで移動、サイズ変更、削除ができます',
      pincel: 'ブラシ',
      pincelAyuda: 'ブラシ：手描きで描画します',
      resaltarZona: '範囲を強調',
      eliminar: '選んだ注釈を削除（Del）',
      ayudaSeleccion: 'ドラッグで移動 · ハンドルでサイズ変更 · Del で削除',
    },
    wsl: {
      reqHyperV: 'Hyper-V（WSL 2 には不要）',
      reqHipervisor: 'Windows ハイパーバイザー プラットフォーム（WSL 2 には不要）',
      guiaTitulo: 'WSL の初回インストール手順',
      guiaPaso1:
        '「Linux 用 Windows サブシステム」と「仮想マシン プラットフォーム」にチェックを入れます。WSL 2 には両方が必要です。',
      guiaPaso2:
        'Hyper-V と「Windows ハイパーバイザー プラットフォーム」は WSL 2 には不要です。Hyper-V を使う Docker や仮想マシンでのみ使われ、Windows Home には Hyper-V がありません。',
      guiaPaso3: '［OK］をクリックし、Windows から求められたらコンピューターを再起動します。',
      guiaUac:
        'このウィンドウを開くと、Windows が管理者の許可を求めます。これは通常の動作で、WolfCore Dev ではなく Windows が処理します。',
    },
    apariencia: {
      forzarTitulo: 'Windows でアニメーションがオフでも表示する',
      forzarAyuda:
        '既定では Windows の設定に従います。「アニメーション効果」がオフ（アクセシビリティ › 視覚効果）の場合、起動アニメーションは短いフェードのみです。新しい PC や、リモート デスクトップ・AnyDesk 経由ではよくあります。オンにすると起動アニメーションをすべて表示します。',
    },
  },
  topologia: topologiaJa,
  q5b: q5bJa,
  q10: q10Ja,
  q8: q8Ja,
  q11: q11Ja,
  qa022: { ...qa022Ja, palabrasClave: { ...qa022Ja.palabrasClave, ...p8Ja.palabrasClave } },
  r11: r11Ja,
  p8: p8Ja,
  r17: r17Ja,
  r18: r18Ja,
  r19: r19Ja,
  traslado: trasladoJa,
  p10: p10Ja,
  p4voz: p4vozJa,
  p4: p4Ja,
  p5: p5Ja,
  p11a: p11aJa,
  p11d: p11dJa,
  r20: r20Ja,
  r21: r21Ja,
  p11c: p11cJa.ui,
  p2: p2Ja,
  p3: p3Ja,
  prepararIa: p6Ja,
  p7: p7Ja.ui,
  p11b: p11bJa,
  p11e: p11eJa,
  reporte: reporteJa,
  telegramPantalla: telegramPantallaJa,
  github: githubJa.ui,
  primerosPasos: {
    titulo: 'はじめてのセットアップ',
    pasoDe: (n: number, total: number) => `ステップ ${n} / ${total}`,
    etiquetas: {
      bienvenida: 'ようこそ',
      empezar: '開始',
      servidor: 'サーバー',
      stack: '構成',
      https: 'HTTPS',
      sitio: 'サイト',
    },
    hecho: '完了',
    atras: '戻る',
    omitir: 'この手順をスキップ',
    luego: '後で行う',
    continuar: '続ける',
    cerrar: 'ガイドを閉じる',
    recomendado: 'おすすめ',
    tardaMas: '時間がかかります',
    yaHecho: '設定済み',
    salir: {
      titulo: 'ガイドを終了しますか？',
      texto: 'インストール済みのものはそのまま残ります。「設定 › 一般」からもう一度開けます。',
      seguir: '続ける',
      salir: '終了',
    },
    bienvenida: {
      titulo: 'WolfCore Dev へようこそ',
      texto:
        '数分で、Web サーバー、お使いの言語、必要ならデータベースがそろい、https://my-site.test で最初のサイトが開けます。どの手順もスキップできます。',
      idioma: '言語',
      tema: 'テーマ',
      nota: '各手順のボタンを押すまで、インストールや変更は行いません。',
      empezar: '開始',
    },
    empezar: {
      titulo: 'どのように始めますか？',
      texto:
        '最初のプロジェクトの始め方を選びます：ゼロから、別のプログラムから取り込む、またはプロファイルから復元します。',
      cero: '最初から始める',
      ceroTexto: '選んだものだけをインストールします。',
      importar: 'プロジェクトを取り込む',
      importarTexto:
        'Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay、EnvKit から。インポート前に一覧を確認できます。',
      encontrado: (programa: string, n: number) =>
        `見つかりました：${programa} · ${n} 件のプロジェクト`,
      ninguno:
        'このコンピューターに Laragon, XAMPP, Herd, FlyEnv, WampServer, ServBay、EnvKit は見つかりませんでした。',
      abrirImportador: 'インポートを開く',
      perfil: 'プロファイルを復元',
      perfilTexto: '別のパソコンで書き出した .wolfperfil ファイルです。',
      abrirPerfil: 'プロファイルを選ぶ',
      otraPila: (programa: string) =>
        `${programa} がポート 80 と 3306 を使っている可能性があります。WolfCore Dev は停止しません。ご自身で閉じるか、次の手順で別のポートを使ってください。`,
    },
    servidor: {
      titulo: 'Web サーバー',
      texto: '.test サイトを配信します。このパソコン（127.0.0.1）でのみ待ち受けます。',
      nginx: '高速で軽量。ほとんどのプロジェクトに対応します。',
      apache: '.htaccess を使うサイト向け。Nginx の背後で動作します。',
      puertoOcupado: (puerto: number, programa: string) =>
        `ポート ${puerto} は ${programa} が使用中です。WolfCore Dev は停止しません。`,
      usarOtroPuerto: '別のポートを使う',
      sinArreglo: '自動では修正できません。そのプログラムを閉じるか、Doctor で確認してください。',
      puertoCambiado: '完了：WolfCore Dev は別のポートを使います。',
      carpeta: 'プロジェクトフォルダー',
      cambiar: '変更…',
      vigilar: 'このフォルダーの新しいプロジェクトを自動で追加する',
      instalar: (nombre: string) => `${nombre} をインストール`,
    },
    stack: {
      titulo: '構成を選ぶ',
      texto:
        'プロファイルを選ぶと、よく使う項目にチェックが入ります。チェックは自由に変更できます。',
      perfiles: {
        php: 'PHP / Laravel',
        wordpress: 'WordPress',
        node: 'Node / JS',
        python: 'Python',
        go: 'Go',
        rust: 'Rust',
        personalizado: 'カスタム',
      },
      lenguajes: '言語とツール',
      base: 'データベース',
      ninguna: 'なし',
      componentes: {
        php: 'Laravel、WordPress、PHP',
        composer: 'PHP パッケージ',
        node: 'JavaScript と TypeScript',
        python: 'スクリプト、Django、FastAPI',
        go: 'Go のサーバーとツール',
        rust: 'Rust の高速で安全なサーバー',
        mailpit: 'テスト用メール',
        redis: 'キャッシュとキュー',
      },
      bases: {
        mysql: '最も互換性が高い（8.4 LTS）',
        mariadb: 'MySQL と互換',
        postgresql: '複雑なデータ向け',
      },
      sinVersion: '公式チェックサム付きのバージョンがないため、提供していません。',
      total: (tamano: string) =>
        `公式の配布元から約 ${tamano} をダウンロードします。各ファイルは SHA-256 チェックサムで検証します。`,
      totalSinTamano:
        '公式の配布元からダウンロードします。各ファイルは SHA-256 チェックサムで検証します。',
      nada: 'チェックした項目はすべてインストール済みです。',
      instalar: (n: number) => `インストール（${n}）`,
    },
    plan: {
      listo: '準備完了',
      seInstalara: 'インストール予定',
      cargando: 'カタログを読み込み中…',
    },
    progreso: {
      fases: {
        esperando: '待機中',
        descargando: 'ダウンロード中',
        verificando: 'チェックサムを検証中',
        extrayendo: '展開中',
        compilando: 'コンパイル中',
        listo: '完了',
        error: 'エラー',
        cancelado: 'キャンセル済み',
      },
      cancelar: 'キャンセル',
      reintentar: '再試行',
      reintentarFallidos: '失敗した項目を再試行',
      anuncio: (nombre: string, fase: string) => `${nombre}：${fase}`,
    },
    https: {
      titulo: '.test ドメインと HTTPS',
      texto: 'WolfCore Dev は、このパソコン専用で .test 名だけに限定した認証局を作成します。',
      instalada: 'このパソコンで信頼済み',
      noInstalada: 'まだ信頼されていません',
      instalar: 'ローカル認証局をインストール',
      confirmarTitulo: 'ローカル認証局をインストール',
      confirmarTexto:
        'Windows にセキュリティの警告が表示されます。「WolfCore Dev」を信頼することを確認してください。.test 名でのみ有効です。',
      firefox: 'Firefox にも設定（先に閉じてください）',
      node: 'Node.js にも設定（すべてのターミナル）',
      hosts:
        'サイトごとに、hosts ファイルへ「127.0.0.1 名前.test」の行を追加します。変更時に Windows が管理者の許可を求めます。',
      omitido:
        '設定しない場合、サイトを開くときにブラウザーの警告が出ます。「設定 › HTTPS」であとから設定できます。',
    },
    sitio: {
      titulo: '最初のサイト',
      texto: '今すぐ作成して、ブラウザーで開きます。',
      opciones: {
        php: {
          titulo: 'PHP スタートページ',
          texto: 'PHP のバージョンを表示する index.php です。',
          coste: 'ダウンロードなし · 数秒',
        },
        laravel: {
          titulo: 'Laravel',
          texto: '新しい Laravel アプリケーションです。',
          coste: 'パッケージをダウンロード · 数分',
        },
        node: {
          titulo: 'Node.js',
          texto: 'server.js の小さなサーバーです。',
          coste: 'ダウンロードなし · 数秒',
        },
        react: {
          titulo: 'Vite + React',
          texto: 'Vite を使った React プロジェクトです。',
          coste: 'パッケージをダウンロード · 数分',
        },
      },
      existente: 'すでにプロジェクトがある',
      existenteTexto:
        '「プロジェクト」でフォルダーを選びます。その場所のまま配信され、コピーはされません。',
      elegirCarpeta: 'フォルダーを選ぶ',
      nombre: '名前',
      url: (url: string) => `${url} で開きます`,
      nombreInvalido: '小文字、数字、ハイフンを使ってください（40 文字まで）。',
      nombreUsado: 'その名前のサイトはすでにあります。',
      antes: '作成前',
      sinCarpeta: '先に「サーバー」の手順でプロジェクトフォルダーを選んでください。',
      crear: (dominio: string) => `${dominio} を作成`,
      creando: 'サイトを作成中…',
      fallo: 'サイトを作成できませんでした。',
      deshacer: '作成したものを元に戻す',
      deshacerTitulo: '作成したものを元に戻す',
      deshacerTexto:
        'サイトと、hosts ファイルのその行を削除します。フォルダーにガイドが作成したものだけがある場合は、ごみ箱に移動します。',
      deshecho: 'サイトを削除しました。',
      deshechoCarpeta: 'サイトを削除しました。フォルダーはごみ箱にあります。',
    },
    final: {
      titulo: '準備が整いました',
      comprobando: 'サイトを確認中…',
      ok: (url: string) => `${url} は応答しています。`,
      abrir: 'ブラウザーで開く',
      irProyectos: 'プロジェクトへ',
      bloqueado: '次の理由でサイトを開けません：',
      bloqueos: {
        servicio: (nombre: string) => `${nombre} がオフです。`,
        puerto: (puerto: number, programa: string) =>
          `ポート ${puerto} は ${programa} が使用中です。`,
        ca: 'ブラウザーがまだローカル認証局を信頼していません。',
        noResponde: (puerto: number) => `ポート ${puerto} からの応答がありません。`,
      },
      encender: 'オンにする',
      encenderTitulo: (nombre: string) => `${nombre} をオンにする`,
      encenderTexto: 'このパソコン（127.0.0.1）でのみ動作します。',
      comprobar: 'もう一度確認',
      sinSitio: 'サイトは作成していません。「プロジェクト」からいつでも作成できます。',
      cambios: 'お使いのパソコンで変更された内容',
      sinCambios: 'お使いのパソコンに変更はありません。',
      cambio: {
        instalado: (nombre: string, version: string) =>
          `${nombre} ${version}（WolfCore Dev のデータフォルダー内）`,
        phpDefecto: (rama: string) => `PHP ${rama} をターミナルの PHP に設定`,
        carpeta: (ruta: string) => `プロジェクトフォルダー：${ruta}`,
        ca: 'ローカル認証局（ユーザーの証明書内）',
        firefox: 'Firefox がローカル認証局を信頼',
        node: 'ユーザーの NODE_EXTRA_CA_CERTS 変数',
        sitio: (dominio: string) => `サイト ${dominio} と hosts ファイルのその行`,
        puerto: '他のプログラムを避けるため、WolfCore Dev のポートを変更',
      },
      recorrido: '各機能の場所をご案内しましょうか？',
      verRecorrido: 'ツアーを見る（1 分）',
      terminar: '終了',
    },
    reabrir: {
      ajustes: 'はじめてのセットアップ',
      ajustesAyuda:
        'Web サーバー、言語、HTTPS、最初のサイトを設定します。済んだものには印が付きます。',
      abrir: '開く',
      paleta: 'はじめてのセットアップを開く',
      vacio: 'はじめてですか？数分で環境を整えましょう。',
      vacioBoton: '環境を設定する',
    },
  },
  adjuntos: {
    adjuntar: '画像またはドキュメントを添付',
    adjuntarDocumentos: 'ドキュメントを添付（このモデルは画像に対応していません）',
    leyendo: 'ドキュメントを読み取り中…',
    quitar: '削除',
    paginasUsadas: '全 {total} ページのうち最初の {n} ページを使用しました',
    caracteresUsados: '最初の {n} 文字を使用しました',
    maximo: '1 件のメッセージにつき最大 {n} 件のドキュメントを添付できます。',
    tipoNoAdmitido:
      '「{nombre}」は添付できません。PDF、DOCX、XLSX、テキスト、またはコードを使用してください。',
    grande: '「{nombre}」は大きすぎます（最大 {tamano}）。',
    ayuda:
      'ドキュメント: PDF、DOCX、XLSX、テキスト、コード（最大 {n} 件）。このコンピューター上で読み取ります。',
    soltar: '画像やドキュメントをここにドロップしてください',
    enviados: '添付ドキュメント',
    nubeTitulo: 'ドキュメントをクラウドに送信',
    nubeUno: '「{nombre}」の内容が {proveedor} に送信されます。',
    nubeVarios: '次のドキュメントの内容が {proveedor} に送信されます:',
    nubeNota:
      'テキストはこのコンピューター上で抽出されました。プロバイダーはそれを受け取り、独自の条件に従って処理します。',
    recordar: 'この会話では選択を記憶する',
    enviar: '送信',
    cancelar: 'キャンセル',
    preguntaDocumento: 'このドキュメントを要約してください。',
  },

  p12: p12Ja,
};
