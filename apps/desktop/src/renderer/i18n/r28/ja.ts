import type { TextosR28 } from './es';

export const r28Ja: TextosR28 = {
  wireguard: {
    titulo: 'WireGuard（VPN）',
    intro:
      'WireGuard トンネルを作成またはインポートし、Windows サービスとして有効化します。サーバーやプライベートネットワークに暗号化して接続するために使います。',
    privadaNunca:
      '秘密鍵はお使いのコンピューターで生成され、外に出ることはありません。表示もこの画面への送信も行いません。',
    guiaTitulo: 'ここでの WireGuard の仕組み',
    guia1:
      'WireGuard は最新の VPN です。暗号化トンネルを通じて、お使いのコンピューターを別の端点（サーバーやネットワーク）に接続します。',
    guia2:
      'トンネルを「作成」すると、WolfCore Dev がコンピューター上で鍵ペアを生成します。秘密鍵は保護して保存され、表示されません。公開鍵をコピーしてサーバーに渡してください。',
    guia3:
      '`.conf` を「インポート」すると、整えたコピーを保存します。ファイルにシステムコマンド（PostUp/PreUp/PostDown/PreDown）が含まれる場合は表示しますが、安全のため実行しません。',
    guia4:
      'トンネルを「有効化」すると Windows サービスとして登録され、管理者の許可が必要です。先に名前と接続先（Endpoint）を確認します。',
    guia5:
      'WireGuard 本体がコンピューターにインストールされている必要があります（公式サイトから）。WolfCore Dev は使用前に署名を確認します。',
    necesitaInstalar: 'トンネルを有効化するには、コンピューターに WireGuard 本体が必要です。',
    enlaceDescarga: 'WireGuard をダウンロード（公式サイト）',
    instalarVerificado: 'WireGuard をインストール（検証済み）',
    instaladoOk: 'WireGuard をインストールしました。',
    errorInstalar: 'WireGuard をインストールできませんでした。',
    yaInstalado: 'WireGuard はこの端末に既にインストールされています。',
    instalarNota:
      'WolfCore Dev は固定した公式版（1.1.1）をダウンロードし、ハッシュと署名を確認してから、管理者許可一回でインストールします。',

    tusTuneles: 'あなたのトンネル',
    sinTuneles: 'まだトンネルがありません。作成するか、`.conf` ファイルをインポートしてください。',
    estadoActivo: '有効',
    estadoInactivo: '無効',
    estadoAusente: '未インストール',
    activar: '有効化',
    desactivar: '無効化',
    verDetalle: '詳細を見る',

    crearTitulo: 'トンネルを作成',
    importarTitulo: '.conf をインポート',

    nombre: 'トンネル名',
    nombreEjemplo: '自宅、オフィス…',
    nombreAyuda: '英数字と「-」「_」「.」（最大 32）。Windows サービスの名前になります。',
    direcciones: 'アドレス（Address）',
    direccionesAyuda: 'VPN 内の IP（例：10.0.0.2/32）。複数はカンマで区切ります。',
    dns: 'DNS（任意）',
    dnsAyuda: 'VPN の DNS サーバー（例：1.1.1.1）。複数はカンマで区切ります。',
    listenPort: '受信ポート（任意）',
    peerTitulo: 'ピア（Peer）',
    clavePublicaPeer: 'サーバーの公開鍵',
    endpoint: 'Endpoint（ホスト:ポート）',
    endpointAyuda: 'サーバーの公開アドレス（例：vpn.example.com:51820）。',
    allowedIPs: '許可する IP（AllowedIPs）',
    allowedIpsAyuda: 'VPN を通す通信。0.0.0.0/0, ::/0 ですべてを送ります。',
    presharedKey: '事前共有鍵（任意）',
    crear: 'トンネルを作成',
    creado: 'トンネルを作成しました。接続を完了するには、この公開鍵をサーバーに渡してください：',
    copiarPublica: '公開鍵をコピー',
    privadaGuardada:
      '秘密鍵はコンピューター上に保護して保存されました。表示されることはありません。',
    listo: '完了',

    pegar: '`.conf` ファイルの内容をここに貼り付けてください',
    revisar: '確認',
    revisionTitulo: '次の内容がインポートされます：',
    comandosAviso:
      'ファイルにシステムコマンド（PostUp/PreUp/PostDown/PreDown）が含まれています。安全のため実行されません：',
    importarGuardar: 'インポートして保存',
    importado: 'トンネルをインポートしました。',

    detalleTitulo: 'トンネルの詳細',
    clavePublica: '公開鍵',
    clavePrivada: '秘密鍵（非表示）',

    borrarConfirma:
      '保存したトンネルを削除します。すでに有効なトンネルは無効化されません。必要なら先に無効化してください。',

    activarTitulo: 'トンネルを有効化',
    activarTexto: (nombre: string, endpoint: string): string =>
      `「${nombre}」を有効化し、${endpoint} に接続します。Windows が管理者の許可を求めます。`,
    activarSinEndpoint: (nombre: string): string =>
      `「${nombre}」を有効化します。Windows が管理者の許可を求めます。`,
    activarOk: '有効化',
    activado: 'トンネルを有効化しました。',
    desactivado: 'トンネルを無効化しました。',
    errorActivar: 'トンネルを有効化できませんでした。',
    errorDesactivar: 'トンネルを無効化できませんでした。',
    noCopiado: 'コピーできませんでした。',
  },
  codigos: {
    'archivos.ruta_invalida': 'That path is not valid.',
    'archivos.nombre_invalido':
      'That name is not valid: do not use folder separators or special characters.',
    'archivos.no_existe': 'That is no longer here: read the folder again.',
    'archivos.no_carpeta': 'That is not a folder.',
    'archivos.sin_permiso': 'You do not have permission for that.',
    'archivos.disco_lleno': 'There is no space left on the disk.',
    'archivos.fallo': 'The file operation could not be completed.',
    'archivos.ya_existe': 'There is already something named «{nombre}».',
    'archivos.sin_confirmar': 'The deletion needs to be confirmed.',
    'archivos.no_borrado': 'It could not be sent to the Recycle Bin.',
    'red.ruta_invalida': 'That network path is not valid.',
    'red.nombre_invalido': 'That name is not valid.',
    'red.sin_acceso':
      'Windows does not have access to that share yet. Use «Connect with Windows» to sign in.',
    'red.no_encontrado': 'That network share was not found.',
    'red.no_carpeta': 'That is not a folder.',
    'red.fallo': 'The network share could not be read.',
    'red.ya_existe': 'There is already something named «{nombre}».',
    'red.no_agregado': 'That network share isn’t on the list. Add it first.',
    'wireguard.ya_existe': 'There is already a tunnel named «{nombre}».',
    'wireguard.sin_confirmacion': 'The action needs to be confirmed.',
    'wireguard.no_borrado': 'The tunnel could not be sent to the Recycle Bin.',
    'wireguard.arch_no_soportada': 'この端末のアーキテクチャ向けのインストーラーがありません。',
    'wireguard.descarga_fallida': 'WireGuard のインストーラーをダウンロードできませんでした。',
    'wireguard.instalador_sha':
      'ダウンロードしたインストーラーが固定ハッシュと一致しません。インストールしていません。',
    'wireguard.instalador_firma': 'インストーラーの署名が無効です。インストールしていません。',
    'optimizar.ajuste_desconocido': 'その最適化設定は認識されません。',
  },
  ficha: {
    nombre: 'WireGuard（VPN）',
    descripcion: 'WireGuard トンネルを作成・インポートし、Windows サービスとして有効化します。',
  },
};
