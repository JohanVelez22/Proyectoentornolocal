/** Textos de la ronda de diseño del 15 dic (zh); la forma de referencia es `p11e/es.ts`. */
import type { p11eEs } from './es';

export const p11eZh: typeof p11eEs = {
  hecho: {
    configurado: '已配置',
    listo: '就绪',
    guardado: '已保存',
    conectado: '已连接',
    pendiente: '待处理',
    sinConfigurar: '未配置',
  },
  ayuda: {
    nota: '不会发送任何内容：Zen-Pas 会打开并写好问题，供您先检查。',
    ocultado: '已隐藏密钥和您的用户名。',
    queHacer: '您可以这样做',
  },
  juego: {
    descripcion:
      '用这台电脑上已安装的环境练习和试验 PHP、JavaScript、Python、SQL、Go、Java 和 Bash。',
  },
  errores: {
    'herramientas.juego_archivo':
      '此处无法打开或保存该文件（必须是不超过 256 KiB 的 .php、.js、.py、.sql、.go、.java 或 .sh 文本文件）。',
  },
};
