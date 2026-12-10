import type { TextosP10 } from './es';

/** P10 (zh). Misma forma que `es.ts`. */
export const p10Zh: TextosP10 = {
  dominio: {
    etiqueta: '域名后缀',
    etiquetas: {
      reservado: '推荐，互联网上永远不存在',
      loopback: '始终在本机打开',
      mdns: '局域网（可能较慢）',
      hsts: '仅限 HTTPS，会遮盖真实域名',
      publico: '真实域名，会遮盖互联网上的网站',
    },
    avisos: {
      loopback: '浏览器总是将 .localhost 指向本机：即使 hosts 文件失败也能使用。',
      mdns: 'Windows 和 macOS 会先在网络中查询 .local（mDNS/Bonjour）：首次加载可能需要几秒，或与同名设备冲突。如果感觉慢，请使用 .test。',
      hsts: (dominio: string) =>
        `浏览器只通过 HTTPS 打开此后缀（HSTS 预加载列表）。它也存在于互联网：只要该站点存在，${dominio} 在本机将打开本地副本。`,
      publico: (dominio: string) =>
        `这是互联网上的真实域名：只要此站点存在，${dominio} 在本机将打开本地副本而不是真实网站。仅在您确实需要时使用。`,
      https:
        '为了 HTTPS，WolfCore Dev 会将这个具体域名（绝不是整个后缀）加入其证书颁发机构；Windows 会请您确认一次。',
    },
    confirmarPublico: (dominio: string) => `我明白，只要 ${dominio} 存在，它会在本机遮盖真实网站。`,
    ampliarTitulo: (dominio: string) => `尚需为 ${dominio} 准备 HTTPS`,
    ampliarTexto:
      '出于安全考虑，WolfCore Dev 的证书颁发机构只签发 .test、.localhost 以及您逐个批准的域名。在此之前，站点以 HTTP 运行。点击后会创建一个包含此域名的新颁发机构，Windows 会请您确认，证书会重新签发，并移除旧的颁发机构。',
    ampliar: '为此域名准备 HTTPS',
    caAmpliada: (dominio: string) => `${dominio} 的 HTTPS 已就绪。`,
    problemas: {
      vacio: '请为站点输入一个域名。',
      largo: '域名太长（最多 253 个字符）。',
      etiqueta:
        '只能使用字母、数字、连字符和点（不含重音或空格）；点之间的每部分 1 到 63 个字符，且不能以连字符开头或结尾。',
      sinSufijo: (dominio: string) => `缺少后缀，例如 ${dominio}.test。`,
      sufijoNumerico: '后缀不能只由数字组成。',
      reservado: (dominio: string) => `${dominio} 由本机自身使用：请选择其他名称。`,
      confirmarPublico: (dominio: string) =>
        `${dominio} 存在于互联网：请勾选后缀下方的确认以使用它。`,
    },
    ajustes: {
      titulo: '新站点的后缀',
      ayuda:
        '创建或导入项目时建议的后缀。每个站点在编辑时都可以使用其他后缀。公共后缀（.com、.dev…）只能逐个站点选择，并需确认。',
      guardado: (sufijo: string) => `新站点将使用 .${sufijo}。`,
    },
  },
  base: {
    titulo: '数据库',
    origen: (archivo: string) => `依据项目的 ${archivo}（不显示密码）。`,
    servidor: (servidor: string, puerto: string) => `${servidor}，端口 ${puerto}`,
    tamano: (tamano: string) => `大小：${tamano}`,
    estados: {
      existe: '存在',
      noExiste: '不存在',
      apagado: '服务器已关闭',
      externa: '在另一台电脑上',
      sinServidor: '无服务器',
    },
    explicaciones: {
      sinBase: '此项目不使用数据库：其 .env 和 wp-config.php 都没有声明数据库。',
      noExiste: (base: string) =>
        `项目指向数据库 ${base}，但服务器上不存在。请创建它，以便项目能够连接。`,
      apagado: '此数据库的服务器已关闭：请启动它以检查数据库并使用项目。',
      externa: (host: string) => `数据库位于另一台电脑（${host}）：WolfCore Dev 不管理它。`,
      sinServidor: (motor: string) =>
        `在项目查找的位置没有 WolfCore Dev 的 ${motor} 服务器。请在“服务”中安装，或检查 .env 中的端口。`,
    },
    acciones: {
      abrir: '在管理器中打开',
      respaldar: '备份',
      encender: '启动服务器',
      crear: '创建数据库',
      verEnBases: '在“数据库”中查看',
    },
    creada: (base: string) => `已创建数据库 ${base}。`,
    columnaProyecto: '项目',
    sinProyecto: '无项目',
    irAlProyecto: (proyecto: string) => `前往项目 ${proyecto}`,
    ayudaColumna: '其 .env 或 wp-config.php 使用此数据库的项目。',
  },
};
