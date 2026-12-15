import type { TextosP4Voz } from './es';

/** P4a (ja). Misma forma que `es.ts`. */
export const p4vozJa: TextosP4Voz = {
  lista: {
    titulo: 'すべての音声',
    intro:
      'このコンピューターの音声と、プロバイダーを設定した場合はクラウドの音声をまとめた一覧です。プロバイダー、言語、音声を生成する場所で絞り込めます。',
    filtroProveedor: 'プロバイダー',
    filtroIdioma: '言語',
    filtroOrigen: '生成する場所',
    todosProveedores: 'すべてのプロバイダー',
    todosIdiomas: 'すべての言語',
    origenTodos: 'このコンピューターとクラウド',
    origenLocal: 'このコンピューターのみ',
    origenNube: 'クラウドのみ',
    proveedores: {
      local: '自然な音声（Kokoro と Piper）',
      windows: 'Windows の音声',
      azure: 'Azure AI Speech',
      elevenlabs: 'ElevenLabs',
    },
    recomendada: 'おすすめ',
    recomendadaAyuda: 'この言語で最も自然な音声です。',
    variosIdiomas: '複数の言語',
    generos: { f: '女性', m: '男性' },
    enEquipo: 'このコンピューター',
    enNube: 'クラウド',
    enNubeAyuda: '読み上げるテキストはこのコンピューターからプロバイダーへ送信されます。',
    escuchar: '試聴',
    detener: '停止',
    usar: '使用',
    enUso: '使用中',
    falta: {
      programa: '音声プログラムがありません',
      descarga: '未ダウンロード',
      configurar: '{proveedor} が未設定です',
    },
    descargar: 'ダウンロード',
    instalarPrograma: 'プログラムをインストール',
    configurar: '設定',
    vacia: 'この条件に一致する音声はありません。',
    mostrarMas: 'さらに {n} 件表示',
    actualizar: '更新',
    errorNube: '{proveedor} の音声を取得できませんでした: {motivo}',
    noSuena: '音声を再生できませんでした。',
    sinVozLocal: {
      licencia:
        '{idioma}のローカル音声はありません。既存の音声には商用利用を認めるライセンスがありません。Windows の音声または音声プロバイダーをお使いください。',
      motor:
        '{idioma}のローカル音声はありません。音声プログラムがまだ正しく発音できません。Windows の音声または音声プロバイダーをお使いください。',
      ninguna:
        '提供できる{idioma}のローカル音声はまだありません。Windows の音声または音声プロバイダーをお使いください。',
    },
    windowsNota:
      'Windows の音声はすでにコンピューターにあり、何もダウンロードされず、何も外部に送信されません。ナレーターの自然な音声は、Windows がほかのアプリに提供していないため表示されません。',
  },
  proveedores: {
    titulo: '音声プロバイダー',
    intro: '任意です。何も設定しなければ、すべてこのコンピューターの音声で読み上げます。',
    azureAyuda: 'Azure AI Speech リソースのリージョンとキーを使用します（例: eastus リージョン）。',
    elevenAyuda: 'ElevenLabs アカウントの API キーを使用します。',
    region: 'リージョン',
    clave: 'キー',
    claveNueva: 'ここにキーを貼り付け',
    claveGuardada: '暗号化して保存済みです。変更するには別のキーを入力してください。',
    aviso:
      '{proveedor} の音声では、読み上げるテキストが {destino} に送信されます。パスやキーのように見えるものは送信されません。アカウントに料金が発生する場合があります。',
    acepto: 'テキストがこのコンピューターの外に出ることを理解しました',
    guardar: '保存',
    quitar: '削除',
    confirmarQuitar: '{proveedor} を削除し、そのキーをこのコンピューターから消去しますか？',
    guardado: '{proveedor} を保存しました。',
    quitado: '{proveedor} をキーとともに削除しました。',
    estado: {
      listo: '使用できます',
      sinRegion: 'リージョンがありません',
      sinClave: 'キーがありません',
      sinAceptar: '通知に同意していません',
      sinConfigurar: '未設定',
    },
    motivo: {
      region: 'リソースのリージョンを入力してください。',
      regionForma: 'リージョンは eastus のように小文字でスペースなしで入力します。',
      clave: 'キーを貼り付けてください。',
      aviso: '通知のチェックボックスをオンにしてください。',
    },
  },
  grupos: { windows: 'Windows の音声', azure: 'Azure AI Speech', elevenlabs: 'ElevenLabs' },
};
