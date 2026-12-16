import type { TextosR11 } from './es';

/** Ronda del 11 de diciembre (ja). Misma forma que `es.ts`. */
export const r11Ja: TextosR11 = {
  pdf: {
    pistaEditar: 'ダブルクリック、Enter、または選択済みの場合はクリックで、テキストを編集します',
    editarTexto: 'テキストを編集',
    editarTextoAyuda: '選択したテキストやメモに入力します（ダブルクリックや Enter でも可能です）',
    cambiadoTitulo: 'PDF がエディターの外で変更されました',
    cambiadoTexto: (nombre: string) =>
      `ここで開いた後に、別のプログラムが ${nombre} を変更、移動、または削除しました。まだ何も保存されていません。今置き換えると、その変更は失われます。`,
    cambiadoOpciones:
      '最も安全なのは、作業内容をコピーとして保存することです。「再読み込み」は現在ディスクにある内容を読み込み、ここで編集した内容を破棄します。「それでも置き換える」は、現在ディスクにある内容のコピーを先に保存します。',
    cambiadoCopia: 'コピーとして保存…',
    cambiadoRecargar: '再読み込み',
    cambiadoReemplazar: 'それでも置き換える',
  },
  redes: {
    tipos: { wifi: 'Wi-Fi', ethernet: '有線', otro: 'その他のネットワーク' },
    recomendada: '推奨',
    sinSalida: 'インターネット接続なし',
    elegir:
      'このコンピューターは複数のネットワークに接続されています。スマートフォンも接続しているネットワークを選んでください。',
    consejo:
      'スマートフォンは、このコンピューターと同じ Wi-Fi ネットワークに接続してください（モバイルデータ通信やゲスト用ネットワークでは使えません）。VPN のアドレスは表示されません。スマートフォンからは届かないためです。',
  },
  disco: {
    progreso: (hechas: number, total: number) =>
      `${total} 件のカテゴリのうち ${hechas} 件を確認しました`,
    encontrado: (x: string) => `これまでに見つかったもの：${x}`,
    detenerYVer: '停止して見つかったものを表示',
    incompleto:
      '検索は完了していません。これまでに見つかったものを表示しています。「その他のクリーンアップ」ではすべてを確認します。',
  },
  sandbox: {
    intro:
      'Windows Sandbox は、お使いのコンピューター内で動く使い捨ての Windows です。インストーラー、スクリプト、怪しいファイルを試しても、閉じると中で起きたことはすべて消去されます。',
    comprobar: '再確認',
    comprobando: 'Windows Sandbox を確認しています…',
    estados: {
      disponible: '使用できます',
      'no-activada': '有効になっていません',
      'reinicio-pendiente': '再起動が必要です',
      'virtualizacion-apagada': '仮想化が無効です',
      'edicion-home': 'Windows Home には含まれません',
      'no-windows': 'Windows のみ',
    },
    motivos: {
      'no-windows': 'Windows Sandbox は Windows にのみ存在します。',
      'edicion-home':
        'Windows Sandbox は Windows Pro、Enterprise、Education にのみ搭載されています。お使いのコンピューターは Windows Home のため、ここで有効にすることはできません。',
      'no-activada':
        'Windows Sandbox はお使いの Windows に含まれていますが、機能が有効になっていません。「ツール」›「Windows Sandbox」から有効にできます。',
      'reinicio-pendiente':
        'Windows Sandbox はすでに有効です。使用するにはコンピューターの再起動が必要です。',
      'virtualizacion-apagada':
        'BIOS/UEFI でプロセッサの仮想化が無効になっています。Windows Sandbox にはこれが必要です。',
    },
    irActivar: 'ツールで有効にする',
    homeTitulo: 'Windows Home には Windows Sandbox が含まれません',
    homeTexto:
      'Microsoft は Windows Pro、Enterprise、Education にのみ搭載しています。Home には有効にできるものがありません。使用するには Windows Pro へ移行する必要があります。',
    verHomeAPro: '「Home から Pro へ」を見る',
    activarTitulo: 'Windows Sandbox を有効にする',
    activarIntro:
      'お使いの Windows には含まれていますが、無効になっています。WolfCore Dev は Windows 公式のツールである DISM で有効にします。Windows が管理者権限を一度求め、その後に再起動が必要です。',
    activar: 'Windows Sandbox を有効にする',
    activando: '機能を有効にしています（数分かかることがあります）…',
    dlgTitulo: 'Windows Sandbox を有効にしますか？',
    dlgOrden: '管理者権限で次のコマンドを実行します：',
    dlgEfecto:
      '「Windows サンドボックス」機能を有効にするだけで、他は何も変更しません。使用するにはコンピューターの再起動が必要ですが、再起動が自動で行われることはありません。',
    dlgEntiendo: 'Windows が管理者権限を求めることを理解しました',
    dlgBoton: '有効にする',
    resActivado:
      'Windows Sandbox を有効にしました。使い始めるにはコンピューターを再起動してください。',
    resCancelado: '管理者権限の要求が取り消されました。何も変更されていません。',
    resTiempo: '管理者権限の要求に時間内の応答がありませんでした。何も変更されていません。',
    resFallo: 'Windows は機能を有効にできませんでした。下の手順に何が起きたかが表示されます。',
    reinicioTitulo: 'コンピューターの再起動',
    reinicioTexto:
      'Windows Sandbox のインストールは再起動時に完了します。先に作業内容を保存してください。その後ここに戻ると、自動で検出されます。',
    reiniciarAhora: '今すぐ再起動…',
    masTarde: '後で再起動',
    recordatorio: '再起動したら、このツールに戻ってください。Windows Sandbox が使用できます。',
    programado: 'コンピューターは 1 分後に再起動します。',
    horaReinicio: '再起動の時刻：',
    cancelarReinicio: '再起動を取り消す',
    reinicioCancelado: '再起動を取り消しました。',
    dlgReinicioTitulo: '今すぐコンピューターを再起動しますか？',
    dlgReinicioTexto:
      'コンピューターは 60 秒後に再起動します。作業内容を保存してください。再起動前であれば、ここから取り消せます。',
    dlgReinicioBoton: '60 秒後に再起動',
    virtTexto:
      'コンピューターの BIOS/UEFI で仮想化（通常は Intel VT-x、AMD-V、SVM と表示されます）を有効にしてから、再確認してください。',
    usarTitulo: '何を開きますか？',
    vacio: '空の Windows',
    vacioAyuda: 'お使いのフォルダーなしで、ゼロからダウンロードして試す場合に使います。',
    conCarpeta: 'お使いのフォルダーを使う',
    conCarpetaAyuda: 'フォルダーは Sandbox 内に表示されます。既定では読み取り専用です。',
    elegirCarpeta: 'フォルダーを選択…',
    cambiarCarpeta: '変更…',
    escritura: 'Sandbox によるフォルダーの変更を許可する',
    avisoEscritura:
      '書き込みを許可すると、内部で実行したものがお使いのコンピューター上のそのフォルダーのファイルを変更または削除できます。必要な場合を除き、読み取り専用のままにしてください。',
    dondeEsta:
      '内部では、フォルダーはデスクトップに「Carpeta」という名前（Sandbox 内のフォルダー名）で表示されます。',
    abrir: 'Windows Sandbox を開く',
    faltaCarpeta: '先にフォルダーを選択してください。',
    confirmarVacio: 'お使いのフォルダーなしで、使い捨ての Windows を開きます。',
    confirmarCarpeta: (carpeta: string) =>
      `フォルダー「${carpeta}」を読み取り専用にして、使い捨ての Windows を開きます。`,
    confirmarCarpetaEscritura: (carpeta: string) =>
      `フォルダー「${carpeta}」を書き込み可能にして、使い捨ての Windows を開きます。内部で実行したものがフォルダーを変更できます。`,
  },
  chat: {
    irAlFinal: '末尾へ移動',
    irAlFinalNuevos: (n: number) => `末尾へ移動：新しいメッセージ ${n} 件`,
  },
};
