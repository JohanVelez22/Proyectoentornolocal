/** Textos de «Optimizar Windows» (R29) en japonés. */
import type { TextosR29 } from './es';

export const r29Ja: TextosR29 = {
  optimizar: {
    irLimpiezaDisco: 'ディスクの空き容量を増やす',
    titulo: 'Windows の最適化',
    intro:
      '開発用コンピューター向けに、Windows をより軽く、プライバシーに配慮したものにする、元に戻せる設定です。適用する前に以前の状態を保存し、プレビューを表示します。「元に戻す」で復元できます。',
    noWindows: 'このツールは Windows 専用です。',

    guiaTitulo: '仕組みと、変更しないもの',
    guia1:
      '必要な設定を選んで「適用」を押してください。WolfCore Dev はまず以前の状態を保存し、変更される内容をすべて一覧にした確認画面を表示します。',
    guia2:
      'プライバシーと外観の設定には管理者権限は不要です。サービスと電源の設定には必要で、管理者の確認は 1 回だけ表示され、まとめて適用されます。',
    guia3:
      '「元に戻す」は、最後に適用する直前の状態を正確に復元します（元の値と種類に戻し、存在しなかったものは削除します）。',
    guia4:
      '外観とプライバシーの変更は、エクスプローラーを再起動するかサインアウトすると完全に反映されます。「エクスプローラーを再起動」ボタンはいつでも使用できます。',
    guia5:
      'セキュリティには一切手を加えません。Defender、Firewall、ユーザーアカウント制御 (UAC)、Windows Update、SmartScreen、コア分離、BitLocker、「hosts」ファイルは変更されません。',

    cargando: '現在の状態を読み取っています…',
    catPrivacidad: 'プライバシー',
    catVisual: '視覚効果のパフォーマンス',
    catServicios: '不要なサービス',
    catEnergia: '電源',
    catRendimiento: 'パフォーマンス',
    catComodidad: '使いやすさ',

    sinAdmin: '管理者権限不要',
    necesitaAdmin: '管理者権限が必要',
    yaAplicado: '適用済み',
    noDisponible: 'このコンピューターでは使用できません',

    seleccionarTodo: 'すべて選択',
    seleccionarMinimo: '最小限のみ',
    limpiar: '選択を解除',
    aplicar: '選択した項目を適用',
    deshacer: '直前の変更を元に戻す',
    reiniciarExplorador: 'エクスプローラーを再起動',

    reversibleNota:
      'すべて元に戻せます。以前の状態が保存され、「元に戻す」で復元できます。確認なしに適用されることはありません。',
    reinicioNota:
      '一部の外観の変更は、エクスプローラーを再起動するかサインアウトすると完全に反映されます。',
    nadaSeleccionado: '設定を 1 つ以上選んでください。',
    aplicadoOk: '設定を適用しました。',
    deshechoOk: '以前の状態を復元しました。',
    exploradorOk: 'エクスプローラーを再起動しました。',
    cancelado: 'キャンセルしました。何も変更されていません。',
    denegado: '確認されなかったため、何も変更されていません。',
    aislado:
      'ブロックされました: これはテスト用データフォルダーのため、実際の変更は行われていません。',
    error: '操作を完了できませんでした。',
    ignorados:
      '保存されていた一部の項目は無効だったため、そのままにしました（一覧にないものは変更していません）。',

    minimoEtiqueta: '「最小限のみ」に含まれます',
    deshacerTitulo: '元に戻す：次の項目が復元されます',
    deshacerNada: '元に戻せる変更はまだありません。',
    // Nombre, detalle y riesgo de cada ajuste (por ID).
    ajPublicidadNombre: '広告識別子',
    ajPublicidadDetalle: 'アプリが広告のパーソナライズに使う識別子をオフにします。',
    ajPublicidadRiesgo: 'リスクはありません。広告のパーソナライズ度は下がります。',
    ajExperienciasNombre: 'カスタマイズされたエクスペリエンス',
    ajExperienciasDetalle:
      'ヒントや広告のパーソナライズに診断データを使用しないようにします。更新プログラムには影響しません。',
    ajExperienciasRiesgo: 'リスクはありません。',
    ajRegistroAppsNombre: 'アプリの起動の追跡',
    ajRegistroAppsDetalle: 'スタートに提案するために、開いたアプリを記録することを停止します。',
    ajRegistroAppsRiesgo:
      'リスクはありません。スタートメニューに最近のアプリが提案されなくなります。',
    ajContenidoNombre: 'おすすめのコンテンツとアプリ',
    ajContenidoDetalle:
      'スタートメニューと設定から、おすすめのコンテンツと宣伝アプリを削除します。',
    ajContenidoRiesgo: 'リスクはありません。',
    ajTransparenciaNombre: '透明効果',
    ajTransparenciaDetalle: '透明効果をなくして、画面合成の負荷を軽くします。',
    ajTransparenciaRiesgo: '見た目のみの変更です。',
    ajAnimacionesNombre: 'アニメーション',
    ajAnimacionesDetalle: 'ウィンドウの最小化・最大化時とタスクバーのアニメーションをなくします。',
    ajAnimacionesRiesgo: '見た目のみの変更です。操作が速く感じられます。',
    ajXboxNombre: 'Xbox サービス',
    ajXboxDetalle: '開発環境ではバックグラウンドで必要のない Xbox サービスを「手動」にします。',
    ajXboxRiesgo: 'リスクはありません。Xbox や Game Bar を使う場合は、必要なときに開始されます。',
    ajMapasNombre: '地図のダウンロード',
    ajMapasDetalle: 'オフライン地図のダウンロードサービスを「手動」にします。',
    ajMapasRiesgo: 'オフライン地図を使わなければリスクはありません。',
    ajTelemetriaNombre: 'テレメトリ（DiagTrack）',
    ajTelemetriaDetalle:
      'Windows のテレメトリ サービス（Connected User Experiences）を「手動」に設定します。',
    ajTelemetriaRiesgo:
      'リスクなし。Windows が必要とする最小限のテレメトリは残り、完全には無効化しません。',
    ajFaxNombre: 'FAX サービス',
    ajFaxDetalle: '開発環境では使わない FAX サービスを「手動」に設定します。',
    ajFaxRiesgo: 'この PC から FAX を送らないかぎりリスクはありません。',
    ajSysmainNombre: 'SysMain（Superfetch）',
    ajSysmainDetalle:
      'SysMain を「手動」に設定します。Windows のディスクが SSD の場合のみ表示されます（先読みの効果がほぼないため）。',
    ajSysmainRiesgo: 'SSD ではリスクなし。機械式ディスクでは表示されません。',
    ajUltimoAccesoNombre: 'NTFS の最終アクセス記録',
    ajUltimoAccesoDetalle:
      'NTFS の「最終アクセス」記録を無効にします。ファイルを読むたびに日付を書き込まなくなります。',
    ajUltimoAccesoRiesgo:
      '通常利用ではリスクなし。その日付に頼るバックアップツールは影響を受ける場合があります。',
    ajPolTelemetriaNombre: 'Windows のテレメトリを最小に',
    ajPolTelemetriaDetalle:
      '診断データのポリシーを「必須」（基本レベル。Windows 11 Pro での最小）に設定します。無効化はしません。レベル 0 は Enterprise 版専用で、更新プログラムの配信に影響します。',
    ajPolTelemetriaRiesgo:
      'セキュリティ上のリスクはなく、更新を止めることはありません。ポリシーのため、設定に「一部の設定は組織によって管理されています」と表示されます。',
    ajCopilotNombre: 'Windows Copilot を外す',
    ajCopilotDetalle:
      'システム全体で Windows Copilot（内蔵の AI アシスタント）を無効にするポリシーを適用します。 最近のビルド（24H2/25H2）では効果は限定的で、Copilot アプリは別途アンインストールします。',
    ajCopilotRiesgo:
      'リスクなし。Copilot のボタンとパネルを外すだけです。「元に戻す」で復元できます。',
    ajRecallNombre: 'Recall の分析を無効化',
    ajRecallDetalle:
      'DisableAIDataAnalysis を適用します。Windows は Recall 用のスナップショット分析を停止します。コンポーネントは削除しません。',
    ajRecallRiesgo: 'リスクなし。操作を記録する AI 機能が収集を停止します。元に戻せます。',
    ajBusquedaWebNombre: 'スタートメニューの Web 検索を無効化',
    ajBusquedaWebDetalle:
      'スタートメニューの検索ボックスから Web と Bing の候補を外すポリシーを適用します。',
    ajBusquedaWebRiesgo:
      'リスクなし。ローカル検索はそのまま、Web への問い合わせだけ止まります。元に戻せます。',
    ajWidgetsNombre: 'ウィジェットとニュースを無効化',
    ajWidgetsDetalle:
      'AllowNewsAndInterests=0 を適用します。タスクバーのウィジェットと「ニュースと関心事項」を隠します。',
    ajWidgetsRiesgo: 'リスクなし。そのパネルを外すだけです。「元に戻す」で復元できます。',
    ajEdgeTelemetriaNombre: 'Edge のテレメトリを最小に',
    ajEdgeTelemetriaDetalle:
      'Edge のポリシーを適用します。メトリック送信、診断ベースの個人用設定、おすすめを無効にします。',
    ajEdgeTelemetriaRiesgo:
      'リスクなし。SmartScreen やブラウザーのセキュリティには触れません。元に戻せます。',
    ajArranqueRapidoNombre: '高速スタートアップを無効化',
    ajArranqueRapidoDetalle:
      'HiberbootEnabled を 0 にします。カーネルをハイバネートせず完全にシャットダウンします。起動は少し遅くなりますがクリーンで、ハイバネーションには触れません。',
    ajArranqueRapidoRiesgo:
      'リスクなし。不完全なシャットダウンや更新後の不具合をよく解消します。「元に戻す」で復元できます。',
    ajHibernacionNombre: 'ハイバネーションを無効化',
    ajHibernacionDetalle:
      '「powercfg /hibernate off」を実行します。hiberfil.sys（数 GB）を解放し、休止状態のオプションを外します。これで高速スタートアップも無効になります。',
    ajHibernacionRiesgo:
      'ノート PC ではハイバネーションがないとハイブリッド スリープが使えません。スリープ中にバッテリーが切れると未保存の作業が失われます。「元に戻す」で復元できます。',
    ajEnergiaNombre: '「高パフォーマンス」プラン',
    ajEnergiaDetalle:
      '「高パフォーマンス」電源プランを有効にして、ビルドやサービスでの速度低下を防ぎます。',
    ajEnergiaRiesgo: 'ノート PC ではバッテリー消費が増えます。以前のプランに戻すことができます。',
    ajAppsFondoNombre: 'バックグラウンドアプリ',
    ajAppsFondoDetalle:
      'ストアアプリがアカウントのバックグラウンドで実行されるのを防ぎます（Windows 11 では効果が限定的で、アプリごとに管理されます）。',
    ajAppsFondoRiesgo: 'リスクなし。各アプリは開けば動作します。',
    ajAnunciosBloqueoNombre: 'ロック画面の広告',
    ajAnunciosBloqueoDetalle:
      'ロック画面から Windows スポットライトの豆知識・ヒント・広告を削除します。',
    ajAnunciosBloqueoRiesgo: 'リスクなし。宣伝が表示されなくなります。',
    ajGrabacionNombre: 'バックグラウンド録画（Game Bar）',
    ajGrabacionDetalle:
      'CPU とディスクを使う Game Bar（Xbox DVR）のバックグラウンド録画を無効にします。',
    ajGrabacionRiesgo: 'リスクなし。手動での録画は引き続き可能です。',
    ajExtensionesNombre: 'ファイル拡張子を表示',
    ajExtensionesDetalle: 'エクスプローラーですべてのファイルの拡張子（.exe、.txt…）を表示します。',
    ajExtensionesRiesgo: 'リスクなし。ファイルの識別と偽装の回避に役立ちます。',
    crearPuntoEtiqueta: '適用する前に復元ポイントを作成する',
    crearPuntoNota: 'Windows は許可を2回求めます。1回は復元ポイント用、もう1回は変更の適用用です。',
    bateriaNota:
      'バッテリーを節約するため「高パフォーマンス」はオフのままにしています。電源に接続している場合はオンにしてください。',
    puntoRecienteTitulo: '最近の復元ポイントがすでに存在します',
    puntoRecienteMsg:
      'Windows は過去24時間以内にすでに復元ポイントを作成しており、すぐには新しいものを作成しません。最近のポイントを使って変更を適用できます。',
    puntoUsarlo: 'それを使って適用',
    puntoApagadaTitulo: 'システムの保護が無効です',
    puntoApagadaMsg:
      'システムの保護が無効なため、復元ポイントを作成できません。Windows でご自身で有効にするか、ポイントなしで変更を適用できます。',
    puntoFalloTitulo: '復元ポイントを作成できませんでした',
    puntoFalloMsg:
      'Windows は復元ポイントを作成できませんでした。後でやり直すか、ポイントなしで変更を適用できます。',
    aplicarSinPunto: 'ポイントなしで適用',
  },
  inicio: {
    titulo: 'スタートアップ',
    intro:
      'お使いのアカウントで Windows と一緒に起動するプログラムです。無効にしてもアンインストールや削除はされません。Windows が起動しなくなるだけで、「元に戻す」で元どおりになります。',
    guiaTitulo: '仕組みと変更しないもの',
    guia1:
      '表示されるのはお使いのアカウント（コンピューター全体ではなく）のスタートアップです。各スイッチで無効化または再び有効化できます。',
    guia2: '管理者権限は不要です。変更するのはご自身のアカウントのスタートアップ状態だけです。',
    guia3:
      'プログラムやそのショートカットを削除することはありません。Windows が起動すべきかを記録するだけで、タスク マネージャーと同じです。',
    guia4: '「元に戻す」は、直前の変更前の状態を正確に復元します。',
    guia5:
      'セキュリティ項目（ウイルス対策、Windows セキュリティ）は無効にできません。デバイス ドライバー（オーディオ、キー、タッチパッド）は注意付きで表示されます。',
    cargando: 'スタートアップを読み込んでいます…',
    vacio: 'お使いのアカウントにスタートアップはありません。',
    ubicRun: 'アカウント（レジストリ）',
    ubicRun32: 'アカウント（レジストリ、32 ビット）',
    ubicCarpeta: 'スタートアップ フォルダー',
    estadoHabilitado: '有効',
    estadoDeshabilitado: '無効',
    etiquetaSeguridad: 'セキュリティ',
    etiquetaControlador: 'ドライバー',
    avisoSeguridad: 'セキュリティ項目: 無効にできません。',
    avisoOem:
      'これはデバイス ドライバーです。無効にするとオーディオ、キー、タッチパッドに影響する場合があります。',
    necesitaAdmin: '管理者が必要',
    deshabilitar: '無効にする',
    habilitar: '有効にする',
    deshacer: '元に戻す',
    recargar: '更新',
    deshacerTitulo: '直前の変更を元に戻す',
    deshacerMensaje: 'これらの項目の以前のスタートアップ状態を復元します:',
    deshacerNada: '元に戻す変更はありません。',
    hechoOk: '変更を適用しました。',
    deshechoOk: '以前の状態を復元しました。',
    omitidosNota:
      '存在しない、すでにその状態、またはセキュリティ項目のエントリはスキップしました。',
    aislado: '隔離環境では、スタートアップは読み取り専用です。',
    error: '操作を完了できませんでした。',
  },
  fichaInicio: {
    nombre: 'スタートアップ',
    descripcion: 'お使いのアカウントで Windows と一緒に起動するものを元に戻せる形で無効にします。',
  },
  apps: {
    titulo: 'Windows アプリ',
    intro:
      '使っていない Microsoft Store アプリ（Copilot など）をご自分のアカウントからアンインストールします。対象はお使いのユーザーのみで、管理者権限は不要です。注意：元に戻す操作はありません。復元するには Microsoft Store から再インストールしてください。',
    guiaTitulo: 'しくみと、変更しないもの',
    guia1:
      '削除したいアプリにチェックを入れ、「アンインストール」を押します。最初はすべて未選択です。',
    guia2: '対象はお使いのユーザーのみ（PC 全体ではありません）で、管理者権限は不要です。',
    guia3:
      '既知の Microsoft Store アプリのみを表示します。ストア本体、ブラウザー、システム構成要素、Windows が削除不可とするものは対象外です。',
    guia4:
      '自動の取り消しはありません。アプリを戻すには Microsoft Store から再インストールしてください（分かる場合はリンクを表示します）。',
    guia5:
      'ご自分のアカウントのコピーだけを削除します。他のアカウント、システム、セキュリティには触れません。',
    cargando: 'インストール済みのアプリを読み込み中…',
    vacio: '一覧のアプリは、お使いのアカウントにインストールされていません。',
    desinstalar: 'アンインストール',
    recargar: '更新',
    reinstalar: 'Microsoft Store から再インストール',
    buscarTienda: 'Microsoft Store で探す',
    hechoOk: 'アプリをアンインストールしました。',
    fallidasNota: '一部はアンインストールできませんでした。',
    aislado: '分離環境ではアプリは読み取り専用です。',
    error: '操作を完了できませんでした。',
    ningunaSel: 'アプリを 1 つ以上選んでください。',
  },
  fichaApps: {
    nombre: 'Windows アプリ',
    descripcion: '使っていない Store アプリ（Copilot など）をアカウントから削除します。',
  },
  servidoresDns: {
    titulo: 'DNS サーバー',
    intro:
      'パソコンの DNS サーバーを有名なもの（Cloudflare、Google、Quad9）に変える、または自動のままにします。プロバイダーと適用するネットワーク接続を選びます。「元に戻す」で戻せます。',
    guiaTitulo: '仕組みと、変更しないもの',
    guia1: 'DNS プロバイダーを選び、使いたいネットワーク接続にチェックを入れて「適用」を押します。',
    guia2:
      'DNS はインターネットの住所録のようなもので、名前（example.com）を住所に変換します。変えると閲覧が速くなったり、よりプライベートになったりします。',
    guia3:
      '有名なプロバイダーと固定の住所だけを用意しています。住所を手入力することはありません。実在して有効な接続だけを表示し、VPN や仮想アダプターは出ません。',
    guia4:
      '「自動（DHCP）」はルーターが渡す DNS に戻します。「元に戻す」は直前の変更前の状態をそのまま復元します。',
    guia5:
      '変更は Windows の画面で管理者の許可を求めます。元に戻せるよう、先に前の状態を保存します。',
    cargando: 'ネットワーク接続を読み込んでいます…',
    vacio: '有効な物理ネットワーク接続がありません。',
    proveedor: 'DNS プロバイダー',
    interfaces: 'ネットワーク接続',
    actual: '現在：',
    personalizado: 'カスタム',
    aplicar: '適用',
    deshacer: '元に戻す',
    recargar: '更新',
    hechoOk: 'DNS サーバーを変更しました。',
    deshechoOk: 'DNS を前の状態に戻しました。',
    aislado: '隔離環境では、DNS サーバーは読み取り専用です。',
    fallo: '変更を完了できませんでした。',
    sinProveedor: 'DNS プロバイダーを選んでください。',
    ningunaSel: 'ネットワーク接続を少なくとも 1 つ選んでください。',
    accesoAConsulta: 'ドメインの DNS を調べる',
    accesoDesdeConsulta: 'パソコンの DNS サーバーを変える',
  },
  ficha: {
    nombre: 'Windows の最適化',
    descripcion:
      'プライバシー、パフォーマンス、サービスの元に戻せる設定。「元に戻す」に対応しています。',
  },
  fichaServidoresDns: {
    nombre: 'DNS サーバー',
    descripcion: 'パソコンの DNS を Cloudflare、Google、Quad9 に変える、または自動のまま。',
  },
};
