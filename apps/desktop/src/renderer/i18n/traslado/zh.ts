import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (zh). Misma forma que `es.ts`. */
export const trasladoZh: TextosTraslado = {
  tipos: {
    tabla: '表',
    vista: '视图',
    vista_materializada: '物化视图',
    secuencia: '序列',
    indice: '索引',
    funcion: '函数',
    procedimiento: '存储过程',
    disparador: '触发器',
    evento: '事件',
    tipo: '类型',
    restriccion: '约束',
    esquema: '模式',
    extension: '扩展',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre}（位于 {tabla}）',
  separador: '、',
  yMas: {
    one: '{lista} 等另外 {n} 个',
    few: '{lista} 等另外 {n} 个',
    many: '{lista} 等另外 {n} 个',
    other: '{lista} 等另外 {n} 个',
  } satisfies FormasPlural,
  conBase: '{base}：{texto}',
  avisos: {
    'traslado.recreados': {
      uno: '转储未能正确带出以下对象（{lista}）：已根据 {origen} 在 {destino} 上重新创建。无需任何操作。',
      varios:
        '转储未能正确带出以下对象（{lista}）：已根据 {origen} 在 {destino} 上重新创建。无需任何操作。',
    },
    'traslado.objeto_no_trasladado':
      '无法迁移 {objeto}：它仍在未被改动的 {origen} 上。要恢复它，请在那里执行 {sql}，然后在 {destino} 的此数据库中执行其结果。',
    'traslado.usuario_no_copiado':
      '无法将用户 {usuario} 复制到 {destino}。请在那里用相同的密码创建该用户并授予其权限：{sql}',
    'traslado.definidores_sin_cuenta': {
      uno: '有视图、例程、触发器或事件以 {lista} 的名义定义，而 {destino} 上不存在该账户：使用时会失败。请在那里创建该账户，或用其他 DEFINER 重新创建这些对象。',
      varios:
        '有视图、例程、触发器或事件以 {lista} 的名义定义，而 {destino} 上不存在该账户：使用时会失败。请在那里创建该账户，或用其他 DEFINER 重新创建这些对象。',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: '未迁移：{lista}。它们仍在未被改动的 {origen} 上：要恢复，请在那里备份数据库并在 {destino} 上还原，或手动创建缺少的内容。',
      varios:
        '未迁移：{lista}。它们仍在未被改动的 {origen} 上：要恢复，请在那里备份数据库并在 {destino} 上还原，或手动创建缺少的内容。',
    },
    'traslado.pg_dueno_no_copiado':
      '无法将数据库所有者 {usuario} 复制到 {destino}：使用该用户的项目将无法登录。请在那里用相同的密码创建该用户并把数据库交还给它：{sql} 然后在数据库内执行：{sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: '该数据库还被用户 {lista} 使用，而 {destino} 上不存在这些用户：只会复制每个数据库的所有者。要让其重新登录，请在那里用各自的密码创建（{sql}），并用 GRANT 重新授予权限。',
      varios:
        '该数据库还被用户 {lista} 使用，而 {destino} 上不存在这些用户：只会复制每个数据库的所有者。要让其重新登录，请在那里用各自的密码创建（{sql}），并用 GRANT 重新授予权限。',
    },
    'traslado.sin_comprobar':
      '无法确认数据库是否完整到达，也无法将其用户复制到 {destino}。在 MySQL 和 MariaDB 中，其例程、触发器和事件也未复制：它们仍在未被改动的 {origen} 上。请将其表、视图和例程与未被改动的 {origen} 上的进行比较，并在 {destino} 上创建项目所用的用户。',
    'traslado.con_definer':
      '其中有带 DEFINER 的视图、例程或触发器，而用户不会复制到 {destino}：请在那里创建这些用户或修改 DEFINER。',
    'traslado.proyecto_en_origen':
      '项目 {proyecto} 仍连接到未被改动的 {origen}（端口 {puertoOrigen}）。要让它使用 {destino}，请在其 {archivo} 中把数据库端口改为 {puertoDestino}：数据库名、用户和密码保持不变。',
  },
  env: {
    titulo: '仍在使用旧实例的项目',
    ayuda:
      '它们的数据库已正确复制到 {destino}，但配置仍指向未被改动的 {origen}。您可以在这里把它们指向新实例：写入之前会先显示将要更改的内容。',
    detalle: '数据库 {base} · 端口 {puertoOrigen} → {puertoDestino}',
    apuntar: '指向 {destino}',
    leyendo: '正在读取项目的 .env…',
    escribiendo: '正在写入 .env…',
    archivo: '将更改的文件：',
    linea: '第 {n} 行',
    antes: '更改前',
    despues: '更改后',
    nota: '只有这些行会更改，文件的其余部分完全保持不变。写入之前，会在 WolfCore Dev 的数据文件夹中保存当前 .env 的副本。',
    confirmar: '写入更改',
    hecho: {
      one: '{proyecto} 现已指向 {destino}：其 .env 中更改了 {n} 行。',
      few: '{proyecto} 现已指向 {destino}：其 .env 中更改了 {n} 行。',
      many: '{proyecto} 现已指向 {destino}：其 .env 中更改了 {n} 行。',
      other: '{proyecto} 现已指向 {destino}：其 .env 中更改了 {n} 行。',
    } satisfies FormasPlural,
    copiaGuardada: '已保存原 .env 的副本。',
    cacheLaravel:
      '此项目缓存了 Laravel 配置（bootstrap/cache/config.php）：在项目文件夹中执行此命令之前，更改不会生效。WolfCore Dev 不会替您执行。',
    falloTitulo: '无法更改 .env',
    falloQueHacer: '文件未被修改。您可以重试，或在项目的 .env 中手动更改端口。',
    herramienta: '数据库版本更换',
    manualTitulo: '此项需要手动更改',
    manualPasos:
      '要让它使用 {destino}，请打开 {archivo} 并把数据库端口设为 {puertoDestino}（例如：{ejemplo}）。数据库名、用户和密码保持不变。',
    motivos: {
      no_confiado:
        '该项目未标记为受信任，因此 WolfCore Dev 不会修改其文件。要在此处进行更改，请先信任此项目，或手动更改。',
      wp_config: '此项目把连接信息保存在 wp-config.php 中，WolfCore Dev 不会修改该文件。',
      sin_env: '此项目没有 .env 文件。',
      env_local:
        '数据库服务器在 .env.local 中声明，它的优先级高于 .env。WolfCore Dev 不会修改该文件。',
      no_normal: '此项目的 .env 是一个链接或位于项目文件夹之外，WolfCore Dev 不会通过链接写入。',
      no_legible: '.env 文件过大，或其编码无法安全编辑。',
      sin_puerto: '.env 未声明数据库端口（使用数据库引擎的默认端口），因此没有可更改的行。',
      valor_distinto: '.env 中声明的端口不是 {origen} 的端口（{puertoOrigen}）；您可能已经更改过。',
    },
  },
};
