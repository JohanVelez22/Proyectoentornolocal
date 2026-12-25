/* Textos de «Recorridos» (R26): pruebas funcionales que se reproducen contra el sitio local. */
import type { TextosR26 } from './es';

export const r26Zh: TextosR26 = {
  recorridos: {
    paraguas: {
      titulo: '检查项目',
      funcionamiento: '功能',
      seguridad: '安全',
    },
    titulo: '流程',
    intro:
      '像真人一样走过你本地站点的测试：每一步都会留下一张截图，如果出现失败，我们会告诉你在哪一步失败以及如何修复。',
    aviso: '它们只针对项目的本地站点运行。测试凭据会单独加密保存，绝不会写入流程文件内部。',
    sinRecorridos: '此项目还没有任何流程。',
    sinRecorridosNota:
      '创建一个，或把它描述给 AI。它们会以可读的 .md 文件保存在 .wolfcore/recorridos 中，以便随项目一起进行版本管理。',
    paso: '步',
    pasos: '步',
    noSePudoLeer: '无法读取此流程',
    correr: '运行',
    correrTodos: '全部运行',
    nuevo: '新建流程',
    generarIa: '用 AI 生成',
    probarIa: '用 AI 测试',
    detener: '停止',
    borrar: '删除',
    confirmarBorrar: '删除流程「{nombre}」？其测试凭据也会被一并删除。',
    corriendo: '正在重放「{nombre}」…',
    pasoActual: '第 {n} 步',
    exito: '所有步骤均已通过。',
    falloEn: '在第 {n} 步失败。',
    rechazado: '无法运行：{motivo}',
    comoArreglar: '如何修复',
    descripcionPaso: {
      ir: '前往 {ruta}',
      pulsar: '点击「{objetivo}」',
      escribir: '在「{campo}」中输入',
      escribirSecreto: '在「{campo}」中输入一个测试凭据',
      verTexto: '检查是否出现「{texto}」',
      verEstado: '检查响应码 {codigo}',
      esperar: '等待 {ms} ms',
    },
    evidenciaTitulo: '截图',
    borrarCapturas: '删除截图',
    capturasBorradas: '截图已删除。',
    copiarInforme: '复制报告',
    informeCopiado: '报告已复制。',
    nombreNuevo: '新建流程',
    nuevoCreado: '流程已创建。在 .wolfcore/recorridos 中编辑它以添加步骤。',
    iaProximamente: '面向流程的 AI 辅助将在这个版本中推出。',
  },
};
