/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22Zh: TextosR22 = {
  auditoria: {
    titulo: '安全审计',
    intro:
      '检查这个本地项目中已知的安全问题。它只读取：不运行任何东西，也不碰数据库，并且绝不离开这台电脑。',
    avisoLegal: '仅用于你自己的项目，在这台电脑上。这是帮助而非保证：请逐条核查。',
    elegir: '选择一个项目',
    sinProyectos: '还没有项目。',
    opcionSondas: '同时测试正在运行的站点',
    opcionSondasAyuda:
      '向本地站点请求页面（只读），以发现暴露的敏感文件、响应头、Cookie，以及它对带「<>」或引号的输入如何响应。项目需处于运行状态。',
    opcionCapturas: '保存一张证据截图',
    opcionCapturasAyuda: '为报告保存站点首页的图片。之后可以删除。',
    auditar: '审计',
    auditando: '正在审计…',
    cancelar: '取消',
    faseCodigo: '正在检查代码…',
    faseSondas: '正在测试站点…',
    faseCapturas: '正在保存截图…',
    sinHallazgos: '未发现已知问题。',
    sinHallazgosNota: '这并不保证安全：它只覆盖最常见的问题。',
    estadoSinProyecto: '无法读取该项目。',
    estadoNoAbre: '站点无响应；只检查了代码。',
    archivosMirados: '个文件已检查',
    conSondas: '已测试正在运行的站点。',
    donde: '位置',
    evidencia: '看到了什么',
    comoArreglar: '如何修复',
    casos: '处',
    caso: '处',
    copiarInforme: '复制报告',
    guardarInforme: '保存报告',
    informeCopiado: '报告已复制。',
    evidenciaTitulo: '证据',
    personalizadosTitulo: '项目自定义审计',
    arregloLabel: '如何修复',
    borrarCapturas: '删除截图',
    capturasBorradas: '截图已删除。',
    resumenTitulo: '结果',
    ultima: '上次审计',
    verInforme: '查看报告',
    noLocalAviso: '仅当站点为本地时才审计（localhost 或 .test/.localhost 域名）。',
    niveles: {
      critico: '严重',
      alto: '高',
      medio: '中',
      bajo: '低',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'SQL 注入',
        texto:
          '查询是把来自外部的数据拼接而成的。有人可能读取或删除数据库。请使用带参数的预处理语句（? 或 :name），绝不要拼接文本。',
      },
      inyeccion_comandos: {
        titulo: '命令注入',
        texto:
          '使用外部数据在系统上执行了某些命令。可能在你的机器上运行命令。避免用用户数据调用系统；如不可避免，请严格校验并转义。',
      },
      secreto_en_codigo: {
        titulo: '代码中的密钥',
        texto:
          '代码里写了密钥、令牌或密码。看到代码的人就拥有它。请移到 .env 或密钥库，若已泄露请更换。',
      },
      env_versionado: {
        titulo: '.env 进入仓库',
        texto:
          '.env 不在 .gitignore 中：其密钥可能被推送到仓库。请加入 .gitignore，并更换任何已推送的密钥。',
      },
      depuracion_activa: {
        titulo: '调试模式开启',
        texto:
          '调试模式会向任何人显示错误、路径和内部数据。请在生产环境关闭（APP_DEBUG=false、DEBUG=False、display_errors=Off）。',
      },
      xss_salida: {
        titulo: '未转义输出（XSS）',
        texto:
          '把来自外部的数据未转义地输出到页面。可能被注入脚本。请始终转义输出（htmlspecialchars、自动转义模板；避免对用户数据使用 v-html 或 innerHTML）。',
      },
      clave_insegura: {
        titulo: '应用密钥不安全',
        texto:
          '应用密钥为空或是示例密钥。请生成你自己的随机密钥（例如 php artisan key:generate）。',
      },
      credencial_debil: {
        titulo: '弱凭据',
        texto: '存在空密码或很常见的密码（root、admin…）。请设置强且唯一的密码。',
      },
      cors_abierto: {
        titulo: 'CORS 对所有人开放',
        texto: '允许来自任意来源的访问（Access-Control-Allow-Origin: *）。请限制为真正需要的来源。',
      },
      archivo_expuesto: {
        titulo: '敏感文件暴露',
        texto: '私有文件可从网络下载（.env、.git、.sql 备份…）。请在服务器上拦截或移出公开目录。',
      },
      xss_reflejado: {
        titulo: '反射型 XSS',
        texto: '站点原样返回了带「<>」的标记：容易被通过地址注入脚本。请转义输出。',
      },
      sql_error: {
        titulo: '暴露 SQL 错误',
        texto:
          '在参数后加一个引号，站点返回了数据库错误：可能存在 SQL 注入。请使用预处理语句并不要显示错误。',
      },
      sin_cabeceras: {
        titulo: '缺少安全响应头',
        texto:
          '站点未发送保护浏览器的响应头（X-Content-Type-Options、X-Frame-Options 或 CSP、Referrer-Policy…）。请在服务器上添加。',
      },
      cookie_insegura: {
        titulo: '不安全的 Cookie',
        texto: '某个 Cookie 缺少 HttpOnly、Secure 或 SameSite，更易被窃取或滥用。请加上这些属性。',
      },
      listado_directorios: {
        titulo: '开启了目录列表',
        texto: '服务器显示某个目录的内容（Index of /）。请关闭目录列表。',
      },
      revela_version: {
        titulo: '服务器版本暴露',
        texto: '服务器显示了确切版本（Server、X-Powered-By），有助于攻击者查找已知漏洞。请隐藏它。',
      },
    },
  },
};
