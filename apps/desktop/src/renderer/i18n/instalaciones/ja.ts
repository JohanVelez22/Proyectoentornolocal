import type { TextosInstalaciones } from './es';

export const instalacionesJa: TextosInstalaciones = {
  codigos: {
    'herramientas.instalacion_cancelada':
      '管理者の許可がキャンセルされました。何もインストールされていません。',
    'ia.lmstudio_sin_cli':
      'LM Studio の lms ツールが見つかりません。LM Studio を一度開いてから、もう一度お試しください。',
    'ia.catalogo_sin_red':
      'オンラインのカタログを読み取れませんでした。アプリにあるカタログを引き続き使用します。',
    'ia.catalogo_invalido':
      'オンラインのカタログの応答が無効か大きすぎるため破棄しました。アプリにあるカタログを引き続き使用します。',
    'ia.lmstudio_descarga_fallo':
      'LM Studio がモデルをダウンロードできませんでした(コード {codigo})。',
    'ia.explorador_nombre': 'モデル名が無効です。',
    'ia.servidor_imagen':
      'ローカル画像サーバーに接続できませんでした。ComfyUI または Stable Diffusion WebUI が起動しているか確認して、もう一度お試しください。',
    'ia.respuesta_grande':
      'プロバイダーが返した画像が大きすぎます。小さいサイズか別のプロバイダーをお試しください。',
    'ia.imagen_no_generada': 'プロバイダーは画像を返しませんでした。',
    'ia.sin_modelo_imagen':
      'このプロバイダーには画像を生成するモデルがありません。別のものを選ぶか、画像に対応したモデルをインストールしてください。',
    'ia.lmstudio_servidor_fallo': 'LM Studio のサーバーを起動できませんでした（コード {codigo}）。',
    'ia.lmstudio_sin_app': 'このパソコンで LM Studio が見つかりませんでした。',
  },
  ui: {
    winget: {
      instalar: 'インストール',
      actualizar: '更新',
      seEjecutara: 'WolfCore Dev はこのコマンドをそのまま実行します:',
      confirmar: 'はい、インストールします',
      ejecutando: (s: number) =>
        `インストール中…（${s} 秒）。数分かかることがあります。WolfCore Dev を閉じないでください。`,
      hecho: 'インストールが完了しました。',
      yaEstaba: 'すでにインストール済みで最新です。',
      fallo: 'インストールが正常に終わりませんでした。詳細の通知を確認してください。',
      verSalida: 'インストーラーの出力を表示',
      sinWinget:
        'このコンピューターには winget（アプリ インストーラー）がありません。Microsoft Store からインストールしてください。',
      instalado: 'インストール済み',
      noInstalado: '未インストール',
      paginaOficial: '公式ページ',
    },
    progreso: {
      fases: {
        preparando: '準備中…',
        descargando: 'ダウンロード中…',
        verificando: 'ダウンロードを検証中…',
        instalando: 'インストール中…',
      },
      bytes: (hecho: string, total: string) => `${hecho} / ${total}`,
      porcentaje: (n: number) => `${n} %`,
      segundos: (s: number) => `${s} s`,
      etiqueta: 'インストールの進行状況',
      aviso: '数分かかることがあります。WolfCore Dev を閉じないでください。',
      desinstalar: {
        fases: {
          deteniendo: '停止中…',
          quitando: 'ファイルを削除中…',
          limpiando: '後片付け中…',
        },
        etiqueta: 'アンインストールの進行状況',
        aviso: '少し時間がかかることがあります。WolfCore Dev を閉じないでください。',
      },
    },
    pwsh: {
      titulo: 'PowerShell 7',
      intro:
        'PowerShell のモダンなバージョンです。Windows には Windows PowerShell 5.1 が付属しています。このページのいくつかの要素（CompletionPredictor など）には PowerShell 7 が必要です。',
      instalada: (v: string) => `インストール済み: ${v}`,
      instaladaSinVersion: 'インストール済み',
      noInstalada: '未インストール',
      ultima: (v: string) => `最新リリース: ${v}`,
      sinUltima: '最新バージョンを確認できませんでした（オフライン）。',
      desactualizada: '新しいバージョンがあります',
      alDia: '最新',
      instalar: 'PowerShell 7 をインストール',
      actualizar: 'PowerShell 7 を更新',
      viaWinget:
        'winget で、あなたのユーザーだけに、管理者の許可なしでインストールします。次のコマンドを実行します:',
      viaMsi:
        'このコンピューターには winget がありません。PowerShell 公式の MSI インストーラーを使います。手順は次のとおりです:',
      pasoDescargar: 'github.com/PowerShell/PowerShell のリリースから公式 MSI をダウンロードする。',
      pasoHuella:
        '同じリリースの hashes.sha256 ファイルで SHA-256 を確認する。ハッシュがなければ何もインストールしません。',
      pasoMsiexec:
        'msiexec /package <MSI> /quiet /norestart を管理者の許可で実行する（Windows が一度確認します）。',
      hecho: '完了しました。PowerShell 7 を使うには新しいターミナルを開いてください。',
      hechoMsi: (v: string) =>
        `PowerShell ${v} をインストールしました。使うには新しいターミナルを開いてください。`,
    },
    pasos: {
      titulo: '足りないものをすべてインストール',
      ayuda:
        'コマンドを確認してください。確定すると WolfCore Dev が管理者の許可なしで順番に実行し、それぞれの進み具合を表示します。',
      boton: (n: number) => `足りないものをインストール（${n}）`,
      nada: 'ここからインストールできる不足項目はありません。',
      confirmar: 'はい、コマンドを実行します',
      progreso: (i: number, n: number) => `手順 ${i} / ${n}`,
      estado: {
        pendiente: '待機中',
        enCurso: '実行中…',
        ok: '完了',
        fallo: '失敗',
      },
      terminado: (ok: number, n: number) => `完了: ${n} 件中 ${ok} 件をインストールしました。`,
    },
    filtro: {
      otroSistema: (sistema: string) =>
        `このコンピューターは ${sistema} ではありません。WolfCore Dev は開いているシステムにのみインストールします。${sistema} のコンピューターでは、上のガイドのコマンドを使ってください。`,
      linuxSinWsl:
        'このコンピューターから Linux にインストールするには WSL のディストリビューションが必要です。WSL ツールで作成してください。',
    },
    lmStudio: {
      instalarAyuda:
        'LM Studio はインストールされていません。winget（ElementLabs.LMStudio）で、あなたのユーザーだけにインストールします:',
      sinCli:
        'LM Studio はインストール済みですが、lms ツールがまだ作成されていません。ここから開くと、WolfCore Dev が自動で確認します。',
      iniciar: 'サーバーを起動',
      iniciarAyuda:
        'LM Studio のサーバーを 127.0.0.1:1234 でのみ起動します（他のコンピューターからは見えません）。実行されるのは:',
      iniciando: (s: number) => `サーバーを起動中…（${s} 秒）`,
      iniciado: 'LM Studio のサーバーを 127.0.0.1:1234 で起動しました。',
      abrir: 'LM Studio を開く',
      abriendo: 'LM Studio を開いています…',
      esperandoCli: (s: number) => `LM Studio の準備が終わるのを待っています…（${s} 秒）`,
      noAparecio:
        'LM Studio はまだ lms ツールを作成していません。読み込みが終わるまで待って、「再確認」を押してください。',
      abrirFallo: 'LM Studio を開けませんでした。',
      listo: '完了：lms ツールが使えるようになりました。',
    },
    agentes: {
      grupoCli: 'コンソール（CLI）',
      grupoCliAyuda:
        'ターミナルから使います。npm パッケージは WolfCore Dev の Node で、Antigravity CLI は winget でインストールします。',
      grupoGui: 'インターフェース付き（GUI）',
      grupoGuiAyuda:
        'デスクトップアプリです。ハッシュが検証される公式パッケージから winget でインストールします。',
      sinHermes:
        'Hermes Agent には winget のデスクトップアプリがなく、インストーラーはハッシュが公開されていないスクリプトです。WolfCore Dev は実行しません。公式ガイドに従ってください。',
    },
    locales: {
      puerto: 'ポート',
      guardarPuerto: 'ポートを保存',
      puertoGuardado: (p: number) => `ポート ${p} を保存しました。次回の起動時に使われます。`,
      autoIniciar: 'WolfCore Dev の起動時に開始',
      ayuda:
        '常に 127.0.0.1 のみ（他のコンピューターからは見えません）。ポートは 1024〜65535 で、空いている必要があります。',
    },
    omni: {
      instalar: 'OmniRoute をインストール',
      instalarAyuda:
        'WolfCore Dev の Node で専用フォルダーにインストールします（グローバルの npm には触れません）。その後、自動で確認します。',
      instalado: '確認しました: OmniRoute はインストール済みです。起動できます。',
    },
  },
};
