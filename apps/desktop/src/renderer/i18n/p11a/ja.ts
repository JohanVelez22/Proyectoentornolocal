import type { TextosP11a } from './es';

/** P11a (ja). Misma forma que `es.ts`. */
export const p11aJa: TextosP11a = {
  buscar: {
    abrirUbicacion: '場所を開く',
    mas: 'その他の操作',
    copiarRuta: 'パスをコピー',
    rutaCopiada: 'パスをコピーしました',
    abrirTerminal: 'ここでターミナルを開く',
    comprimir: '圧縮…',
    descomprimir: '展開…',
    atajos:
      '↑ ↓ で移動、Enter でファイルをエディターで開くかフォルダーをエクスプローラーに表示、Esc でキャンセルまたはテキストに戻ります。',
    filtrosActivos:
      'フィルターが有効です（対象ファイルまたは追加の除外）。探しているものが除外されている可能性があります。',
    buscarSinFiltros: 'フィルターなしで検索',
  },
  comprimir: {
    titulo: 'ファイルとフォルダーを圧縮',
    ayuda:
      'アーカイブは常に新しいファイルとして作成されます。既存のファイルは上書きされず、リンクはたどりません。',
    pasos: {
      origen: '圧縮するもの',
      opciones: 'オプション',
      crear: '作成',
    },
    zona: 'ここにファイルまたはフォルダーをドロップ',
    faltaOrigen: 'ファイルまたはフォルダーを 1 つ以上追加してください。',
    formato: '形式',
    noDisponible: 'このコンピューターでは利用できません',
    nivel: '圧縮レベル',
    niveles: {
      sin: '無圧縮（格納のみ）',
      rapido: '高速',
      normal: '標準',
      maximo: '最高（低速）',
    },
    contrasena: 'パスワード（任意）',
    repetir: 'パスワードを再入力',
    noCoinciden: 'パスワードが一致しません。',
    contrasenaAyuda:
      'AES-256 で暗号化します。パスワードはどこにも保存されません。忘れると内容を復元できません。ファイル名は見える状態のままです。',
    contrasenaSoloZip: 'パスワードは ZIP でのみ使用できます。',
    partes: '分割',
    sinDividir: '分割しない',
    personalizado: 'その他のサイズ…',
    tamParte: '各パートのサイズ (MB)',
    partesAyuda:
      '.001、.002… というファイルが作成されます。開くときは「展開」でいずれか 1 つを選ぶと、自動的に結合されます。',
    excluir: '除外（任意）',
    excluirAyuda: '名前またはパターンをコンマで区切ります。例: node_modules, *.log',
    atras: '戻る',
    siguiente: '次へ',
    crear: '圧縮…',
    comprimiendo: '圧縮中…',
    cancelar: 'キャンセル',
    resumenElementos: '項目',
    resumenContrasena: 'パスワード',
    si: 'あり (AES-256)',
    no: 'なし',
    progreso: '{hechos} / {total} ファイル · {bytes} / {totalBytes}',
    dividiendo: '分割中…',
    listo: 'アーカイブを作成しました: {archivo}',
    listoPartes: '{n} 個に分割して作成しました。最初のファイル: {archivo}',
    excluidos: 'パターンにより除外: {n} 件。',
    cancelado: 'キャンセルしました。ファイルは作成されていません。',
    abrirCarpeta: 'フォルダーを開く',
    otro: '別のものを圧縮',
  },
  ayuda: {
    errorTitulo: '完了できませんでした',
    pedir: 'Zen-Pas に助けを求める',
    pregunta:
      'WolfCore Dev の「{herramienta}」で次のエラーが出ました:「{error}」。これは何を意味し、どうすれば解決できますか?',
  },
  descomprimir: {
    ayuda:
      'アーカイブを選ぶか、ここにドロップしてください。展開の前に内容を確認し、取り出す項目にチェックを付け、破損がないかテストできます。展開先フォルダーの外には何も書き込みません。',
    formatos:
      'ZIP（パスワード付きも可）、7z、RAR、tar、tar.gz、tar.bz2、tar.xz、tar.zst と、分割アーカイブ（.001、.002…）を開けます。パスワード付きの 7z と RAR はここでは開けません。',
    pasos: {
      archivo: 'アーカイブ',
      contenido: '内容とオプション',
      extraer: '展開',
    },
    cifradas:
      'パスワードで保護された項目があります。展開またはテストするにはパスワードを入力してください。',
    contrasena: 'パスワード',
    faltaContrasena: 'アーカイブのパスワードを入力してください。',
    conCandado: 'パスワード付き',
    soloMarcado: 'チェックした項目だけ展開',
    marcados: 'チェック済み: {n}',
    marcarTodo: 'すべてチェック',
    desmarcarTodo: 'チェックを外す',
    faltaSeleccion: '項目を 1 つ以上チェックしてください。',
    colMarca: '展開',
    probar: 'テスト',
    probando: 'テスト中…',
    pruebaOk: 'エラーなし: {archivos} を確認しました ({bytes})。',
    pruebaMal: 'アーカイブが破損しています。エラーのある項目: {n} 件。',
    pruebaCancelada: 'テストをキャンセルしました。',
    conflictos: 'ファイルが既に存在する場合',
    politica: {
      preguntar: '上書き前に確認する',
      sobrescribir: '上書きする',
      renombrar: '両方残す（新しい方の名前を変更）',
      omitir: '既存のものはスキップ',
    },
    renombrados: '上書きを避けるため名前を変更: {n} 件。',
    saltados: '既に存在するためスキップ: {n} 件。',
    abrirCarpeta: 'フォルダーを開く',
    nombresTar:
      '7z、RAR、tar では、この一覧でアクセント付き文字などが正しく表示されないことがあります。展開後の名前は正しくなります。',
  },
  origen: {
    sinMarca:
      'このファイルにはインターネットからダウンロードされたことを示すマークが付いていましたが、展開先のフォルダーはそのマークに対応していません（FAT、exFAT、ネットワーク ドライブなど）。{n} 件のファイルにはマークが付かず、開くときに Windows は警告しません。開いたり実行したりする前に確認してください。',
  },
  errores: {
    'herramientas.descomprimir_contrasena': 'パスワードが正しくありません。',
    'herramientas.descomprimir_falta_contrasena':
      'アーカイブはパスワードで保護されています。続行するにはパスワードを入力してください。',
    'herramientas.descomprimir_partes': 'アーカイブの一部が見つかりません: {nombre}。',
    'herramientas.descomprimir_seleccion': '展開する項目がチェックされていません。',
    'herramientas.comprimir_formato':
      'このコンピューターでは {formato} アーカイブを作成できません。',
    'herramientas.comprimir_sin_confirmar': '圧縮が確認されていません。',
    'herramientas.comprimir_invalido': '圧縮オプションに無効なものがあります。',
    'herramientas.comprimir_contrasena_formato': 'パスワードは ZIP でのみ使用できます。',
    'herramientas.comprimir_partes':
      '{maximo} 個を超えるパートになります。より大きいパートサイズを選んでください。',
    'herramientas.comprimir_fallo': 'アーカイブを作成できませんでした: {detalle}',
    'herramientas.comprimir_ocupado': '既に圧縮が進行中です。',
  },
};
