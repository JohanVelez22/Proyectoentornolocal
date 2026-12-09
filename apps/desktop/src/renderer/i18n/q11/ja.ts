import type { TextosQ11 } from './es';

/** Ronda Q11 (ja): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11Ja: TextosQ11 = {
  hablar: {
    boton: '話す',
    abrir: '音声で会話',
    parar: '停止',
    pararAyuda: '音声での会話を終了 (Esc)',
    region: '音声での会話',
    estados: {
      escuchando: '聞いています…',
      transcribiendo: '文字に起こしています…',
      pensando: '考えています…',
      hablando: '話しています…',
    },
    pistas: {
      escuchando: 'いつでも話してください。話し終えると送信されます。',
      transcribiendo: '声を文字に変換しています。',
      pensando: '回答を準備しています。話すと割り込めます。',
      hablando: '話すと割り込めます。',
    },
    manosLibres: 'ハンズフリー',
    manosLibresAyuda: '回答が終わると、自動でまた聞き取ります。',
    nivel: 'マイクの音量',
    noEntendido: '聞き取れませんでした。もう一度お願いします。',
    detenido: {
      silencio: 'しばらく何も聞こえなかったため、聞き取りを止めました。',
      microfono:
        'マイクを使用できませんでした。接続されていること、Windows で許可されていることを確認してください。',
      pausa: '画面の案内を確認してから、もう一度「話す」を押してください。',
      error: 'エラーのため音声での会話が止まりました。',
    },
    sinTranscripcionTitulo: '音声の文字起こしが未設定です',
    sinTranscripcionTexto:
      'アシスタントと話すには、声を文字に変換する必要があります。AI › 音声 で設定してください。ローカルモデルならインターネットなしで動きます。',
    configurar: '文字起こしを設定',
    vozSistema:
      'システムの音声で回答します。より自然な声にするには、AI › 音声 でニューラル音声を選んでください。',
    soloTexto: 'このコンピューターには読み上げ用の音声がありません。回答は画面にだけ表示されます。',
    cerrar: '閉じる',
  },
  chat: {
    fueraDeNormas:
      'この質問はチャットのルールの対象外です。WolfCore Dev についてのヘルプは Zen-Pas に聞いてください。',
    abrirZenPas: 'Zen-Pas を開く',
    guardarArchivo: 'ファイルとして保存',
    guardarArchivoAyuda: 'このコードをコンピューター上のファイルに保存します',
    archivoGuardado: 'ファイルを保存しました。',
    pegarAyuda: 'Ctrl+V でスクリーンショットを貼り付けるか、ファイルを会話にドラッグしてください。',
  },
};
