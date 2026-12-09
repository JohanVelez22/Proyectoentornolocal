import type { TextosQ11 } from './es';

/** Ronda Q11 (zh): modo «Hablar», regla del Chat y guardar código. Misma forma que `es.ts`. */
export const q11Zh: TextosQ11 = {
  hablar: {
    boton: '说话',
    abrir: '语音对话',
    parar: '停止',
    pararAyuda: '结束语音对话 (Esc)',
    region: '语音对话',
    estados: {
      escuchando: '正在聆听…',
      transcribiendo: '正在转写…',
      pensando: '正在思考…',
      hablando: '正在朗读…',
    },
    pistas: {
      escuchando: '随时开口说话；您停下后会自动发送。',
      transcribiendo: '正在把您的语音转成文字。',
      pensando: '正在准备回答。开口说话即可打断。',
      hablando: '开口说话即可打断。',
    },
    manosLibres: '免手动',
    manosLibresAyuda: '回答结束后自动再次聆听。',
    nivel: '麦克风音量',
    noEntendido: '没有听清，请再说一遍。',
    detenido: {
      silencio: '一段时间内没有听到声音，已停止聆听。',
      microfono: '无法使用麦克风。请检查是否已连接，以及 Windows 是否允许使用。',
      pausa: '请查看屏幕上的提示，然后再次点击“说话”。',
      error: '语音对话因出错而停止。',
    },
    sinTranscripcionTitulo: '缺少语音转文字',
    sinTranscripcionTexto:
      '要和助手语音对话，需要把您的语音转成文字。请在 AI › 语音 中设置；使用本地模型可离线工作。',
    configurar: '设置语音转文字',
    vozSistema: '将使用系统语音回答。若想要更自然的声音，请在 AI › 语音 中选择神经语音。',
    soloTexto: '这台电脑没有可用于朗读的语音：回答只会显示在屏幕上。',
    cerrar: '关闭',
  },
  chat: {
    fueraDeNormas: '这个问题超出了聊天的规则范围。如需 WolfCore Dev 的帮助，请询问 Zen-Pas。',
    abrirZenPas: '打开 Zen-Pas',
    guardarArchivo: '另存为文件',
    guardarArchivoAyuda: '把这段代码保存为电脑上的文件',
    archivoGuardado: '文件已保存。',
    pegarAyuda: '用 Ctrl+V 粘贴截图，或把文件拖进对话。',
  },
};
