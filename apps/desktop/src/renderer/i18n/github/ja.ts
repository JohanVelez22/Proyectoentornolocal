/** Textos del repositorio y de GitHub (P5) en japonés; misma forma que es.ts. */
export const githubJa = {
  codigos: {
    'git.destino_invalido':
      '確認後にリモートリポジトリが変更されました。変更を取得する前に、もう一度確認してください。',
    'git.sin_seguir_pisados':
      '更新によって上書きされる未追跡ファイルがあります。変更を取得する前に、移動するか削除してください。何も変更していません。',
    'git.subir_fallo': 'プッシュできませんでした：{detalle}',
    'agente.ruta': 'プロジェクト内で使えないパスです: {ruta}',
    'agente.secreto': '「{ruta}」はキーを含むため、AI は読み書きしません。',
    'agente.grande': '「{ruta}」は大きすぎて AI で編集できません。',
    'agente.binario': '「{ruta}」は UTF-8 のテキストではないため、そのままにします。',
    'agente.no_existe': 'プロジェクトに「{ruta}」が見つかりません。',
    'agente.no_se_pudo_escribir':
      '「{ruta}」に書き込めませんでした。別のプログラムで開いていないか、権限があるか確認してください。',
    'agente.sesion_no_existe': 'その会話はもうありません。新しく始めてください。',
    'agente.cambio_fuera':
      '「{ruta}」は別の場所で変更されたため、上書きしませんでした。もう一度頼んでください。',
    'agente.peticion_vacia': '変更したい内容を書いてください。',
    'agente.ocupado': 'このプロジェクトではすでに変更を作業中です。完了を待つか停止してください。',
    'agente.proyecto_grande':
      'プロジェクトが大きすぎてコピーできません。サブスクではなく AI モデルを使ってください。',
    'agente.asistente_cuota':
      '{agente} によると、サブスクの利用枠を使い切りました。更新を待つか別のものを選んでください。',
    'agente.asistente_sesion':
      '{agente} はサインインが必要です。AI › エージェントで一度開いてサインインし、戻ってください。',
    'agente.asistente_fallo':
      '{agente} は完了できませんでした。AI › エージェントで正しく開くか確認し、もう一度お試しください。',
    'git.ruta_sin_cambios': 'このファイルには変更がなくなりました。一覧を更新してください。',
    'git.deshacer_sin_confirmar': '変更を元に戻す前に確認してください。',
    'git.deshacer_sin_commits':
      '戻る先のコミットがまだありません。先にコミットを保存してください。',
    'git.deshacer_fallo': '変更を元に戻せませんでした：{detalle}',
    'git.nada_que_recuperar': '復元する元に戻した変更はありません。',
    'git.recuperar_fallo':
      '元に戻したものを復元できませんでした（コピーは残っています）：{detalle}',
    'github.repo_invalido':
      'リポジトリを 所有者/名前 の形で入力するか、github.com のアドレスを貼り付けてください。',
    'github.limite': 'GitHub の利用制限に達しました。数分後にもう一度お試しください。',
    'github.repo_no_encontrado':
      'GitHub でそのリポジトリが見つかりません。名前と、アカウントに閲覧権限があるかを確認してください。',
    'github.sin_permiso': 'このリポジトリでは、あなたのアカウントにその操作が許可されていません。',
    'github.sin_respuesta':
      'GitHub から応答がありません。インターネット接続を確認して、もう一度お試しください。',
    'github.demasiados_repos':
      'フォローできる上限の {maximo} 件に達しています。先にどれかを解除してください。',
    'github.respuesta_invalida': '投稿する前に返信を入力してください（20,000 文字まで）。',
    'github.confirmar_respuesta': 'GitHub に返信を投稿することを確認してください。',
    'github.gh_no_instalado':
      'GitHub CLI（gh）がインストールされていません。先にインストールしてください。',
    'github.sesion_en_curso': 'GitHub へのサインインはすでに進行中です。',
    'github.sesion_fallo': 'GitHub へのサインインを完了できませんでした。もう一度お試しください。',
    'github.sesion_caducada':
      '承認される前にコードの有効期限が切れました。新しいコードを取得してください。',
    'github.sin_sesion': '先に GitHub にサインインしてください。',
    'github.cerrar_sesion_fallo': 'GitHub からサインアウトできませんでした。',
    'github.url_no_permitida': 'https://github.com のアドレスのみ開くことができます。',
    'github.hilo_invalido': 'GitHub の通知が無効です。',
    'github.marcar_fallo': 'GitHub で既読にできませんでした。',
    'github.nombre_invalido': 'リポジトリ名に使えるのは、英字、数字、「.」、「-」、「_」のみです。',
    'github.ya_tiene_remoto':
      'このプロジェクトにはすでにリモートリポジトリがあります。公開する必要はありません。',
    'github.dentro_de_otro_repo':
      'このフォルダーは別の git リポジトリの中にあります。上位のフォルダーから公開してください。',
    'github.remoto_no_vacio':
      'リポジトリ {nombre} はすでに存在し、空ではありません。何もアップロードしていません。別の名前を選んでください。',
    'github.publicar_bloqueado':
      '機密性のあるファイルまたはデータが {cantidad} 件見つかりました。何もアップロードしていません。',
    'github.demasiados_archivos':
      'ファイルが {maximo} 個を超えています。.gitignore を確認してください（node_modules や vendor が抜けていませんか？）。',
    'github.sin_archivos': 'アップロードするファイルを 1 つ以上選んでください。',
    'github.archivo_no_permitido':
      '選択したファイルのうち 1 つはアップロードできなくなりました。もう一度確認してください。',
    'github.sin_identidad':
      'git にコミットの署名者が設定されていません。git に名前とメールアドレスを設定してください（user.name と user.email）。',
    'github.confirmar_publico': 'コードを一般公開する前に、誰でも見られることを確認してください。',
    'github.publicar_fallo':
      'GitHub に公開できませんでした。接続を確認して、もう一度お試しください。強制的な操作は行っていません。',
    'github.publicar_en_curso': '公開はすでに進行中です。',
  },
  tipoAviso: 'GitHub のアクティビティ（PR、コメント、issue、レビュー）',
  ui: {
    conexion: {
      iniciarSesion: 'GitHub にサインイン',
      cerrarSesion: 'サインアウト',
      conectadoComo: (usuario: string) => `@${usuario} としてサインイン中`,
      preparando: 'サインインを準備しています…',
      codigoTitulo: 'GitHub でこのコードを入力してください',
      copiarYAbrir: 'コードをコピーして GitHub を開く',
      codigoCopiado: 'コードをコピーしました。GitHub のページに貼り付けてください。',
      codigoAyuda:
        'github.com/login/device が開きます。お好みの方法（パスワード、Google、パスキー、2 段階認証）でサインインし、コードを貼り付けてください。このウィンドウは自動的に更新されます。',
      vence: (hora: string) => `コードの有効期限は ${hora} です。`,
      esperando: 'GitHub での承認をお待ちしています…',
      permisos: (lista: string) =>
        `GitHub CLI が要求する権限：${lista}。token はシステムの資格情報ストアに保存され、WolfCore Dev がそれを見ることはありません。`,
      cancelado: 'サインインをキャンセルしました。',
      conectado: (usuario: string) => `完了：@${usuario} としてサインインしました。`,
      cerrarTitulo: 'GitHub からサインアウトしますか？',
      cerrarTexto:
        'GitHub CLI はこのコンピューターでのセッションを破棄します。いつでもまたサインインできます。',
      sesionCerrada: 'GitHub からサインアウトしました。',
      alternativaToken:
        'GitHub CLI を使いたくない場合は、token を保存できます（暗号化して保存されます）。',
    },
    repositorio: {
      boton: 'リポジトリを表示',
      titulo: (nombre: string) => `${nombre} のリポジトリ`,
      pestanaGrafo: 'ブランチと履歴',
      pestanaCambios: '変更',
      actualizar: '更新',
      cargando: 'リポジトリを読み込んでいます…',
      sinCommits: 'このリポジトリにはまだコミットがありません。',
      truncado: (n: number) => `最新の ${n} 件のコミットを表示しています。`,
      diagrama: 'ブランチ図',
      leyenda: {
        head: 'HEAD（現在の位置）',
        local: 'ローカルブランチ',
        remota: 'リモートブランチ',
        etiqueta: 'タグ',
        fusion: 'マージ',
      },
      ramasTitulo: 'ローカルブランチ',
      sigueA: (upstream: string) => `${upstream} を追跡`,
      sinUpstream: 'リモートブランチなし',
      porSubir: (n: number) => `プッシュ待ちのコミット ${n} 件`,
      porTraer: (n: number) => `取得待ちのコミット ${n} 件`,
      desaparecida: 'リモートブランチは存在しなくなりました',
      actual: '現在',
      ramasRemotasTitulo: 'リモートのみのブランチ',
      soloRemota: 'リモートのみ',
      commitDe: (autor: string, fecha: string) => `${autor} · ${fecha}`,
      sinCambios: '変更はありません。すべて保存されています。',
      zonas: {
        conflicto: '競合中',
        preparado: 'コミット用にステージ済み',
        sinPreparar: '未ステージ',
        sinSeguir: '未追跡（新規）',
      },
      estados: {
        A: '追加',
        M: '変更',
        D: '削除',
        R: '名前変更',
        C: 'コピー',
        T: '種類変更',
        '?': '新規',
        U: '競合中',
      },
      cambiosTruncados: (n: number) => `最初の ${n} 件のファイルを表示しています。`,
      elegirArchivo: 'ファイルを選ぶと、その変更を確認できます。',
      binario: 'バイナリファイルのため表示できません。',
      sensible: '認証情報を含むファイルのため、セキュリティ上、内容は表示しません。',
      diffTruncado: '変更が非常に長いため、先頭部分のみ表示しています。',
      renombradoDesde: (origen: string) => `変更前：${origen}`,
    },
    actualizar: {
      titulo: 'リポジトリから更新',
      comprobando: 'リモートリポジトリを確認しています…',
      alDia: (upstream: string) => `すでに最新です。${upstream} に新しい変更はありません。`,
      avance: (n: number, upstream: string) =>
        `${upstream} に新しいコミットが ${n} 件あります。ファストフォワードで取得し、お使いのファイルには触れません。`,
      yMas: (n: number) => `ほか ${n} 件`,
      divergida: (adelante: number, atras: number) =>
        `お使いのブランチとリモートのブランチでコミットが異なります（ローカル ${adelante} 件、リモート ${atras} 件）。マージしないと進めません。git で解決してください。何も変更していません。`,
      cambiosLocales: (n: number) =>
        `保存されていない変更があるファイルが ${n} 件あります。変更を取得する前に、保存（コミット）するか破棄してください。何も変更していません。`,
      sinUpstream:
        'このブランチはどのリモートブランチも追跡していないため、変更を取得する元がありません。',
      sinRama: 'リポジトリは単独のコミット上にあり（ブランチなし）、取得するものはありません。',
      traer: (n: number) => `コミット ${n} 件を取得`,
      nota: '強制的な操作は一切行いません。競合がない場合にのみ進めます。',
    },
    publicar: {
      sugerencia: 'このプロジェクトはまだ GitHub にありません。',
      boton: 'GitHub に公開',
      titulo: 'GitHub に公開',
      intro:
        'このプロジェクトで GitHub のリポジトリを作成します。アップロードの前に、パスワードや鍵などの機密データが含まれていないかを確認します。',
      conectarPrimero: '公開するには、先に GitHub アカウントを接続してください。',
      nombre: 'リポジトリ名',
      nombreAyuda: '英字、数字、「.」、「-」、「_」。',
      visibilidad: '公開範囲',
      privado: 'プライベート（推奨）',
      privadoAyuda: 'あなたと、招待した人だけが見られます。',
      publico: 'パブリック',
      publicoAyuda: 'インターネット上の誰でもコードを見られます。',
      publicoTitulo: 'コードを一般公開しますか？',
      publicoTexto:
        'インターネット上の誰でも、アップロードしたすべてのコードを見て、ダウンロードし、コピーできます。非公開のデータが含まれていないか確認してください。本当に公開してよろしいですか？',
      publicoSi: 'はい、公開する',
      publicoNo: 'プライベートのままにする',
      revisando: 'プロジェクトを確認しています…',
      revisar: 'もう一度確認',
      archivosTitulo: 'アップロードされるファイル',
      elegidos: (n: number, total: number) => `${total} 件中 ${n} 件を選択`,
      elegirTodo: 'すべて選択',
      quitarTodo: 'すべて解除',
      conHistorial:
        'このプロジェクトにはすでに履歴があります。コミットはそのままアップロードされます。履歴からファイルを取り除くには、公開前に git で行ってください。',
      hallazgosTitulo: '機密データが見つかりました。公開できません',
      hallazgosTexto:
        'これらのファイルのチェックを外す（またはプロジェクトから削除する）してから、もう一度確認してください：',
      hallazgosHistorial:
        'これらのファイルは git の履歴に含まれていました。すでに存在しなくても、アップロードされてしまいます。公開前に履歴から削除してください。',
      omitidosTitulo: '安全のためチェックを外しました',
      omitidosTexto:
        'これらのファイルには機密データが含まれているようなので、アップロードされません。チェックする前に内容をご確認ください。',
      motivos: {
        archivo_sensible: '認証情報または鍵を含むファイル',
        clave_privada: '秘密鍵',
        token: 'token または鍵の可能性',
        volcado_sql: 'データベースのダンプ',
        respaldo: 'バックアップ',
        historial: 'git の履歴に含まれていた',
      },
      detectores: {
        privada: '秘密鍵',
        github: 'GitHub の token',
        aws: 'AWS のキー',
        slack: 'Slack の token',
        stripe: 'Stripe のキー',
        anthropic: 'Anthropic のキー',
        openai: 'OpenAI のキー',
        google: 'Google のキー',
        gitlab: 'GitLab の token',
        npm: 'npm の token',
        huggingface: 'Hugging Face の token',
        telegram: 'Telegram の token',
        asignacion: '秘密の値',
        url: 'アドレス内のユーザー名とパスワード',
      } as Record<string, string>,
      linea: (n: number) => `${n} 行目`,
      gitignoreTitulo: '提案された .gitignore',
      gitignoreAyuda:
        'このプロジェクトには .gitignore がありません。これは提案された内容で、編集できます。機密情報、鍵、依存関係（node_modules、vendor）、バックアップは常に除外されます。',
      bloqueos: {
        tiene_remoto: 'このプロジェクトにはすでにリモートリポジトリがあります。',
        dentro_de_otro_repo:
          'このフォルダーは別の git リポジトリの中にあります。上位のフォルダーから公開してください。',
        cambios_locales: '保存されていない変更があります。公開する前にコミットしてください。',
        demasiados: (maximo: number) =>
          `ファイルが ${maximo} 個を超えています。.gitignore を確認してください（node_modules や vendor が抜けていませんか？）。`,
      },
      siguiente: '次へ',
      volver: '戻る',
      confirmarTitulo: '公開の確認',
      resumenRepo: (nombre: string, visibilidad: string) =>
        `リポジトリ：${nombre}（${visibilidad}）`,
      resumenArchivos: (n: number) => `${n} 件のファイルがアップロードされます：`,
      resumenPush: (rama: string) =>
        `ブランチ ${rama} を通常の push で送信します。強制的な操作は一切行いません。`,
      visibilidades: { privado: 'プライベート', publico: 'パブリック' },
      publicarAhora: '今すぐ公開',
      pasos: {
        revisar: 'ファイルを確認しています…',
        preparar: '最初のコミットを準備しています…',
        crear: 'GitHub にリポジトリを作成しています…',
        subir: 'ファイルをアップロードしています…',
      },
      hecho: 'GitHub に公開しました',
      hechoTexto: (url: string) => `プロジェクトは ${url} に公開されました。`,
      abrir: 'GitHub で開く',
    },
    avisos: {
      titulo: 'GitHub の通知',
      texto:
        'pull request、コメント、issue、レビューの最新情報を通知センターに表示します。読み取り専用で、GitHub CLI のセッションを使って数分ごとに GitHub を確認します。既定ではオフです。',
      activar: 'GitHub の通知を受け取る',
      ultima: (hora: string) => `最終確認：${hora}。`,
      cada: (n: number) => `${n} 分ごとに確認します。`,
      sinSesion:
        '通知を受け取るには、GitHub にサインインしてください（プロジェクト › プロジェクトを追加 › GitHub）。',
      fallo: 'GitHub を確認できませんでした。後でもう一度試します。',
      abrir: 'GitHub で開く',
      marcarLeido: 'GitHub で既読にする',
      marcado: 'GitHub で既読にしました。',
    },
  },
};
