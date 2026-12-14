import type { TextosExportarProyecto } from './es';

export const exportarProyectoJa: TextosExportarProyecto = {
  codigos: {
    'portable.destino_invalido': 'ダイアログで .wolfcore ファイルの保存先を選択してください。',
    'portable.sin_carpeta': 'プロジェクトのフォルダーが見つかりません。',
    'portable.clave_requerida':
      'パスワードが必要です。.env と暗号化されたデータベースは、パスワードがなければ持ち出せず、開くこともできません。',
    'portable.clave_incorrecta':
      'このファイルのパスワードと一致しません。このコンピューターには何も変更を加えていません。',
    'portable.no_existe': '選択した場所にファイルが見つかりません。',
    'portable.danado':
      'このファイルは有効な WolfCore Dev のプロジェクトではないか、破損しています。何も変更していません。',
    'portable.version_no_soportada':
      'このファイルは、より新しいバージョンの WolfCore Dev（形式 {version}）で作成されています。インポートするにはアプリケーションを更新してください。',
    'portable.demasiado_grande': 'プロジェクトが許容される最大サイズ（{maximo}）を超えています。',
    'portable.demasiados_archivos': 'プロジェクトのファイル数が多すぎます（最大 {maximo} 件）。',
    'portable.sin_confirmar': 'インポートの確認が済んでいません。',
    'portable.dominio_ocupado':
      'ドメイン {dominio} はすでに別のプロジェクトで使用されています。別のドメインを選択してください。',
    'portable.origen_invalido': 'このファイルでは、その方法でファイルを取得することはできません。',
    'portable.carpeta_invalida':
      'このフォルダーは使用できません。システムフォルダー以外を選び、名前にスラッシュや末尾のピリオドを含めないでください。',
    'portable.carpeta_en_uso': 'このフォルダーはすでに別のプロジェクトのものです。',
    'portable.carpeta_no_vacia':
      '保存先のフォルダーはすでに存在し、空ではありません。別の名前または別のフォルダーを選択してください。',
    'portable.sin_puerto': 'プロジェクトにはポートが必要ですが、ファイルに含まれていません。',
    'portable.base_invalida': 'データベース名が正しくありません。',
    'portable.base_existe':
      '{nombre} という名前のデータベースがすでに存在します。上書きを避けるため、別の名前を入力してください。',
    'portable.en_curso': 'プロジェクトのエクスポートまたはインポートがすでに実行中です。',
  },
  ui: {
    menu: 'プロジェクトをエクスポート…',
    exportar: {
      titulo: (nombre: string) => `「${nombre}」をエクスポート`,
      intro:
        '1 つの .wolfcore ファイルとして保存します。WolfCore Dev がインストールされた別のコンピューターで、このプロジェクトを開けます。',
      siempre: '常に含まれるもの',
      siempreTexto:
        '名前、ドメイン、拡張子、種類とフレームワーク、PHP と Node のバージョンおよび PHP 拡張機能、Web サーバー、公開フォルダー、サイトのオプション（HTTPS、サブドメイン、Xdebug、専用の php.ini）、データベースのエンジンとバージョン。',
      nunca: 'WolfCore Dev のキー、トークン、各サービスのパスワードは、決して含まれません。',
      opcional: '追加で含める内容を選択してください',
      base: 'データベースのダンプ',
      baseDetalle: (nombre: string, tamano: string) => `データベース ${nombre}（${tamano}）。`,
      baseApagada:
        'データベースが、起動中の WolfCore Dev のサーバー上にありません。含めるには、サーバーを起動してください。',
      sinBase: 'このプロジェクトには関連付けられたデータベースがありません。',
      archivos: 'プロジェクトのファイル',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `${total} 件のファイル（${tamano}）。${fuera} 件は対象外です：vendor、node_modules、キャッシュ、ログ、機密情報を含むファイル。`,
      gitConRepositorio:
        'Git のリモートがないため、.git フォルダーをファイルと一緒に持ち出します。',
      gitSinRepositorio: (remoto: string, rama: string) =>
        `.git フォルダーは持ち出しません。リモートのアドレス（${remoto}）とブランチ（${rama}）を保存します。`,
      env: 'パスワードで暗号化した .env ファイル',
      envAviso:
        '.env にはパスワードやキーが含まれている場合があります。ここで入力したパスワードで暗号化した場合にのみ書き出され、ファイルを受け取る方にもそのパスワードが必要です。',
      envSinMarcar: {
        archivo: 'チェックしない場合は、テンプレートの .env.example をエクスポートします。',
        claves: 'チェックしない場合は、値を含まない変数名のみをエクスポートします。',
        ninguno: 'このプロジェクトには .env がありません。',
      },
      clave: 'パスワード',
      claveOpcional: 'パスワード（任意）',
      claveRepetir: 'パスワードを再入力',
      claveAyuda:
        '10 文字以上で入力してください。パスワードはどこにも保存されません。忘れると、暗号化した内容は復元できません。',
      claveBase: 'パスワードを設定すると、データベースのダンプも暗号化して書き出されます。',
      claveCorta: 'パスワードは 10 文字以上にしてください。',
      claveDistinta: '2 つのパスワードが一致しません。',
      vista: 'プレビュー',
      calculando: '計算中…',
      tamano: (tamano: string) => `おおよそのサイズ：圧縮前で ${tamano}。`,
      entra: {
        datos: 'プロジェクトのデータと設定',
        base: 'データベースのダンプ',
        baseCifrada: 'データベースのダンプ（暗号化）',
        archivos: (total: number) => `プロジェクトのファイル ${total} 件`,
        repositorio: '.git フォルダー',
        envCifrado: '暗号化した .env',
        envEjemplo: '.env のテンプレート（機密情報なし）',
      },
      exportarBoton: 'エクスポート…',
      exportando: 'エクスポート中…',
      fases: {
        archivos: 'ファイルを収集しています…',
        base: 'データベースをダンプしています…',
        empaquetar: 'ファイルを作成しています…',
      },
      hecho: (archivo: string, tamano: string) =>
        `プロジェクトを ${archivo} にエクスポートしました（${tamano}）。`,
      avisos: {
        base_no_incluida: 'データベースは含まれていません。利用できませんでした。',
        base_fallo:
          'データベースをダンプできませんでした。データベースなしでファイルを作成しました。',
        env_no_incluido: '.env は含まれていません。プロジェクトに .env がありません。',
      },
    },
    importar: {
      boton: 'WolfCore プロジェクトをインポート…',
      titulo: 'WolfCore プロジェクトのインポート',
      soltar: 'インポートする .wolfcore ファイルをここにドロップしてください',
      pasos: {
        archivo: 'ファイル',
        archivos: 'ファイル群',
        dominio: 'ドメイン',
        requisitos: '必要条件',
        opciones: 'オプション',
        resumen: '概要',
      },
      archivo: {
        texto:
          '別のコンピューターでエクスポートした .wolfcore ファイルを選択してください。何かを変更する前にファイル全体を確認し、含まれているものを実行することは決してありません。',
        elegir: 'ファイルを選択…',
        cambiar: '別のファイルを選択',
        ninguno: 'ファイルが選択されていません。',
        leyendo: 'ファイルを読み込んで確認しています…',
        origen: (fecha: string, version: string) =>
          `${fecha} に WolfCore Dev ${version} でエクスポートされました。`,
        ignoradas: (n: number) => `プロジェクトに属さない ${n} 件のエントリは無視されます。`,
        trae: '含まれているもの',
        proyecto: (nombre: string, tipo: string) => `プロジェクト ${nombre}（${tipo}）`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `データベース ${nombre}（${motor}）`,
        baseSinVolcado: 'ダンプなし',
        baseCifrada: '暗号化されたダンプ',
        baseEnClaro: 'ダンプあり',
        archivos: (total: number, tamano: string) => `${total} 件のファイル（${tamano}）`,
        sinArchivos: 'プロジェクトのファイルは含まれていません。',
        remoto: (remoto: string) => `Git のリモート：${remoto}`,
        env: {
          cifrado: 'パスワードで暗号化された .env',
          ejemplo: '.env のテンプレート（機密情報なし）',
          ninguno: '.env なし',
        },
      },
      archivos: {
        titulo: 'プロジェクトのファイルはどこから取得しますか？',
        origenes: {
          paquete: 'ファイルから展開する',
          clonar: '保存されている Git のリモートからクローンする',
          carpeta: 'このコンピューターのフォルダーにすでにある',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto}（ブランチ ${rama}）`,
        carpetaPadre: 'プロジェクトを作成するフォルダー',
        carpetaExistente: 'プロジェクトのフォルダー',
        elegirCarpeta: 'フォルダーを選択…',
        sinCarpeta: 'フォルダーが選択されていません。',
        nombre: '新しいフォルダーの名前',
        nombreInvalido:
          'スラッシュとコロンを含まず、末尾がピリオドではないフォルダー名を入力してください。',
        destino: (ruta: string) => `${ruta} を作成します。`,
        noSeToca:
          'そのフォルダーにすでにあるファイルを削除したり上書きしたりすることはありません。',
      },
      dominio: {
        titulo: 'このコンピューターでのドメイン',
        nombre: '名前',
        ocupado: (original: string) =>
          `${original} はこのコンピューターの別のプロジェクトですでに使用されているため、別の名前を提案しています。`,
        resultado: (dominio: string) => `プロジェクトは ${dominio} で開きます。`,
        invalido: '英字、数字、ハイフンで構成された名前を入力してください。',
        faltaConfirmar: 'その拡張子を確認するには、チェックボックスをオンにしてください。',
      },
      requisitos: {
        texto:
          'このコンピューターでプロジェクトに必要なものです。不足しているものは今すぐインストールするか、このまま進めて後で「サービス」からインストールできます。',
        seguirSin:
          'インストールされていないものがあります。プロジェクトは作成されますが、インストールするまで開けません。',
      },
      opciones: {
        titulo: 'インポート時の動作',
        base: 'データベースを復元する',
        baseNombre: 'このコンピューターでのデータベース名',
        baseNoSePisa: 'すでに存在するデータベースを上書きすることは決してありません。',
        baseNombreInvalido:
          '英字、数字、ハイフン、アンダースコアのみ使用できます（最大 64 文字）。',
        env: 'ファイルの .env を使用する',
        envAjuste:
          '.env はこのコンピューターに合わせて調整されます（サイトのアドレス、データベースのサーバーとポート）。すでに存在する場合は、事前にコピーを作成します。',
        envEjemplo:
          'ファイルの .env を使用しない場合はテンプレートが使われるため、値をご自身で入力する必要があります。',
        clave: 'ファイルのパスワード',
        claveAyuda:
          'エクスポート時に入力したパスワードです。.env と暗号化されたデータベースに必要です。',
        composer: 'composer install を実行する',
        npm: 'npm install を実行する',
        sinScripts:
          'セキュリティのため、プロジェクトのスクリプトは実行せずにインストールします。コードを確認し、信頼できる場合はご自身で実行してください。',
        confirmar:
          'ファイルの内容に基づいて、このコンピューターにプロジェクトが作成されることを理解しました。',
        importarBoton: 'プロジェクトをインポート',
        faltaClave:
          'ファイルのパスワードを入力するか、.env とデータベースのチェックを外してください。',
        faltaConfirmar: '確認のチェックボックスをオンにしてください。',
      },
      progreso: {
        titulo: 'プロジェクトをインポートしています…',
        noCierre: '完了するまで WolfCore Dev を閉じないでください。',
        fases: {
          validar: 'ファイルを確認しています…',
          archivos: 'ファイルを準備しています…',
          env: '.env を準備しています…',
          sitio: 'サイトを作成しています…',
          base: 'データベースを復元しています…',
          dependencias: '依存関係をインストールしています…',
        },
      },
      resumen: {
        listo: (dominio: string) => `プロジェクトを ${dominio} にインポートしました。`,
        parcial: 'インポートは完了しましたが、確認が必要な項目があります。',
        sinSitio: 'ファイルはフォルダーに保存されましたが、サイトを作成できませんでした。',
        carpeta: (ruta: string) => `フォルダー：${ruta}`,
        copiaEnv: (ruta: string) => `以前の .env のコピー：${ruta}`,
        hecho: '完了した項目',
        falta: '残っている項目',
        nadaPendiente: '残っている項目はありません。',
        pasos: {
          archivos: 'プロジェクトのファイル',
          env: '.env ファイル',
          sitio: 'サイトとドメイン',
          base: 'データベース',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: '完了', omitido: '未実行', fallo: '失敗' },
        motivos: {
          no_pedido: '指定されていません',
          no_viene: 'ファイルに含まれていません',
          sin_servidor: 'そのエンジンのサーバーがインストールされていません',
          base_existe: '同じ名前のデータベースがすでに存在したため、変更していません',
          sin_sitio: 'サイトが作成されませんでした',
          sin_env: 'プロジェクトに .env がありません',
          ya_habia_env: 'フォルダーにすでに .env があったため、そのまま残しました',
          sin_composer_json: 'composer.json がありません',
          sin_package_json: 'package.json がありません',
          error: 'エラーが発生しました',
        },
        pendientes: {
          confiar:
            'このプロジェクトは別のコンピューターから届いたもので、信頼されていません。コードを確認したうえで信頼済みにすると、コマンドとプロセスを使用できます。',
          subdominios:
            'サブドメインは作成されていません。「プロジェクトを編集」で追加してください。',
          extensiones_php: (lista: string) =>
            `プロジェクトが使用していた次の PHP 拡張機能を有効にしてください：${lista}。`,
          php_ini:
            'セキュリティのため、ファイルの php.ini の一部の設定は適用されませんでした。「プロジェクトを編集」で確認してください。',
          xdebug:
            'Xdebug は無効の状態で取り込まれました。必要な場合は「プロジェクトを編集」で有効にしてください。',
          apache:
            'このプロジェクトは Apache を使用していましたが、インストールされていないため Nginx で作成しました。',
          env_revisar: '.env の値を入力してください。テンプレートから作成されています。',
          wp_config: 'wp-config.php のデータベース情報を確認してください。',
          dependencias: 'プロジェクトの依存関係（Composer または npm）をインストールしてください。',
          sin_scripts:
            '依存関係はスクリプトを実行せずにインストールされました。プロジェクトを信頼できる場合は、ご自身で実行してください。',
          usuario_bd:
            'データベース専用のユーザーを作成できませんでした。.env には以前のユーザーが残っています。',
          repositorio_sin_remoto:
            'Git リポジトリはリモートとフックなしで取り込まれました。必要な場合はリモートを設定してください。',
        },
        abrir: 'サイトを開く',
      },
      siguiente: '次へ',
      atras: '戻る',
    },
  },
};
