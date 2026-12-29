/**
 * Textos de «Crear scripts», en los 16 idiomas. `es` es la forma de referencia.
 */
const es = {
  tarjeta: {
    nombre: 'Crear scripts',
    descripcion:
      'Scripts para Windows, Linux y macOS con plantillas o con IA; guárdelos o conviértalos en .exe.',
  },
  claves: 'automatizar tarea programada copia respaldo auditoría ejecutable icono plantilla',
  intro:
    'Cree scripts que hacen tareas por usted: copias diarias de una base de datos, limpiezas, informes o una auditoría. Elija el sistema, parta de una plantilla o descríbalo para que lo escriba la IA, revíselo y guárdelo con su extensión.',
  titulos: {
    sistema: 'Sistema y tipo',
    tipo: 'Tipo de script',
    origen: 'Cómo empezar',
    plantilla: 'Plantillas',
    resultado: 'Su script',
    exe: 'Convertir en .exe',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'El más completo en Windows: trabaja con archivos, servicios y el sistema.',
      ejecutar:
        'Clic derecho en el archivo → «Ejecutar con PowerShell», o en una consola: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Por lotes (.bat)',
      ayuda: 'El clásico de Windows: se abre con doble clic y funciona en cualquier equipo.',
      ejecutar: 'Doble clic en el archivo, o escriba su nombre en el Símbolo del sistema.',
    },
    cmd: {
      nombre: 'Comandos (.cmd)',
      ayuda: 'Igual que .bat, con la extensión moderna del Símbolo del sistema.',
      ejecutar: 'Doble clic en el archivo, o escriba su nombre en el Símbolo del sistema.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'El estándar en Linux y macOS: se ejecuta en una terminal.',
      ejecutar:
        'En una terminal, en su carpeta: ./script.sh. Si dice «Permiso denegado», márquelo antes con chmod +x script.sh.',
    },
    command: {
      nombre: 'Doble clic (.command)',
      ayuda:
        'Un script de macOS que se abre con doble clic desde Finder, en una ventana de Terminal.',
      ejecutar:
        'Doble clic en Finder. La primera vez, macOS puede pedir permiso en Ajustes → Privacidad y seguridad.',
    },
  },
  origen: { plantilla: 'Plantilla', ia: 'Con IA' },
  plantillas: {
    copiaBd: {
      nombre: 'Copia diaria de una base',
      descripcion: 'MySQL, MariaDB o PostgreSQL, borrando las copias más antiguas.',
    },
    datosPrueba: {
      nombre: 'Base con datos inventados',
      descripcion: 'Clientes, productos y pedidos ficticios para hacer pruebas.',
    },
    auditoriaLinux: {
      nombre: 'Auditoría de Linux',
      descripcion: 'Usuarios, sudo, SSH, cortafuegos, SELinux, puertos y SUID. Solo lee.',
    },
    limpiezaTemporales: {
      nombre: 'Limpiar temporales',
      descripcion: 'Borra sus archivos temporales con más de unos días.',
    },
    respaldoCarpeta: {
      nombre: 'Respaldo de una carpeta',
      descripcion: 'La comprime con la fecha y guarda solo las últimas copias.',
    },
    sitioResponde: {
      nombre: 'Comprobar un sitio web',
      descripcion: 'Dice si una dirección responde; sirve para vigilarla.',
    },
    informeSistema: {
      nombre: 'Informe del equipo',
      descripcion: 'Sistema, procesador, memoria, discos y red en un archivo.',
    },
  },
  soloLinux: 'La auditoría estilo Red Hat solo aparece al elegir Linux.',
  campos: {
    motor: 'Motor',
    base: 'Base de datos',
    usuario: 'Usuario',
    servidor: 'Servidor',
    puerto: 'Puerto',
    carpeta: 'Carpeta de destino',
    origen: 'Carpeta que se respalda',
    dias: 'Días que se guardan',
    hora: 'Hora de cada día',
    url: 'Dirección web',
    filas: 'Clientes inventados',
  },
  motores: { mysql: 'MySQL o MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Solo para la orden de programarlo: el script no se programa solo.',
  errorCampo: (campo: string) =>
    `Revise «${campo}»: ese valor no sirve. Evite comillas, $, %, &, punto y coma y paréntesis.`,
  errorPlantilla: 'No se pudo preparar la plantilla para este sistema.',
  generar: 'Generar script',
  ia: {
    modelo: 'Modelo de IA',
    descripcion: 'Qué quiere que haga el script',
    marcador:
      'Por ejemplo: cada noche, comprimir la carpeta Documentos y guardar las 5 últimas copias en D:\\Copias',
    ideas: 'Ideas',
    ejemplos: [
      'Copia diaria de una base MySQL a las 2:00, guardando 7 días',
      'Auditoría de un servidor Red Hat: usuarios, SSH, cortafuegos y SELinux',
      'Crear una base PostgreSQL con 100 clientes inventados',
      'Avisar si el disco tiene menos de 10 GB libres',
    ],
    nube: 'Si el modelo es de la nube, lo que escriba se envía a ese proveedor. Lo que parezca una clave o una contraseña se quita antes.',
    descripcionCorta: 'Describa lo que quiere con algo más de detalle.',
    sinScript: 'La IA no devolvió un script. Descríbalo con más detalle o pruebe con otro modelo.',
    generar: 'Generar con IA',
    detener: 'Detener',
    generando: 'La IA está escribiendo el script…',
    hecho: (proveedor: string, modelo: string) =>
      `Escrito por ${proveedor} (${modelo}). Revíselo antes de usarlo.`,
  },
  riesgos: {
    titulo: 'Atención: este script hace cambios delicados',
    intro: 'Revise estas líneas antes de guardarlo o ejecutarlo:',
    linea: (n: number) => `línea ${n}`,
    veces: (n: number) => `${n} veces`,
    ninguno: 'No se encontraron órdenes delicadas. Aun así, revíselo antes de ejecutarlo.',
    tipos: {
      borradoRecursivo: 'Borra carpetas enteras con todo lo que tienen',
      borrado: 'Borra archivos',
      sql: 'Borra o vacía datos de una base',
      disco: 'Formatea un disco o escribe directamente en él',
      apagado: 'Apaga o reinicia el equipo',
      registro: 'Cambia el registro de Windows',
      permisos: 'Cambia los permisos de muchos archivos',
      descargaEjecuta: 'Descarga código de internet y lo ejecuta',
      seguridad: 'Desactiva una protección del sistema',
      administrador: 'Pide permisos de administrador',
    },
  },
  resultado: {
    vacio:
      'Elija una plantilla o pida un script a la IA: aparecerá aquí para revisarlo y cambiarlo.',
    nombre: 'Nombre del archivo',
    editor: 'Contenido del script',
    guardar: 'Guardar script',
    copiar: 'Copiar',
    guardadoTitulo: 'Script guardado',
    guardadoEn: (ruta: string) => `Está en ${ruta}`,
    ejecutable: 'Ya queda marcado como ejecutable.',
    abrirCarpeta: 'Abrir carpeta',
    comoEjecutar: 'Cómo ejecutarlo',
    explicacion: 'Explicación',
    errorGuardar:
      'No se pudo guardar el script. Compruebe que la carpeta existe y que puede escribir en ella.',
  },
  programar: {
    titulo: 'Que se ejecute solo cada día',
    intro: {
      windows:
        'Cree una tarea en el Programador de tareas con esta orden, en el Símbolo del sistema:',
      linux: 'Añádalo a cron con esta orden, en una terminal:',
      macos:
        'Guarde este archivo en la carpeta indicada y después ejecute la orden en una terminal:',
    },
    copiarArchivo: 'Copiar archivo',
    copiar: 'Copiar orden',
    ejemplo: 'La ruta es de ejemplo: guarde el script y la orden mostrará la ruta real.',
    aviso:
      'WolfCore Dev no programa nada por su cuenta: copie la orden y ejecútela usted solo si lo desea.',
  },
  exe: {
    intro:
      'Cree un programa .exe que lleva su script dentro, con el icono que elija. Al abrirlo, ejecuta el script y devuelve su resultado.',
    ventana: 'Ventana',
    consola: 'Con consola visible',
    oculta: 'Sin ventana',
    icono: 'Icono (opcional)',
    sinIcono: 'Sin icono: usará el de Windows.',
    elegirIcono: 'Elegir icono',
    quitarIcono: 'Quitar icono',
    iconoReducido: 'La imagen se reducirá a 256 × 256 píxeles.',
    iconoInvalido: 'Ese archivo no es un icono .ico ni una imagen .png válida.',
    avisoTitulo: 'Antes de crearlo',
    aviso:
      'Algunos antivirus marcan como sospechosos los .exe hechos así (un falso positivo), porque no van firmados. Si le pasa, use el script tal cual o firme el .exe con su propio certificado.',
    crear: 'Crear .exe',
    confirmarTitulo: '¿Crear el .exe?',
    confirmarTexto:
      'Se compila con el compilador de C# que ya trae Windows, sin descargar nada. El .exe no va firmado y algún antivirus podría marcarlo. Ahora no se ejecuta nada.',
    confirmar: 'Crear .exe',
    hechoTitulo: '.exe creado',
    hecho: (ruta: string) => `Está en ${ruta}`,
    soloDesdeWindows: 'El .exe solo se puede crear con WolfCore Dev abierto en Windows.',
    sinCompilador:
      'Este Windows no tiene el compilador de C# del .NET Framework 4 (csc.exe), así que no se puede crear el .exe. Puede usar el script tal cual.',
    sinContenido: 'Primero genere o escriba un script.',
    soloTiposWindows: 'Solo los scripts .bat, .cmd y .ps1 se pueden convertir en .exe.',
    otros: {
      intro:
        'En Linux y macOS no hace falta convertirlo: el propio script se ejecuta como un programa.',
      linux: [
        'Si guarda desde Linux o macOS, WolfCore Dev ya lo marca como ejecutable; si lo pasa desde Windows, use chmod +x nombre.sh.',
        'Ejecútelo en una terminal con ./nombre.sh desde su carpeta.',
        'Para tenerlo en cualquier carpeta, cópielo a ~/.local/bin.',
      ],
      macos: [
        'Si guarda desde Linux o macOS, WolfCore Dev ya lo marca como ejecutable; si lo pasa desde Windows, use chmod +x nombre.sh.',
        'Elija el tipo .command para abrirlo con doble clic desde Finder.',
        'La primera vez, macOS puede pedir permiso en Ajustes → Privacidad y seguridad.',
      ],
    },
    errores: {
      sinCompilador: 'Este Windows no tiene el compilador de C# (csc.exe) del .NET Framework 4.',
      sinConfirmar: 'Confirme antes de crear el .exe.',
      tipo: 'Solo los scripts .bat, .cmd y .ps1 se pueden convertir en .exe.',
      contenido: 'El script está vacío o es demasiado grande.',
      iconoInvalido: 'Ese archivo no es un icono .ico ni una imagen .png válida.',
      pngGrande: 'La imagen PNG mide más de 256 × 256 píxeles.',
      ocupado: 'Ya se está creando otro .exe. Espere a que termine.',
      fallo: 'No se pudo crear el .exe. No se ha dejado nada a medias.',
    },
  },
};

export type TextosCrearScripts = typeof es;

const en: TextosCrearScripts = {
  tarjeta: {
    nombre: 'Create scripts',
    descripcion:
      'Scripts for Windows, Linux and macOS from templates or with AI; save them or turn them into an .exe.',
  },
  claves: 'automate scheduled task backup audit executable icon template',
  intro:
    'Create scripts that do tasks for you: daily database backups, cleanups, reports or an audit. Choose the system, start from a template or describe it for the AI to write, review it and save it with its extension.',
  titulos: {
    sistema: 'System and type',
    tipo: 'Script type',
    origen: 'How to start',
    plantilla: 'Templates',
    resultado: 'Your script',
    exe: 'Turn into an .exe',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'The most complete on Windows: works with files, services and the system.',
      ejecutar:
        'Right-click the file → “Run with PowerShell”, or in a console: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Batch (.bat)',
      ayuda: 'The Windows classic: opens with a double-click and works on any computer.',
      ejecutar: 'Double-click the file, or type its name in Command Prompt.',
    },
    cmd: {
      nombre: 'Command (.cmd)',
      ayuda: 'Same as .bat, with the modern Command Prompt extension.',
      ejecutar: 'Double-click the file, or type its name in Command Prompt.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'The standard on Linux and macOS: runs in a terminal.',
      ejecutar:
        'In a terminal, in its folder: ./script.sh. If it says “Permission denied”, first run chmod +x script.sh.',
    },
    command: {
      nombre: 'Double-click (.command)',
      ayuda: 'A macOS script that opens with a double-click from Finder, in a Terminal window.',
      ejecutar:
        'Double-click it in Finder. The first time, macOS may ask for permission in Settings → Privacy & Security.',
    },
  },
  origen: { plantilla: 'Template', ia: 'With AI' },
  plantillas: {
    copiaBd: {
      nombre: 'Daily database backup',
      descripcion: 'MySQL, MariaDB or PostgreSQL, deleting the oldest backups.',
    },
    datosPrueba: {
      nombre: 'Database with made-up data',
      descripcion: 'Fictitious customers, products and orders for testing.',
    },
    auditoriaLinux: {
      nombre: 'Linux audit',
      descripcion: 'Users, sudo, SSH, firewall, SELinux, ports and SUID. Read-only.',
    },
    limpiezaTemporales: {
      nombre: 'Clean temporary files',
      descripcion: 'Deletes your temporary files older than a few days.',
    },
    respaldoCarpeta: {
      nombre: 'Folder backup',
      descripcion: 'Compresses it with the date and keeps only the latest copies.',
    },
    sitioResponde: {
      nombre: 'Check a website',
      descripcion: 'Tells whether an address responds; useful to monitor it.',
    },
    informeSistema: {
      nombre: 'Computer report',
      descripcion: 'System, processor, memory, disks and network in one file.',
    },
  },
  soloLinux: 'The Red Hat style audit only appears when you choose Linux.',
  campos: {
    motor: 'Engine',
    base: 'Database',
    usuario: 'User',
    servidor: 'Server',
    puerto: 'Port',
    carpeta: 'Destination folder',
    origen: 'Folder to back up',
    dias: 'Days to keep',
    hora: 'Time of day',
    url: 'Web address',
    filas: 'Made-up customers',
  },
  motores: { mysql: 'MySQL or MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Only for the scheduling command: the script does not schedule itself.',
  errorCampo: (campo) =>
    `Check “${campo}”: that value is not valid. Avoid quotes, $, %, &, semicolons and parentheses.`,
  errorPlantilla: 'The template could not be prepared for this system.',
  generar: 'Generate script',
  ia: {
    modelo: 'AI model',
    descripcion: 'What you want the script to do',
    marcador:
      'For example: every night, compress the Documents folder and keep the last 5 copies in D:\\Backups',
    ideas: 'Ideas',
    ejemplos: [
      'Daily backup of a MySQL database at 2:00, keeping 7 days',
      'Audit a Red Hat server: users, SSH, firewall and SELinux',
      'Create a PostgreSQL database with 100 made-up customers',
      'Warn me if the disk has less than 10 GB free',
    ],
    nube: 'If the model runs in the cloud, what you write is sent to that provider. Anything that looks like a key or a password is removed first.',
    descripcionCorta: 'Describe what you want in a bit more detail.',
    sinScript: 'The AI did not return a script. Describe it in more detail or try another model.',
    generar: 'Generate with AI',
    detener: 'Stop',
    generando: 'The AI is writing the script…',
    hecho: (proveedor, modelo) => `Written by ${proveedor} (${modelo}). Review it before using it.`,
  },
  riesgos: {
    titulo: 'Warning: this script makes sensitive changes',
    intro: 'Review these lines before saving or running it:',
    linea: (n) => `line ${n}`,
    veces: (n) => `${n} times`,
    ninguno: 'No sensitive commands were found. Still, review it before running it.',
    tipos: {
      borradoRecursivo: 'Deletes whole folders with everything in them',
      borrado: 'Deletes files',
      sql: 'Deletes or empties database data',
      disco: 'Formats a disk or writes to it directly',
      apagado: 'Shuts down or restarts the computer',
      registro: 'Changes the Windows registry',
      permisos: 'Changes the permissions of many files',
      descargaEjecuta: 'Downloads code from the internet and runs it',
      seguridad: 'Turns off a system protection',
      administrador: 'Asks for administrator rights',
    },
  },
  resultado: {
    vacio:
      'Choose a template or ask the AI for a script: it will appear here to review and change.',
    nombre: 'File name',
    editor: 'Script contents',
    guardar: 'Save script',
    copiar: 'Copy',
    guardadoTitulo: 'Script saved',
    guardadoEn: (ruta) => `It is in ${ruta}`,
    ejecutable: 'It is already marked as executable.',
    abrirCarpeta: 'Open folder',
    comoEjecutar: 'How to run it',
    explicacion: 'Explanation',
    errorGuardar:
      'The script could not be saved. Check that the folder exists and that you can write to it.',
  },
  programar: {
    titulo: 'Run it automatically every day',
    intro: {
      windows: 'Create a Task Scheduler task with this command, in Command Prompt:',
      linux: 'Add it to cron with this command, in a terminal:',
      macos: 'Save this file in the folder shown and then run the command in a terminal:',
    },
    copiarArchivo: 'Copy file',
    copiar: 'Copy command',
    ejemplo: 'The path is an example: save the script and the command will show the real path.',
    aviso:
      'WolfCore Dev does not schedule anything on its own: copy the command and run it yourself only if you want to.',
  },
  exe: {
    intro:
      'Create an .exe program that carries your script inside, with the icon you choose. When opened, it runs the script and returns its result.',
    ventana: 'Window',
    consola: 'With a visible console',
    oculta: 'No window',
    icono: 'Icon (optional)',
    sinIcono: 'No icon: the Windows one will be used.',
    elegirIcono: 'Choose icon',
    quitarIcono: 'Remove icon',
    iconoReducido: 'The image will be reduced to 256 × 256 pixels.',
    iconoInvalido: 'That file is not a valid .ico icon or .png image.',
    avisoTitulo: 'Before creating it',
    aviso:
      'Some antivirus programs flag .exe files made this way as suspicious (a false positive) because they are not signed. If that happens, use the script as it is or sign the .exe with your own certificate.',
    crear: 'Create .exe',
    confirmarTitulo: 'Create the .exe?',
    confirmarTexto:
      'It is compiled with the C# compiler that Windows already includes, without downloading anything. The .exe is not signed and some antivirus may flag it. Nothing runs now.',
    confirmar: 'Create .exe',
    hechoTitulo: '.exe created',
    hecho: (ruta) => `It is in ${ruta}`,
    soloDesdeWindows: 'The .exe can only be created with WolfCore Dev open on Windows.',
    sinCompilador:
      'This Windows does not have the .NET Framework 4 C# compiler (csc.exe), so the .exe cannot be created. You can use the script as it is.',
    sinContenido: 'First generate or write a script.',
    soloTiposWindows: 'Only .bat, .cmd and .ps1 scripts can be turned into an .exe.',
    otros: {
      intro:
        'On Linux and macOS there is no need to convert it: the script itself runs like a program.',
      linux: [
        'Saved from Linux or macOS, WolfCore Dev already marks it as executable; if you copy it from Windows, run chmod +x name.sh.',
        'Run it in a terminal with ./name.sh from its folder.',
        'To use it from any folder, copy it to ~/.local/bin.',
      ],
      macos: [
        'Saved from Linux or macOS, WolfCore Dev already marks it as executable; if you copy it from Windows, run chmod +x name.sh.',
        'Choose the .command type to open it with a double-click from Finder.',
        'The first time, macOS may ask for permission in Settings → Privacy & Security.',
      ],
    },
    errores: {
      sinCompilador: 'This Windows does not have the .NET Framework 4 C# compiler (csc.exe).',
      sinConfirmar: 'Confirm before creating the .exe.',
      tipo: 'Only .bat, .cmd and .ps1 scripts can be turned into an .exe.',
      contenido: 'The script is empty or too large.',
      iconoInvalido: 'That file is not a valid .ico icon or .png image.',
      pngGrande: 'The PNG image is larger than 256 × 256 pixels.',
      ocupado: 'Another .exe is already being created. Wait for it to finish.',
      fallo: 'The .exe could not be created. Nothing was left half done.',
    },
  },
};

const pt: TextosCrearScripts = {
  tarjeta: {
    nombre: 'Criar scripts',
    descripcion:
      'Scripts para Windows, Linux e macOS com modelos ou com IA; salve-os ou transforme-os em .exe.',
  },
  claves: 'automatizar tarefa agendada cópia backup auditoria executável ícone modelo',
  intro:
    'Crie scripts que fazem tarefas por você: cópias diárias de um banco de dados, limpezas, relatórios ou uma auditoria. Escolha o sistema, comece por um modelo ou descreva-o para a IA escrever, revise e salve com a extensão certa.',
  titulos: {
    sistema: 'Sistema e tipo',
    tipo: 'Tipo de script',
    origen: 'Como começar',
    plantilla: 'Modelos',
    resultado: 'Seu script',
    exe: 'Transformar em .exe',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'O mais completo no Windows: trabalha com arquivos, serviços e o sistema.',
      ejecutar:
        'Clique com o botão direito no arquivo → “Executar com o PowerShell”, ou num console: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Lote (.bat)',
      ayuda: 'O clássico do Windows: abre com clique duplo e funciona em qualquer computador.',
      ejecutar: 'Clique duplo no arquivo, ou digite o nome dele no Prompt de Comando.',
    },
    cmd: {
      nombre: 'Comandos (.cmd)',
      ayuda: 'Igual ao .bat, com a extensão moderna do Prompt de Comando.',
      ejecutar: 'Clique duplo no arquivo, ou digite o nome dele no Prompt de Comando.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'O padrão no Linux e no macOS: roda num terminal.',
      ejecutar:
        'Em um terminal, na pasta dele: ./script.sh. Se aparecer «Permissão negada», rode antes chmod +x script.sh.',
    },
    command: {
      nombre: 'Clique duplo (.command)',
      ayuda: 'Um script do macOS que abre com clique duplo no Finder, numa janela do Terminal.',
      ejecutar:
        'Clique duplo no Finder. Na primeira vez, o macOS pode pedir permissão em Ajustes → Privacidade e Segurança.',
    },
  },
  origen: { plantilla: 'Modelo', ia: 'Com IA' },
  plantillas: {
    copiaBd: {
      nombre: 'Cópia diária de um banco',
      descripcion: 'MySQL, MariaDB ou PostgreSQL, apagando as cópias mais antigas.',
    },
    datosPrueba: {
      nombre: 'Banco com dados inventados',
      descripcion: 'Clientes, produtos e pedidos fictícios para testes.',
    },
    auditoriaLinux: {
      nombre: 'Auditoria do Linux',
      descripcion: 'Usuários, sudo, SSH, firewall, SELinux, portas e SUID. Só lê.',
    },
    limpiezaTemporales: {
      nombre: 'Limpar temporários',
      descripcion: 'Apaga seus arquivos temporários com mais de alguns dias.',
    },
    respaldoCarpeta: {
      nombre: 'Backup de uma pasta',
      descripcion: 'Compacta com a data e guarda só as últimas cópias.',
    },
    sitioResponde: {
      nombre: 'Verificar um site',
      descripcion: 'Diz se um endereço responde; serve para monitorá-lo.',
    },
    informeSistema: {
      nombre: 'Relatório do computador',
      descripcion: 'Sistema, processador, memória, discos e rede num arquivo.',
    },
  },
  soloLinux: 'A auditoria no estilo Red Hat só aparece ao escolher Linux.',
  campos: {
    motor: 'Motor',
    base: 'Banco de dados',
    usuario: 'Usuário',
    servidor: 'Servidor',
    puerto: 'Porta',
    carpeta: 'Pasta de destino',
    origen: 'Pasta a copiar',
    dias: 'Dias a manter',
    hora: 'Hora de cada dia',
    url: 'Endereço web',
    filas: 'Clientes inventados',
  },
  motores: { mysql: 'MySQL ou MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Só para o comando de agendamento: o script não se agenda sozinho.',
  errorCampo: (campo) =>
    `Revise “${campo}”: esse valor não serve. Evite aspas, $, %, &, ponto e vírgula e parênteses.`,
  errorPlantilla: 'Não foi possível preparar o modelo para este sistema.',
  generar: 'Gerar script',
  ia: {
    modelo: 'Modelo de IA',
    descripcion: 'O que você quer que o script faça',
    marcador:
      'Por exemplo: toda noite, compactar a pasta Documentos e guardar as 5 últimas cópias em D:\\Copias',
    ideas: 'Ideias',
    ejemplos: [
      'Cópia diária de um banco MySQL às 2:00, guardando 7 dias',
      'Auditoria de um servidor Red Hat: usuários, SSH, firewall e SELinux',
      'Criar um banco PostgreSQL com 100 clientes inventados',
      'Avisar se o disco tiver menos de 10 GB livres',
    ],
    nube: 'Se o modelo for da nuvem, o que você escrever é enviado a esse provedor. O que parecer uma chave ou senha é removido antes.',
    descripcionCorta: 'Descreva o que quer com um pouco mais de detalhe.',
    sinScript: 'A IA não devolveu um script. Descreva com mais detalhe ou tente outro modelo.',
    generar: 'Gerar com IA',
    detener: 'Parar',
    generando: 'A IA está escrevendo o script…',
    hecho: (proveedor, modelo) => `Escrito por ${proveedor} (${modelo}). Revise antes de usar.`,
  },
  riesgos: {
    titulo: 'Atenção: este script faz mudanças delicadas',
    intro: 'Revise estas linhas antes de salvar ou executar:',
    linea: (n) => `linha ${n}`,
    veces: (n) => `${n} vezes`,
    ninguno: 'Nenhum comando delicado encontrado. Mesmo assim, revise antes de executar.',
    tipos: {
      borradoRecursivo: 'Apaga pastas inteiras com tudo o que têm',
      borrado: 'Apaga arquivos',
      sql: 'Apaga ou esvazia dados de um banco',
      disco: 'Formata um disco ou escreve direto nele',
      apagado: 'Desliga ou reinicia o computador',
      registro: 'Altera o registro do Windows',
      permisos: 'Altera as permissões de muitos arquivos',
      descargaEjecuta: 'Baixa código da internet e o executa',
      seguridad: 'Desativa uma proteção do sistema',
      administrador: 'Pede permissões de administrador',
    },
  },
  resultado: {
    vacio: 'Escolha um modelo ou peça um script à IA: ele aparecerá aqui para revisar e alterar.',
    nombre: 'Nome do arquivo',
    editor: 'Conteúdo do script',
    guardar: 'Salvar script',
    copiar: 'Copiar',
    guardadoTitulo: 'Script salvo',
    guardadoEn: (ruta) => `Está em ${ruta}`,
    ejecutable: 'Ele já fica marcado como executável.',
    abrirCarpeta: 'Abrir pasta',
    comoEjecutar: 'Como executar',
    explicacion: 'Explicação',
    errorGuardar:
      'Não foi possível salvar o script. Verifique se a pasta existe e se você pode escrever nela.',
  },
  programar: {
    titulo: 'Executar sozinho todos os dias',
    intro: {
      windows: 'Crie uma tarefa no Agendador de Tarefas com este comando, no Prompt de Comando:',
      linux: 'Adicione ao cron com este comando, num terminal:',
      macos: 'Salve este arquivo na pasta indicada e depois execute o comando num terminal:',
    },
    copiarArchivo: 'Copiar arquivo',
    copiar: 'Copiar comando',
    ejemplo: 'O caminho é de exemplo: salve o script e o comando mostrará o caminho real.',
    aviso:
      'O WolfCore Dev não agenda nada por conta própria: copie o comando e execute-o você mesmo, só se quiser.',
  },
  exe: {
    intro:
      'Crie um programa .exe que leva seu script dentro, com o ícone que escolher. Ao abri-lo, ele executa o script e devolve o resultado.',
    ventana: 'Janela',
    consola: 'Com console visível',
    oculta: 'Sem janela',
    icono: 'Ícone (opcional)',
    sinIcono: 'Sem ícone: usará o do Windows.',
    elegirIcono: 'Escolher ícone',
    quitarIcono: 'Remover ícone',
    iconoReducido: 'A imagem será reduzida para 256 × 256 pixels.',
    iconoInvalido: 'Esse arquivo não é um ícone .ico nem uma imagem .png válida.',
    avisoTitulo: 'Antes de criar',
    aviso:
      'Alguns antivírus marcam como suspeitos os .exe feitos assim (um falso positivo), porque não são assinados. Se acontecer, use o script como está ou assine o .exe com seu próprio certificado.',
    crear: 'Criar .exe',
    confirmarTitulo: 'Criar o .exe?',
    confirmarTexto:
      'Ele é compilado com o compilador de C# que o Windows já traz, sem baixar nada. O .exe não é assinado e algum antivírus pode marcá-lo. Nada é executado agora.',
    confirmar: 'Criar .exe',
    hechoTitulo: '.exe criado',
    hecho: (ruta) => `Está em ${ruta}`,
    soloDesdeWindows: 'O .exe só pode ser criado com o WolfCore Dev aberto no Windows.',
    sinCompilador:
      'Este Windows não tem o compilador de C# do .NET Framework 4 (csc.exe), então não é possível criar o .exe. Você pode usar o script como está.',
    sinContenido: 'Primeiro gere ou escreva um script.',
    soloTiposWindows: 'Só scripts .bat, .cmd e .ps1 podem virar .exe.',
    otros: {
      intro: 'No Linux e no macOS não é preciso converter: o próprio script roda como um programa.',
      linux: [
        'Salvo no Linux ou macOS, o WolfCore Dev já o marca como executável; se você o copiar do Windows, use chmod +x nome.sh.',
        'Execute num terminal com ./nome.sh a partir da pasta dele.',
        'Para usá-lo de qualquer pasta, copie para ~/.local/bin.',
      ],
      macos: [
        'Salvo no Linux ou macOS, o WolfCore Dev já o marca como executável; se você o copiar do Windows, use chmod +x nome.sh.',
        'Escolha o tipo .command para abri-lo com clique duplo no Finder.',
        'Na primeira vez, o macOS pode pedir permissão em Ajustes → Privacidade e Segurança.',
      ],
    },
    errores: {
      sinCompilador: 'Este Windows não tem o compilador de C# (csc.exe) do .NET Framework 4.',
      sinConfirmar: 'Confirme antes de criar o .exe.',
      tipo: 'Só scripts .bat, .cmd e .ps1 podem virar .exe.',
      contenido: 'O script está vazio ou é grande demais.',
      iconoInvalido: 'Esse arquivo não é um ícone .ico nem uma imagem .png válida.',
      pngGrande: 'A imagem PNG mede mais de 256 × 256 pixels.',
      ocupado: 'Já está sendo criado outro .exe. Espere terminar.',
      fallo: 'Não foi possível criar o .exe. Nada ficou pela metade.',
    },
  },
};

const fr: TextosCrearScripts = {
  tarjeta: {
    nombre: 'Créer des scripts',
    descripcion:
      'Des scripts pour Windows, Linux et macOS à partir de modèles ou avec l’IA ; enregistrez-les ou convertissez-les en .exe.',
  },
  claves: 'automatiser tâche planifiée sauvegarde audit exécutable icône modèle',
  intro:
    'Créez des scripts qui font des tâches à votre place : sauvegardes quotidiennes d’une base de données, nettoyages, rapports ou un audit. Choisissez le système, partez d’un modèle ou décrivez-le pour que l’IA l’écrive, relisez-le et enregistrez-le avec son extension.',
  titulos: {
    sistema: 'Système et type',
    tipo: 'Type de script',
    origen: 'Pour commencer',
    plantilla: 'Modèles',
    resultado: 'Votre script',
    exe: 'Convertir en .exe',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Le plus complet sous Windows : fichiers, services et système.',
      ejecutar:
        'Clic droit sur le fichier → « Exécuter avec PowerShell », ou dans une console : powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Batch (.bat)',
      ayuda: 'Le classique de Windows : s’ouvre d’un double-clic et marche partout.',
      ejecutar: 'Double-cliquez sur le fichier, ou tapez son nom dans l’Invite de commandes.',
    },
    cmd: {
      nombre: 'Commandes (.cmd)',
      ayuda: 'Comme .bat, avec l’extension moderne de l’Invite de commandes.',
      ejecutar: 'Double-cliquez sur le fichier, ou tapez son nom dans l’Invite de commandes.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'La norme sous Linux et macOS : s’exécute dans un terminal.',
      ejecutar:
        'Dans un terminal, dans son dossier : ./script.sh. S’il affiche « Permission non accordée », lancez d’abord chmod +x script.sh.',
    },
    command: {
      nombre: 'Double-clic (.command)',
      ayuda:
        'Un script macOS qui s’ouvre d’un double-clic dans le Finder, dans une fenêtre Terminal.',
      ejecutar:
        'Double-cliquez dans le Finder. La première fois, macOS peut demander l’autorisation dans Réglages → Confidentialité et sécurité.',
    },
  },
  origen: { plantilla: 'Modèle', ia: 'Avec l’IA' },
  plantillas: {
    copiaBd: {
      nombre: 'Sauvegarde quotidienne d’une base',
      descripcion: 'MySQL, MariaDB ou PostgreSQL, en supprimant les plus anciennes.',
    },
    datosPrueba: {
      nombre: 'Base avec données inventées',
      descripcion: 'Clients, produits et commandes fictifs pour tester.',
    },
    auditoriaLinux: {
      nombre: 'Audit Linux',
      descripcion: 'Utilisateurs, sudo, SSH, pare-feu, SELinux, ports et SUID. Lecture seule.',
    },
    limpiezaTemporales: {
      nombre: 'Nettoyer les temporaires',
      descripcion: 'Supprime vos fichiers temporaires de plus de quelques jours.',
    },
    respaldoCarpeta: {
      nombre: 'Sauvegarde d’un dossier',
      descripcion: 'Le compresse avec la date et ne garde que les dernières copies.',
    },
    sitioResponde: {
      nombre: 'Vérifier un site web',
      descripcion: 'Indique si une adresse répond ; utile pour la surveiller.',
    },
    informeSistema: {
      nombre: 'Rapport de l’ordinateur',
      descripcion: 'Système, processeur, mémoire, disques et réseau dans un fichier.',
    },
  },
  soloLinux: 'L’audit façon Red Hat n’apparaît qu’en choisissant Linux.',
  campos: {
    motor: 'Moteur',
    base: 'Base de données',
    usuario: 'Utilisateur',
    servidor: 'Serveur',
    puerto: 'Port',
    carpeta: 'Dossier de destination',
    origen: 'Dossier à sauvegarder',
    dias: 'Jours conservés',
    hora: 'Heure chaque jour',
    url: 'Adresse web',
    filas: 'Clients inventés',
  },
  motores: { mysql: 'MySQL ou MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Seulement pour la commande de planification : le script ne se planifie pas seul.',
  errorCampo: (campo) =>
    `Vérifiez « ${campo} » : cette valeur n’est pas valide. Évitez guillemets, $, %, &, points-virgules et parenthèses.`,
  errorPlantilla: 'Impossible de préparer le modèle pour ce système.',
  generar: 'Générer le script',
  ia: {
    modelo: 'Modèle d’IA',
    descripcion: 'Ce que le script doit faire',
    marcador:
      'Par exemple : chaque nuit, compresser le dossier Documents et garder les 5 dernières copies dans D:\\Copies',
    ideas: 'Idées',
    ejemplos: [
      'Sauvegarde quotidienne d’une base MySQL à 2 h, en gardant 7 jours',
      'Audit d’un serveur Red Hat : utilisateurs, SSH, pare-feu et SELinux',
      'Créer une base PostgreSQL avec 100 clients inventés',
      'Prévenir si le disque a moins de 10 Go libres',
    ],
    nube: 'Si le modèle est dans le cloud, ce que vous écrivez est envoyé à ce fournisseur. Ce qui ressemble à une clé ou à un mot de passe est retiré avant.',
    descripcionCorta: 'Décrivez ce que vous voulez avec un peu plus de détails.',
    sinScript:
      'L’IA n’a pas renvoyé de script. Décrivez-le avec plus de détails ou essayez un autre modèle.',
    generar: 'Générer avec l’IA',
    detener: 'Arrêter',
    generando: 'L’IA écrit le script…',
    hecho: (proveedor, modelo) =>
      `Écrit par ${proveedor} (${modelo}). Relisez-le avant de l’utiliser.`,
  },
  riesgos: {
    titulo: 'Attention : ce script fait des changements délicats',
    intro: 'Relisez ces lignes avant de l’enregistrer ou de l’exécuter :',
    linea: (n) => `ligne ${n}`,
    veces: (n) => `${n} fois`,
    ninguno: 'Aucune commande délicate trouvée. Relisez-le quand même avant de l’exécuter.',
    tipos: {
      borradoRecursivo: 'Supprime des dossiers entiers avec tout leur contenu',
      borrado: 'Supprime des fichiers',
      sql: 'Supprime ou vide des données d’une base',
      disco: 'Formate un disque ou écrit directement dessus',
      apagado: 'Éteint ou redémarre l’ordinateur',
      registro: 'Modifie le registre de Windows',
      permisos: 'Modifie les permissions de nombreux fichiers',
      descargaEjecuta: 'Télécharge du code depuis Internet et l’exécute',
      seguridad: 'Désactive une protection du système',
      administrador: 'Demande les droits d’administrateur',
    },
  },
  resultado: {
    vacio:
      'Choisissez un modèle ou demandez un script à l’IA : il apparaîtra ici pour le relire et le modifier.',
    nombre: 'Nom du fichier',
    editor: 'Contenu du script',
    guardar: 'Enregistrer le script',
    copiar: 'Copier',
    guardadoTitulo: 'Script enregistré',
    guardadoEn: (ruta) => `Il se trouve dans ${ruta}`,
    ejecutable: 'Il est déjà marqué comme exécutable.',
    abrirCarpeta: 'Ouvrir le dossier',
    comoEjecutar: 'Comment l’exécuter',
    explicacion: 'Explication',
    errorGuardar:
      'Impossible d’enregistrer le script. Vérifiez que le dossier existe et que vous pouvez y écrire.',
  },
  programar: {
    titulo: 'L’exécuter automatiquement chaque jour',
    intro: {
      windows:
        'Créez une tâche dans le Planificateur de tâches avec cette commande, dans l’Invite de commandes :',
      linux: 'Ajoutez-le à cron avec cette commande, dans un terminal :',
      macos:
        'Enregistrez ce fichier dans le dossier indiqué, puis exécutez la commande dans un terminal :',
    },
    copiarArchivo: 'Copier le fichier',
    copiar: 'Copier la commande',
    ejemplo:
      'Le chemin est un exemple : enregistrez le script et la commande affichera le vrai chemin.',
    aviso:
      'WolfCore Dev ne planifie rien de lui-même : copiez la commande et exécutez-la vous-même seulement si vous le souhaitez.',
  },
  exe: {
    intro:
      'Créez un programme .exe qui contient votre script, avec l’icône de votre choix. À l’ouverture, il exécute le script et renvoie son résultat.',
    ventana: 'Fenêtre',
    consola: 'Avec console visible',
    oculta: 'Sans fenêtre',
    icono: 'Icône (facultatif)',
    sinIcono: 'Sans icône : celle de Windows sera utilisée.',
    elegirIcono: 'Choisir une icône',
    quitarIcono: 'Retirer l’icône',
    iconoReducido: 'L’image sera réduite à 256 × 256 pixels.',
    iconoInvalido: 'Ce fichier n’est ni une icône .ico ni une image .png valide.',
    avisoTitulo: 'Avant de le créer',
    aviso:
      'Certains antivirus signalent comme suspects les .exe créés ainsi (faux positif), car ils ne sont pas signés. Si cela arrive, utilisez le script tel quel ou signez le .exe avec votre propre certificat.',
    crear: 'Créer le .exe',
    confirmarTitulo: 'Créer le .exe ?',
    confirmarTexto:
      'Il est compilé avec le compilateur C# déjà fourni avec Windows, sans rien télécharger. Le .exe n’est pas signé et un antivirus pourrait le signaler. Rien n’est exécuté maintenant.',
    confirmar: 'Créer le .exe',
    hechoTitulo: '.exe créé',
    hecho: (ruta) => `Il se trouve dans ${ruta}`,
    soloDesdeWindows: 'Le .exe ne peut être créé qu’avec WolfCore Dev ouvert sous Windows.',
    sinCompilador:
      'Ce Windows n’a pas le compilateur C# du .NET Framework 4 (csc.exe) : impossible de créer le .exe. Vous pouvez utiliser le script tel quel.',
    sinContenido: 'Générez ou écrivez d’abord un script.',
    soloTiposWindows: 'Seuls les scripts .bat, .cmd et .ps1 peuvent être convertis en .exe.',
    otros: {
      intro:
        'Sous Linux et macOS, inutile de le convertir : le script lui-même s’exécute comme un programme.',
      linux: [
        'Enregistré sous Linux ou macOS, WolfCore Dev le marque déjà comme exécutable ; s’il vient de Windows, lancez chmod +x nom.sh.',
        'Exécutez-le dans un terminal avec ./nom.sh depuis son dossier.',
        'Pour l’utiliser depuis n’importe quel dossier, copiez-le dans ~/.local/bin.',
      ],
      macos: [
        'Enregistré sous Linux ou macOS, WolfCore Dev le marque déjà comme exécutable ; s’il vient de Windows, lancez chmod +x nom.sh.',
        'Choisissez le type .command pour l’ouvrir d’un double-clic dans le Finder.',
        'La première fois, macOS peut demander l’autorisation dans Réglages → Confidentialité et sécurité.',
      ],
    },
    errores: {
      sinCompilador: 'Ce Windows n’a pas le compilateur C# (csc.exe) du .NET Framework 4.',
      sinConfirmar: 'Confirmez avant de créer le .exe.',
      tipo: 'Seuls les scripts .bat, .cmd et .ps1 peuvent être convertis en .exe.',
      contenido: 'Le script est vide ou trop volumineux.',
      iconoInvalido: 'Ce fichier n’est ni une icône .ico ni une image .png valide.',
      pngGrande: 'L’image PNG dépasse 256 × 256 pixels.',
      ocupado: 'Un autre .exe est déjà en cours de création. Attendez la fin.',
      fallo: 'Impossible de créer le .exe. Rien n’est resté à moitié fait.',
    },
  },
};

const de: TextosCrearScripts = {
  tarjeta: {
    nombre: 'Skripte erstellen',
    descripcion:
      'Skripte für Windows, Linux und macOS aus Vorlagen oder mit KI; speichern oder in eine .exe umwandeln.',
  },
  claves: 'automatisieren geplante aufgabe sicherung audit ausführbar symbol vorlage',
  intro:
    'Erstellen Sie Skripte, die Aufgaben für Sie erledigen: tägliche Datenbanksicherungen, Bereinigungen, Berichte oder ein Audit. Wählen Sie das System, starten Sie mit einer Vorlage oder beschreiben Sie es, damit die KI es schreibt, prüfen Sie es und speichern Sie es mit der richtigen Endung.',
  titulos: {
    sistema: 'System und Typ',
    tipo: 'Skripttyp',
    origen: 'So starten Sie',
    plantilla: 'Vorlagen',
    resultado: 'Ihr Skript',
    exe: 'In eine .exe umwandeln',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Das umfassendste unter Windows: Dateien, Dienste und System.',
      ejecutar:
        'Rechtsklick auf die Datei → „Mit PowerShell ausführen“, oder in einer Konsole: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Batch (.bat)',
      ayuda: 'Der Windows-Klassiker: öffnet per Doppelklick und läuft auf jedem PC.',
      ejecutar: 'Doppelklick auf die Datei, oder ihren Namen in der Eingabeaufforderung eingeben.',
    },
    cmd: {
      nombre: 'Befehle (.cmd)',
      ayuda: 'Wie .bat, mit der modernen Endung der Eingabeaufforderung.',
      ejecutar: 'Doppelklick auf die Datei, oder ihren Namen in der Eingabeaufforderung eingeben.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'Der Standard unter Linux und macOS: läuft in einem Terminal.',
      ejecutar:
        'In einem Terminal, in seinem Ordner: ./script.sh. Bei „Keine Berechtigung“ zuerst chmod +x script.sh ausführen.',
    },
    command: {
      nombre: 'Doppelklick (.command)',
      ayuda: 'Ein macOS-Skript, das per Doppelklick im Finder in einem Terminal-Fenster startet.',
      ejecutar:
        'Doppelklick im Finder. Beim ersten Mal fragt macOS eventuell unter Einstellungen → Datenschutz & Sicherheit nach.',
    },
  },
  origen: { plantilla: 'Vorlage', ia: 'Mit KI' },
  plantillas: {
    copiaBd: {
      nombre: 'Tägliche Datenbanksicherung',
      descripcion: 'MySQL, MariaDB oder PostgreSQL, ältere Sicherungen werden gelöscht.',
    },
    datosPrueba: {
      nombre: 'Datenbank mit erfundenen Daten',
      descripcion: 'Fiktive Kunden, Produkte und Bestellungen zum Testen.',
    },
    auditoriaLinux: {
      nombre: 'Linux-Audit',
      descripcion: 'Benutzer, sudo, SSH, Firewall, SELinux, Ports und SUID. Nur lesend.',
    },
    limpiezaTemporales: {
      nombre: 'Temporäre Dateien bereinigen',
      descripcion: 'Löscht Ihre temporären Dateien, die älter als einige Tage sind.',
    },
    respaldoCarpeta: {
      nombre: 'Ordner sichern',
      descripcion: 'Packt ihn mit Datum und behält nur die letzten Kopien.',
    },
    sitioResponde: {
      nombre: 'Website prüfen',
      descripcion: 'Zeigt, ob eine Adresse antwortet; gut zur Überwachung.',
    },
    informeSistema: {
      nombre: 'Computerbericht',
      descripcion: 'System, Prozessor, Speicher, Laufwerke und Netzwerk in einer Datei.',
    },
  },
  soloLinux: 'Das Audit im Red-Hat-Stil erscheint nur, wenn Sie Linux wählen.',
  campos: {
    motor: 'Datenbanksystem',
    base: 'Datenbank',
    usuario: 'Benutzer',
    servidor: 'Server',
    puerto: 'Port',
    carpeta: 'Zielordner',
    origen: 'Zu sichernder Ordner',
    dias: 'Aufbewahrte Tage',
    hora: 'Uhrzeit pro Tag',
    url: 'Webadresse',
    filas: 'Erfundene Kunden',
  },
  motores: { mysql: 'MySQL oder MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Nur für den Planungsbefehl: das Skript plant sich nicht selbst ein.',
  errorCampo: (campo) =>
    `Prüfen Sie „${campo}“: Dieser Wert ist ungültig. Vermeiden Sie Anführungszeichen, $, %, &, Semikolons und Klammern.`,
  errorPlantilla: 'Die Vorlage konnte für dieses System nicht vorbereitet werden.',
  generar: 'Skript erzeugen',
  ia: {
    modelo: 'KI-Modell',
    descripcion: 'Was das Skript tun soll',
    marcador:
      'Zum Beispiel: jede Nacht den Ordner Dokumente packen und die letzten 5 Kopien in D:\\Kopien behalten',
    ideas: 'Ideen',
    ejemplos: [
      'Tägliche Sicherung einer MySQL-Datenbank um 2:00, 7 Tage aufbewahren',
      'Audit eines Red-Hat-Servers: Benutzer, SSH, Firewall und SELinux',
      'Eine PostgreSQL-Datenbank mit 100 erfundenen Kunden anlegen',
      'Warnen, wenn das Laufwerk weniger als 10 GB frei hat',
    ],
    nube: 'Läuft das Modell in der Cloud, wird Ihr Text an diesen Anbieter gesendet. Was wie ein Schlüssel oder Passwort aussieht, wird vorher entfernt.',
    descripcionCorta: 'Beschreiben Sie etwas genauer, was Sie möchten.',
    sinScript:
      'Die KI hat kein Skript geliefert. Beschreiben Sie es genauer oder versuchen Sie ein anderes Modell.',
    generar: 'Mit KI erzeugen',
    detener: 'Stoppen',
    generando: 'Die KI schreibt das Skript…',
    hecho: (proveedor, modelo) =>
      `Geschrieben von ${proveedor} (${modelo}). Prüfen Sie es vor der Verwendung.`,
  },
  riesgos: {
    titulo: 'Achtung: Dieses Skript nimmt heikle Änderungen vor',
    intro: 'Prüfen Sie diese Zeilen, bevor Sie es speichern oder ausführen:',
    linea: (n) => `Zeile ${n}`,
    veces: (n) => `${n}-mal`,
    ninguno: 'Keine heiklen Befehle gefunden. Prüfen Sie es trotzdem vor dem Ausführen.',
    tipos: {
      borradoRecursivo: 'Löscht ganze Ordner mit ihrem gesamten Inhalt',
      borrado: 'Löscht Dateien',
      sql: 'Löscht oder leert Daten einer Datenbank',
      disco: 'Formatiert ein Laufwerk oder schreibt direkt darauf',
      apagado: 'Fährt den Computer herunter oder startet ihn neu',
      registro: 'Ändert die Windows-Registrierung',
      permisos: 'Ändert die Berechtigungen vieler Dateien',
      descargaEjecuta: 'Lädt Code aus dem Internet und führt ihn aus',
      seguridad: 'Schaltet einen Systemschutz ab',
      administrador: 'Verlangt Administratorrechte',
    },
  },
  resultado: {
    vacio:
      'Wählen Sie eine Vorlage oder bitten Sie die KI um ein Skript: Es erscheint hier zum Prüfen und Ändern.',
    nombre: 'Dateiname',
    editor: 'Inhalt des Skripts',
    guardar: 'Skript speichern',
    copiar: 'Kopieren',
    guardadoTitulo: 'Skript gespeichert',
    guardadoEn: (ruta) => `Es liegt in ${ruta}`,
    ejecutable: 'Es ist bereits als ausführbar markiert.',
    abrirCarpeta: 'Ordner öffnen',
    comoEjecutar: 'So führen Sie es aus',
    explicacion: 'Erklärung',
    errorGuardar:
      'Das Skript konnte nicht gespeichert werden. Prüfen Sie, ob der Ordner existiert und beschreibbar ist.',
  },
  programar: {
    titulo: 'Jeden Tag automatisch ausführen',
    intro: {
      windows:
        'Erstellen Sie mit diesem Befehl in der Eingabeaufforderung eine Aufgabe in der Aufgabenplanung:',
      linux: 'Fügen Sie es mit diesem Befehl in einem Terminal zu cron hinzu:',
      macos:
        'Speichern Sie diese Datei im angegebenen Ordner und führen Sie dann den Befehl in einem Terminal aus:',
    },
    copiarArchivo: 'Datei kopieren',
    copiar: 'Befehl kopieren',
    ejemplo:
      'Der Pfad ist ein Beispiel: Speichern Sie das Skript, dann zeigt der Befehl den echten Pfad.',
    aviso:
      'WolfCore Dev plant nichts von selbst: Kopieren Sie den Befehl und führen Sie ihn selbst aus, nur wenn Sie möchten.',
  },
  exe: {
    intro:
      'Erstellen Sie ein .exe-Programm, das Ihr Skript enthält, mit dem Symbol Ihrer Wahl. Beim Öffnen führt es das Skript aus und gibt sein Ergebnis zurück.',
    ventana: 'Fenster',
    consola: 'Mit sichtbarer Konsole',
    oculta: 'Ohne Fenster',
    icono: 'Symbol (optional)',
    sinIcono: 'Ohne Symbol: Das von Windows wird verwendet.',
    elegirIcono: 'Symbol wählen',
    quitarIcono: 'Symbol entfernen',
    iconoReducido: 'Das Bild wird auf 256 × 256 Pixel verkleinert.',
    iconoInvalido: 'Diese Datei ist kein gültiges .ico-Symbol und kein .png-Bild.',
    avisoTitulo: 'Bevor Sie sie erstellen',
    aviso:
      'Manche Virenscanner stufen so erstellte .exe als verdächtig ein (Fehlalarm), weil sie nicht signiert sind. Passiert das, verwenden Sie das Skript direkt oder signieren Sie die .exe mit Ihrem eigenen Zertifikat.',
    crear: '.exe erstellen',
    confirmarTitulo: 'Die .exe erstellen?',
    confirmarTexto:
      'Sie wird mit dem C#-Compiler kompiliert, den Windows schon mitbringt, ohne etwas herunterzuladen. Die .exe ist nicht signiert und ein Virenscanner könnte sie melden. Jetzt wird nichts ausgeführt.',
    confirmar: '.exe erstellen',
    hechoTitulo: '.exe erstellt',
    hecho: (ruta) => `Sie liegt in ${ruta}`,
    soloDesdeWindows: 'Die .exe kann nur mit WolfCore Dev unter Windows erstellt werden.',
    sinCompilador:
      'Diesem Windows fehlt der C#-Compiler von .NET Framework 4 (csc.exe), daher kann keine .exe erstellt werden. Sie können das Skript direkt verwenden.',
    sinContenido: 'Erzeugen oder schreiben Sie zuerst ein Skript.',
    soloTiposWindows: 'Nur .bat-, .cmd- und .ps1-Skripte lassen sich in eine .exe umwandeln.',
    otros: {
      intro:
        'Unter Linux und macOS ist keine Umwandlung nötig: Das Skript selbst läuft wie ein Programm.',
      linux: [
        'Unter Linux oder macOS gespeichert, markiert WolfCore Dev es bereits als ausführbar; kommt es von Windows, chmod +x name.sh ausführen.',
        'Führen Sie es in einem Terminal mit ./name.sh in seinem Ordner aus.',
        'Um es aus jedem Ordner zu nutzen, kopieren Sie es nach ~/.local/bin.',
      ],
      macos: [
        'Unter Linux oder macOS gespeichert, markiert WolfCore Dev es bereits als ausführbar; kommt es von Windows, chmod +x name.sh ausführen.',
        'Wählen Sie den Typ .command, um es per Doppelklick im Finder zu öffnen.',
        'Beim ersten Mal fragt macOS eventuell unter Einstellungen → Datenschutz & Sicherheit nach.',
      ],
    },
    errores: {
      sinCompilador: 'Diesem Windows fehlt der C#-Compiler (csc.exe) von .NET Framework 4.',
      sinConfirmar: 'Bestätigen Sie, bevor Sie die .exe erstellen.',
      tipo: 'Nur .bat-, .cmd- und .ps1-Skripte lassen sich in eine .exe umwandeln.',
      contenido: 'Das Skript ist leer oder zu groß.',
      iconoInvalido: 'Diese Datei ist kein gültiges .ico-Symbol und kein .png-Bild.',
      pngGrande: 'Das PNG-Bild ist größer als 256 × 256 Pixel.',
      ocupado: 'Es wird bereits eine andere .exe erstellt. Warten Sie, bis sie fertig ist.',
      fallo: 'Die .exe konnte nicht erstellt werden. Es blieb nichts halb fertig zurück.',
    },
  },
};

const it: TextosCrearScripts = {
  tarjeta: {
    nombre: 'Crea script',
    descripcion:
      'Script per Windows, Linux e macOS da modelli o con l’IA; salvali o trasformali in .exe.',
  },
  claves: 'automatizzare attività pianificata copia backup audit eseguibile icona modello',
  intro:
    'Crea script che svolgono compiti al posto tuo: copie giornaliere di un database, pulizie, report o un audit. Scegli il sistema, parti da un modello o descrivilo perché lo scriva l’IA, controllalo e salvalo con la sua estensione.',
  titulos: {
    sistema: 'Sistema e tipo',
    tipo: 'Tipo di script',
    origen: 'Come iniziare',
    plantilla: 'Modelli',
    resultado: 'Il tuo script',
    exe: 'Trasforma in .exe',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Il più completo su Windows: file, servizi e sistema.',
      ejecutar:
        'Clic destro sul file → «Esegui con PowerShell», oppure in una console: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Batch (.bat)',
      ayuda: 'Il classico di Windows: si apre con doppio clic e funziona ovunque.',
      ejecutar: 'Doppio clic sul file, o scrivi il suo nome nel Prompt dei comandi.',
    },
    cmd: {
      nombre: 'Comandi (.cmd)',
      ayuda: 'Come .bat, con l’estensione moderna del Prompt dei comandi.',
      ejecutar: 'Doppio clic sul file, o scrivi il suo nome nel Prompt dei comandi.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'Lo standard su Linux e macOS: si esegue in un terminale.',
      ejecutar:
        'In un terminale, nella sua cartella: ./script.sh. Se dice «Permesso negato», esegua prima chmod +x script.sh.',
    },
    command: {
      nombre: 'Doppio clic (.command)',
      ayuda:
        'Uno script macOS che si apre con doppio clic dal Finder, in una finestra di Terminale.',
      ejecutar:
        'Doppio clic nel Finder. La prima volta macOS può chiedere il permesso in Impostazioni → Privacy e sicurezza.',
    },
  },
  origen: { plantilla: 'Modello', ia: 'Con l’IA' },
  plantillas: {
    copiaBd: {
      nombre: 'Copia giornaliera di un database',
      descripcion: 'MySQL, MariaDB o PostgreSQL, eliminando le copie più vecchie.',
    },
    datosPrueba: {
      nombre: 'Database con dati inventati',
      descripcion: 'Clienti, prodotti e ordini fittizi per i test.',
    },
    auditoriaLinux: {
      nombre: 'Audit di Linux',
      descripcion: 'Utenti, sudo, SSH, firewall, SELinux, porte e SUID. Solo lettura.',
    },
    limpiezaTemporales: {
      nombre: 'Pulisci i temporanei',
      descripcion: 'Elimina i tuoi file temporanei più vecchi di qualche giorno.',
    },
    respaldoCarpeta: {
      nombre: 'Backup di una cartella',
      descripcion: 'La comprime con la data e tiene solo le ultime copie.',
    },
    sitioResponde: {
      nombre: 'Controlla un sito web',
      descripcion: 'Dice se un indirizzo risponde; utile per monitorarlo.',
    },
    informeSistema: {
      nombre: 'Report del computer',
      descripcion: 'Sistema, processore, memoria, dischi e rete in un file.',
    },
  },
  soloLinux: 'L’audit in stile Red Hat appare solo scegliendo Linux.',
  campos: {
    motor: 'Motore',
    base: 'Database',
    usuario: 'Utente',
    servidor: 'Server',
    puerto: 'Porta',
    carpeta: 'Cartella di destinazione',
    origen: 'Cartella da salvare',
    dias: 'Giorni conservati',
    hora: 'Ora di ogni giorno',
    url: 'Indirizzo web',
    filas: 'Clienti inventati',
  },
  motores: { mysql: 'MySQL o MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Solo per il comando di pianificazione: lo script non si pianifica da solo.',
  errorCampo: (campo) =>
    `Controlla «${campo}»: quel valore non va bene. Evita virgolette, $, %, &, punto e virgola e parentesi.`,
  errorPlantilla: 'Impossibile preparare il modello per questo sistema.',
  generar: 'Genera script',
  ia: {
    modelo: 'Modello di IA',
    descripcion: 'Cosa vuoi che faccia lo script',
    marcador:
      'Ad esempio: ogni notte, comprimere la cartella Documenti e tenere le ultime 5 copie in D:\\Copie',
    ideas: 'Idee',
    ejemplos: [
      'Copia giornaliera di un database MySQL alle 2:00, tenendo 7 giorni',
      'Audit di un server Red Hat: utenti, SSH, firewall e SELinux',
      'Creare un database PostgreSQL con 100 clienti inventati',
      'Avvisare se il disco ha meno di 10 GB liberi',
    ],
    nube: 'Se il modello è nel cloud, ciò che scrivi viene inviato a quel fornitore. Ciò che sembra una chiave o una password viene rimosso prima.',
    descripcionCorta: 'Descrivi ciò che vuoi con qualche dettaglio in più.',
    sinScript: 'L’IA non ha restituito uno script. Descrivilo meglio o prova un altro modello.',
    generar: 'Genera con l’IA',
    detener: 'Ferma',
    generando: 'L’IA sta scrivendo lo script…',
    hecho: (proveedor, modelo) =>
      `Scritto da ${proveedor} (${modelo}). Controllalo prima di usarlo.`,
  },
  riesgos: {
    titulo: 'Attenzione: questo script fa modifiche delicate',
    intro: 'Controlla queste righe prima di salvarlo o eseguirlo:',
    linea: (n) => `riga ${n}`,
    veces: (n) => `${n} volte`,
    ninguno: 'Nessun comando delicato trovato. Controllalo comunque prima di eseguirlo.',
    tipos: {
      borradoRecursivo: 'Elimina intere cartelle con tutto il contenuto',
      borrado: 'Elimina file',
      sql: 'Elimina o svuota dati di un database',
      disco: 'Formatta un disco o ci scrive direttamente',
      apagado: 'Spegne o riavvia il computer',
      registro: 'Modifica il registro di Windows',
      permisos: 'Modifica i permessi di molti file',
      descargaEjecuta: 'Scarica codice da Internet e lo esegue',
      seguridad: 'Disattiva una protezione del sistema',
      administrador: 'Chiede i permessi di amministratore',
    },
  },
  resultado: {
    vacio:
      'Scegli un modello o chiedi uno script all’IA: comparirà qui per controllarlo e modificarlo.',
    nombre: 'Nome del file',
    editor: 'Contenuto dello script',
    guardar: 'Salva script',
    copiar: 'Copia',
    guardadoTitulo: 'Script salvato',
    guardadoEn: (ruta) => `Si trova in ${ruta}`,
    ejecutable: 'È già contrassegnato come eseguibile.',
    abrirCarpeta: 'Apri cartella',
    comoEjecutar: 'Come eseguirlo',
    explicacion: 'Spiegazione',
    errorGuardar:
      'Impossibile salvare lo script. Verifica che la cartella esista e che tu possa scriverci.',
  },
  programar: {
    titulo: 'Eseguirlo da solo ogni giorno',
    intro: {
      windows:
        'Crea un’attività nell’Utilità di pianificazione con questo comando, nel Prompt dei comandi:',
      linux: 'Aggiungilo a cron con questo comando, in un terminale:',
      macos: 'Salva questo file nella cartella indicata e poi esegui il comando in un terminale:',
    },
    copiarArchivo: 'Copia file',
    copiar: 'Copia comando',
    ejemplo: 'Il percorso è d’esempio: salva lo script e il comando mostrerà il percorso reale.',
    aviso:
      'WolfCore Dev non pianifica nulla da solo: copia il comando ed eseguilo tu, solo se lo desideri.',
  },
  exe: {
    intro:
      'Crea un programma .exe che contiene il tuo script, con l’icona che scegli. All’apertura esegue lo script e ne restituisce il risultato.',
    ventana: 'Finestra',
    consola: 'Con console visibile',
    oculta: 'Senza finestra',
    icono: 'Icona (facoltativa)',
    sinIcono: 'Senza icona: verrà usata quella di Windows.',
    elegirIcono: 'Scegli icona',
    quitarIcono: 'Rimuovi icona',
    iconoReducido: 'L’immagine verrà ridotta a 256 × 256 pixel.',
    iconoInvalido: 'Quel file non è un’icona .ico né un’immagine .png valida.',
    avisoTitulo: 'Prima di crearlo',
    aviso:
      'Alcuni antivirus segnalano come sospetti gli .exe creati così (falso positivo), perché non sono firmati. Se succede, usa lo script così com’è o firma l’.exe con il tuo certificato.',
    crear: 'Crea .exe',
    confirmarTitulo: 'Creare l’.exe?',
    confirmarTexto:
      'Viene compilato con il compilatore C# già incluso in Windows, senza scaricare nulla. L’.exe non è firmato e qualche antivirus potrebbe segnalarlo. Ora non viene eseguito nulla.',
    confirmar: 'Crea .exe',
    hechoTitulo: '.exe creato',
    hecho: (ruta) => `Si trova in ${ruta}`,
    soloDesdeWindows: 'L’.exe si può creare solo con WolfCore Dev aperto su Windows.',
    sinCompilador:
      'Questo Windows non ha il compilatore C# di .NET Framework 4 (csc.exe), quindi non si può creare l’.exe. Puoi usare lo script così com’è.',
    sinContenido: 'Prima genera o scrivi uno script.',
    soloTiposWindows: 'Solo gli script .bat, .cmd e .ps1 si possono trasformare in .exe.',
    otros: {
      intro:
        'Su Linux e macOS non serve convertirlo: lo script stesso si esegue come un programma.',
      linux: [
        'Salvato su Linux o macOS, WolfCore Dev lo rende già eseguibile; se arriva da Windows, esegua chmod +x nome.sh.',
        'Eseguilo in un terminale con ./nome.sh dalla sua cartella.',
        'Per usarlo da qualsiasi cartella, copialo in ~/.local/bin.',
      ],
      macos: [
        'Salvato su Linux o macOS, WolfCore Dev lo rende già eseguibile; se arriva da Windows, esegua chmod +x nome.sh.',
        'Scegli il tipo .command per aprirlo con doppio clic dal Finder.',
        'La prima volta macOS può chiedere il permesso in Impostazioni → Privacy e sicurezza.',
      ],
    },
    errores: {
      sinCompilador: 'Questo Windows non ha il compilatore C# (csc.exe) di .NET Framework 4.',
      sinConfirmar: 'Conferma prima di creare l’.exe.',
      tipo: 'Solo gli script .bat, .cmd e .ps1 si possono trasformare in .exe.',
      contenido: 'Lo script è vuoto o troppo grande.',
      iconoInvalido: 'Quel file non è un’icona .ico né un’immagine .png valida.',
      pngGrande: 'L’immagine PNG supera 256 × 256 pixel.',
      ocupado: 'Si sta già creando un altro .exe. Attendi che finisca.',
      fallo: 'Impossibile creare l’.exe. Non è rimasto nulla a metà.',
    },
  },
};

const nl: TextosCrearScripts = {
  tarjeta: {
    nombre: 'Scripts maken',
    descripcion:
      'Scripts voor Windows, Linux en macOS met sjablonen of met AI; sla ze op of maak er een .exe van.',
  },
  claves: 'automatiseren geplande taak back-up audit uitvoerbaar pictogram sjabloon',
  intro:
    'Maak scripts die taken voor u doen: dagelijkse back-ups van een database, opruimen, rapporten of een audit. Kies het systeem, begin met een sjabloon of beschrijf het zodat de AI het schrijft, controleer het en sla het op met de juiste extensie.',
  titulos: {
    sistema: 'Systeem en type',
    tipo: 'Type script',
    origen: 'Zo begint u',
    plantilla: 'Sjablonen',
    resultado: 'Uw script',
    exe: 'Omzetten naar .exe',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Het meest complete op Windows: bestanden, services en het systeem.',
      ejecutar:
        'Klik met rechts op het bestand → ‘Uitvoeren met PowerShell’, of in een console: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Batch (.bat)',
      ayuda: 'De Windows-klassieker: opent met dubbelklikken en werkt op elke pc.',
      ejecutar: 'Dubbelklik op het bestand, of typ de naam in de opdrachtprompt.',
    },
    cmd: {
      nombre: 'Opdrachten (.cmd)',
      ayuda: 'Net als .bat, met de moderne extensie van de opdrachtprompt.',
      ejecutar: 'Dubbelklik op het bestand, of typ de naam in de opdrachtprompt.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'De standaard op Linux en macOS: draait in een terminal.',
      ejecutar:
        'In een terminal, in de map: ./script.sh. Staat er „Toegang geweigerd”, voer dan eerst chmod +x script.sh uit.',
    },
    command: {
      nombre: 'Dubbelklik (.command)',
      ayuda: 'Een macOS-script dat met dubbelklikken in Finder opent, in een Terminal-venster.',
      ejecutar:
        'Dubbelklik in Finder. De eerste keer kan macOS om toestemming vragen in Instellingen → Privacy en beveiliging.',
    },
  },
  origen: { plantilla: 'Sjabloon', ia: 'Met AI' },
  plantillas: {
    copiaBd: {
      nombre: 'Dagelijkse database-back-up',
      descripcion: 'MySQL, MariaDB of PostgreSQL, oude back-ups worden verwijderd.',
    },
    datosPrueba: {
      nombre: 'Database met verzonnen gegevens',
      descripcion: 'Fictieve klanten, producten en bestellingen om te testen.',
    },
    auditoriaLinux: {
      nombre: 'Linux-audit',
      descripcion: 'Gebruikers, sudo, SSH, firewall, SELinux, poorten en SUID. Alleen lezen.',
    },
    limpiezaTemporales: {
      nombre: 'Tijdelijke bestanden opruimen',
      descripcion: 'Verwijdert uw tijdelijke bestanden ouder dan enkele dagen.',
    },
    respaldoCarpeta: {
      nombre: 'Back-up van een map',
      descripcion: 'Comprimeert hem met de datum en houdt alleen de laatste kopieën.',
    },
    sitioResponde: {
      nombre: 'Een website controleren',
      descripcion: 'Zegt of een adres reageert; handig om het te bewaken.',
    },
    informeSistema: {
      nombre: 'Computerrapport',
      descripcion: 'Systeem, processor, geheugen, schijven en netwerk in één bestand.',
    },
  },
  soloLinux: 'De audit in Red Hat-stijl verschijnt alleen als u Linux kiest.',
  campos: {
    motor: 'Databasesysteem',
    base: 'Database',
    usuario: 'Gebruiker',
    servidor: 'Server',
    puerto: 'Poort',
    carpeta: 'Doelmap',
    origen: 'Map om te back-uppen',
    dias: 'Dagen bewaren',
    hora: 'Tijdstip per dag',
    url: 'Webadres',
    filas: 'Verzonnen klanten',
  },
  motores: { mysql: 'MySQL of MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Alleen voor de planningsopdracht: het script plant zichzelf niet in.',
  errorCampo: (campo) =>
    `Controleer ‘${campo}’: die waarde is ongeldig. Vermijd aanhalingstekens, $, %, &, puntkomma’s en haakjes.`,
  errorPlantilla: 'Het sjabloon kon niet voor dit systeem worden voorbereid.',
  generar: 'Script genereren',
  ia: {
    modelo: 'AI-model',
    descripcion: 'Wat het script moet doen',
    marcador:
      'Bijvoorbeeld: elke nacht de map Documenten comprimeren en de laatste 5 kopieën in D:\\Kopieen bewaren',
    ideas: 'Ideeën',
    ejemplos: [
      'Dagelijkse back-up van een MySQL-database om 2:00, 7 dagen bewaren',
      'Audit van een Red Hat-server: gebruikers, SSH, firewall en SELinux',
      'Een PostgreSQL-database maken met 100 verzonnen klanten',
      'Waarschuwen als de schijf minder dan 10 GB vrij heeft',
    ],
    nube: 'Draait het model in de cloud, dan wordt wat u schrijft naar die aanbieder gestuurd. Wat op een sleutel of wachtwoord lijkt, wordt eerst verwijderd.',
    descripcionCorta: 'Beschrijf iets uitgebreider wat u wilt.',
    sinScript:
      'De AI gaf geen script terug. Beschrijf het uitgebreider of probeer een ander model.',
    generar: 'Genereren met AI',
    detener: 'Stoppen',
    generando: 'De AI schrijft het script…',
    hecho: (proveedor, modelo) =>
      `Geschreven door ${proveedor} (${modelo}). Controleer het voordat u het gebruikt.`,
  },
  riesgos: {
    titulo: 'Let op: dit script maakt gevoelige wijzigingen',
    intro: 'Controleer deze regels voordat u het opslaat of uitvoert:',
    linea: (n) => `regel ${n}`,
    veces: (n) => `${n} keer`,
    ninguno: 'Geen gevoelige opdrachten gevonden. Controleer het toch voordat u het uitvoert.',
    tipos: {
      borradoRecursivo: 'Verwijdert hele mappen met alles erin',
      borrado: 'Verwijdert bestanden',
      sql: 'Verwijdert of leegt gegevens in een database',
      disco: 'Formatteert een schijf of schrijft er direct naar',
      apagado: 'Sluit de computer af of start hem opnieuw',
      registro: 'Wijzigt het Windows-register',
      permisos: 'Wijzigt de rechten van veel bestanden',
      descargaEjecuta: 'Downloadt code van internet en voert die uit',
      seguridad: 'Schakelt een systeembeveiliging uit',
      administrador: 'Vraagt om beheerdersrechten',
    },
  },
  resultado: {
    vacio:
      'Kies een sjabloon of vraag de AI om een script: het verschijnt hier om te controleren en aan te passen.',
    nombre: 'Bestandsnaam',
    editor: 'Inhoud van het script',
    guardar: 'Script opslaan',
    copiar: 'Kopiëren',
    guardadoTitulo: 'Script opgeslagen',
    guardadoEn: (ruta) => `Het staat in ${ruta}`,
    ejecutable: 'Het is al als uitvoerbaar gemarkeerd.',
    abrirCarpeta: 'Map openen',
    comoEjecutar: 'Zo voert u het uit',
    explicacion: 'Uitleg',
    errorGuardar:
      'Het script kon niet worden opgeslagen. Controleer of de map bestaat en of u erin kunt schrijven.',
  },
  programar: {
    titulo: 'Elke dag automatisch uitvoeren',
    intro: {
      windows: 'Maak met deze opdracht in de opdrachtprompt een taak in Taakplanner:',
      linux: 'Voeg het met deze opdracht in een terminal toe aan cron:',
      macos:
        'Sla dit bestand op in de aangegeven map en voer daarna de opdracht in een terminal uit:',
    },
    copiarArchivo: 'Bestand kopiëren',
    copiar: 'Opdracht kopiëren',
    ejemplo: 'Het pad is een voorbeeld: sla het script op en de opdracht toont het echte pad.',
    aviso:
      'WolfCore Dev plant niets op eigen houtje: kopieer de opdracht en voer hem zelf uit, alleen als u dat wilt.',
  },
  exe: {
    intro:
      'Maak een .exe-programma dat uw script bevat, met het pictogram dat u kiest. Bij openen voert het het script uit en geeft het resultaat terug.',
    ventana: 'Venster',
    consola: 'Met zichtbare console',
    oculta: 'Zonder venster',
    icono: 'Pictogram (optioneel)',
    sinIcono: 'Zonder pictogram: dat van Windows wordt gebruikt.',
    elegirIcono: 'Pictogram kiezen',
    quitarIcono: 'Pictogram verwijderen',
    iconoReducido: 'De afbeelding wordt verkleind tot 256 × 256 pixels.',
    iconoInvalido: 'Dat bestand is geen geldig .ico-pictogram of .png-afbeelding.',
    avisoTitulo: 'Voordat u hem maakt',
    aviso:
      'Sommige virusscanners markeren zo gemaakte .exe-bestanden als verdacht (vals positief), omdat ze niet ondertekend zijn. Gebeurt dat, gebruik dan het script zelf of onderteken de .exe met uw eigen certificaat.',
    crear: '.exe maken',
    confirmarTitulo: 'De .exe maken?',
    confirmarTexto:
      'Hij wordt gecompileerd met de C#-compiler die Windows al heeft, zonder iets te downloaden. De .exe is niet ondertekend en een virusscanner kan hem markeren. Er wordt nu niets uitgevoerd.',
    confirmar: '.exe maken',
    hechoTitulo: '.exe gemaakt',
    hecho: (ruta) => `Hij staat in ${ruta}`,
    soloDesdeWindows: 'De .exe kan alleen worden gemaakt met WolfCore Dev open op Windows.',
    sinCompilador:
      'Deze Windows heeft de C#-compiler van .NET Framework 4 (csc.exe) niet, dus de .exe kan niet worden gemaakt. U kunt het script zelf gebruiken.',
    sinContenido: 'Genereer of schrijf eerst een script.',
    soloTiposWindows: 'Alleen .bat-, .cmd- en .ps1-scripts kunnen naar .exe worden omgezet.',
    otros: {
      intro:
        'Op Linux en macOS hoeft u het niet om te zetten: het script zelf draait als een programma.',
      linux: [
        'Opgeslagen op Linux of macOS maakt WolfCore Dev het al uitvoerbaar; komt het van Windows, voer dan chmod +x naam.sh uit.',
        'Voer het in een terminal uit met ./naam.sh vanuit de map.',
        'Om het vanuit elke map te gebruiken, kopieer het naar ~/.local/bin.',
      ],
      macos: [
        'Opgeslagen op Linux of macOS maakt WolfCore Dev het al uitvoerbaar; komt het van Windows, voer dan chmod +x naam.sh uit.',
        'Kies het type .command om het met dubbelklikken in Finder te openen.',
        'De eerste keer kan macOS om toestemming vragen in Instellingen → Privacy en beveiliging.',
      ],
    },
    errores: {
      sinCompilador: 'Deze Windows heeft de C#-compiler (csc.exe) van .NET Framework 4 niet.',
      sinConfirmar: 'Bevestig voordat u de .exe maakt.',
      tipo: 'Alleen .bat-, .cmd- en .ps1-scripts kunnen naar .exe worden omgezet.',
      contenido: 'Het script is leeg of te groot.',
      iconoInvalido: 'Dat bestand is geen geldig .ico-pictogram of .png-afbeelding.',
      pngGrande: 'De PNG-afbeelding is groter dan 256 × 256 pixels.',
      ocupado: 'Er wordt al een andere .exe gemaakt. Wacht tot die klaar is.',
      fallo: 'De .exe kon niet worden gemaakt. Er is niets half achtergebleven.',
    },
  },
};

const pl: TextosCrearScripts = {
  tarjeta: {
    nombre: 'Twórz skrypty',
    descripcion:
      'Skrypty dla Windows, Linuksa i macOS z szablonów lub z AI; zapisz je lub zamień na .exe.',
  },
  claves: 'automatyzacja zaplanowane zadanie kopia zapasowa audyt plik wykonywalny ikona szablon',
  intro:
    'Twórz skrypty, które wykonują zadania za Ciebie: codzienne kopie bazy danych, porządki, raporty lub audyt. Wybierz system, zacznij od szablonu albo opisz go, aby napisała go AI, sprawdź i zapisz z właściwym rozszerzeniem.',
  titulos: {
    sistema: 'System i typ',
    tipo: 'Typ skryptu',
    origen: 'Jak zacząć',
    plantilla: 'Szablony',
    resultado: 'Twój skrypt',
    exe: 'Zamień na .exe',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Najpełniejszy w Windows: pliki, usługi i system.',
      ejecutar:
        'Kliknij plik prawym przyciskiem → „Uruchom za pomocą programu PowerShell” lub w konsoli: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Wsadowy (.bat)',
      ayuda: 'Klasyk Windows: otwiera się dwuklikiem i działa na każdym komputerze.',
      ejecutar: 'Kliknij plik dwukrotnie lub wpisz jego nazwę w wierszu polecenia.',
    },
    cmd: {
      nombre: 'Polecenia (.cmd)',
      ayuda: 'Jak .bat, z nowszym rozszerzeniem wiersza polecenia.',
      ejecutar: 'Kliknij plik dwukrotnie lub wpisz jego nazwę w wierszu polecenia.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'Standard w Linuksie i macOS: uruchamia się w terminalu.',
      ejecutar:
        'W terminalu, w jego folderze: ./script.sh. Jeśli pojawi się „Brak dostępu”, najpierw uruchom chmod +x script.sh.',
    },
    command: {
      nombre: 'Dwuklik (.command)',
      ayuda: 'Skrypt macOS otwierany dwuklikiem w Finderze, w oknie Terminala.',
      ejecutar:
        'Kliknij dwukrotnie w Finderze. Za pierwszym razem macOS może poprosić o zgodę w Ustawieniach → Prywatność i ochrona.',
    },
  },
  origen: { plantilla: 'Szablon', ia: 'Z AI' },
  plantillas: {
    copiaBd: {
      nombre: 'Codzienna kopia bazy',
      descripcion: 'MySQL, MariaDB lub PostgreSQL, z usuwaniem najstarszych kopii.',
    },
    datosPrueba: {
      nombre: 'Baza ze zmyślonymi danymi',
      descripcion: 'Fikcyjni klienci, produkty i zamówienia do testów.',
    },
    auditoriaLinux: {
      nombre: 'Audyt Linuksa',
      descripcion: 'Użytkownicy, sudo, SSH, zapora, SELinux, porty i SUID. Tylko odczyt.',
    },
    limpiezaTemporales: {
      nombre: 'Usuń pliki tymczasowe',
      descripcion: 'Usuwa Twoje pliki tymczasowe starsze niż kilka dni.',
    },
    respaldoCarpeta: {
      nombre: 'Kopia folderu',
      descripcion: 'Kompresuje go z datą i zachowuje tylko ostatnie kopie.',
    },
    sitioResponde: {
      nombre: 'Sprawdź stronę WWW',
      descripcion: 'Mówi, czy adres odpowiada; przydaje się do monitorowania.',
    },
    informeSistema: {
      nombre: 'Raport komputera',
      descripcion: 'System, procesor, pamięć, dyski i sieć w jednym pliku.',
    },
  },
  soloLinux: 'Audyt w stylu Red Hat pojawia się tylko po wybraniu Linuksa.',
  campos: {
    motor: 'Silnik',
    base: 'Baza danych',
    usuario: 'Użytkownik',
    servidor: 'Serwer',
    puerto: 'Port',
    carpeta: 'Folder docelowy',
    origen: 'Folder do skopiowania',
    dias: 'Dni przechowywania',
    hora: 'Godzina każdego dnia',
    url: 'Adres WWW',
    filas: 'Zmyśleni klienci',
  },
  motores: { mysql: 'MySQL lub MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Tylko dla polecenia planowania: skrypt nie planuje się sam.',
  errorCampo: (campo) =>
    `Sprawdź „${campo}”: ta wartość jest niepoprawna. Unikaj cudzysłowów, $, %, &, średników i nawiasów.`,
  errorPlantilla: 'Nie udało się przygotować szablonu dla tego systemu.',
  generar: 'Generuj skrypt',
  ia: {
    modelo: 'Model AI',
    descripcion: 'Co ma robić skrypt',
    marcador:
      'Na przykład: co noc skompresuj folder Dokumenty i zachowaj 5 ostatnich kopii w D:\\Kopie',
    ideas: 'Pomysły',
    ejemplos: [
      'Codzienna kopia bazy MySQL o 2:00, przechowywana 7 dni',
      'Audyt serwera Red Hat: użytkownicy, SSH, zapora i SELinux',
      'Utwórz bazę PostgreSQL ze 100 zmyślonymi klientami',
      'Ostrzeż, gdy na dysku zostanie mniej niż 10 GB',
    ],
    nube: 'Jeśli model działa w chmurze, to, co napiszesz, trafia do tego dostawcy. To, co wygląda na klucz lub hasło, jest wcześniej usuwane.',
    descripcionCorta: 'Opisz nieco dokładniej, czego chcesz.',
    sinScript: 'AI nie zwróciła skryptu. Opisz go dokładniej lub spróbuj innego modelu.',
    generar: 'Generuj z AI',
    detener: 'Zatrzymaj',
    generando: 'AI pisze skrypt…',
    hecho: (proveedor, modelo) => `Napisane przez ${proveedor} (${modelo}). Sprawdź przed użyciem.`,
  },
  riesgos: {
    titulo: 'Uwaga: ten skrypt wprowadza wrażliwe zmiany',
    intro: 'Sprawdź te wiersze przed zapisaniem lub uruchomieniem:',
    linea: (n) => `wiersz ${n}`,
    veces: (n) => `${n} razy`,
    ninguno: 'Nie znaleziono wrażliwych poleceń. Mimo to sprawdź go przed uruchomieniem.',
    tipos: {
      borradoRecursivo: 'Usuwa całe foldery z całą zawartością',
      borrado: 'Usuwa pliki',
      sql: 'Usuwa lub czyści dane w bazie',
      disco: 'Formatuje dysk lub zapisuje bezpośrednio na nim',
      apagado: 'Wyłącza lub uruchamia ponownie komputer',
      registro: 'Zmienia rejestr systemu Windows',
      permisos: 'Zmienia uprawnienia wielu plików',
      descargaEjecuta: 'Pobiera kod z internetu i go uruchamia',
      seguridad: 'Wyłącza zabezpieczenie systemu',
      administrador: 'Prosi o uprawnienia administratora',
    },
  },
  resultado: {
    vacio: 'Wybierz szablon lub poproś AI o skrypt: pojawi się tutaj do sprawdzenia i zmiany.',
    nombre: 'Nazwa pliku',
    editor: 'Treść skryptu',
    guardar: 'Zapisz skrypt',
    copiar: 'Kopiuj',
    guardadoTitulo: 'Skrypt zapisany',
    guardadoEn: (ruta) => `Znajduje się w ${ruta}`,
    ejecutable: 'Jest już oznaczony jako wykonywalny.',
    abrirCarpeta: 'Otwórz folder',
    comoEjecutar: 'Jak go uruchomić',
    explicacion: 'Wyjaśnienie',
    errorGuardar:
      'Nie udało się zapisać skryptu. Sprawdź, czy folder istnieje i czy możesz w nim zapisywać.',
  },
  programar: {
    titulo: 'Uruchamiaj go codziennie automatycznie',
    intro: {
      windows: 'Utwórz zadanie w Harmonogramie zadań tym poleceniem w wierszu polecenia:',
      linux: 'Dodaj go do crona tym poleceniem w terminalu:',
      macos: 'Zapisz ten plik we wskazanym folderze, a potem uruchom polecenie w terminalu:',
    },
    copiarArchivo: 'Kopiuj plik',
    copiar: 'Kopiuj polecenie',
    ejemplo: 'Ścieżka jest przykładowa: zapisz skrypt, a polecenie pokaże prawdziwą ścieżkę.',
    aviso:
      'WolfCore Dev niczego sam nie planuje: skopiuj polecenie i uruchom je sam, tylko jeśli chcesz.',
  },
  exe: {
    intro:
      'Utwórz program .exe, który zawiera Twój skrypt, z wybraną ikoną. Po otwarciu uruchamia skrypt i zwraca jego wynik.',
    ventana: 'Okno',
    consola: 'Z widoczną konsolą',
    oculta: 'Bez okna',
    icono: 'Ikona (opcjonalnie)',
    sinIcono: 'Bez ikony: użyta zostanie ikona Windows.',
    elegirIcono: 'Wybierz ikonę',
    quitarIcono: 'Usuń ikonę',
    iconoReducido: 'Obraz zostanie zmniejszony do 256 × 256 pikseli.',
    iconoInvalido: 'Ten plik nie jest poprawną ikoną .ico ani obrazem .png.',
    avisoTitulo: 'Zanim go utworzysz',
    aviso:
      'Niektóre antywirusy oznaczają tak utworzone pliki .exe jako podejrzane (fałszywy alarm), bo nie są podpisane. Jeśli tak się stanie, użyj samego skryptu lub podpisz .exe własnym certyfikatem.',
    crear: 'Utwórz .exe',
    confirmarTitulo: 'Utworzyć plik .exe?',
    confirmarTexto:
      'Zostanie skompilowany kompilatorem C#, który Windows już ma, bez pobierania czegokolwiek. Plik .exe nie jest podpisany i antywirus może go oznaczyć. Teraz nic nie zostanie uruchomione.',
    confirmar: 'Utwórz .exe',
    hechoTitulo: 'Utworzono .exe',
    hecho: (ruta) => `Znajduje się w ${ruta}`,
    soloDesdeWindows: 'Plik .exe można utworzyć tylko z WolfCore Dev uruchomionym w Windows.',
    sinCompilador:
      'Ten Windows nie ma kompilatora C# z .NET Framework 4 (csc.exe), więc nie można utworzyć .exe. Możesz użyć samego skryptu.',
    sinContenido: 'Najpierw wygeneruj lub napisz skrypt.',
    soloTiposWindows: 'Tylko skrypty .bat, .cmd i .ps1 można zamienić na .exe.',
    otros: {
      intro: 'W Linuksie i macOS nie trzeba go zamieniać: sam skrypt uruchamia się jak program.',
      linux: [
        'Zapisany w Linuksie lub macOS, WolfCore Dev od razu oznacza go jako wykonywalny; jeśli pochodzi z Windows, uruchom chmod +x nazwa.sh.',
        'Uruchom go w terminalu poleceniem ./nazwa.sh z jego folderu.',
        'Aby używać go z dowolnego folderu, skopiuj go do ~/.local/bin.',
      ],
      macos: [
        'Zapisany w Linuksie lub macOS, WolfCore Dev od razu oznacza go jako wykonywalny; jeśli pochodzi z Windows, uruchom chmod +x nazwa.sh.',
        'Wybierz typ .command, aby otwierać go dwuklikiem w Finderze.',
        'Za pierwszym razem macOS może poprosić o zgodę w Ustawieniach → Prywatność i ochrona.',
      ],
    },
    errores: {
      sinCompilador: 'Ten Windows nie ma kompilatora C# (csc.exe) z .NET Framework 4.',
      sinConfirmar: 'Potwierdź przed utworzeniem .exe.',
      tipo: 'Tylko skrypty .bat, .cmd i .ps1 można zamienić na .exe.',
      contenido: 'Skrypt jest pusty lub zbyt duży.',
      iconoInvalido: 'Ten plik nie jest poprawną ikoną .ico ani obrazem .png.',
      pngGrande: 'Obraz PNG jest większy niż 256 × 256 pikseli.',
      ocupado: 'Trwa już tworzenie innego .exe. Poczekaj, aż się skończy.',
      fallo: 'Nie udało się utworzyć .exe. Nic nie zostało zrobione do połowy.',
    },
  },
};

const ru: TextosCrearScripts = {
  tarjeta: {
    nombre: 'Создание скриптов',
    descripcion:
      'Скрипты для Windows, Linux и macOS из шаблонов или с ИИ; сохраните их или превратите в .exe.',
  },
  claves: 'автоматизация запланированная задача резервная копия аудит исполняемый значок шаблон',
  intro:
    'Создавайте скрипты, которые выполняют задачи за вас: ежедневные копии базы данных, очистку, отчёты или аудит. Выберите систему, начните с шаблона или опишите задачу, чтобы ИИ написал скрипт, проверьте его и сохраните с нужным расширением.',
  titulos: {
    sistema: 'Система и тип',
    tipo: 'Тип скрипта',
    origen: 'С чего начать',
    plantilla: 'Шаблоны',
    resultado: 'Ваш скрипт',
    exe: 'Превратить в .exe',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Самый мощный в Windows: файлы, службы и система.',
      ejecutar:
        'Щёлкните файл правой кнопкой → «Выполнить с помощью PowerShell» или в консоли: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Пакетный (.bat)',
      ayuda: 'Классика Windows: открывается двойным щелчком и работает на любом ПК.',
      ejecutar: 'Дважды щёлкните файл или введите его имя в командной строке.',
    },
    cmd: {
      nombre: 'Команды (.cmd)',
      ayuda: 'То же, что .bat, с современным расширением командной строки.',
      ejecutar: 'Дважды щёлкните файл или введите его имя в командной строке.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'Стандарт в Linux и macOS: запускается в терминале.',
      ejecutar:
        'В терминале, в его папке: ./script.sh. Если появится «Отказано в доступе», сначала выполните chmod +x script.sh.',
    },
    command: {
      nombre: 'Двойной щелчок (.command)',
      ayuda: 'Скрипт macOS, который открывается двойным щелчком в Finder, в окне Терминала.',
      ejecutar:
        'Дважды щёлкните в Finder. В первый раз macOS может запросить разрешение в Настройках → Конфиденциальность и безопасность.',
    },
  },
  origen: { plantilla: 'Шаблон', ia: 'С ИИ' },
  plantillas: {
    copiaBd: {
      nombre: 'Ежедневная копия базы',
      descripcion: 'MySQL, MariaDB или PostgreSQL, с удалением старых копий.',
    },
    datosPrueba: {
      nombre: 'База с вымышленными данными',
      descripcion: 'Вымышленные клиенты, товары и заказы для тестов.',
    },
    auditoriaLinux: {
      nombre: 'Аудит Linux',
      descripcion: 'Пользователи, sudo, SSH, брандмауэр, SELinux, порты и SUID. Только чтение.',
    },
    limpiezaTemporales: {
      nombre: 'Очистка временных файлов',
      descripcion: 'Удаляет ваши временные файлы старше нескольких дней.',
    },
    respaldoCarpeta: {
      nombre: 'Копия папки',
      descripcion: 'Сжимает её с датой и хранит только последние копии.',
    },
    sitioResponde: {
      nombre: 'Проверка сайта',
      descripcion: 'Показывает, отвечает ли адрес; удобно для наблюдения.',
    },
    informeSistema: {
      nombre: 'Отчёт о компьютере',
      descripcion: 'Система, процессор, память, диски и сеть в одном файле.',
    },
  },
  soloLinux: 'Аудит в стиле Red Hat появляется только при выборе Linux.',
  campos: {
    motor: 'СУБД',
    base: 'База данных',
    usuario: 'Пользователь',
    servidor: 'Сервер',
    puerto: 'Порт',
    carpeta: 'Папка назначения',
    origen: 'Папка для копии',
    dias: 'Сколько дней хранить',
    hora: 'Время каждый день',
    url: 'Веб-адрес',
    filas: 'Вымышленные клиенты',
  },
  motores: { mysql: 'MySQL или MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Только для команды планирования: скрипт сам себя не планирует.',
  errorCampo: (campo) =>
    `Проверьте «${campo}»: это значение не подходит. Избегайте кавычек, $, %, &, точки с запятой и скобок.`,
  errorPlantilla: 'Не удалось подготовить шаблон для этой системы.',
  generar: 'Создать скрипт',
  ia: {
    modelo: 'Модель ИИ',
    descripcion: 'Что должен делать скрипт',
    marcador:
      'Например: каждую ночь сжимать папку «Документы» и хранить 5 последних копий в D:\\Kopii',
    ideas: 'Идеи',
    ejemplos: [
      'Ежедневная копия базы MySQL в 2:00 с хранением 7 дней',
      'Аудит сервера Red Hat: пользователи, SSH, брандмауэр и SELinux',
      'Создать базу PostgreSQL со 100 вымышленными клиентами',
      'Предупредить, если на диске меньше 10 ГБ свободно',
    ],
    nube: 'Если модель работает в облаке, то, что вы напишете, отправляется этому поставщику. Всё, что похоже на ключ или пароль, удаляется заранее.',
    descripcionCorta: 'Опишите подробнее, что вам нужно.',
    sinScript: 'ИИ не вернул скрипт. Опишите задачу подробнее или попробуйте другую модель.',
    generar: 'Создать с ИИ',
    detener: 'Остановить',
    generando: 'ИИ пишет скрипт…',
    hecho: (proveedor, modelo) =>
      `Написано ${proveedor} (${modelo}). Проверьте перед использованием.`,
  },
  riesgos: {
    titulo: 'Внимание: этот скрипт вносит опасные изменения',
    intro: 'Проверьте эти строки перед сохранением или запуском:',
    linea: (n) => `строка ${n}`,
    veces: (n) => `${n} раз`,
    ninguno: 'Опасных команд не найдено. И всё же проверьте скрипт перед запуском.',
    tipos: {
      borradoRecursivo: 'Удаляет целые папки со всем содержимым',
      borrado: 'Удаляет файлы',
      sql: 'Удаляет или очищает данные базы',
      disco: 'Форматирует диск или пишет на него напрямую',
      apagado: 'Выключает или перезагружает компьютер',
      registro: 'Изменяет реестр Windows',
      permisos: 'Изменяет права множества файлов',
      descargaEjecuta: 'Скачивает код из интернета и запускает его',
      seguridad: 'Отключает защиту системы',
      administrador: 'Запрашивает права администратора',
    },
  },
  resultado: {
    vacio:
      'Выберите шаблон или попросите ИИ написать скрипт: он появится здесь для проверки и правки.',
    nombre: 'Имя файла',
    editor: 'Содержимое скрипта',
    guardar: 'Сохранить скрипт',
    copiar: 'Копировать',
    guardadoTitulo: 'Скрипт сохранён',
    guardadoEn: (ruta) => `Он находится в ${ruta}`,
    ejecutable: 'Он уже отмечен как исполняемый.',
    abrirCarpeta: 'Открыть папку',
    comoEjecutar: 'Как его запустить',
    explicacion: 'Пояснение',
    errorGuardar:
      'Не удалось сохранить скрипт. Проверьте, что папка существует и в неё можно записывать.',
  },
  programar: {
    titulo: 'Запускать автоматически каждый день',
    intro: {
      windows: 'Создайте задачу в Планировщике заданий этой командой в командной строке:',
      linux: 'Добавьте его в cron этой командой в терминале:',
      macos: 'Сохраните этот файл в указанную папку, затем выполните команду в терминале:',
    },
    copiarArchivo: 'Копировать файл',
    copiar: 'Копировать команду',
    ejemplo: 'Путь указан для примера: сохраните скрипт, и команда покажет настоящий путь.',
    aviso:
      'WolfCore Dev ничего не планирует сам: скопируйте команду и выполните её сами, только если хотите.',
  },
  exe: {
    intro:
      'Создайте программу .exe, внутри которой ваш скрипт, с выбранным значком. При запуске она выполняет скрипт и возвращает его результат.',
    ventana: 'Окно',
    consola: 'С видимой консолью',
    oculta: 'Без окна',
    icono: 'Значок (необязательно)',
    sinIcono: 'Без значка: будет использован значок Windows.',
    elegirIcono: 'Выбрать значок',
    quitarIcono: 'Убрать значок',
    iconoReducido: 'Изображение будет уменьшено до 256 × 256 пикселей.',
    iconoInvalido: 'Этот файл не является корректным значком .ico или изображением .png.',
    avisoTitulo: 'Перед созданием',
    aviso:
      'Некоторые антивирусы помечают такие .exe как подозрительные (ложное срабатывание), потому что они не подписаны. Если так случится, используйте сам скрипт или подпишите .exe своим сертификатом.',
    crear: 'Создать .exe',
    confirmarTitulo: 'Создать .exe?',
    confirmarTexto:
      'Он компилируется компилятором C#, который уже есть в Windows, без загрузок. Файл .exe не подписан, и антивирус может его пометить. Сейчас ничего не запускается.',
    confirmar: 'Создать .exe',
    hechoTitulo: '.exe создан',
    hecho: (ruta) => `Он находится в ${ruta}`,
    soloDesdeWindows: 'Создать .exe можно только в WolfCore Dev, запущенном в Windows.',
    sinCompilador:
      'В этой Windows нет компилятора C# из .NET Framework 4 (csc.exe), поэтому .exe создать нельзя. Можно использовать сам скрипт.',
    sinContenido: 'Сначала создайте или напишите скрипт.',
    soloTiposWindows: 'В .exe можно превратить только скрипты .bat, .cmd и .ps1.',
    otros: {
      intro: 'В Linux и macOS преобразование не нужно: сам скрипт запускается как программа.',
      linux: [
        'При сохранении в Linux или macOS WolfCore Dev сразу делает его исполняемым; если файл перенесён из Windows, выполните chmod +x имя.sh.',
        'Запустите его в терминале командой ./имя.sh из его папки.',
        'Чтобы запускать его из любой папки, скопируйте его в ~/.local/bin.',
      ],
      macos: [
        'При сохранении в Linux или macOS WolfCore Dev сразу делает его исполняемым; если файл перенесён из Windows, выполните chmod +x имя.sh.',
        'Выберите тип .command, чтобы открывать его двойным щелчком в Finder.',
        'В первый раз macOS может запросить разрешение в Настройках → Конфиденциальность и безопасность.',
      ],
    },
    errores: {
      sinCompilador: 'В этой Windows нет компилятора C# (csc.exe) из .NET Framework 4.',
      sinConfirmar: 'Подтвердите перед созданием .exe.',
      tipo: 'В .exe можно превратить только скрипты .bat, .cmd и .ps1.',
      contenido: 'Скрипт пуст или слишком велик.',
      iconoInvalido: 'Этот файл не является корректным значком .ico или изображением .png.',
      pngGrande: 'Изображение PNG больше 256 × 256 пикселей.',
      ocupado: 'Уже создаётся другой .exe. Дождитесь завершения.',
      fallo: 'Не удалось создать .exe. Ничего не осталось недоделанным.',
    },
  },
};

const uk: TextosCrearScripts = {
  tarjeta: {
    nombre: 'Створення скриптів',
    descripcion:
      'Скрипти для Windows, Linux і macOS із шаблонів або з ШІ; збережіть їх або перетворіть на .exe.',
  },
  claves: 'автоматизація запланована задача резервна копія аудит виконуваний значок шаблон',
  intro:
    'Створюйте скрипти, які виконують завдання за вас: щоденні копії бази даних, очищення, звіти чи аудит. Виберіть систему, почніть із шаблону або опишіть завдання, щоб ШІ написав скрипт, перевірте його й збережіть із потрібним розширенням.',
  titulos: {
    sistema: 'Система і тип',
    tipo: 'Тип скрипту',
    origen: 'З чого почати',
    plantilla: 'Шаблони',
    resultado: 'Ваш скрипт',
    exe: 'Перетворити на .exe',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Найпотужніший у Windows: файли, служби та система.',
      ejecutar:
        'Клацніть файл правою кнопкою → «Виконати за допомогою PowerShell» або в консолі: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Пакетний (.bat)',
      ayuda: 'Класика Windows: відкривається подвійним клацанням і працює на будь-якому ПК.',
      ejecutar: 'Двічі клацніть файл або введіть його ім’я в командному рядку.',
    },
    cmd: {
      nombre: 'Команди (.cmd)',
      ayuda: 'Те саме, що .bat, із сучасним розширенням командного рядка.',
      ejecutar: 'Двічі клацніть файл або введіть його ім’я в командному рядку.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'Стандарт у Linux і macOS: запускається в терміналі.',
      ejecutar:
        'У терміналі, в його теці: ./script.sh. Якщо з’явиться «Відмовлено в доступі», спершу виконайте chmod +x script.sh.',
    },
    command: {
      nombre: 'Подвійне клацання (.command)',
      ayuda: 'Скрипт macOS, що відкривається подвійним клацанням у Finder, у вікні Термінала.',
      ejecutar:
        'Двічі клацніть у Finder. Першого разу macOS може попросити дозвіл у Параметрах → Приватність і безпека.',
    },
  },
  origen: { plantilla: 'Шаблон', ia: 'З ШІ' },
  plantillas: {
    copiaBd: {
      nombre: 'Щоденна копія бази',
      descripcion: 'MySQL, MariaDB або PostgreSQL, з видаленням найстаріших копій.',
    },
    datosPrueba: {
      nombre: 'База з вигаданими даними',
      descripcion: 'Вигадані клієнти, товари й замовлення для тестів.',
    },
    auditoriaLinux: {
      nombre: 'Аудит Linux',
      descripcion: 'Користувачі, sudo, SSH, брандмауер, SELinux, порти й SUID. Лише читання.',
    },
    limpiezaTemporales: {
      nombre: 'Очищення тимчасових файлів',
      descripcion: 'Видаляє ваші тимчасові файли, старші за кілька днів.',
    },
    respaldoCarpeta: {
      nombre: 'Копія теки',
      descripcion: 'Стискає її з датою і зберігає лише останні копії.',
    },
    sitioResponde: {
      nombre: 'Перевірка сайту',
      descripcion: 'Показує, чи відповідає адреса; зручно для спостереження.',
    },
    informeSistema: {
      nombre: 'Звіт про комп’ютер',
      descripcion: 'Система, процесор, пам’ять, диски й мережа в одному файлі.',
    },
  },
  soloLinux: 'Аудит у стилі Red Hat з’являється лише після вибору Linux.',
  campos: {
    motor: 'СУБД',
    base: 'База даних',
    usuario: 'Користувач',
    servidor: 'Сервер',
    puerto: 'Порт',
    carpeta: 'Тека призначення',
    origen: 'Тека для копії',
    dias: 'Скільки днів зберігати',
    hora: 'Час щодня',
    url: 'Вебадреса',
    filas: 'Вигадані клієнти',
  },
  motores: { mysql: 'MySQL або MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Лише для команди планування: скрипт сам себе не планує.',
  errorCampo: (campo) =>
    `Перевірте «${campo}»: це значення не підходить. Уникайте лапок, $, %, &, крапки з комою та дужок.`,
  errorPlantilla: 'Не вдалося підготувати шаблон для цієї системи.',
  generar: 'Створити скрипт',
  ia: {
    modelo: 'Модель ШІ',
    descripcion: 'Що має робити скрипт',
    marcador:
      'Наприклад: щоночі стискати теку «Документи» й зберігати 5 останніх копій у D:\\Kopii',
    ideas: 'Ідеї',
    ejemplos: [
      'Щоденна копія бази MySQL о 2:00 зі зберіганням 7 днів',
      'Аудит сервера Red Hat: користувачі, SSH, брандмауер і SELinux',
      'Створити базу PostgreSQL зі 100 вигаданими клієнтами',
      'Попередити, якщо на диску менше 10 ГБ вільно',
    ],
    nube: 'Якщо модель працює в хмарі, те, що ви напишете, надсилається цьому постачальнику. Усе, що схоже на ключ чи пароль, видаляється заздалегідь.',
    descripcionCorta: 'Опишіть докладніше, що вам потрібно.',
    sinScript: 'ШІ не повернув скрипт. Опишіть завдання докладніше або спробуйте іншу модель.',
    generar: 'Створити з ШІ',
    detener: 'Зупинити',
    generando: 'ШІ пише скрипт…',
    hecho: (proveedor, modelo) =>
      `Написано ${proveedor} (${modelo}). Перевірте перед використанням.`,
  },
  riesgos: {
    titulo: 'Увага: цей скрипт вносить небезпечні зміни',
    intro: 'Перевірте ці рядки перед збереженням або запуском:',
    linea: (n) => `рядок ${n}`,
    veces: (n) => `${n} разів`,
    ninguno: 'Небезпечних команд не знайдено. Та все ж перевірте скрипт перед запуском.',
    tipos: {
      borradoRecursivo: 'Видаляє цілі теки з усім вмістом',
      borrado: 'Видаляє файли',
      sql: 'Видаляє або очищує дані бази',
      disco: 'Форматує диск або пише на нього напряму',
      apagado: 'Вимикає або перезавантажує комп’ютер',
      registro: 'Змінює реєстр Windows',
      permisos: 'Змінює права багатьох файлів',
      descargaEjecuta: 'Завантажує код з інтернету й запускає його',
      seguridad: 'Вимикає захист системи',
      administrador: 'Запитує права адміністратора',
    },
  },
  resultado: {
    vacio:
      'Виберіть шаблон або попросіть ШІ написати скрипт: він з’явиться тут для перевірки й правки.',
    nombre: 'Ім’я файлу',
    editor: 'Вміст скрипту',
    guardar: 'Зберегти скрипт',
    copiar: 'Копіювати',
    guardadoTitulo: 'Скрипт збережено',
    guardadoEn: (ruta) => `Він у ${ruta}`,
    ejecutable: 'Його вже позначено як виконуваний.',
    abrirCarpeta: 'Відкрити теку',
    comoEjecutar: 'Як його запустити',
    explicacion: 'Пояснення',
    errorGuardar: 'Не вдалося зберегти скрипт. Перевірте, що тека існує і в неї можна записувати.',
  },
  programar: {
    titulo: 'Запускати автоматично щодня',
    intro: {
      windows: 'Створіть завдання в Планувальнику завдань цією командою в командному рядку:',
      linux: 'Додайте його до cron цією командою в терміналі:',
      macos: 'Збережіть цей файл у вказану теку, потім виконайте команду в терміналі:',
    },
    copiarArchivo: 'Копіювати файл',
    copiar: 'Копіювати команду',
    ejemplo: 'Шлях наведено для прикладу: збережіть скрипт, і команда покаже справжній шлях.',
    aviso:
      'WolfCore Dev нічого не планує сам: скопіюйте команду й виконайте її самі, лише якщо бажаєте.',
  },
  exe: {
    intro:
      'Створіть програму .exe, усередині якої ваш скрипт, з вибраним значком. Під час запуску вона виконує скрипт і повертає його результат.',
    ventana: 'Вікно',
    consola: 'З видимою консоллю',
    oculta: 'Без вікна',
    icono: 'Значок (необов’язково)',
    sinIcono: 'Без значка: буде використано значок Windows.',
    elegirIcono: 'Вибрати значок',
    quitarIcono: 'Прибрати значок',
    iconoReducido: 'Зображення буде зменшено до 256 × 256 пікселів.',
    iconoInvalido: 'Цей файл не є коректним значком .ico чи зображенням .png.',
    avisoTitulo: 'Перед створенням',
    aviso:
      'Деякі антивіруси позначають такі .exe як підозрілі (хибне спрацювання), бо вони не підписані. Якщо так станеться, використовуйте сам скрипт або підпишіть .exe власним сертифікатом.',
    crear: 'Створити .exe',
    confirmarTitulo: 'Створити .exe?',
    confirmarTexto:
      'Його буде скомпільовано компілятором C#, який уже є у Windows, без завантажень. Файл .exe не підписано, і антивірус може його позначити. Зараз нічого не запускається.',
    confirmar: 'Створити .exe',
    hechoTitulo: '.exe створено',
    hecho: (ruta) => `Він у ${ruta}`,
    soloDesdeWindows: 'Створити .exe можна лише у WolfCore Dev, запущеному у Windows.',
    sinCompilador:
      'У цій Windows немає компілятора C# з .NET Framework 4 (csc.exe), тому .exe створити не можна. Можна використати сам скрипт.',
    sinContenido: 'Спершу створіть або напишіть скрипт.',
    soloTiposWindows: 'На .exe можна перетворити лише скрипти .bat, .cmd і .ps1.',
    otros: {
      intro: 'У Linux і macOS перетворення не потрібне: сам скрипт запускається як програма.',
      linux: [
        'Під час збереження в Linux або macOS WolfCore Dev одразу робить його виконуваним; якщо файл перенесено з Windows, виконайте chmod +x назва.sh.',
        'Запустіть його в терміналі командою ./ім’я.sh з його теки.',
        'Щоб запускати його з будь-якої теки, скопіюйте його в ~/.local/bin.',
      ],
      macos: [
        'Під час збереження в Linux або macOS WolfCore Dev одразу робить його виконуваним; якщо файл перенесено з Windows, виконайте chmod +x назва.sh.',
        'Виберіть тип .command, щоб відкривати його подвійним клацанням у Finder.',
        'Першого разу macOS може попросити дозвіл у Параметрах → Приватність і безпека.',
      ],
    },
    errores: {
      sinCompilador: 'У цій Windows немає компілятора C# (csc.exe) з .NET Framework 4.',
      sinConfirmar: 'Підтвердьте перед створенням .exe.',
      tipo: 'На .exe можна перетворити лише скрипти .bat, .cmd і .ps1.',
      contenido: 'Скрипт порожній або завеликий.',
      iconoInvalido: 'Цей файл не є коректним значком .ico чи зображенням .png.',
      pngGrande: 'Зображення PNG більше за 256 × 256 пікселів.',
      ocupado: 'Уже створюється інший .exe. Дочекайтеся завершення.',
      fallo: 'Не вдалося створити .exe. Нічого не залишилося незавершеним.',
    },
  },
};

const tr: TextosCrearScripts = {
  tarjeta: {
    nombre: 'Betik oluştur',
    descripcion:
      'Şablonlardan veya yapay zekâyla Windows, Linux ve macOS betikleri; kaydedin ya da .exe yapın.',
  },
  claves: 'otomatikleştir zamanlanmış görev yedek denetim çalıştırılabilir simge şablon',
  intro:
    'Sizin yerinize iş yapan betikler oluşturun: veritabanının günlük yedekleri, temizlik, raporlar veya bir denetim. Sistemi seçin, bir şablonla başlayın ya da yapay zekânın yazması için anlatın, gözden geçirin ve uzantısıyla kaydedin.',
  titulos: {
    sistema: 'Sistem ve tür',
    tipo: 'Betik türü',
    origen: 'Nasıl başlanır',
    plantilla: 'Şablonlar',
    resultado: 'Betiğiniz',
    exe: '.exe’ye dönüştür',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Windows’ta en kapsamlısı: dosyalar, hizmetler ve sistem.',
      ejecutar:
        'Dosyaya sağ tıklayın → “PowerShell ile çalıştır” ya da bir konsolda: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Toplu iş (.bat)',
      ayuda: 'Windows klasiği: çift tıklamayla açılır ve her bilgisayarda çalışır.',
      ejecutar: 'Dosyaya çift tıklayın veya adını Komut İstemi’ne yazın.',
    },
    cmd: {
      nombre: 'Komut (.cmd)',
      ayuda: '.bat ile aynı, Komut İstemi’nin modern uzantısıyla.',
      ejecutar: 'Dosyaya çift tıklayın veya adını Komut İstemi’ne yazın.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'Linux ve macOS’ta standart: bir terminalde çalışır.',
      ejecutar:
        'Bir terminalde, kendi klasöründe: ./script.sh. «İzin reddedildi» derse önce chmod +x script.sh çalıştırın.',
    },
    command: {
      nombre: 'Çift tıklama (.command)',
      ayuda: 'Finder’da çift tıklayınca bir Terminal penceresinde açılan macOS betiği.',
      ejecutar:
        'Finder’da çift tıklayın. İlk seferde macOS, Ayarlar → Gizlilik ve Güvenlik’te izin isteyebilir.',
    },
  },
  origen: { plantilla: 'Şablon', ia: 'Yapay zekâyla' },
  plantillas: {
    copiaBd: {
      nombre: 'Günlük veritabanı yedeği',
      descripcion: 'MySQL, MariaDB veya PostgreSQL; en eski yedekler silinir.',
    },
    datosPrueba: {
      nombre: 'Uydurma verili veritabanı',
      descripcion: 'Test için hayali müşteriler, ürünler ve siparişler.',
    },
    auditoriaLinux: {
      nombre: 'Linux denetimi',
      descripcion:
        'Kullanıcılar, sudo, SSH, güvenlik duvarı, SELinux, portlar ve SUID. Yalnızca okur.',
    },
    limpiezaTemporales: {
      nombre: 'Geçici dosyaları temizle',
      descripcion: 'Birkaç günden eski geçici dosyalarınızı siler.',
    },
    respaldoCarpeta: {
      nombre: 'Klasör yedeği',
      descripcion: 'Tarihle sıkıştırır ve yalnızca son kopyaları tutar.',
    },
    sitioResponde: {
      nombre: 'Web sitesini kontrol et',
      descripcion: 'Bir adresin yanıt verip vermediğini söyler; izlemek için kullanışlı.',
    },
    informeSistema: {
      nombre: 'Bilgisayar raporu',
      descripcion: 'Sistem, işlemci, bellek, diskler ve ağ tek bir dosyada.',
    },
  },
  soloLinux: 'Red Hat tarzı denetim yalnızca Linux seçildiğinde görünür.',
  campos: {
    motor: 'Motor',
    base: 'Veritabanı',
    usuario: 'Kullanıcı',
    servidor: 'Sunucu',
    puerto: 'Port',
    carpeta: 'Hedef klasör',
    origen: 'Yedeklenecek klasör',
    dias: 'Saklanacak gün',
    hora: 'Her günün saati',
    url: 'Web adresi',
    filas: 'Uydurma müşteriler',
  },
  motores: { mysql: 'MySQL veya MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Yalnızca zamanlama komutu için: betik kendini zamanlamaz.',
  errorCampo: (campo) =>
    `“${campo}” alanını kontrol edin: bu değer geçersiz. Tırnak, $, %, &, noktalı virgül ve parantezden kaçının.`,
  errorPlantilla: 'Şablon bu sistem için hazırlanamadı.',
  generar: 'Betik üret',
  ia: {
    modelo: 'Yapay zekâ modeli',
    descripcion: 'Betiğin ne yapmasını istiyorsunuz',
    marcador:
      'Örneğin: her gece Belgeler klasörünü sıkıştır ve son 5 kopyayı D:\\Yedekler içinde tut',
    ideas: 'Fikirler',
    ejemplos: [
      'Saat 2:00’de bir MySQL veritabanının günlük yedeği, 7 gün saklansın',
      'Bir Red Hat sunucusunun denetimi: kullanıcılar, SSH, güvenlik duvarı ve SELinux',
      '100 uydurma müşteriyle bir PostgreSQL veritabanı oluştur',
      'Diskte 10 GB’tan az boş alan kalırsa uyar',
    ],
    nube: 'Model buluttaysa yazdıklarınız o sağlayıcıya gönderilir. Anahtar veya parolaya benzeyen her şey önceden çıkarılır.',
    descripcionCorta: 'Ne istediğinizi biraz daha ayrıntılı anlatın.',
    sinScript:
      'Yapay zekâ bir betik döndürmedi. Daha ayrıntılı anlatın veya başka bir model deneyin.',
    generar: 'Yapay zekâyla üret',
    detener: 'Durdur',
    generando: 'Yapay zekâ betiği yazıyor…',
    hecho: (proveedor, modelo) =>
      `${proveedor} (${modelo}) tarafından yazıldı. Kullanmadan önce gözden geçirin.`,
  },
  riesgos: {
    titulo: 'Dikkat: bu betik hassas değişiklikler yapıyor',
    intro: 'Kaydetmeden veya çalıştırmadan önce bu satırları gözden geçirin:',
    linea: (n) => `satır ${n}`,
    veces: (n) => `${n} kez`,
    ninguno: 'Hassas komut bulunamadı. Yine de çalıştırmadan önce gözden geçirin.',
    tipos: {
      borradoRecursivo: 'Klasörleri tüm içeriğiyle birlikte siler',
      borrado: 'Dosya siler',
      sql: 'Veritabanındaki verileri siler veya boşaltır',
      disco: 'Bir diski biçimlendirir veya doğrudan ona yazar',
      apagado: 'Bilgisayarı kapatır veya yeniden başlatır',
      registro: 'Windows kayıt defterini değiştirir',
      permisos: 'Birçok dosyanın izinlerini değiştirir',
      descargaEjecuta: 'İnternetten kod indirip çalıştırır',
      seguridad: 'Bir sistem korumasını kapatır',
      administrador: 'Yönetici izni ister',
    },
  },
  resultado: {
    vacio:
      'Bir şablon seçin veya yapay zekâdan betik isteyin: gözden geçirip değiştirmek için burada görünecek.',
    nombre: 'Dosya adı',
    editor: 'Betiğin içeriği',
    guardar: 'Betiği kaydet',
    copiar: 'Kopyala',
    guardadoTitulo: 'Betik kaydedildi',
    guardadoEn: (ruta) => `Konumu: ${ruta}`,
    ejecutable: 'Zaten çalıştırılabilir olarak işaretlendi.',
    abrirCarpeta: 'Klasörü aç',
    comoEjecutar: 'Nasıl çalıştırılır',
    explicacion: 'Açıklama',
    errorGuardar:
      'Betik kaydedilemedi. Klasörün var olduğunu ve içine yazabildiğinizi kontrol edin.',
  },
  programar: {
    titulo: 'Her gün kendiliğinden çalışsın',
    intro: {
      windows: 'Komut İstemi’nde bu komutla Görev Zamanlayıcı’da bir görev oluşturun:',
      linux: 'Bir terminalde bu komutla cron’a ekleyin:',
      macos: 'Bu dosyayı belirtilen klasöre kaydedin, ardından komutu bir terminalde çalıştırın:',
    },
    copiarArchivo: 'Dosyayı kopyala',
    copiar: 'Komutu kopyala',
    ejemplo: 'Yol örnektir: betiği kaydedin, komut gerçek yolu gösterecek.',
    aviso:
      'WolfCore Dev kendi başına hiçbir şey zamanlamaz: komutu kopyalayın ve yalnızca isterseniz kendiniz çalıştırın.',
  },
  exe: {
    intro:
      'Betiğinizi içinde taşıyan, seçtiğiniz simgeli bir .exe programı oluşturun. Açıldığında betiği çalıştırır ve sonucunu döndürür.',
    ventana: 'Pencere',
    consola: 'Konsol görünür',
    oculta: 'Pencere yok',
    icono: 'Simge (isteğe bağlı)',
    sinIcono: 'Simge yok: Windows’unki kullanılır.',
    elegirIcono: 'Simge seç',
    quitarIcono: 'Simgeyi kaldır',
    iconoReducido: 'Görüntü 256 × 256 piksele küçültülecek.',
    iconoInvalido: 'Bu dosya geçerli bir .ico simgesi veya .png görüntüsü değil.',
    avisoTitulo: 'Oluşturmadan önce',
    aviso:
      'Bazı antivirüsler bu şekilde yapılan .exe dosyalarını imzasız oldukları için şüpheli işaretler (yanlış alarm). Böyle olursa betiği olduğu gibi kullanın ya da .exe’yi kendi sertifikanızla imzalayın.',
    crear: '.exe oluştur',
    confirmarTitulo: '.exe oluşturulsun mu?',
    confirmarTexto:
      'Windows’ta zaten bulunan C# derleyicisiyle, hiçbir şey indirilmeden derlenir. .exe imzasızdır ve bir antivirüs onu işaretleyebilir. Şimdi hiçbir şey çalıştırılmaz.',
    confirmar: '.exe oluştur',
    hechoTitulo: '.exe oluşturuldu',
    hecho: (ruta) => `Konumu: ${ruta}`,
    soloDesdeWindows: '.exe yalnızca WolfCore Dev Windows’ta açıkken oluşturulabilir.',
    sinCompilador:
      'Bu Windows’ta .NET Framework 4’ün C# derleyicisi (csc.exe) yok, bu yüzden .exe oluşturulamaz. Betiği olduğu gibi kullanabilirsiniz.',
    sinContenido: 'Önce bir betik üretin veya yazın.',
    soloTiposWindows: 'Yalnızca .bat, .cmd ve .ps1 betikleri .exe’ye dönüştürülebilir.',
    otros: {
      intro: 'Linux ve macOS’ta dönüştürmeye gerek yok: betiğin kendisi bir program gibi çalışır.',
      linux: [
        'Linux veya macOS’ta kaydedilirse WolfCore Dev onu zaten çalıştırılabilir yapar; Windows’tan aktarırsanız chmod +x ad.sh çalıştırın.',
        'Klasöründen bir terminalde ./ad.sh ile çalıştırın.',
        'Her klasörden kullanmak için ~/.local/bin içine kopyalayın.',
      ],
      macos: [
        'Linux veya macOS’ta kaydedilirse WolfCore Dev onu zaten çalıştırılabilir yapar; Windows’tan aktarırsanız chmod +x ad.sh çalıştırın.',
        'Finder’da çift tıklayarak açmak için .command türünü seçin.',
        'İlk seferde macOS, Ayarlar → Gizlilik ve Güvenlik’te izin isteyebilir.',
      ],
    },
    errores: {
      sinCompilador: 'Bu Windows’ta .NET Framework 4’ün C# derleyicisi (csc.exe) yok.',
      sinConfirmar: '.exe oluşturmadan önce onaylayın.',
      tipo: 'Yalnızca .bat, .cmd ve .ps1 betikleri .exe’ye dönüştürülebilir.',
      contenido: 'Betik boş veya çok büyük.',
      iconoInvalido: 'Bu dosya geçerli bir .ico simgesi veya .png görüntüsü değil.',
      pngGrande: 'PNG görüntüsü 256 × 256 pikselden büyük.',
      ocupado: 'Başka bir .exe zaten oluşturuluyor. Bitmesini bekleyin.',
      fallo: '.exe oluşturulamadı. Yarım kalan bir şey yok.',
    },
  },
};

const hi: TextosCrearScripts = {
  tarjeta: {
    nombre: 'स्क्रिप्ट बनाएँ',
    descripcion: 'टेम्पलेट या AI से Windows, Linux और macOS के लिए स्क्रिप्ट; उन्हें सहेजें या .exe बनाएँ।',
  },
  claves: 'स्वचालन निर्धारित कार्य बैकअप ऑडिट निष्पादन योग्य आइकन टेम्पलेट',
  intro:
    'ऐसी स्क्रिप्ट बनाएँ जो आपके लिए काम करें: डेटाबेस का रोज़ाना बैकअप, सफ़ाई, रिपोर्ट या ऑडिट। सिस्टम चुनें, किसी टेम्पलेट से शुरू करें या बताएँ ताकि AI लिखे, उसे जाँचें और सही एक्सटेंशन के साथ सहेजें।',
  titulos: {
    sistema: 'सिस्टम और प्रकार',
    tipo: 'स्क्रिप्ट का प्रकार',
    origen: 'कैसे शुरू करें',
    plantilla: 'टेम्पलेट',
    resultado: 'आपकी स्क्रिप्ट',
    exe: '.exe में बदलें',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Windows पर सबसे पूर्ण: फ़ाइलें, सेवाएँ और सिस्टम।',
      ejecutar:
        'फ़ाइल पर राइट-क्लिक → “PowerShell के साथ चलाएँ”, या कंसोल में: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'बैच (.bat)',
      ayuda: 'Windows का क्लासिक: डबल-क्लिक से खुलता है और हर कंप्यूटर पर चलता है।',
      ejecutar: 'फ़ाइल पर डबल-क्लिक करें, या कमांड प्रॉम्प्ट में उसका नाम लिखें।',
    },
    cmd: {
      nombre: 'कमांड (.cmd)',
      ayuda: '.bat जैसा ही, कमांड प्रॉम्प्ट के आधुनिक एक्सटेंशन के साथ।',
      ejecutar: 'फ़ाइल पर डबल-क्लिक करें, या कमांड प्रॉम्प्ट में उसका नाम लिखें।',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'Linux और macOS का मानक: टर्मिनल में चलता है।',
      ejecutar:
        'टर्मिनल में, उसके फ़ोल्डर में: ./script.sh। अगर «Permission denied» आए, तो पहले chmod +x script.sh चलाएँ।',
    },
    command: {
      nombre: 'डबल-क्लिक (.command)',
      ayuda: 'macOS स्क्रिप्ट जो Finder में डबल-क्लिक से Terminal विंडो में खुलती है।',
      ejecutar:
        'Finder में डबल-क्लिक करें। पहली बार macOS सेटिंग्स → गोपनीयता और सुरक्षा में अनुमति माँग सकता है।',
    },
  },
  origen: { plantilla: 'टेम्पलेट', ia: 'AI से' },
  plantillas: {
    copiaBd: {
      nombre: 'डेटाबेस का रोज़ाना बैकअप',
      descripcion: 'MySQL, MariaDB या PostgreSQL, सबसे पुराने बैकअप हटाते हुए।',
    },
    datosPrueba: {
      nombre: 'काल्पनिक डेटा वाला डेटाबेस',
      descripcion: 'परीक्षण के लिए काल्पनिक ग्राहक, उत्पाद और ऑर्डर।',
    },
    auditoriaLinux: {
      nombre: 'Linux ऑडिट',
      descripcion: 'उपयोगकर्ता, sudo, SSH, फ़ायरवॉल, SELinux, पोर्ट और SUID। केवल पढ़ता है।',
    },
    limpiezaTemporales: {
      nombre: 'अस्थायी फ़ाइलें साफ़ करें',
      descripcion: 'कुछ दिनों से पुरानी आपकी अस्थायी फ़ाइलें हटाता है।',
    },
    respaldoCarpeta: {
      nombre: 'फ़ोल्डर का बैकअप',
      descripcion: 'तारीख के साथ संपीड़ित करता है और केवल नवीनतम प्रतियाँ रखता है।',
    },
    sitioResponde: {
      nombre: 'वेबसाइट जाँचें',
      descripcion: 'बताता है कि पता जवाब दे रहा है या नहीं; निगरानी के लिए उपयोगी।',
    },
    informeSistema: {
      nombre: 'कंप्यूटर रिपोर्ट',
      descripcion: 'सिस्टम, प्रोसेसर, मेमोरी, डिस्क और नेटवर्क एक फ़ाइल में।',
    },
  },
  soloLinux: 'Red Hat शैली का ऑडिट केवल Linux चुनने पर दिखता है।',
  campos: {
    motor: 'इंजन',
    base: 'डेटाबेस',
    usuario: 'उपयोगकर्ता',
    servidor: 'सर्वर',
    puerto: 'पोर्ट',
    carpeta: 'गंतव्य फ़ोल्डर',
    origen: 'बैकअप लेने वाला फ़ोल्डर',
    dias: 'कितने दिन रखें',
    hora: 'हर दिन का समय',
    url: 'वेब पता',
    filas: 'काल्पनिक ग्राहक',
  },
  motores: { mysql: 'MySQL या MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'केवल शेड्यूल करने के आदेश के लिए: स्क्रिप्ट खुद शेड्यूल नहीं होती।',
  errorCampo: (campo) =>
    `“${campo}” जाँचें: यह मान मान्य नहीं है। उद्धरण चिह्न, $, %, &, अर्धविराम और कोष्ठक से बचें।`,
  errorPlantilla: 'इस सिस्टम के लिए टेम्पलेट तैयार नहीं हो सका।',
  generar: 'स्क्रिप्ट बनाएँ',
  ia: {
    modelo: 'AI मॉडल',
    descripcion: 'आप स्क्रिप्ट से क्या करवाना चाहते हैं',
    marcador: 'उदाहरण: हर रात Documents फ़ोल्डर को संपीड़ित करें और अंतिम 5 प्रतियाँ D:\\Backups में रखें',
    ideas: 'विचार',
    ejemplos: [
      'रात 2:00 बजे MySQL डेटाबेस का रोज़ाना बैकअप, 7 दिन रखें',
      'Red Hat सर्वर का ऑडिट: उपयोगकर्ता, SSH, फ़ायरवॉल और SELinux',
      '100 काल्पनिक ग्राहकों वाला PostgreSQL डेटाबेस बनाएँ',
      'डिस्क में 10 GB से कम जगह बचे तो चेतावनी दें',
    ],
    nube: 'यदि मॉडल क्लाउड में है, तो आप जो लिखते हैं वह उस प्रदाता को भेजा जाता है। जो कुछ कुंजी या पासवर्ड जैसा दिखे, उसे पहले हटा दिया जाता है।',
    descripcionCorta: 'आप क्या चाहते हैं, थोड़ा और विस्तार से बताएँ।',
    sinScript: 'AI ने कोई स्क्रिप्ट नहीं लौटाई। और विस्तार से बताएँ या कोई दूसरा मॉडल आज़माएँ।',
    generar: 'AI से बनाएँ',
    detener: 'रोकें',
    generando: 'AI स्क्रिप्ट लिख रहा है…',
    hecho: (proveedor, modelo) => `${proveedor} (${modelo}) द्वारा लिखी गई। उपयोग से पहले जाँचें।`,
  },
  riesgos: {
    titulo: 'ध्यान दें: यह स्क्रिप्ट संवेदनशील बदलाव करती है',
    intro: 'सहेजने या चलाने से पहले इन पंक्तियों को जाँचें:',
    linea: (n) => `पंक्ति ${n}`,
    veces: (n) => `${n} बार`,
    ninguno: 'कोई संवेदनशील आदेश नहीं मिला। फिर भी चलाने से पहले जाँच लें।',
    tipos: {
      borradoRecursivo: 'पूरे फ़ोल्डर उनकी सारी सामग्री सहित हटाता है',
      borrado: 'फ़ाइलें हटाता है',
      sql: 'डेटाबेस का डेटा हटाता या खाली करता है',
      disco: 'डिस्क को फ़ॉर्मैट करता है या उस पर सीधे लिखता है',
      apagado: 'कंप्यूटर बंद या पुनः आरंभ करता है',
      registro: 'Windows रजिस्ट्री बदलता है',
      permisos: 'कई फ़ाइलों की अनुमतियाँ बदलता है',
      descargaEjecuta: 'इंटरनेट से कोड डाउनलोड करके चलाता है',
      seguridad: 'सिस्टम की कोई सुरक्षा बंद करता है',
      administrador: 'व्यवस्थापक अनुमति माँगता है',
    },
  },
  resultado: {
    vacio: 'कोई टेम्पलेट चुनें या AI से स्क्रिप्ट माँगें: वह जाँचने और बदलने के लिए यहाँ दिखेगी।',
    nombre: 'फ़ाइल का नाम',
    editor: 'स्क्रिप्ट की सामग्री',
    guardar: 'स्क्रिप्ट सहेजें',
    copiar: 'कॉपी करें',
    guardadoTitulo: 'स्क्रिप्ट सहेजी गई',
    guardadoEn: (ruta) => `यह ${ruta} में है`,
    ejecutable: 'यह पहले से निष्पादन योग्य चिह्नित है।',
    abrirCarpeta: 'फ़ोल्डर खोलें',
    comoEjecutar: 'इसे कैसे चलाएँ',
    explicacion: 'व्याख्या',
    errorGuardar: 'स्क्रिप्ट सहेजी नहीं जा सकी। जाँचें कि फ़ोल्डर मौजूद है और आप उसमें लिख सकते हैं।',
  },
  programar: {
    titulo: 'हर दिन अपने-आप चलाएँ',
    intro: {
      windows: 'कमांड प्रॉम्प्ट में इस आदेश से टास्क शेड्यूलर में कार्य बनाएँ:',
      linux: 'टर्मिनल में इस आदेश से इसे cron में जोड़ें:',
      macos: 'इस फ़ाइल को बताए गए फ़ोल्डर में सहेजें, फिर टर्मिनल में आदेश चलाएँ:',
    },
    copiarArchivo: 'फ़ाइल कॉपी करें',
    copiar: 'आदेश कॉपी करें',
    ejemplo: 'पथ उदाहरण है: स्क्रिप्ट सहेजें, आदेश असली पथ दिखाएगा।',
    aviso: 'WolfCore Dev अपने-आप कुछ भी शेड्यूल नहीं करता: आदेश कॉपी करें और चाहें तो ही खुद चलाएँ।',
  },
  exe: {
    intro:
      'ऐसा .exe प्रोग्राम बनाएँ जिसमें आपकी स्क्रिप्ट हो, आपके चुने आइकन के साथ। खोलने पर यह स्क्रिप्ट चलाता है और उसका परिणाम लौटाता है।',
    ventana: 'विंडो',
    consola: 'कंसोल दिखे',
    oculta: 'बिना विंडो',
    icono: 'आइकन (वैकल्पिक)',
    sinIcono: 'कोई आइकन नहीं: Windows का आइकन उपयोग होगा।',
    elegirIcono: 'आइकन चुनें',
    quitarIcono: 'आइकन हटाएँ',
    iconoReducido: 'छवि 256 × 256 पिक्सेल तक छोटी की जाएगी।',
    iconoInvalido: 'यह फ़ाइल मान्य .ico आइकन या .png छवि नहीं है।',
    avisoTitulo: 'बनाने से पहले',
    aviso:
      'कुछ एंटीवायरस इस तरह बने .exe को संदिग्ध बताते हैं (गलत चेतावनी), क्योंकि वे हस्ताक्षरित नहीं होते। ऐसा हो तो स्क्रिप्ट को वैसे ही उपयोग करें या .exe पर अपने प्रमाणपत्र से हस्ताक्षर करें।',
    crear: '.exe बनाएँ',
    confirmarTitulo: '.exe बनाएँ?',
    confirmarTexto:
      'यह Windows में पहले से मौजूद C# कंपाइलर से, कुछ भी डाउनलोड किए बिना, कंपाइल होता है। .exe हस्ताक्षरित नहीं है और कोई एंटीवायरस इसे चिह्नित कर सकता है। अभी कुछ नहीं चलेगा।',
    confirmar: '.exe बनाएँ',
    hechoTitulo: '.exe बन गया',
    hecho: (ruta) => `यह ${ruta} में है`,
    soloDesdeWindows: '.exe केवल Windows पर खुले WolfCore Dev से ही बन सकता है।',
    sinCompilador:
      'इस Windows में .NET Framework 4 का C# कंपाइलर (csc.exe) नहीं है, इसलिए .exe नहीं बन सकता। आप स्क्रिप्ट को वैसे ही उपयोग कर सकते हैं।',
    sinContenido: 'पहले कोई स्क्रिप्ट बनाएँ या लिखें।',
    soloTiposWindows: 'केवल .bat, .cmd और .ps1 स्क्रिप्ट ही .exe में बदली जा सकती हैं।',
    otros: {
      intro: 'Linux और macOS पर बदलने की ज़रूरत नहीं: स्क्रिप्ट खुद प्रोग्राम की तरह चलती है।',
      linux: [
        'Linux या macOS पर सहेजने पर WolfCore Dev इसे पहले से निष्पादन योग्य बना देता है; Windows से लाने पर chmod +x नाम.sh चलाएँ।',
        'इसके फ़ोल्डर से टर्मिनल में ./नाम.sh से चलाएँ।',
        'किसी भी फ़ोल्डर से उपयोग के लिए इसे ~/.local/bin में कॉपी करें।',
      ],
      macos: [
        'Linux या macOS पर सहेजने पर WolfCore Dev इसे पहले से निष्पादन योग्य बना देता है; Windows से लाने पर chmod +x नाम.sh चलाएँ।',
        'Finder में डबल-क्लिक से खोलने के लिए .command प्रकार चुनें।',
        'पहली बार macOS सेटिंग्स → गोपनीयता और सुरक्षा में अनुमति माँग सकता है।',
      ],
    },
    errores: {
      sinCompilador: 'इस Windows में .NET Framework 4 का C# कंपाइलर (csc.exe) नहीं है।',
      sinConfirmar: '.exe बनाने से पहले पुष्टि करें।',
      tipo: 'केवल .bat, .cmd और .ps1 स्क्रिप्ट ही .exe में बदली जा सकती हैं।',
      contenido: 'स्क्रिप्ट खाली है या बहुत बड़ी है।',
      iconoInvalido: 'यह फ़ाइल मान्य .ico आइकन या .png छवि नहीं है।',
      pngGrande: 'PNG छवि 256 × 256 पिक्सेल से बड़ी है।',
      ocupado: 'एक और .exe पहले से बन रहा है। उसके पूरा होने तक प्रतीक्षा करें।',
      fallo: '.exe नहीं बन सका। कुछ भी अधूरा नहीं छोड़ा गया।',
    },
  },
};

const id: TextosCrearScripts = {
  tarjeta: {
    nombre: 'Buat skrip',
    descripcion:
      'Skrip untuk Windows, Linux, dan macOS dari templat atau dengan AI; simpan atau ubah menjadi .exe.',
  },
  claves: 'otomatisasi tugas terjadwal cadangan audit dapat dieksekusi ikon templat',
  intro:
    'Buat skrip yang mengerjakan tugas untuk Anda: cadangan harian basis data, pembersihan, laporan, atau audit. Pilih sistem, mulai dari templat atau jelaskan agar AI menulisnya, periksa, lalu simpan dengan ekstensinya.',
  titulos: {
    sistema: 'Sistem dan jenis',
    tipo: 'Jenis skrip',
    origen: 'Cara memulai',
    plantilla: 'Templat',
    resultado: 'Skrip Anda',
    exe: 'Ubah menjadi .exe',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Paling lengkap di Windows: berkas, layanan, dan sistem.',
      ejecutar:
        'Klik kanan berkas → “Jalankan dengan PowerShell”, atau di konsol: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'Batch (.bat)',
      ayuda: 'Klasik Windows: dibuka dengan klik dua kali dan berjalan di komputer mana pun.',
      ejecutar: 'Klik dua kali berkasnya, atau ketik namanya di Command Prompt.',
    },
    cmd: {
      nombre: 'Perintah (.cmd)',
      ayuda: 'Sama seperti .bat, dengan ekstensi modern Command Prompt.',
      ejecutar: 'Klik dua kali berkasnya, atau ketik namanya di Command Prompt.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'Standar di Linux dan macOS: berjalan di terminal.',
      ejecutar:
        'Di terminal, di foldernya: ./script.sh. Jika muncul «Permission denied», jalankan dulu chmod +x script.sh.',
    },
    command: {
      nombre: 'Klik dua kali (.command)',
      ayuda: 'Skrip macOS yang dibuka dengan klik dua kali dari Finder, di jendela Terminal.',
      ejecutar:
        'Klik dua kali di Finder. Pertama kali, macOS mungkin meminta izin di Pengaturan → Privasi & Keamanan.',
    },
  },
  origen: { plantilla: 'Templat', ia: 'Dengan AI' },
  plantillas: {
    copiaBd: {
      nombre: 'Cadangan harian basis data',
      descripcion: 'MySQL, MariaDB, atau PostgreSQL, menghapus cadangan terlama.',
    },
    datosPrueba: {
      nombre: 'Basis data dengan data karangan',
      descripcion: 'Pelanggan, produk, dan pesanan fiktif untuk pengujian.',
    },
    auditoriaLinux: {
      nombre: 'Audit Linux',
      descripcion: 'Pengguna, sudo, SSH, firewall, SELinux, port, dan SUID. Hanya membaca.',
    },
    limpiezaTemporales: {
      nombre: 'Bersihkan berkas sementara',
      descripcion: 'Menghapus berkas sementara Anda yang lebih lama dari beberapa hari.',
    },
    respaldoCarpeta: {
      nombre: 'Cadangan folder',
      descripcion: 'Mengompresnya dengan tanggal dan hanya menyimpan salinan terbaru.',
    },
    sitioResponde: {
      nombre: 'Periksa situs web',
      descripcion: 'Memberi tahu apakah alamat merespons; berguna untuk memantau.',
    },
    informeSistema: {
      nombre: 'Laporan komputer',
      descripcion: 'Sistem, prosesor, memori, disk, dan jaringan dalam satu berkas.',
    },
  },
  soloLinux: 'Audit gaya Red Hat hanya muncul saat memilih Linux.',
  campos: {
    motor: 'Mesin',
    base: 'Basis data',
    usuario: 'Pengguna',
    servidor: 'Server',
    puerto: 'Port',
    carpeta: 'Folder tujuan',
    origen: 'Folder yang dicadangkan',
    dias: 'Hari disimpan',
    hora: 'Jam setiap hari',
    url: 'Alamat web',
    filas: 'Pelanggan karangan',
  },
  motores: { mysql: 'MySQL atau MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'Hanya untuk perintah penjadwalan: skrip tidak menjadwalkan dirinya sendiri.',
  errorCampo: (campo) =>
    `Periksa “${campo}”: nilai itu tidak valid. Hindari tanda kutip, $, %, &, titik koma, dan tanda kurung.`,
  errorPlantilla: 'Templat tidak dapat disiapkan untuk sistem ini.',
  generar: 'Buat skrip',
  ia: {
    modelo: 'Model AI',
    descripcion: 'Apa yang harus dilakukan skrip',
    marcador:
      'Misalnya: setiap malam, kompres folder Dokumen dan simpan 5 salinan terakhir di D:\\Cadangan',
    ideas: 'Ide',
    ejemplos: [
      'Cadangan harian basis data MySQL pukul 2:00, disimpan 7 hari',
      'Audit server Red Hat: pengguna, SSH, firewall, dan SELinux',
      'Buat basis data PostgreSQL dengan 100 pelanggan karangan',
      'Beri peringatan jika disk tersisa kurang dari 10 GB',
    ],
    nube: 'Jika model ada di cloud, yang Anda tulis dikirim ke penyedia itu. Apa pun yang tampak seperti kunci atau kata sandi dihapus terlebih dulu.',
    descripcionCorta: 'Jelaskan keinginan Anda sedikit lebih rinci.',
    sinScript: 'AI tidak mengembalikan skrip. Jelaskan lebih rinci atau coba model lain.',
    generar: 'Buat dengan AI',
    detener: 'Hentikan',
    generando: 'AI sedang menulis skrip…',
    hecho: (proveedor, modelo) =>
      `Ditulis oleh ${proveedor} (${modelo}). Periksa sebelum digunakan.`,
  },
  riesgos: {
    titulo: 'Perhatian: skrip ini membuat perubahan sensitif',
    intro: 'Periksa baris-baris ini sebelum menyimpan atau menjalankannya:',
    linea: (n) => `baris ${n}`,
    veces: (n) => `${n} kali`,
    ninguno: 'Tidak ditemukan perintah sensitif. Tetap periksa sebelum menjalankannya.',
    tipos: {
      borradoRecursivo: 'Menghapus seluruh folder beserta isinya',
      borrado: 'Menghapus berkas',
      sql: 'Menghapus atau mengosongkan data basis data',
      disco: 'Memformat disk atau menulis langsung ke disk',
      apagado: 'Mematikan atau memulai ulang komputer',
      registro: 'Mengubah registri Windows',
      permisos: 'Mengubah izin banyak berkas',
      descargaEjecuta: 'Mengunduh kode dari internet lalu menjalankannya',
      seguridad: 'Mematikan perlindungan sistem',
      administrador: 'Meminta hak administrator',
    },
  },
  resultado: {
    vacio:
      'Pilih templat atau minta skrip ke AI: skrip akan muncul di sini untuk diperiksa dan diubah.',
    nombre: 'Nama berkas',
    editor: 'Isi skrip',
    guardar: 'Simpan skrip',
    copiar: 'Salin',
    guardadoTitulo: 'Skrip disimpan',
    guardadoEn: (ruta) => `Ada di ${ruta}`,
    ejecutable: 'Sudah ditandai dapat dieksekusi.',
    abrirCarpeta: 'Buka folder',
    comoEjecutar: 'Cara menjalankannya',
    explicacion: 'Penjelasan',
    errorGuardar:
      'Skrip tidak dapat disimpan. Periksa bahwa folder ada dan Anda dapat menulis di sana.',
  },
  programar: {
    titulo: 'Jalankan otomatis setiap hari',
    intro: {
      windows: 'Buat tugas di Penjadwal Tugas dengan perintah ini, di Command Prompt:',
      linux: 'Tambahkan ke cron dengan perintah ini, di terminal:',
      macos: 'Simpan berkas ini di folder yang ditunjukkan, lalu jalankan perintah di terminal:',
    },
    copiarArchivo: 'Salin berkas',
    copiar: 'Salin perintah',
    ejemplo: 'Jalurnya contoh: simpan skrip dan perintah akan menampilkan jalur sebenarnya.',
    aviso:
      'WolfCore Dev tidak menjadwalkan apa pun sendiri: salin perintahnya dan jalankan sendiri hanya jika Anda mau.',
  },
  exe: {
    intro:
      'Buat program .exe yang membawa skrip Anda di dalamnya, dengan ikon pilihan Anda. Saat dibuka, ia menjalankan skrip dan mengembalikan hasilnya.',
    ventana: 'Jendela',
    consola: 'Dengan konsol terlihat',
    oculta: 'Tanpa jendela',
    icono: 'Ikon (opsional)',
    sinIcono: 'Tanpa ikon: akan memakai ikon Windows.',
    elegirIcono: 'Pilih ikon',
    quitarIcono: 'Hapus ikon',
    iconoReducido: 'Gambar akan diperkecil menjadi 256 × 256 piksel.',
    iconoInvalido: 'Berkas itu bukan ikon .ico atau gambar .png yang valid.',
    avisoTitulo: 'Sebelum membuatnya',
    aviso:
      'Beberapa antivirus menandai .exe yang dibuat seperti ini sebagai mencurigakan (positif palsu) karena tidak ditandatangani. Jika terjadi, gunakan skripnya langsung atau tandatangani .exe dengan sertifikat Anda sendiri.',
    crear: 'Buat .exe',
    confirmarTitulo: 'Buat .exe?',
    confirmarTexto:
      'Dikompilasi dengan kompiler C# yang sudah ada di Windows, tanpa mengunduh apa pun. .exe tidak ditandatangani dan antivirus mungkin menandainya. Tidak ada yang dijalankan sekarang.',
    confirmar: 'Buat .exe',
    hechoTitulo: '.exe dibuat',
    hecho: (ruta) => `Ada di ${ruta}`,
    soloDesdeWindows: '.exe hanya dapat dibuat dengan WolfCore Dev terbuka di Windows.',
    sinCompilador:
      'Windows ini tidak memiliki kompiler C# .NET Framework 4 (csc.exe), jadi .exe tidak dapat dibuat. Anda bisa memakai skripnya langsung.',
    sinContenido: 'Buat atau tulis skrip terlebih dulu.',
    soloTiposWindows: 'Hanya skrip .bat, .cmd, dan .ps1 yang dapat diubah menjadi .exe.',
    otros: {
      intro: 'Di Linux dan macOS tidak perlu diubah: skrip itu sendiri berjalan seperti program.',
      linux: [
        'Jika disimpan di Linux atau macOS, WolfCore Dev sudah menandainya dapat dieksekusi; jika dipindah dari Windows, jalankan chmod +x nama.sh.',
        'Jalankan di terminal dengan ./nama.sh dari foldernya.',
        'Agar bisa dipakai dari folder mana pun, salin ke ~/.local/bin.',
      ],
      macos: [
        'Jika disimpan di Linux atau macOS, WolfCore Dev sudah menandainya dapat dieksekusi; jika dipindah dari Windows, jalankan chmod +x nama.sh.',
        'Pilih jenis .command agar bisa dibuka dengan klik dua kali dari Finder.',
        'Pertama kali, macOS mungkin meminta izin di Pengaturan → Privasi & Keamanan.',
      ],
    },
    errores: {
      sinCompilador: 'Windows ini tidak memiliki kompiler C# (csc.exe) .NET Framework 4.',
      sinConfirmar: 'Konfirmasi sebelum membuat .exe.',
      tipo: 'Hanya skrip .bat, .cmd, dan .ps1 yang dapat diubah menjadi .exe.',
      contenido: 'Skrip kosong atau terlalu besar.',
      iconoInvalido: 'Berkas itu bukan ikon .ico atau gambar .png yang valid.',
      pngGrande: 'Gambar PNG lebih besar dari 256 × 256 piksel.',
      ocupado: '.exe lain sedang dibuat. Tunggu sampai selesai.',
      fallo: '.exe tidak dapat dibuat. Tidak ada yang tertinggal setengah jadi.',
    },
  },
};

const ja: TextosCrearScripts = {
  tarjeta: {
    nombre: 'スクリプト作成',
    descripcion:
      'テンプレートや AI で Windows・Linux・macOS 用のスクリプトを作成し、保存または .exe に変換します。',
  },
  claves: '自動化 タスク スケジュール バックアップ 監査 実行ファイル アイコン テンプレート',
  intro:
    'データベースの毎日のバックアップ、クリーンアップ、レポート、監査など、作業を代わりに行うスクリプトを作成します。システムを選び、テンプレートから始めるか内容を説明して AI に書かせ、確認してから正しい拡張子で保存します。',
  titulos: {
    sistema: 'システムと種類',
    tipo: 'スクリプトの種類',
    origen: '始め方',
    plantilla: 'テンプレート',
    resultado: 'あなたのスクリプト',
    exe: '.exe に変換',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Windows で最も多機能：ファイル、サービス、システムを扱えます。',
      ejecutar:
        'ファイルを右クリック →「PowerShell で実行」、またはコンソールで: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: 'バッチ (.bat)',
      ayuda: 'Windows の定番：ダブルクリックで開き、どの PC でも動きます。',
      ejecutar: 'ファイルをダブルクリックするか、コマンド プロンプトで名前を入力します。',
    },
    cmd: {
      nombre: 'コマンド (.cmd)',
      ayuda: '.bat と同じで、コマンド プロンプトの新しい拡張子です。',
      ejecutar: 'ファイルをダブルクリックするか、コマンド プロンプトで名前を入力します。',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'Linux と macOS の標準：ターミナルで実行します。',
      ejecutar:
        'ターミナルでそのフォルダーから: ./script.sh。「Permission denied」と出たら、先に chmod +x script.sh を実行します。',
    },
    command: {
      nombre: 'ダブルクリック (.command)',
      ayuda: 'Finder でダブルクリックするとターミナルのウインドウで開く macOS のスクリプトです。',
      ejecutar:
        'Finder でダブルクリックします。初回は macOS が「設定」→「プライバシーとセキュリティ」で許可を求めることがあります。',
    },
  },
  origen: { plantilla: 'テンプレート', ia: 'AI で' },
  plantillas: {
    copiaBd: {
      nombre: 'データベースの毎日のバックアップ',
      descripcion: 'MySQL、MariaDB、PostgreSQL に対応し、古いバックアップを削除します。',
    },
    datosPrueba: {
      nombre: '架空データ入りのデータベース',
      descripcion: 'テスト用の架空の顧客・商品・注文。',
    },
    auditoriaLinux: {
      nombre: 'Linux の監査',
      descripcion: 'ユーザー、sudo、SSH、ファイアウォール、SELinux、ポート、SUID。読み取りのみ。',
    },
    limpiezaTemporales: {
      nombre: '一時ファイルの削除',
      descripcion: '数日以上前の一時ファイルを削除します。',
    },
    respaldoCarpeta: {
      nombre: 'フォルダーのバックアップ',
      descripcion: '日付付きで圧縮し、最新のコピーだけを残します。',
    },
    sitioResponde: {
      nombre: 'Web サイトの確認',
      descripcion: 'アドレスが応答するかを確認します。監視に便利です。',
    },
    informeSistema: {
      nombre: 'コンピューターのレポート',
      descripcion: 'システム、プロセッサー、メモリ、ディスク、ネットワークを 1 つのファイルに。',
    },
  },
  soloLinux: 'Red Hat 風の監査は Linux を選んだときだけ表示されます。',
  campos: {
    motor: 'エンジン',
    base: 'データベース',
    usuario: 'ユーザー',
    servidor: 'サーバー',
    puerto: 'ポート',
    carpeta: '保存先フォルダー',
    origen: 'バックアップするフォルダー',
    dias: '保存日数',
    hora: '毎日の時刻',
    url: 'Web アドレス',
    filas: '架空の顧客数',
  },
  motores: { mysql: 'MySQL または MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: 'スケジュール用コマンドのためだけです。スクリプトが自分で予約されることはありません。',
  errorCampo: (campo) =>
    `「${campo}」を確認してください。その値は使えません。引用符、$、%、&、セミコロン、かっこは避けてください。`,
  errorPlantilla: 'このシステム用のテンプレートを準備できませんでした。',
  generar: 'スクリプトを生成',
  ia: {
    modelo: 'AI モデル',
    descripcion: 'スクリプトにさせたいこと',
    marcador: '例: 毎晩「ドキュメント」フォルダーを圧縮し、最新 5 個のコピーを D:\\Backups に残す',
    ideas: 'アイデア',
    ejemplos: [
      '毎日 2:00 に MySQL データベースをバックアップし、7 日分残す',
      'Red Hat サーバーの監査：ユーザー、SSH、ファイアウォール、SELinux',
      '架空の顧客 100 人を含む PostgreSQL データベースを作成',
      'ディスクの空きが 10 GB 未満になったら警告',
    ],
    nube: 'クラウドのモデルの場合、入力内容はそのプロバイダーに送信されます。キーやパスワードのように見えるものは事前に取り除かれます。',
    descripcionCorta: 'やりたいことをもう少し詳しく説明してください。',
    sinScript:
      'AI がスクリプトを返しませんでした。もっと詳しく説明するか、別のモデルを試してください。',
    generar: 'AI で生成',
    detener: '停止',
    generando: 'AI がスクリプトを書いています…',
    hecho: (proveedor, modelo) =>
      `${proveedor}（${modelo}）が作成しました。使う前に確認してください。`,
  },
  riesgos: {
    titulo: '注意: このスクリプトは慎重を要する変更を行います',
    intro: '保存や実行の前に、次の行を確認してください:',
    linea: (n) => `${n} 行目`,
    veces: (n) => `${n} 回`,
    ninguno: '慎重を要するコマンドは見つかりませんでした。それでも実行前に確認してください。',
    tipos: {
      borradoRecursivo: 'フォルダーを中身ごと削除します',
      borrado: 'ファイルを削除します',
      sql: 'データベースのデータを削除または空にします',
      disco: 'ディスクをフォーマットするか直接書き込みます',
      apagado: 'コンピューターをシャットダウンまたは再起動します',
      registro: 'Windows のレジストリを変更します',
      permisos: '多くのファイルのアクセス許可を変更します',
      descargaEjecuta: 'インターネットからコードをダウンロードして実行します',
      seguridad: 'システムの保護を無効にします',
      administrador: '管理者権限を要求します',
    },
  },
  resultado: {
    vacio:
      'テンプレートを選ぶか AI にスクリプトを頼んでください。ここに表示され、確認や編集ができます。',
    nombre: 'ファイル名',
    editor: 'スクリプトの内容',
    guardar: 'スクリプトを保存',
    copiar: 'コピー',
    guardadoTitulo: 'スクリプトを保存しました',
    guardadoEn: (ruta) => `保存先: ${ruta}`,
    ejecutable: 'すでに実行可能として設定されています。',
    abrirCarpeta: 'フォルダーを開く',
    comoEjecutar: '実行方法',
    explicacion: '説明',
    errorGuardar:
      'スクリプトを保存できませんでした。フォルダーが存在し、書き込めることを確認してください。',
  },
  programar: {
    titulo: '毎日自動で実行する',
    intro: {
      windows:
        'コマンド プロンプトでこのコマンドを実行し、タスク スケジューラにタスクを作成します:',
      linux: 'ターミナルでこのコマンドを実行し、cron に追加します:',
      macos: 'このファイルを指定のフォルダーに保存し、ターミナルでコマンドを実行します:',
    },
    copiarArchivo: 'ファイルをコピー',
    copiar: 'コマンドをコピー',
    ejemplo: 'パスは例です。スクリプトを保存すると、コマンドに実際のパスが表示されます。',
    aviso:
      'WolfCore Dev が勝手に予約することはありません。必要な場合だけ、コマンドをコピーしてご自身で実行してください。',
  },
  exe: {
    intro:
      'スクリプトを内蔵した .exe プログラムを、選んだアイコン付きで作成します。開くとスクリプトを実行し、その結果を返します。',
    ventana: 'ウインドウ',
    consola: 'コンソールを表示',
    oculta: 'ウインドウなし',
    icono: 'アイコン（任意）',
    sinIcono: 'アイコンなし: Windows の既定のアイコンを使います。',
    elegirIcono: 'アイコンを選択',
    quitarIcono: 'アイコンを外す',
    iconoReducido: '画像は 256 × 256 ピクセルに縮小されます。',
    iconoInvalido: 'このファイルは有効な .ico アイコンでも .png 画像でもありません。',
    avisoTitulo: '作成する前に',
    aviso:
      'この方法で作った .exe は署名がないため、一部のウイルス対策ソフトが不審と判定することがあります（誤検知）。その場合はスクリプトをそのまま使うか、ご自身の証明書で .exe に署名してください。',
    crear: '.exe を作成',
    confirmarTitulo: '.exe を作成しますか？',
    confirmarTexto:
      'Windows に最初から入っている C# コンパイラーで、何もダウンロードせずにコンパイルします。.exe には署名がなく、ウイルス対策ソフトが判定することがあります。今は何も実行しません。',
    confirmar: '.exe を作成',
    hechoTitulo: '.exe を作成しました',
    hecho: (ruta) => `保存先: ${ruta}`,
    soloDesdeWindows: '.exe は Windows で開いた WolfCore Dev からのみ作成できます。',
    sinCompilador:
      'この Windows には .NET Framework 4 の C# コンパイラー（csc.exe）がないため、.exe を作成できません。スクリプトはそのまま使えます。',
    sinContenido: '先にスクリプトを生成するか書いてください。',
    soloTiposWindows: '.exe に変換できるのは .bat、.cmd、.ps1 のスクリプトだけです。',
    otros: {
      intro: 'Linux と macOS では変換は不要です。スクリプト自体がプログラムとして動きます。',
      linux: [
        'Linux や macOS で保存すると WolfCore Dev が実行可能にします。Windows から移した場合は chmod +x 名前.sh を実行してください。',
        'そのフォルダーからターミナルで ./名前.sh と入力して実行します。',
        'どのフォルダーからでも使うには ~/.local/bin にコピーします。',
      ],
      macos: [
        'Linux や macOS で保存すると WolfCore Dev が実行可能にします。Windows から移した場合は chmod +x 名前.sh を実行してください。',
        'Finder でダブルクリックして開くには .command の種類を選びます。',
        '初回は macOS が「設定」→「プライバシーとセキュリティ」で許可を求めることがあります。',
      ],
    },
    errores: {
      sinCompilador:
        'この Windows には .NET Framework 4 の C# コンパイラー（csc.exe）がありません。',
      sinConfirmar: '.exe を作成する前に確認してください。',
      tipo: '.exe に変換できるのは .bat、.cmd、.ps1 のスクリプトだけです。',
      contenido: 'スクリプトが空か、大きすぎます。',
      iconoInvalido: 'このファイルは有効な .ico アイコンでも .png 画像でもありません。',
      pngGrande: 'PNG 画像が 256 × 256 ピクセルを超えています。',
      ocupado: '別の .exe を作成中です。終わるまでお待ちください。',
      fallo: '.exe を作成できませんでした。途中のものは残っていません。',
    },
  },
};

const ko: TextosCrearScripts = {
  tarjeta: {
    nombre: '스크립트 만들기',
    descripcion:
      '템플릿이나 AI로 Windows, Linux, macOS용 스크립트를 만들고 저장하거나 .exe로 바꿉니다.',
  },
  claves: '자동화 예약 작업 백업 감사 실행 파일 아이콘 템플릿',
  intro:
    '데이터베이스 일일 백업, 정리, 보고서, 감사처럼 대신 일을 해 주는 스크립트를 만드세요. 시스템을 고르고, 템플릿으로 시작하거나 설명해서 AI가 쓰게 한 뒤, 검토하고 올바른 확장자로 저장하세요.',
  titulos: {
    sistema: '시스템과 유형',
    tipo: '스크립트 유형',
    origen: '시작 방법',
    plantilla: '템플릿',
    resultado: '내 스크립트',
    exe: '.exe로 바꾸기',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Windows에서 가장 강력함: 파일, 서비스, 시스템을 다룹니다.',
      ejecutar:
        '파일을 마우스 오른쪽 단추로 클릭 → “PowerShell에서 실행” 또는 콘솔에서: powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: '배치 (.bat)',
      ayuda: 'Windows의 고전: 두 번 클릭으로 열리고 어떤 PC에서도 작동합니다.',
      ejecutar: '파일을 두 번 클릭하거나 명령 프롬프트에 이름을 입력하세요.',
    },
    cmd: {
      nombre: '명령 (.cmd)',
      ayuda: '.bat과 같으며, 명령 프롬프트의 최신 확장자입니다.',
      ejecutar: '파일을 두 번 클릭하거나 명령 프롬프트에 이름을 입력하세요.',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'Linux와 macOS의 표준: 터미널에서 실행합니다.',
      ejecutar:
        '터미널에서 해당 폴더로 이동해: ./script.sh. «Permission denied»가 나오면 먼저 chmod +x script.sh를 실행하세요.',
    },
    command: {
      nombre: '두 번 클릭 (.command)',
      ayuda: 'Finder에서 두 번 클릭하면 터미널 창에서 열리는 macOS 스크립트입니다.',
      ejecutar:
        'Finder에서 두 번 클릭하세요. 처음에는 macOS가 설정 → 개인정보 보호 및 보안에서 허용을 요청할 수 있습니다.',
    },
  },
  origen: { plantilla: '템플릿', ia: 'AI로' },
  plantillas: {
    copiaBd: {
      nombre: '데이터베이스 일일 백업',
      descripcion: 'MySQL, MariaDB, PostgreSQL. 오래된 백업은 삭제합니다.',
    },
    datosPrueba: {
      nombre: '가상 데이터가 있는 데이터베이스',
      descripcion: '테스트용 가상 고객, 상품, 주문.',
    },
    auditoriaLinux: {
      nombre: 'Linux 감사',
      descripcion: '사용자, sudo, SSH, 방화벽, SELinux, 포트, SUID. 읽기만 합니다.',
    },
    limpiezaTemporales: {
      nombre: '임시 파일 정리',
      descripcion: '며칠 지난 임시 파일을 삭제합니다.',
    },
    respaldoCarpeta: {
      nombre: '폴더 백업',
      descripcion: '날짜를 붙여 압축하고 최근 사본만 보관합니다.',
    },
    sitioResponde: {
      nombre: '웹사이트 확인',
      descripcion: '주소가 응답하는지 알려 줍니다. 모니터링에 유용합니다.',
    },
    informeSistema: {
      nombre: '컴퓨터 보고서',
      descripcion: '시스템, 프로세서, 메모리, 디스크, 네트워크를 한 파일에.',
    },
  },
  soloLinux: 'Red Hat 방식 감사는 Linux를 선택할 때만 나타납니다.',
  campos: {
    motor: '엔진',
    base: '데이터베이스',
    usuario: '사용자',
    servidor: '서버',
    puerto: '포트',
    carpeta: '대상 폴더',
    origen: '백업할 폴더',
    dias: '보관 일수',
    hora: '매일 실행 시각',
    url: '웹 주소',
    filas: '가상 고객 수',
  },
  motores: { mysql: 'MySQL 또는 MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: '예약 명령에만 쓰입니다. 스크립트가 스스로 예약되지는 않습니다.',
  errorCampo: (campo) =>
    `“${campo}”을(를) 확인하세요. 이 값은 사용할 수 없습니다. 따옴표, $, %, &, 세미콜론, 괄호는 피하세요.`,
  errorPlantilla: '이 시스템용 템플릿을 준비하지 못했습니다.',
  generar: '스크립트 생성',
  ia: {
    modelo: 'AI 모델',
    descripcion: '스크립트가 할 일',
    marcador: '예: 매일 밤 문서 폴더를 압축하고 최근 사본 5개를 D:\\Backups에 보관',
    ideas: '아이디어',
    ejemplos: [
      '매일 2:00에 MySQL 데이터베이스를 백업하고 7일 보관',
      'Red Hat 서버 감사: 사용자, SSH, 방화벽, SELinux',
      '가상 고객 100명이 있는 PostgreSQL 데이터베이스 만들기',
      '디스크 여유 공간이 10GB 미만이면 경고',
    ],
    nube: '클라우드 모델이면 입력한 내용이 해당 공급자에게 전송됩니다. 키나 비밀번호처럼 보이는 것은 미리 제거됩니다.',
    descripcionCorta: '원하는 내용을 조금 더 자세히 설명하세요.',
    sinScript:
      'AI가 스크립트를 돌려주지 않았습니다. 더 자세히 설명하거나 다른 모델을 사용해 보세요.',
    generar: 'AI로 생성',
    detener: '중지',
    generando: 'AI가 스크립트를 작성하는 중…',
    hecho: (proveedor, modelo) =>
      `${proveedor}(${modelo})이(가) 작성했습니다. 사용하기 전에 검토하세요.`,
  },
  riesgos: {
    titulo: '주의: 이 스크립트는 민감한 변경을 합니다',
    intro: '저장하거나 실행하기 전에 다음 줄을 검토하세요:',
    linea: (n) => `${n}번째 줄`,
    veces: (n) => `${n}회`,
    ninguno: '민감한 명령을 찾지 못했습니다. 그래도 실행 전에 검토하세요.',
    tipos: {
      borradoRecursivo: '폴더를 내용과 함께 통째로 삭제합니다',
      borrado: '파일을 삭제합니다',
      sql: '데이터베이스의 데이터를 삭제하거나 비웁니다',
      disco: '디스크를 포맷하거나 직접 씁니다',
      apagado: '컴퓨터를 끄거나 다시 시작합니다',
      registro: 'Windows 레지스트리를 변경합니다',
      permisos: '많은 파일의 권한을 변경합니다',
      descargaEjecuta: '인터넷에서 코드를 내려받아 실행합니다',
      seguridad: '시스템 보호 기능을 끕니다',
      administrador: '관리자 권한을 요청합니다',
    },
  },
  resultado: {
    vacio:
      '템플릿을 고르거나 AI에게 스크립트를 요청하세요. 여기에 나타나 검토하고 고칠 수 있습니다.',
    nombre: '파일 이름',
    editor: '스크립트 내용',
    guardar: '스크립트 저장',
    copiar: '복사',
    guardadoTitulo: '스크립트를 저장했습니다',
    guardadoEn: (ruta) => `위치: ${ruta}`,
    ejecutable: '이미 실행 가능으로 표시되었습니다.',
    abrirCarpeta: '폴더 열기',
    comoEjecutar: '실행 방법',
    explicacion: '설명',
    errorGuardar: '스크립트를 저장하지 못했습니다. 폴더가 있고 쓸 수 있는지 확인하세요.',
  },
  programar: {
    titulo: '매일 자동으로 실행',
    intro: {
      windows: '명령 프롬프트에서 이 명령으로 작업 스케줄러에 작업을 만드세요:',
      linux: '터미널에서 이 명령으로 cron에 추가하세요:',
      macos: '이 파일을 표시된 폴더에 저장한 다음 터미널에서 명령을 실행하세요:',
    },
    copiarArchivo: '파일 복사',
    copiar: '명령 복사',
    ejemplo: '경로는 예시입니다. 스크립트를 저장하면 명령에 실제 경로가 표시됩니다.',
    aviso:
      'WolfCore Dev는 스스로 아무것도 예약하지 않습니다. 원할 때만 명령을 복사해 직접 실행하세요.',
  },
  exe: {
    intro:
      '스크립트를 담은 .exe 프로그램을 원하는 아이콘으로 만드세요. 열면 스크립트를 실행하고 결과를 돌려줍니다.',
    ventana: '창',
    consola: '콘솔 표시',
    oculta: '창 없음',
    icono: '아이콘(선택)',
    sinIcono: '아이콘 없음: Windows 기본 아이콘을 씁니다.',
    elegirIcono: '아이콘 선택',
    quitarIcono: '아이콘 제거',
    iconoReducido: '이미지는 256 × 256 픽셀로 줄어듭니다.',
    iconoInvalido: '이 파일은 올바른 .ico 아이콘이나 .png 이미지가 아닙니다.',
    avisoTitulo: '만들기 전에',
    aviso:
      '이렇게 만든 .exe는 서명이 없어 일부 백신이 의심스럽다고 표시할 수 있습니다(오탐). 그런 경우 스크립트를 그대로 쓰거나 본인 인증서로 .exe에 서명하세요.',
    crear: '.exe 만들기',
    confirmarTitulo: '.exe를 만들까요?',
    confirmarTexto:
      'Windows에 기본으로 있는 C# 컴파일러로, 아무것도 내려받지 않고 컴파일합니다. .exe는 서명되지 않으며 백신이 표시할 수 있습니다. 지금은 아무것도 실행하지 않습니다.',
    confirmar: '.exe 만들기',
    hechoTitulo: '.exe를 만들었습니다',
    hecho: (ruta) => `위치: ${ruta}`,
    soloDesdeWindows: '.exe는 Windows에서 연 WolfCore Dev에서만 만들 수 있습니다.',
    sinCompilador:
      '이 Windows에는 .NET Framework 4의 C# 컴파일러(csc.exe)가 없어 .exe를 만들 수 없습니다. 스크립트는 그대로 쓸 수 있습니다.',
    sinContenido: '먼저 스크립트를 생성하거나 작성하세요.',
    soloTiposWindows: '.bat, .cmd, .ps1 스크립트만 .exe로 바꿀 수 있습니다.',
    otros: {
      intro: 'Linux와 macOS에서는 바꿀 필요가 없습니다. 스크립트 자체가 프로그램처럼 실행됩니다.',
      linux: [
        'Linux나 macOS에서 저장하면 WolfCore Dev가 바로 실행 가능하게 표시합니다. Windows에서 옮겨 왔다면 chmod +x 이름.sh를 실행하세요.',
        '해당 폴더에서 터미널에 ./이름.sh 를 입력해 실행하세요.',
        '어느 폴더에서나 쓰려면 ~/.local/bin 에 복사하세요.',
      ],
      macos: [
        'Linux나 macOS에서 저장하면 WolfCore Dev가 바로 실행 가능하게 표시합니다. Windows에서 옮겨 왔다면 chmod +x 이름.sh를 실행하세요.',
        'Finder에서 두 번 클릭으로 열려면 .command 유형을 고르세요.',
        '처음에는 macOS가 설정 → 개인정보 보호 및 보안에서 허용을 요청할 수 있습니다.',
      ],
    },
    errores: {
      sinCompilador: '이 Windows에는 .NET Framework 4의 C# 컴파일러(csc.exe)가 없습니다.',
      sinConfirmar: '.exe를 만들기 전에 확인하세요.',
      tipo: '.bat, .cmd, .ps1 스크립트만 .exe로 바꿀 수 있습니다.',
      contenido: '스크립트가 비어 있거나 너무 큽니다.',
      iconoInvalido: '이 파일은 올바른 .ico 아이콘이나 .png 이미지가 아닙니다.',
      pngGrande: 'PNG 이미지가 256 × 256 픽셀보다 큽니다.',
      ocupado: '다른 .exe를 이미 만드는 중입니다. 끝날 때까지 기다리세요.',
      fallo: '.exe를 만들지 못했습니다. 중간에 남은 것은 없습니다.',
    },
  },
};

const zh: TextosCrearScripts = {
  tarjeta: {
    nombre: '创建脚本',
    descripcion: '用模板或 AI 为 Windows、Linux 和 macOS 创建脚本；保存它们或转换成 .exe。',
  },
  claves: '自动化 计划任务 备份 审计 可执行文件 图标 模板',
  intro:
    '创建替你完成任务的脚本：数据库每日备份、清理、报告或审计。选择系统，从模板开始或描述需求让 AI 编写，检查后以正确的扩展名保存。',
  titulos: {
    sistema: '系统和类型',
    tipo: '脚本类型',
    origen: '如何开始',
    plantilla: '模板',
    resultado: '你的脚本',
    exe: '转换为 .exe',
  },
  sistemas: { windows: 'Windows', linux: 'Linux', macos: 'macOS' },
  tipos: {
    ps1: {
      nombre: 'PowerShell (.ps1)',
      ayuda: 'Windows 上功能最全：可处理文件、服务和系统。',
      ejecutar:
        '右键单击文件 →“使用 PowerShell 运行”，或在控制台中：powershell -ExecutionPolicy Bypass -File .\\script.ps1',
    },
    bat: {
      nombre: '批处理 (.bat)',
      ayuda: 'Windows 经典格式：双击即可打开，任何电脑都能运行。',
      ejecutar: '双击文件，或在命令提示符中输入它的名称。',
    },
    cmd: {
      nombre: '命令 (.cmd)',
      ayuda: '与 .bat 相同，使用命令提示符的新扩展名。',
      ejecutar: '双击文件，或在命令提示符中输入它的名称。',
    },
    sh: {
      nombre: 'Bash (.sh)',
      ayuda: 'Linux 和 macOS 的标准：在终端中运行。',
      ejecutar:
        '在终端中，进入其文件夹：./script.sh。如果提示“Permission denied”，先运行 chmod +x script.sh。',
    },
    command: {
      nombre: '双击运行 (.command)',
      ayuda: '在访达中双击即可在终端窗口中打开的 macOS 脚本。',
      ejecutar: '在访达中双击。首次运行时，macOS 可能会在“设置”→“隐私与安全性”中请求许可。',
    },
  },
  origen: { plantilla: '模板', ia: '用 AI' },
  plantillas: {
    copiaBd: {
      nombre: '数据库每日备份',
      descripcion: 'MySQL、MariaDB 或 PostgreSQL，并删除最旧的备份。',
    },
    datosPrueba: {
      nombre: '带虚构数据的数据库',
      descripcion: '用于测试的虚构客户、产品和订单。',
    },
    auditoriaLinux: {
      nombre: 'Linux 审计',
      descripcion: '用户、sudo、SSH、防火墙、SELinux、端口和 SUID。只读。',
    },
    limpiezaTemporales: {
      nombre: '清理临时文件',
      descripcion: '删除超过几天的临时文件。',
    },
    respaldoCarpeta: {
      nombre: '文件夹备份',
      descripcion: '带日期压缩，只保留最近的副本。',
    },
    sitioResponde: {
      nombre: '检查网站',
      descripcion: '告诉你某个地址是否响应；适合用来监控。',
    },
    informeSistema: {
      nombre: '电脑报告',
      descripcion: '系统、处理器、内存、磁盘和网络信息汇总到一个文件。',
    },
  },
  soloLinux: '红帽风格的审计只在选择 Linux 时显示。',
  campos: {
    motor: '引擎',
    base: '数据库',
    usuario: '用户',
    servidor: '服务器',
    puerto: '端口',
    carpeta: '目标文件夹',
    origen: '要备份的文件夹',
    dias: '保留天数',
    hora: '每天的时间',
    url: '网址',
    filas: '虚构客户数',
  },
  motores: { mysql: 'MySQL 或 MariaDB', postgresql: 'PostgreSQL' },
  ayudaHora: '仅用于计划命令：脚本不会自己安排运行。',
  errorCampo: (campo) => `请检查“${campo}”：该值无效。请避免引号、$、%、&、分号和括号。`,
  errorPlantilla: '无法为此系统准备模板。',
  generar: '生成脚本',
  ia: {
    modelo: 'AI 模型',
    descripcion: '希望脚本做什么',
    marcador: '例如：每晚压缩“文档”文件夹，并在 D:\\Backups 中保留最近 5 份副本',
    ideas: '灵感',
    ejemplos: [
      '每天 2:00 备份 MySQL 数据库，保留 7 天',
      '审计红帽服务器：用户、SSH、防火墙和 SELinux',
      '创建包含 100 位虚构客户的 PostgreSQL 数据库',
      '磁盘可用空间少于 10 GB 时发出提醒',
    ],
    nube: '如果模型在云端，你输入的内容会发送给该提供商。看起来像密钥或密码的内容会先被移除。',
    descripcionCorta: '请再详细描述一下你的需求。',
    sinScript: 'AI 没有返回脚本。请描述得更详细，或换一个模型试试。',
    generar: '用 AI 生成',
    detener: '停止',
    generando: 'AI 正在编写脚本…',
    hecho: (proveedor, modelo) => `由 ${proveedor}（${modelo}）编写。使用前请先检查。`,
  },
  riesgos: {
    titulo: '注意：此脚本会进行敏感更改',
    intro: '保存或运行前，请检查这些行：',
    linea: (n) => `第 ${n} 行`,
    veces: (n) => `${n} 次`,
    ninguno: '未发现敏感命令。不过运行前仍请检查。',
    tipos: {
      borradoRecursivo: '删除整个文件夹及其全部内容',
      borrado: '删除文件',
      sql: '删除或清空数据库数据',
      disco: '格式化磁盘或直接写入磁盘',
      apagado: '关闭或重启电脑',
      registro: '修改 Windows 注册表',
      permisos: '修改大量文件的权限',
      descargaEjecuta: '从互联网下载代码并运行',
      seguridad: '关闭系统保护',
      administrador: '请求管理员权限',
    },
  },
  resultado: {
    vacio: '选择一个模板或请 AI 编写脚本：它会显示在这里，供你检查和修改。',
    nombre: '文件名',
    editor: '脚本内容',
    guardar: '保存脚本',
    copiar: '复制',
    guardadoTitulo: '脚本已保存',
    guardadoEn: (ruta) => `位置：${ruta}`,
    ejecutable: '已标记为可执行。',
    abrirCarpeta: '打开文件夹',
    comoEjecutar: '如何运行',
    explicacion: '说明',
    errorGuardar: '无法保存脚本。请确认文件夹存在且你有写入权限。',
  },
  programar: {
    titulo: '每天自动运行',
    intro: {
      windows: '在命令提示符中用此命令在任务计划程序中创建任务：',
      linux: '在终端中用此命令将其添加到 cron：',
      macos: '将此文件保存到所示文件夹，然后在终端中运行命令：',
    },
    copiarArchivo: '复制文件',
    copiar: '复制命令',
    ejemplo: '路径仅为示例：保存脚本后，命令会显示真实路径。',
    aviso: 'WolfCore Dev 不会自行安排任何任务：只有在你需要时，复制命令并自己运行。',
  },
  exe: {
    intro: '创建一个内含你的脚本、带有所选图标的 .exe 程序。打开时，它会运行脚本并返回结果。',
    ventana: '窗口',
    consola: '显示控制台',
    oculta: '无窗口',
    icono: '图标（可选）',
    sinIcono: '无图标：将使用 Windows 默认图标。',
    elegirIcono: '选择图标',
    quitarIcono: '移除图标',
    iconoReducido: '图片将缩小为 256 × 256 像素。',
    iconoInvalido: '该文件不是有效的 .ico 图标或 .png 图片。',
    avisoTitulo: '创建之前',
    aviso:
      '由于没有签名，一些杀毒软件会将这样生成的 .exe 标记为可疑（误报）。如果遇到这种情况，请直接使用脚本，或用你自己的证书为 .exe 签名。',
    crear: '创建 .exe',
    confirmarTitulo: '要创建 .exe 吗？',
    confirmarTexto:
      '它会使用 Windows 自带的 C# 编译器编译，无需下载任何东西。该 .exe 没有签名，可能会被杀毒软件标记。现在不会运行任何东西。',
    confirmar: '创建 .exe',
    hechoTitulo: '.exe 已创建',
    hecho: (ruta) => `位置：${ruta}`,
    soloDesdeWindows: '只有在 Windows 上打开 WolfCore Dev 才能创建 .exe。',
    sinCompilador:
      '此 Windows 没有 .NET Framework 4 的 C# 编译器（csc.exe），因此无法创建 .exe。你可以直接使用脚本。',
    sinContenido: '请先生成或编写脚本。',
    soloTiposWindows: '只有 .bat、.cmd 和 .ps1 脚本可以转换为 .exe。',
    otros: {
      intro: '在 Linux 和 macOS 上无需转换：脚本本身就能像程序一样运行。',
      linux: [
        '在 Linux 或 macOS 上保存时，WolfCore Dev 会直接将其设为可执行；如果是从 Windows 复制过来的，请运行 chmod +x 名称.sh。',
        '在其文件夹中用终端运行 ./名称.sh。',
        '若要在任意文件夹中使用，请将其复制到 ~/.local/bin。',
      ],
      macos: [
        '在 Linux 或 macOS 上保存时，WolfCore Dev 会直接将其设为可执行；如果是从 Windows 复制过来的，请运行 chmod +x 名称.sh。',
        '选择 .command 类型即可在访达中双击打开。',
        '首次运行时，macOS 可能会在“设置”→“隐私与安全性”中请求许可。',
      ],
    },
    errores: {
      sinCompilador: '此 Windows 没有 .NET Framework 4 的 C# 编译器（csc.exe）。',
      sinConfirmar: '创建 .exe 前请先确认。',
      tipo: '只有 .bat、.cmd 和 .ps1 脚本可以转换为 .exe。',
      contenido: '脚本为空或过大。',
      iconoInvalido: '该文件不是有效的 .ico 图标或 .png 图片。',
      pngGrande: 'PNG 图片大于 256 × 256 像素。',
      ocupado: '已有另一个 .exe 正在创建。请等待完成。',
      fallo: '无法创建 .exe。没有留下未完成的内容。',
    },
  },
};

export const textosCrearScripts = {
  es,
  en,
  pt,
  fr,
  de,
  it,
  nl,
  pl,
  ru,
  uk,
  tr,
  hi,
  id,
  ja,
  ko,
  zh,
};
