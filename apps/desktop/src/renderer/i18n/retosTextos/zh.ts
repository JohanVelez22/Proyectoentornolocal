import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosZh: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null 返回 "object"：这是 JavaScript 的一个历史遗留错误，为了保持兼容性而一直保留。',
  },
  'js-suma-texto': {
    explicacion: '只要 + 的任意一个操作数是字符串，+ 就会进行拼接：1 被转换成 "1"，结果是 "12"。',
  },
  'js-length': {
    explicacion: 'length 是元素的个数：3。索引从 0 到 2。',
  },
  'js-join': {
    explicacion: 'join 用指定的分隔符把各个元素连接成一个字符串。split 则相反（作用于字符串）。',
  },
  'js-const': {
    explicacion:
      'const 声明的常量不能被重新赋值：第 2 行会抛出 TypeError。如果值需要改变，请使用 let。',
  },
  'js-coma-flotante': {
    explicacion:
      '数字采用二进制浮点数表示：0.1 + 0.2 的结果是 0.30000000000000004，所以它不等于 0.3。',
  },
  'js-sort': {
    explicacion:
      '不带函数的 sort() 按字符串比较："10" 排在 "2" 之前。对数字排序请用：sort((a, b) => a - b)。',
  },
  'js-bloque': {
    explicacion: 'let 具有块级作用域：大括号里面的 x 是另一个变量。在外面它仍然是 5。',
  },
  'js-filter': {
    explicacion:
      'filter 返回一个新数组，其中包含通过测试的元素。map 会转换所有元素；find 只返回第一个。',
  },
  'js-undefined-prop': {
    explicacion:
      'usuario.direccion 是 undefined，而读取 undefined 的 .calle 会抛出 TypeError。usuario.direccion?.calle 可以避免这个错误。',
  },
  'js-multiplica-texto': {
    explicacion: '与 + 不同，* 运算符总是把操作数转换成数字："5" * "2" 等于 10。',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN（“不是一个数字”）奇怪的是，它的类型却是 number。要检测它，请使用 Number.isNaN()。',
  },
  'js-var-timeout': {
    explicacion:
      'var 不会为每次循环创建一个新变量：执行 setTimeout 回调时循环已经结束，i 的值是 3。如果用 let，则会输出 0 1 2。',
  },
  'js-microtarea': {
    explicacion:
      '已完成的 Promise 的 then 会作为微任务执行，在当前代码运行完毕之后：先输出 a 和 c，然后是 b。',
  },
  'js-spread': {
    explicacion: '展开语法（...）会复制 original 的属性；写在它后面的 edad 会覆盖原来的值。',
  },
  'js-await': {
    explicacion:
      'async 函数返回一个 Promise：第 4 行缺少 await（const valor = await cargar();）。没有它，输出的是“[object Promise]1”。',
  },
  'py-len': {
    explicacion: 'len 统计字符的个数：h、o、l、a 共 4 个。',
  },
  'py-division-entera': {
    explicacion: '// 是向下取整除法：7 // 2 等于 3。普通除法 7 / 2 的结果是 3.5。',
  },
  'py-repetir': {
    explicacion: '字符串乘以一个整数会重复该字符串："ab" 重复三次。',
  },
  'py-append': {
    explicacion:
      'append 在列表末尾添加元素。Python 的列表没有 push；add 属于集合，而 insert 还需要指定位置。',
  },
  'py-dos-puntos': {
    explicacion: 'if 的末尾缺少冒号（第 2 行）：if edad >= 18:',
  },
  'py-indice-negativo': {
    explicacion: '负数索引从末尾开始计数：-1 是最后一个元素。',
  },
  'py-bool-vacio': {
    explicacion: '在 Python 中，空字符串是“假值”，就像 0、None、[] 和 {} 一样。',
  },
  'py-potencia': {
    explicacion: '** 是幂运算。在 Python 中 ^ 是按位异或，不是幂运算。',
  },
  'py-str-int': {
    explicacion:
      '不能把字符串和整数相加（第 4 行出现 TypeError）。请使用 f"Total: {total}" 或 str(total)。',
  },
  'py-flotante': {
    explicacion:
      '和大多数语言一样，0.1 + 0.2 的结果是 0.30000000000000004。比较小数请使用 math.isclose()。',
  },
  'py-comprension-if': {
    explicacion: '对于奇数，i % 2 的值为 1（真）：从 0 到 4，剩下的是 1 和 3。',
  },
  'py-sorted': {
    explicacion:
      'sorted() 返回一个新列表，不会改动原列表。numeros.sort() 则会修改原列表（并返回 None）。',
  },
  'py-defecto-mutable': {
    explicacion:
      '默认值 [] 只在定义函数时创建一次，并在多次调用之间共享。请使用 lista=None，然后在函数内部创建列表。',
  },
  'py-referencia': {
    explicacion: 'b = a 并不会复制列表：两个名字指向同一个列表。要复制请使用 a.copy() 或 list(a)。',
  },
  'py-items': {
    explicacion: 'items() 产生 (键, 值) 对，并解包到 nombre 和 edad 中。Python 里没有 entries。',
  },
  'py-global': {
    explicacion:
      '在函数内部给 contador 赋值会使它成为局部变量，因此第 3 行在它还没有值时就读取了它（UnboundLocalError）。需要写 global contador。',
  },
  'php-strlen': {
    explicacion: 'strlen 返回字符串的长度：4。',
  },
  'php-suma-texto': {
    explicacion: '在 PHP 中 + 始终是加法：数字字符串 "5" 会被转换成 5。连接字符串要使用点号（.）。',
  },
  'php-interpolacion': {
    explicacion: '在双引号内，PHP 会替换变量。如果用单引号，输出的将是“Hola $nombre”。',
  },
  'php-count': {
    explicacion: 'count() 统计数组的元素个数。strlen 用于字符串；length 和 size 不是 PHP 的函数。',
  },
  'php-punto-y-coma': {
    explicacion:
      '第 2 行末尾缺少分号。PHP 在第 3 行报错（“unexpected token echo”），因为它是在那里才发现问题的。',
  },
  'php-division': {
    explicacion: '如果除不尽，/ 会返回一个浮点数：2.5。整数除法请使用 intdiv(10, 4)。',
  },
  'php-comparacion-8': {
    explicacion:
      '从 PHP 8 开始，把数字与非数字字符串比较时，会按字符串进行比较："0" 不等于 "a"。在 PHP 7 中结果是 true。',
  },
  'php-precedencia-punto': {
    explicacion:
      '从 PHP 8 开始，+ 和 - 的优先级高于点号：先计算 3 + 2，再进行连接。在 PHP 7 中这是一个类型错误。',
  },
  'php-array-filter': {
    explicacion:
      '=== 同时比较值和类型：偶数除以 2 的余数为 0。单个 = 是赋值，在这里会造成语法错误。',
  },
  'php-argumentos': {
    explicacion: 'doble() 需要一个参数，而第 5 行调用它时没有传任何参数：ArgumentCountError。',
  },
  'php-repeat': {
    explicacion: 'str_repeat 把“ab”重复两次，strtoupper 把“c”转成大写；点号把它们连接起来。',
  },
  'php-referencia-foreach': {
    explicacion:
      '第一个 foreach 结束后，$v 仍然是 $a[2] 的引用。第二个 foreach 会把每个值写入 $a[2]：先是 1，然后是 2，最后是它自己（2）。使用引用的 foreach 之后，请执行 unset($v)。',
  },
  'php-intdiv': {
    explicacion: 'intdiv(7, 2) 是 3，而且 % 的优先级高于点号：7 % 3 是 1。结果是“3 1”。',
  },
  'php-null-coalescing': {
    explicacion: '?? 在左侧的值存在且不是 null 时返回左侧的值；否则返回右侧的值。',
  },
  'php-promocion': {
    explicacion: '构造函数属性提升（PHP 8）只需写上可见性 public int $x，就能同时声明并赋值 $x。',
  },
  'php-privada': {
    explicacion:
      '该属性是 private：在类的外部无法读取（第 6 行，“Cannot access private property”）。请添加 getNombre() 方法，或把它改为 public。',
  },
  'sql-count': {
    explicacion: 'COUNT(*) 统计所有行，包括含有 NULL 的行：4。',
  },
  'sql-where': {
    explicacion: 'WHERE 只保留 Cali 的行：也就是 Luis。',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT 会去除重复项：Bogotá、Cali 和 Medellín 共 3 个。',
  },
  'sql-completa-where': {
    explicacion:
      'WHERE 用来筛选行。HAVING 用来筛选分组（在 GROUP BY 之后）；IF 和 WHEN 不能用在这里。',
  },
  'sql-order-by': {
    explicacion: '缺少 BY：应该写成 ORDER BY nombre（第 4 行）。',
  },
  'sql-count-columna': {
    explicacion: 'COUNT(列) 会跳过 NULL：Juan 没有年龄，所以结果是 3。',
  },
  'sql-group-by': {
    explicacion: 'GROUP BY 按城市各生成一个分组；Bogotá 有 2 位客户，按降序排序时排在最前面。',
  },
  'sql-igual-null': {
    explicacion:
      '没有任何值等于 NULL（连 NULL 本身也不等于）：比较的结果是未知，所以不会返回任何行。应该写 WHERE edad IS NULL。',
  },
  'sql-avg': {
    explicacion: 'AVG 会忽略 NULL：(30 + 25 + 41) / 3 = 32。有些数据库引擎会显示为 32.0。',
  },
  'sql-having': {
    explicacion: '要在 GROUP BY 之后按聚合函数（COUNT）的结果进行筛选，请使用 HAVING。',
  },
  'sql-coalesce': {
    explicacion: 'COALESCE 返回第一个不是 NULL 的值：Juan 的年龄是 NULL，所以结果是 0。',
  },
  'sql-join-suma': {
    explicacion: 'JOIN 把每个订单与其对应的客户配对；Ana 有两个订单（100 + 50），总和最大。',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN 会保留所有客户：Ana 出现两次（有两个订单），Luis、Eva 和 Juan 各出现一次：共 5 行。',
  },
  'sql-in-subconsulta': {
    explicacion:
      '子查询返回多行（1、1、3）：需要使用 IN。如果用 =，大多数数据库引擎会报错，因为它们期望得到单个值。',
  },
  'sql-agregado-where': {
    explicacion:
      '聚合函数不能用在 WHERE 中（第 3 行）。请使用子查询：WHERE edad > (SELECT AVG(edad) FROM clientes)。',
  },
  'sql-group-by-columna': {
    explicacion:
      'nombre 既不在 GROUP BY 中，也不在聚合函数内（第 1 行）：PostgreSQL 和 MySQL（启用 ONLY_FULL_GROUP_BY，这是默认设置）会拒绝它。SQLite 允许这样写，但它选取的名字是任意的。',
  },
  'git-init': {
    explicacion: 'git init 会创建 .git 文件夹，其中是一个空仓库。',
    pregunta: '哪个命令可以在当前文件夹中创建一个新仓库？',
  },
  'git-status': {
    explicacion: 'git status 汇总当前状态：未暂存和已暂存的更改以及新文件。',
    pregunta: '哪个命令可以显示哪些文件发生了更改，以及哪些文件已暂存、准备提交？',
  },
  'git-commit-m': {
    explicacion: '-m（或 --message）可以不打开编辑器，直接给出提交信息。',
    pregunta: '在同一行中写上提交信息并提交：',
  },
  'git-push': {
    explicacion: 'git push 会把你的提交发送到远程仓库。pull 和 fetch 则相反：它们是下载。',
    pregunta: '哪个命令可以把你的提交上传到远程分支？',
  },
  'git-switch-c': {
    explicacion: 'git switch -c 会创建分支并切换到该分支。用 checkout 时则是 git checkout -b。',
    pregunta: '一步完成创建分支并切换到它：',
  },
  'git-fetch': {
    explicacion: 'fetch 只下载；pull 等于 fetch + merge（或 rebase）。',
    pregunta: '哪个命令可以下载远程的更改，但不会把它们合并到你的分支？',
  },
  'git-restore': {
    explicacion:
      'git restore 文件 会把文件恢复到已暂存的版本或最近一次提交。reset --hard 会丢弃全部工作成果。',
    pregunta: '放弃 app.js 中尚未暂存的更改：',
  },
  'git-restore-staged': {
    explicacion: '--staged 只会把文件从暂存区移除；更改仍然保留在工作文件夹中。',
    pregunta: '把 app.js 从暂存区中移出，同时不丢失它的更改：',
  },
  'git-stash': {
    explicacion: 'git stash 会把它们暂时收起来；git stash pop 会把它们取回。',
    pregunta: '先把做到一半的更改暂存起来以便切换分支，之后再取回：',
  },
  'git-log-oneline': {
    explicacion: '--oneline 显示每个提交的短 ID 和标题。-1 则只显示最后一个。',
    pregunta: '以每个提交一行的形式查看历史记录：',
  },
  'git-reset-soft': {
    explicacion:
      '--soft 会把分支回退一个提交，并让更改保持在暂存状态。--hard 会删除这些更改；revert 则会创建另一个提交。',
    pregunta: '撤销最近一次（尚未发布的）提交，并保留其更改处于暂存状态：',
  },
  'git-revert': {
    explicacion:
      'revert 会创建一个新提交，内容与原提交相反：共享的历史记录保持不变，所以没有人会丢失工作。',
    pregunta: '撤销一个已经发布的提交，同时不重写历史记录：',
  },
  'git-resuelto': {
    explicacion:
      'git add 会暂存解决冲突后的版本；然后用 git commit（或 git merge --continue）完成合并。',
    pregunta: '在合并过程中编辑完有冲突的文件后，用哪个命令把它标记为已解决？',
  },
  'git-amend': {
    explicacion: '--amend 会替换最近一次提交；不要对已经共享的提交使用它。',
    pregunta: '修改最近一次（尚未发布的）提交的信息：',
  },
  'git-cherry-pick': {
    explicacion: 'cherry-pick 会把该提交的更改作为一个新提交应用到你的分支上。',
    pregunta: '把另一个分支中的单个提交引入当前分支：',
  },
  'git-diff-staged': {
    explicacion:
      '单独的 git diff 比较的是工作文件夹与暂存区；--staged（或 --cached）比较的是暂存区与最近一次提交。',
    pregunta: '查看暂存的更改与最近一次提交之间有什么不同：',
  },
};
