/**
 * Textos de los avisos de la ronda de refuerzos de seguridad, en los 16 idiomas. `{n}` se cambia
 * por el dato corto del aviso. Lo consulta `textoAviso` antes de los diccionarios generales.
 */
export interface TextoAvisoP11c {
  titulo: string;
  cuerpo: string;
  accion?: string;
}

export const AVISOS_P11C: Record<string, Record<string, TextoAvisoP11c>> = {
  es: {
    'avisos.datos_no_apta': {
      titulo: 'La carpeta de datos no es apta para los servidores web',
      cuerpo:
        'Su ruta tiene un carácter ({caracter}) que Nginx y Apache no admiten, y pueden no arrancar. Elija una carpeta de datos sin $ " ; { }.',
    },
    'avisos.correo_pausado': {
      titulo: 'Los avisos por correo están en pausa',
      cuerpo:
        'El servidor de correo falló varias veces seguidas y no se envía nada durante unas {n} h; después se vuelve a intentar solo. Revise el proveedor en Correo, o pulse «Reintentar» para enviar ya el próximo aviso.',
      accion: 'Reintentar',
    },
    'avisos.copia_incompleta': {
      titulo: 'La copia de seguridad quedó incompleta',
      cuerpo: 'Faltan {n}: {lista}. Las copias completas anteriores se conservan. {motivo}',
      accion: 'Ver',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'El respaldo en la nube quedó incompleto',
      cuerpo: 'Faltan {n}: {lista}. Las copias completas anteriores se conservan. {motivo}',
      accion: 'Ver',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'Un agente usó un token anterior del servidor MCP',
      cuerpo:
        'El token cambia cada vez que el servidor arranca, así que no se le dio acceso. Vuelva a abrir el agente desde WolfCore Dev o reconéctelo en IA › Conectar asistentes.',
      accion: 'Reconectar',
    },
    'avisos.config_restaurada': {
      titulo: 'Se recuperó la configuración anterior',
      cuerpo:
        'El archivo de configuración no se pudo leer y se restauró la última copia buena. El archivo dañado se guardó aparte en la carpeta de datos. Revise sus proyectos: puede faltar el último cambio.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Se apartaron proyectos con datos no válidos',
      cuerpo:
        'Proyectos apartados: {n}. Tenían datos que esta versión no entiende y no se cargaron; quedaron guardados aparte en la carpeta de datos. El resto de la configuración sigue igual.',
    },
    'avisos.config_reiniciada': {
      titulo: 'La configuración empezó de cero',
      cuerpo:
        'El archivo de configuración no se pudo leer y no había una copia buena. Se guardó aparte en la carpeta de datos y WolfCore Dev arrancó con los valores iniciales: sus proyectos no aparecen, pero sus carpetas y bases de datos no se tocaron.',
    },
  },
  en: {
    'avisos.datos_no_apta': {
      titulo: 'The data folder is not suitable for the web servers',
      cuerpo:
        'Its path has a character ({caracter}) that Nginx and Apache do not accept, so they may fail to start. Choose a data folder without $ " ; { }.',
    },
    'avisos.correo_pausado': {
      titulo: 'Email notices are paused',
      cuerpo:
        'The mail server failed several times in a row, so nothing is sent for about {n} h; after that it retries on its own. Check the provider under Mail, or press “Retry” to send the next notice right away.',
      accion: 'Retry',
    },
    'avisos.copia_incompleta': {
      titulo: 'The backup is incomplete',
      cuerpo: 'Missing {n}: {lista}. Earlier complete backups were kept. {motivo}',
      accion: 'View',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'The cloud backup is incomplete',
      cuerpo: 'Missing {n}: {lista}. Earlier complete backups were kept. {motivo}',
      accion: 'View',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'An agent used an earlier MCP server token',
      cuerpo:
        'The token changes every time the server starts, so access was not granted. Open the agent again from WolfCore Dev or reconnect it under AI › Connect assistants.',
      accion: 'Reconnect',
    },
    'avisos.config_restaurada': {
      titulo: 'The previous configuration was recovered',
      cuerpo:
        'The configuration file could not be read, so the last good copy was restored. The damaged file was kept aside in the data folder. Check your projects: the latest change may be missing.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Projects with invalid data were set aside',
      cuerpo:
        'Projects set aside: {n}. They had data this version does not understand and were not loaded; they were kept aside in the data folder. The rest of the configuration is unchanged.',
    },
    'avisos.config_reiniciada': {
      titulo: 'The configuration started from scratch',
      cuerpo:
        'The configuration file could not be read and there was no good copy. It was kept aside in the data folder and WolfCore Dev started with the initial values: your projects are not listed, but their folders and databases were not touched.',
    },
  },
  pt: {
    'avisos.datos_no_apta': {
      titulo: 'A pasta de dados não é adequada para os servidores web',
      cuerpo:
        'O caminho tem um caractere ({caracter}) que o Nginx e o Apache não aceitam, e eles podem não iniciar. Escolha uma pasta de dados sem $ " ; { }.',
    },
    'avisos.correo_pausado': {
      titulo: 'Os avisos por e-mail estão em pausa',
      cuerpo:
        'O servidor de e-mail falhou várias vezes seguidas e nada é enviado durante cerca de {n} h; depois tenta de novo sozinho. Verifique o provedor em E-mail ou pressione “Tentar de novo” para enviar já o próximo aviso.',
      accion: 'Tentar de novo',
    },
    'avisos.copia_incompleta': {
      titulo: 'A cópia de segurança ficou incompleta',
      cuerpo: 'Faltam {n}: {lista}. As cópias completas anteriores foram mantidas. {motivo}',
      accion: 'Ver',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'O backup na nuvem ficou incompleto',
      cuerpo: 'Faltam {n}: {lista}. As cópias completas anteriores foram mantidas. {motivo}',
      accion: 'Ver',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'Um agente usou um token anterior do servidor MCP',
      cuerpo:
        'O token muda sempre que o servidor inicia, por isso o acesso não foi concedido. Abra o agente de novo pelo WolfCore Dev ou reconecte-o em IA › Conectar assistentes.',
      accion: 'Reconectar',
    },
    'avisos.config_restaurada': {
      titulo: 'A configuração anterior foi recuperada',
      cuerpo:
        'O arquivo de configuração não pôde ser lido e a última cópia boa foi restaurada. O arquivo danificado foi guardado à parte na pasta de dados. Confira seus projetos: a última alteração pode estar faltando.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Projetos com dados inválidos foram separados',
      cuerpo:
        'Projetos separados: {n}. Tinham dados que esta versão não entende e não foram carregados; ficaram guardados à parte na pasta de dados. O restante da configuração continua igual.',
    },
    'avisos.config_reiniciada': {
      titulo: 'A configuração começou do zero',
      cuerpo:
        'O arquivo de configuração não pôde ser lido e não havia uma cópia boa. Ele foi guardado à parte na pasta de dados e o WolfCore Dev iniciou com os valores iniciais: seus projetos não aparecem, mas suas pastas e bancos de dados não foram alterados.',
    },
  },
  fr: {
    'avisos.datos_no_apta': {
      titulo: 'Le dossier de données ne convient pas aux serveurs web',
      cuerpo:
        'Son chemin contient un caractère ({caracter}) que Nginx et Apache n’acceptent pas ; ils peuvent ne pas démarrer. Choisissez un dossier de données sans $ " ; { }.',
    },
    'avisos.correo_pausado': {
      titulo: 'Les avis par e-mail sont en pause',
      cuerpo:
        'Le serveur de messagerie a échoué plusieurs fois de suite et rien n’est envoyé pendant environ {n} h ; ensuite, un nouvel essai se fait tout seul. Vérifiez le fournisseur dans Courrier, ou appuyez sur « Réessayer » pour envoyer le prochain avis tout de suite.',
      accion: 'Réessayer',
    },
    'avisos.copia_incompleta': {
      titulo: 'La copie de sécurité est incomplète',
      cuerpo:
        'Éléments manquants ({n}) : {lista}. Les copies complètes précédentes sont conservées. {motivo}',
      accion: 'Voir',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'La sauvegarde dans le cloud est incomplète',
      cuerpo:
        'Éléments manquants ({n}) : {lista}. Les copies complètes précédentes sont conservées. {motivo}',
      accion: 'Voir',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'Un agent a utilisé un ancien jeton du serveur MCP',
      cuerpo:
        'Le jeton change à chaque démarrage du serveur : l’accès n’a donc pas été accordé. Rouvrez l’agent depuis WolfCore Dev ou reconnectez-le dans IA › Connecter des assistants.',
      accion: 'Reconnecter',
    },
    'avisos.config_restaurada': {
      titulo: 'La configuration précédente a été récupérée',
      cuerpo:
        'Le fichier de configuration n’a pas pu être lu et la dernière bonne copie a été restaurée. Le fichier endommagé a été mis de côté dans le dossier de données. Vérifiez vos projets : la dernière modification peut manquer.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Des projets aux données non valides ont été mis de côté',
      cuerpo:
        'Projets mis de côté : {n}. Ils contenaient des données que cette version ne comprend pas et n’ont pas été chargés ; ils sont conservés à part dans le dossier de données. Le reste de la configuration est inchangé.',
    },
    'avisos.config_reiniciada': {
      titulo: 'La configuration est repartie de zéro',
      cuerpo:
        'Le fichier de configuration n’a pas pu être lu et il n’existait pas de bonne copie. Il a été mis de côté dans le dossier de données et WolfCore Dev a démarré avec les valeurs initiales : vos projets n’apparaissent pas, mais leurs dossiers et bases de données n’ont pas été touchés.',
    },
  },
  de: {
    'avisos.datos_no_apta': {
      titulo: 'Der Datenordner eignet sich nicht für die Webserver',
      cuerpo:
        'Sein Pfad enthält ein Zeichen ({caracter}), das Nginx und Apache nicht akzeptieren; sie starten möglicherweise nicht. Wählen Sie einen Datenordner ohne $ " ; { }.',
    },
    'avisos.correo_pausado': {
      titulo: 'E-Mail-Benachrichtigungen sind pausiert',
      cuerpo:
        'Der Mailserver ist mehrmals hintereinander fehlgeschlagen; etwa {n} Std. lang wird nichts gesendet, danach erfolgt automatisch ein neuer Versuch. Prüfen Sie den Anbieter unter E-Mail oder drücken Sie „Erneut versuchen“, um die nächste Benachrichtigung sofort zu senden.',
      accion: 'Erneut versuchen',
    },
    'avisos.copia_incompleta': {
      titulo: 'Die Sicherung ist unvollständig',
      cuerpo: 'Es fehlen {n}: {lista}. Frühere vollständige Sicherungen bleiben erhalten. {motivo}',
      accion: 'Anzeigen',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'Die Cloud-Sicherung ist unvollständig',
      cuerpo: 'Es fehlen {n}: {lista}. Frühere vollständige Sicherungen bleiben erhalten. {motivo}',
      accion: 'Anzeigen',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'Ein Agent hat ein früheres Token des MCP-Servers verwendet',
      cuerpo:
        'Das Token ändert sich bei jedem Start des Servers, daher wurde kein Zugriff gewährt. Öffnen Sie den Agenten erneut aus WolfCore Dev oder verbinden Sie ihn unter KI › Assistenten verbinden neu.',
      accion: 'Neu verbinden',
    },
    'avisos.config_restaurada': {
      titulo: 'Die vorherige Konfiguration wurde wiederhergestellt',
      cuerpo:
        'Die Konfigurationsdatei konnte nicht gelesen werden, daher wurde die letzte gute Kopie wiederhergestellt. Die beschädigte Datei wurde im Datenordner beiseitegelegt. Prüfen Sie Ihre Projekte: Die letzte Änderung kann fehlen.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Projekte mit ungültigen Daten wurden beiseitegelegt',
      cuerpo:
        'Beiseitegelegte Projekte: {n}. Sie enthielten Daten, die diese Version nicht versteht, und wurden nicht geladen; sie liegen gesondert im Datenordner. Die übrige Konfiguration ist unverändert.',
    },
    'avisos.config_reiniciada': {
      titulo: 'Die Konfiguration wurde neu begonnen',
      cuerpo:
        'Die Konfigurationsdatei konnte nicht gelesen werden und es gab keine gute Kopie. Sie wurde im Datenordner beiseitegelegt und WolfCore Dev ist mit den Anfangswerten gestartet: Ihre Projekte werden nicht angezeigt, ihre Ordner und Datenbanken wurden aber nicht angetastet.',
    },
  },
  it: {
    'avisos.datos_no_apta': {
      titulo: 'La cartella dei dati non è adatta ai server web',
      cuerpo:
        'Il percorso contiene un carattere ({caracter}) che Nginx e Apache non accettano e potrebbero non avviarsi. Scegliete una cartella dei dati senza $ " ; { }.',
    },
    'avisos.correo_pausado': {
      titulo: 'Gli avvisi via e-mail sono in pausa',
      cuerpo:
        'Il server di posta ha fallito più volte di seguito e per circa {n} h non viene inviato nulla; poi riprova da solo. Controllate il provider in Posta oppure premete «Riprova» per inviare subito il prossimo avviso.',
      accion: 'Riprova',
    },
    'avisos.copia_incompleta': {
      titulo: 'La copia di sicurezza è incompleta',
      cuerpo: 'Mancano {n}: {lista}. Le copie complete precedenti sono state conservate. {motivo}',
      accion: 'Vedi',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'Il backup nel cloud è incompleto',
      cuerpo: 'Mancano {n}: {lista}. Le copie complete precedenti sono state conservate. {motivo}',
      accion: 'Vedi',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'Un agente ha usato un token precedente del server MCP',
      cuerpo:
        'Il token cambia a ogni avvio del server, quindi l’accesso non è stato concesso. Riapra l’agente da WolfCore Dev o lo ricolleghi in IA › Collega assistenti.',
      accion: 'Ricollega',
    },
    'avisos.config_restaurada': {
      titulo: 'È stata recuperata la configurazione precedente',
      cuerpo:
        'Il file di configurazione non è leggibile ed è stata ripristinata l’ultima copia valida. Il file danneggiato è stato messo da parte nella cartella dei dati. Controlli i suoi progetti: può mancare l’ultima modifica.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Sono stati messi da parte progetti con dati non validi',
      cuerpo:
        'Progetti messi da parte: {n}. Avevano dati che questa versione non comprende e non sono stati caricati; sono conservati a parte nella cartella dei dati. Il resto della configurazione è invariato.',
    },
    'avisos.config_reiniciada': {
      titulo: 'La configurazione è ripartita da zero',
      cuerpo:
        'Il file di configurazione non è leggibile e non c’era una copia valida. È stato messo da parte nella cartella dei dati e WolfCore Dev è partito con i valori iniziali: i suoi progetti non compaiono, ma le cartelle e i database non sono stati toccati.',
    },
  },
  ru: {
    'avisos.datos_no_apta': {
      titulo: 'Папка данных не подходит для веб-серверов',
      cuerpo:
        'В её пути есть символ ({caracter}), который не принимают Nginx и Apache, и они могут не запуститься. Выберите папку данных без $ " ; { }.',
    },
    'avisos.correo_pausado': {
      titulo: 'Уведомления по почте приостановлены',
      cuerpo:
        'Почтовый сервер несколько раз подряд ответил ошибкой, поэтому примерно {n} ч ничего не отправляется; затем попытка повторится автоматически. Проверьте провайдера в разделе «Почта» или нажмите «Повторить», чтобы отправить следующее уведомление сразу.',
      accion: 'Повторить',
    },
    'avisos.copia_incompleta': {
      titulo: 'Резервная копия неполная',
      cuerpo: 'Не вошло ({n}): {lista}. Прежние полные копии сохранены. {motivo}',
      accion: 'Открыть',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'Облачная резервная копия неполная',
      cuerpo: 'Не вошло ({n}): {lista}. Прежние полные копии сохранены. {motivo}',
      accion: 'Открыть',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'Агент использовал прежний токен сервера MCP',
      cuerpo:
        'Токен меняется при каждом запуске сервера, поэтому доступ не был предоставлен. Откройте агента снова из WolfCore Dev или подключите его заново в разделе ИИ › Подключить ассистентов.',
      accion: 'Подключить заново',
    },
    'avisos.config_restaurada': {
      titulo: 'Восстановлена предыдущая конфигурация',
      cuerpo:
        'Файл конфигурации не удалось прочитать, поэтому восстановлена последняя исправная копия. Повреждённый файл сохранён отдельно в папке данных. Проверьте проекты: последнего изменения может не быть.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Проекты с недопустимыми данными отложены',
      cuerpo:
        'Отложено проектов: {n}. В них были данные, которые эта версия не понимает, поэтому они не загружены и сохранены отдельно в папке данных. Остальная конфигурация не изменилась.',
    },
    'avisos.config_reiniciada': {
      titulo: 'Конфигурация начата заново',
      cuerpo:
        'Файл конфигурации не удалось прочитать, а исправной копии не было. Он сохранён отдельно в папке данных, и WolfCore Dev запустился с начальными значениями: проекты не отображаются, но их папки и базы данных не тронуты.',
    },
  },
  zh: {
    'avisos.datos_no_apta': {
      titulo: '数据文件夹不适用于 Web 服务器',
      cuerpo:
        '其路径包含 Nginx 和 Apache 不接受的字符（{caracter}），它们可能无法启动。请选择不含 $ " ; { } 的数据文件夹。',
    },
    'avisos.correo_pausado': {
      titulo: '邮件通知已暂停',
      cuerpo:
        '邮件服务器连续多次失败，约 {n} 小时内不会发送任何邮件；之后会自动重试。请在“邮件”中检查提供商，或按“重试”立即发送下一条通知。',
      accion: '重试',
    },
    'avisos.copia_incompleta': {
      titulo: '备份不完整',
      cuerpo: '缺少 {n} 项：{lista}。之前的完整备份已保留。{motivo}',
      accion: '查看',
    },
    'avisos.respaldo_incompleto': {
      titulo: '云端备份不完整',
      cuerpo: '缺少 {n} 项：{lista}。之前的完整备份已保留。{motivo}',
      accion: '查看',
    },
    'avisos.mcp_token_anterior': {
      titulo: '有智能体使用了 MCP 服务器的旧令牌',
      cuerpo:
        '每次服务器启动时令牌都会更换，因此未授予访问权限。请从 WolfCore Dev 重新打开该智能体，或在“AI › 连接助手”中重新连接。',
      accion: '重新连接',
    },
    'avisos.config_restaurada': {
      titulo: '已恢复之前的配置',
      cuerpo:
        '无法读取配置文件，已恢复最近一份完好的副本。损坏的文件已另存在数据文件夹中。请检查您的项目：可能缺少最近一次更改。',
    },
    'avisos.config_sitios_apartados': {
      titulo: '数据无效的项目已被搁置',
      cuerpo:
        '已搁置的项目：{n}。它们含有此版本无法识别的数据，因此未加载，并已另存在数据文件夹中。其余配置保持不变。',
    },
    'avisos.config_reiniciada': {
      titulo: '配置已从头开始',
      cuerpo:
        '无法读取配置文件，且没有完好的副本。该文件已另存在数据文件夹中，WolfCore Dev 以初始值启动：您的项目不会显示，但其文件夹和数据库未被改动。',
    },
  },
  ja: {
    'avisos.datos_no_apta': {
      titulo: 'データフォルダーは Web サーバーに適していません',
      cuerpo:
        'パスに Nginx と Apache が受け付けない文字（{caracter}）が含まれており、起動できない可能性があります。$ " ; { } を含まないデータフォルダーを選んでください。',
    },
    'avisos.correo_pausado': {
      titulo: 'メール通知は一時停止中です',
      cuerpo:
        'メールサーバーが連続して失敗したため、約 {n} 時間は何も送信されません。その後は自動的に再試行します。「メール」でプロバイダーを確認するか、「再試行」を押して次の通知からすぐに送信してください。',
      accion: '再試行',
    },
    'avisos.copia_incompleta': {
      titulo: 'バックアップが不完全です',
      cuerpo: '不足 {n} 件：{lista}。以前の完全なバックアップは残っています。{motivo}',
      accion: '表示',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'クラウドのバックアップが不完全です',
      cuerpo: '不足 {n} 件：{lista}。以前の完全なバックアップは残っています。{motivo}',
      accion: '表示',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'エージェントが MCP サーバーの以前のトークンを使いました',
      cuerpo:
        'トークンはサーバーを起動するたびに変わるため、アクセスは許可されませんでした。WolfCore Dev からエージェントを開き直すか、「AI › アシスタントを接続」で再接続してください。',
      accion: '再接続',
    },
    'avisos.config_restaurada': {
      titulo: '以前の設定を復元しました',
      cuerpo:
        '設定ファイルを読み込めなかったため、最後の正常なコピーを復元しました。破損したファイルはデータフォルダーに別途保存されています。プロジェクトをご確認ください。直近の変更が失われている可能性があります。',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'データが無効なプロジェクトを除外しました',
      cuerpo:
        '除外したプロジェクト: {n}。このバージョンで解釈できないデータを含んでいたため読み込まず、データフォルダーに別途保存しました。その他の設定は変わりません。',
    },
    'avisos.config_reiniciada': {
      titulo: '設定を初期状態から開始しました',
      cuerpo:
        '設定ファイルを読み込めず、正常なコピーもありませんでした。ファイルはデータフォルダーに別途保存され、WolfCore Dev は初期値で起動しました。プロジェクトは表示されませんが、フォルダーやデータベースには触れていません。',
    },
  },
  ko: {
    'avisos.datos_no_apta': {
      titulo: '데이터 폴더가 웹 서버에 적합하지 않습니다',
      cuerpo:
        '경로에 Nginx와 Apache가 허용하지 않는 문자({caracter})가 있어 시작되지 않을 수 있습니다. $ " ; { } 가 없는 데이터 폴더를 선택하세요.',
    },
    'avisos.correo_pausado': {
      titulo: '이메일 알림이 일시 중지되었습니다',
      cuerpo:
        '메일 서버가 여러 번 연속으로 실패하여 약 {n}시간 동안 아무것도 전송되지 않으며, 이후 자동으로 다시 시도합니다. 메일에서 제공자를 확인하거나 “다시 시도”를 눌러 다음 알림을 바로 보내세요.',
      accion: '다시 시도',
    },
    'avisos.copia_incompleta': {
      titulo: '백업이 불완전합니다',
      cuerpo: '누락 {n}건: {lista}. 이전의 완전한 백업은 보존됩니다. {motivo}',
      accion: '보기',
    },
    'avisos.respaldo_incompleto': {
      titulo: '클라우드 백업이 불완전합니다',
      cuerpo: '누락 {n}건: {lista}. 이전의 완전한 백업은 보존됩니다. {motivo}',
      accion: '보기',
    },
    'avisos.mcp_token_anterior': {
      titulo: '에이전트가 MCP 서버의 이전 토큰을 사용했습니다',
      cuerpo:
        '토큰은 서버가 시작될 때마다 바뀌므로 접근이 허용되지 않았습니다. WolfCore Dev에서 에이전트를 다시 열거나 AI › 어시스턴트 연결에서 다시 연결하십시오.',
      accion: '다시 연결',
    },
    'avisos.config_restaurada': {
      titulo: '이전 설정을 복구했습니다',
      cuerpo:
        '설정 파일을 읽을 수 없어 마지막 정상 사본을 복원했습니다. 손상된 파일은 데이터 폴더에 따로 보관했습니다. 프로젝트를 확인하십시오. 마지막 변경이 빠졌을 수 있습니다.',
    },
    'avisos.config_sitios_apartados': {
      titulo: '데이터가 올바르지 않은 프로젝트를 따로 두었습니다',
      cuerpo:
        '따로 둔 프로젝트: {n}. 이 버전이 이해하지 못하는 데이터가 있어 불러오지 않았으며 데이터 폴더에 따로 보관했습니다. 나머지 설정은 그대로입니다.',
    },
    'avisos.config_reiniciada': {
      titulo: '설정을 처음부터 시작했습니다',
      cuerpo:
        '설정 파일을 읽을 수 없었고 정상 사본도 없었습니다. 파일은 데이터 폴더에 따로 보관했으며 WolfCore Dev는 초기값으로 시작했습니다. 프로젝트는 표시되지 않지만 폴더와 데이터베이스는 그대로입니다.',
    },
  },
  hi: {
    'avisos.datos_no_apta': {
      titulo: 'डेटा फ़ोल्डर वेब सर्वर के लिए उपयुक्त नहीं है',
      cuerpo:
        'इसके पथ में एक ऐसा वर्ण ({caracter}) है जिसे Nginx और Apache स्वीकार नहीं करते, और वे शुरू नहीं हो सकते। $ " ; { } के बिना वाला डेटा फ़ोल्डर चुनें।',
    },
    'avisos.correo_pausado': {
      titulo: 'ईमेल सूचनाएँ रुकी हुई हैं',
      cuerpo:
        'मेल सर्वर लगातार कई बार विफल हुआ, इसलिए लगभग {n} घंटे तक कुछ नहीं भेजा जाएगा; उसके बाद अपने आप दोबारा कोशिश होगी। मेल में प्रदाता जाँचें, या अगली सूचना तुरंत भेजने के लिए “फिर कोशिश करें” दबाएँ।',
      accion: 'फिर कोशिश करें',
    },
    'avisos.copia_incompleta': {
      titulo: 'बैकअप अधूरा रहा',
      cuerpo: '{n} चीज़ें छूटीं: {lista}। पहले के पूरे बैकअप सुरक्षित हैं। {motivo}',
      accion: 'देखें',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'क्लाउड बैकअप अधूरा रहा',
      cuerpo: '{n} चीज़ें छूटीं: {lista}। पहले के पूरे बैकअप सुरक्षित हैं। {motivo}',
      accion: 'देखें',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'एक एजेंट ने MCP सर्वर का पुराना टोकन इस्तेमाल किया',
      cuerpo:
        'सर्वर के हर बार शुरू होने पर टोकन बदल जाता है, इसलिए पहुँच नहीं दी गई। एजेंट को WolfCore Dev से दोबारा खोलें या AI › सहायक कनेक्ट करें में फिर से कनेक्ट करें।',
      accion: 'फिर से कनेक्ट करें',
    },
    'avisos.config_restaurada': {
      titulo: 'पिछली कॉन्फ़िगरेशन वापस लाई गई',
      cuerpo:
        'कॉन्फ़िगरेशन फ़ाइल पढ़ी नहीं जा सकी, इसलिए आख़िरी सही प्रति बहाल की गई। ख़राब फ़ाइल डेटा फ़ोल्डर में अलग रखी गई है। अपने प्रोजेक्ट जाँचें: आख़िरी बदलाव छूट सकता है।',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'अमान्य डेटा वाले प्रोजेक्ट अलग रखे गए',
      cuerpo:
        'अलग रखे गए प्रोजेक्ट: {n}। इनमें ऐसा डेटा था जिसे यह संस्करण नहीं समझता, इसलिए इन्हें लोड नहीं किया गया; ये डेटा फ़ोल्डर में अलग रखे गए हैं। बाक़ी कॉन्फ़िगरेशन वैसी ही है।',
    },
    'avisos.config_reiniciada': {
      titulo: 'कॉन्फ़िगरेशन शून्य से शुरू हुई',
      cuerpo:
        'कॉन्फ़िगरेशन फ़ाइल पढ़ी नहीं जा सकी और कोई सही प्रति नहीं थी। उसे डेटा फ़ोल्डर में अलग रखा गया और WolfCore Dev शुरुआती मानों के साथ शुरू हुआ: आपके प्रोजेक्ट नहीं दिखते, पर उनके फ़ोल्डर और डेटाबेस छुए नहीं गए।',
    },
  },
  tr: {
    'avisos.datos_no_apta': {
      titulo: 'Veri klasörü web sunucuları için uygun değil',
      cuerpo:
        'Yolunda Nginx ve Apache’nin kabul etmediği bir karakter ({caracter}) var ve başlamayabilirler. $ " ; { } içermeyen bir veri klasörü seçin.',
    },
    'avisos.correo_pausado': {
      titulo: 'E-posta bildirimleri duraklatıldı',
      cuerpo:
        'Posta sunucusu art arda birkaç kez başarısız oldu ve yaklaşık {n} saat boyunca hiçbir şey gönderilmeyecek; sonrasında kendiliğinden yeniden denenir. Posta bölümünde sağlayıcıyı kontrol edin veya sonraki bildirimi hemen göndermek için “Yeniden dene”ye basın.',
      accion: 'Yeniden dene',
    },
    'avisos.copia_incompleta': {
      titulo: 'Yedek eksik kaldı',
      cuerpo: 'Eksik {n}: {lista}. Önceki tam yedekler korunuyor. {motivo}',
      accion: 'Göster',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'Bulut yedeği eksik kaldı',
      cuerpo: 'Eksik {n}: {lista}. Önceki tam yedekler korunuyor. {motivo}',
      accion: 'Göster',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'Bir aracı MCP sunucusunun önceki belirtecini kullandı',
      cuerpo:
        'Belirteç, sunucu her başladığında değiştiği için erişim verilmedi. Aracıyı WolfCore Dev üzerinden yeniden açın veya YZ › Asistanları bağla bölümünden yeniden bağlayın.',
      accion: 'Yeniden bağla',
    },
    'avisos.config_restaurada': {
      titulo: 'Önceki yapılandırma kurtarıldı',
      cuerpo:
        'Yapılandırma dosyası okunamadı ve son sağlam kopya geri yüklendi. Bozuk dosya veri klasöründe ayrı tutuldu. Projelerinizi gözden geçirin: son değişiklik eksik olabilir.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Geçersiz veri içeren projeler ayrıldı',
      cuerpo:
        'Ayrılan projeler: {n}. Bu sürümün anlamadığı veriler içerdikleri için yüklenmediler; veri klasöründe ayrı tutuluyorlar. Yapılandırmanın geri kalanı aynı.',
    },
    'avisos.config_reiniciada': {
      titulo: 'Yapılandırma sıfırdan başladı',
      cuerpo:
        'Yapılandırma dosyası okunamadı ve sağlam bir kopya yoktu. Dosya veri klasöründe ayrı tutuldu ve WolfCore Dev başlangıç değerleriyle açıldı: projeleriniz görünmüyor, ancak klasörlerine ve veritabanlarına dokunulmadı.',
    },
  },
  id: {
    'avisos.datos_no_apta': {
      titulo: 'Folder data tidak cocok untuk server web',
      cuerpo:
        'Jalurnya memuat karakter ({caracter}) yang tidak diterima Nginx dan Apache, sehingga keduanya mungkin tidak dapat dimulai. Pilih folder data tanpa $ " ; { }.',
    },
    'avisos.correo_pausado': {
      titulo: 'Pemberitahuan email dijeda',
      cuerpo:
        'Server email gagal beberapa kali berturut-turut sehingga tidak ada yang dikirim selama sekitar {n} jam; setelah itu akan dicoba lagi secara otomatis. Periksa penyedia di Email, atau tekan “Coba lagi” untuk langsung mengirim pemberitahuan berikutnya.',
      accion: 'Coba lagi',
    },
    'avisos.copia_incompleta': {
      titulo: 'Cadangan tidak lengkap',
      cuerpo: 'Kurang {n}: {lista}. Cadangan lengkap sebelumnya tetap disimpan. {motivo}',
      accion: 'Lihat',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'Cadangan awan tidak lengkap',
      cuerpo: 'Kurang {n}: {lista}. Cadangan lengkap sebelumnya tetap disimpan. {motivo}',
      accion: 'Lihat',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'Sebuah agen memakai token lama server MCP',
      cuerpo:
        'Token berubah setiap kali server dimulai, sehingga akses tidak diberikan. Buka kembali agen dari WolfCore Dev atau hubungkan ulang di AI › Hubungkan asisten.',
      accion: 'Hubungkan ulang',
    },
    'avisos.config_restaurada': {
      titulo: 'Konfigurasi sebelumnya dipulihkan',
      cuerpo:
        'Berkas konfigurasi tidak dapat dibaca, sehingga salinan baik terakhir dipulihkan. Berkas yang rusak disimpan terpisah di folder data. Periksa proyek Anda: perubahan terakhir mungkin hilang.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Proyek dengan data tidak valid disisihkan',
      cuerpo:
        'Proyek yang disisihkan: {n}. Proyek tersebut memuat data yang tidak dipahami versi ini sehingga tidak dimuat; semuanya disimpan terpisah di folder data. Konfigurasi lainnya tidak berubah.',
    },
    'avisos.config_reiniciada': {
      titulo: 'Konfigurasi dimulai dari awal',
      cuerpo:
        'Berkas konfigurasi tidak dapat dibaca dan tidak ada salinan yang baik. Berkas itu disimpan terpisah di folder data dan WolfCore Dev dimulai dengan nilai awal: proyek Anda tidak tampil, tetapi folder dan basis datanya tidak disentuh.',
    },
  },
  pl: {
    'avisos.datos_no_apta': {
      titulo: 'Folder danych nie nadaje się dla serwerów WWW',
      cuerpo:
        'Jego ścieżka zawiera znak ({caracter}), którego Nginx i Apache nie akceptują, więc mogą się nie uruchomić. Wybierz folder danych bez $ " ; { }.',
    },
    'avisos.correo_pausado': {
      titulo: 'Powiadomienia e-mail są wstrzymane',
      cuerpo:
        'Serwer poczty zawiódł kilka razy z rzędu i przez około {n} godz. nic nie jest wysyłane; potem próba zostanie ponowiona automatycznie. Sprawdź dostawcę w sekcji Poczta lub naciśnij „Ponów”, aby od razu wysłać następne powiadomienie.',
      accion: 'Ponów',
    },
    'avisos.copia_incompleta': {
      titulo: 'Kopia zapasowa jest niepełna',
      cuerpo: 'Brakuje {n}: {lista}. Wcześniejsze pełne kopie zostały zachowane. {motivo}',
      accion: 'Pokaż',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'Kopia w chmurze jest niepełna',
      cuerpo: 'Brakuje {n}: {lista}. Wcześniejsze pełne kopie zostały zachowane. {motivo}',
      accion: 'Pokaż',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'Agent użył wcześniejszego tokenu serwera MCP',
      cuerpo:
        'Token zmienia się przy każdym uruchomieniu serwera, więc dostęp nie został przyznany. Proszę ponownie otworzyć agenta z WolfCore Dev lub połączyć go na nowo w sekcji AI › Połącz asystentów.',
      accion: 'Połącz ponownie',
    },
    'avisos.config_restaurada': {
      titulo: 'Przywrócono poprzednią konfigurację',
      cuerpo:
        'Nie udało się odczytać pliku konfiguracji, więc przywrócono ostatnią dobrą kopię. Uszkodzony plik odłożono w folderze danych. Proszę sprawdzić projekty: może brakować ostatniej zmiany.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Odłożono projekty z nieprawidłowymi danymi',
      cuerpo:
        'Odłożone projekty: {n}. Zawierały dane, których ta wersja nie rozumie, więc nie zostały wczytane; zachowano je osobno w folderze danych. Reszta konfiguracji pozostaje bez zmian.',
    },
    'avisos.config_reiniciada': {
      titulo: 'Konfiguracja zaczęła się od zera',
      cuerpo:
        'Nie udało się odczytać pliku konfiguracji i nie było dobrej kopii. Plik odłożono w folderze danych, a WolfCore Dev uruchomił się z wartościami początkowymi: projekty nie są widoczne, ale ich foldery i bazy danych pozostały nietknięte.',
    },
  },
  nl: {
    'avisos.datos_no_apta': {
      titulo: 'De gegevensmap is niet geschikt voor de webservers',
      cuerpo:
        'Het pad bevat een teken ({caracter}) dat Nginx en Apache niet accepteren, waardoor ze mogelijk niet starten. Kies een gegevensmap zonder $ " ; { }.',
    },
    'avisos.correo_pausado': {
      titulo: 'E-mailmeldingen zijn gepauzeerd',
      cuerpo:
        'De mailserver is meerdere keren achter elkaar mislukt en er wordt ongeveer {n} uur niets verzonden; daarna wordt het vanzelf opnieuw geprobeerd. Controleer de provider onder E-mail of druk op ‘Opnieuw proberen’ om de volgende melding meteen te verzenden.',
      accion: 'Opnieuw proberen',
    },
    'avisos.copia_incompleta': {
      titulo: 'De back-up is onvolledig',
      cuerpo: 'Ontbreekt ({n}): {lista}. Eerdere volledige back-ups zijn bewaard. {motivo}',
      accion: 'Bekijken',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'De cloudback-up is onvolledig',
      cuerpo: 'Ontbreekt ({n}): {lista}. Eerdere volledige back-ups zijn bewaard. {motivo}',
      accion: 'Bekijken',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'Een agent gebruikte een eerder token van de MCP-server',
      cuerpo:
        'Het token verandert telkens wanneer de server start, dus er is geen toegang verleend. Open de agent opnieuw vanuit WolfCore Dev of verbind hem opnieuw onder AI › Assistenten verbinden.',
      accion: 'Opnieuw verbinden',
    },
    'avisos.config_restaurada': {
      titulo: 'De vorige configuratie is hersteld',
      cuerpo:
        'Het configuratiebestand kon niet worden gelezen, dus de laatste goede kopie is hersteld. Het beschadigde bestand is apart bewaard in de gegevensmap. Controleer uw projecten: de laatste wijziging kan ontbreken.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Projecten met ongeldige gegevens zijn apart gezet',
      cuerpo:
        'Apart gezette projecten: {n}. Ze bevatten gegevens die deze versie niet begrijpt en zijn niet geladen; ze zijn apart bewaard in de gegevensmap. De rest van de configuratie is ongewijzigd.',
    },
    'avisos.config_reiniciada': {
      titulo: 'De configuratie is opnieuw begonnen',
      cuerpo:
        'Het configuratiebestand kon niet worden gelezen en er was geen goede kopie. Het is apart bewaard in de gegevensmap en WolfCore Dev is gestart met de beginwaarden: uw projecten worden niet getoond, maar hun mappen en databases zijn niet aangeraakt.',
    },
  },
  uk: {
    'avisos.datos_no_apta': {
      titulo: 'Папка даних не підходить для вебсерверів',
      cuerpo:
        'У її шляху є символ ({caracter}), який не приймають Nginx і Apache, тож вони можуть не запуститися. Виберіть папку даних без $ " ; { }.',
    },
    'avisos.correo_pausado': {
      titulo: 'Сповіщення поштою призупинено',
      cuerpo:
        'Поштовий сервер кілька разів поспіль відповів помилкою, тому приблизно {n} год нічого не надсилається; потім спроба повториться автоматично. Перевірте провайдера в розділі «Пошта» або натисніть «Повторити», щоб надіслати наступне сповіщення одразу.',
      accion: 'Повторити',
    },
    'avisos.copia_incompleta': {
      titulo: 'Резервна копія неповна',
      cuerpo: 'Не увійшло ({n}): {lista}. Попередні повні копії збережено. {motivo}',
      accion: 'Відкрити',
    },
    'avisos.respaldo_incompleto': {
      titulo: 'Хмарна резервна копія неповна',
      cuerpo: 'Не увійшло ({n}): {lista}. Попередні повні копії збережено. {motivo}',
      accion: 'Відкрити',
    },
    'avisos.mcp_token_anterior': {
      titulo: 'Агент використав попередній токен сервера MCP',
      cuerpo:
        'Токен змінюється під час кожного запуску сервера, тому доступ не надано. Відкрийте агента знову з WolfCore Dev або підключіть його заново в розділі ШІ › Підключити асистентів.',
      accion: 'Підключити заново',
    },
    'avisos.config_restaurada': {
      titulo: 'Відновлено попередню конфігурацію',
      cuerpo:
        'Файл конфігурації не вдалося прочитати, тому відновлено останню справну копію. Пошкоджений файл збережено окремо в папці даних. Перевірте проєкти: останньої зміни може бракувати.',
    },
    'avisos.config_sitios_apartados': {
      titulo: 'Проєкти з недійсними даними відкладено',
      cuerpo:
        'Відкладено проєктів: {n}. Вони містили дані, яких ця версія не розуміє, тому їх не завантажено й збережено окремо в папці даних. Решта конфігурації не змінилася.',
    },
    'avisos.config_reiniciada': {
      titulo: 'Конфігурацію розпочато з нуля',
      cuerpo:
        'Файл конфігурації не вдалося прочитати, а справної копії не було. Його збережено окремо в папці даних, і WolfCore Dev запустився з початковими значеннями: проєкти не відображаються, але їхні папки й бази даних не зачеплено.',
    },
  },
};

export const MOTIVOS_FALTANTE_P11C: Record<string, Record<string, string>> = {
  es: {
    config_fallo:
      'La configuración de WolfCore Dev no se pudo exportar. Repita la copia; si vuelve a pasar, revise Registros.',
    proyecto_ilegible:
      'La carpeta del proyecto {nombre} no se pudo leer. Compruebe que existe y que tiene permiso de lectura, y repita la copia.',
    sin_ca:
      'No hay una CA en este equipo. Genérela en Ajustes › HTTPS o desmarque la casilla de la CA.',
    inventario_fallo:
      'No se pudo consultar qué bases hay. Compruebe en Servicios que los motores de bases de datos responden y repita la copia.',
    volcado_fallo:
      'La base {nombre} no se pudo volcar. Ábrala en Bases de datos para comprobar que responde, revise el espacio libre en disco y repita la copia.',
    sin_lista:
      '{nombre} no entregó la lista de sus bases. Reinicie el servicio en Servicios y repita la copia.',
    instancia_apagada:
      'Las bases de {nombre} no entraron porque la instancia está apagada. Enciéndala en Servicios y repita la copia.',
  },
  en: {
    config_fallo:
      'The WolfCore Dev configuration could not be exported. Run the backup again; if it happens again, check Logs.',
    proyecto_ilegible:
      'The folder of project {nombre} could not be read. Check that it exists and that you have read permission, and run the backup again.',
    sin_ca:
      'There is no CA on this computer. Create it under Settings › HTTPS or untick the CA box.',
    inventario_fallo:
      'The list of databases could not be read. Check under Services that the database engines respond and run the backup again.',
    volcado_fallo:
      'The database {nombre} could not be dumped. Open it under Databases to check that it responds, check the free disk space and run the backup again.',
    sin_lista:
      '{nombre} did not return its list of databases. Restart the service under Services and run the backup again.',
    instancia_apagada:
      'The databases of {nombre} were left out because the instance is stopped. Start it under Services and run the backup again.',
  },
  pt: {
    config_fallo:
      'A configuração do WolfCore Dev não pôde ser exportada. Repita a cópia; se acontecer de novo, consulte Registros.',
    proyecto_ilegible:
      'A pasta do projeto {nombre} não pôde ser lida. Verifique se ela existe e se há permissão de leitura, e repita a cópia.',
    sin_ca: 'Não há uma CA neste computador. Gere-a em Ajustes › HTTPS ou desmarque a caixa da CA.',
    inventario_fallo:
      'Não foi possível consultar quais bases existem. Verifique em Serviços se os motores de banco de dados respondem e repita a cópia.',
    volcado_fallo:
      'A base {nombre} não pôde ser exportada. Abra-a em Bancos de dados para verificar se responde, confira o espaço livre em disco e repita a cópia.',
    sin_lista:
      '{nombre} não entregou a lista das suas bases. Reinicie o serviço em Serviços e repita a cópia.',
    instancia_apagada:
      'As bases de {nombre} não entraram porque a instância está desligada. Ligue-a em Serviços e repita a cópia.',
  },
  fr: {
    config_fallo:
      'La configuration de WolfCore Dev n’a pas pu être exportée. Relancez la copie ; si cela se reproduit, consultez les Journaux.',
    proyecto_ilegible:
      'Le dossier du projet {nombre} n’a pas pu être lu. Vérifiez qu’il existe et que vous avez le droit de lecture, puis relancez la copie.',
    sin_ca:
      'Il n’y a pas d’autorité de certification sur cet ordinateur. Créez-la dans Réglages › HTTPS ou décochez la case de la CA.',
    inventario_fallo:
      'Impossible de savoir quelles bases existent. Vérifiez dans Services que les moteurs de bases de données répondent et relancez la copie.',
    volcado_fallo:
      'La base {nombre} n’a pas pu être exportée. Ouvrez-la dans Bases de données pour vérifier qu’elle répond, vérifiez l’espace disque libre et relancez la copie.',
    sin_lista:
      '{nombre} n’a pas renvoyé la liste de ses bases. Redémarrez le service dans Services et relancez la copie.',
    instancia_apagada:
      'Les bases de {nombre} n’ont pas été incluses car l’instance est arrêtée. Démarrez-la dans Services et relancez la copie.',
  },
  de: {
    config_fallo:
      'Die Konfiguration von WolfCore Dev konnte nicht exportiert werden. Wiederholen Sie die Sicherung; tritt es erneut auf, sehen Sie in den Protokollen nach.',
    proyecto_ilegible:
      'Der Ordner des Projekts {nombre} konnte nicht gelesen werden. Prüfen Sie, ob er existiert und Sie Leserechte haben, und wiederholen Sie die Sicherung.',
    sin_ca:
      'Auf diesem Computer gibt es keine CA. Erstellen Sie sie unter Einstellungen › HTTPS oder deaktivieren Sie das CA-Kästchen.',
    inventario_fallo:
      'Es konnte nicht ermittelt werden, welche Datenbanken vorhanden sind. Prüfen Sie unter Dienste, ob die Datenbankserver antworten, und wiederholen Sie die Sicherung.',
    volcado_fallo:
      'Die Datenbank {nombre} konnte nicht exportiert werden. Öffnen Sie sie unter Datenbanken, um zu prüfen, ob sie antwortet, prüfen Sie den freien Speicherplatz und wiederholen Sie die Sicherung.',
    sin_lista:
      '{nombre} hat die Liste seiner Datenbanken nicht geliefert. Starten Sie den Dienst unter Dienste neu und wiederholen Sie die Sicherung.',
    instancia_apagada:
      'Die Datenbanken von {nombre} fehlen, weil die Instanz gestoppt ist. Starten Sie sie unter Dienste und wiederholen Sie die Sicherung.',
  },
  it: {
    config_fallo:
      'Non è stato possibile esportare la configurazione di WolfCore Dev. Ripetete la copia; se succede di nuovo, controllate i Registri.',
    proyecto_ilegible:
      'Non è stato possibile leggere la cartella del progetto {nombre}. Verificate che esista e di avere il permesso di lettura, poi ripetete la copia.',
    sin_ca:
      'Su questo computer non c’è una CA. Createla in Impostazioni › HTTPS o deselezionate la casella della CA.',
    inventario_fallo:
      'Non è stato possibile sapere quali database esistono. Verificate in Servizi che i motori di database rispondano e ripetete la copia.',
    volcado_fallo:
      'Non è stato possibile esportare il database {nombre}. Apritelo in Database per verificare che risponda, controllate lo spazio libero su disco e ripetete la copia.',
    sin_lista:
      '{nombre} non ha fornito l’elenco dei suoi database. Riavviate il servizio in Servizi e ripetete la copia.',
    instancia_apagada:
      'I database di {nombre} non sono entrati perché l’istanza è spenta. Avviatela in Servizi e ripetete la copia.',
  },
  ru: {
    config_fallo:
      'Не удалось экспортировать конфигурацию WolfCore Dev. Повторите копирование; если ошибка повторится, проверьте журналы.',
    proyecto_ilegible:
      'Не удалось прочитать папку проекта {nombre}. Проверьте, что она существует и доступна для чтения, и повторите копирование.',
    sin_ca:
      'На этом компьютере нет центра сертификации. Создайте его в разделе «Настройки › HTTPS» или снимите флажок ЦС.',
    inventario_fallo:
      'Не удалось узнать, какие базы существуют. Проверьте в разделе «Службы», что серверы баз данных отвечают, и повторите копирование.',
    volcado_fallo:
      'Не удалось выгрузить базу {nombre}. Откройте её в разделе «Базы данных», чтобы проверить, что она отвечает, проверьте свободное место на диске и повторите копирование.',
    sin_lista:
      '{nombre} не вернул список своих баз. Перезапустите службу в разделе «Службы» и повторите копирование.',
    instancia_apagada:
      'Базы {nombre} не вошли, потому что экземпляр остановлен. Запустите его в разделе «Службы» и повторите копирование.',
  },
  zh: {
    config_fallo: '无法导出 WolfCore Dev 的配置。请重新备份；如果再次发生，请查看日志。',
    proyecto_ilegible: '无法读取项目 {nombre} 的文件夹。请确认它存在且有读取权限，然后重新备份。',
    sin_ca: '此电脑上没有 CA。请在“设置 › HTTPS”中生成，或取消勾选 CA 选项。',
    inventario_fallo: '无法查询有哪些数据库。请在“服务”中确认数据库引擎有响应，然后重新备份。',
    volcado_fallo:
      '无法导出数据库 {nombre}。请在“数据库”中打开它以确认其有响应，检查磁盘可用空间，然后重新备份。',
    sin_lista: '{nombre} 未返回其数据库列表。请在“服务”中重启该服务，然后重新备份。',
    instancia_apagada:
      '{nombre} 的数据库未包含在内，因为该实例已停止。请在“服务”中启动它，然后重新备份。',
  },
  ja: {
    config_fallo:
      'WolfCore Dev の設定をエクスポートできませんでした。もう一度バックアップし、再発する場合はログを確認してください。',
    proyecto_ilegible:
      'プロジェクト {nombre} のフォルダーを読み取れませんでした。フォルダーが存在し、読み取り権限があることを確認してから、もう一度バックアップしてください。',
    sin_ca:
      'このコンピューターには CA がありません。「設定 › HTTPS」で作成するか、CA のチェックを外してください。',
    inventario_fallo:
      'どのデータベースがあるか確認できませんでした。「サービス」でデータベースエンジンの応答を確認してから、もう一度バックアップしてください。',
    volcado_fallo:
      'データベース {nombre} をダンプできませんでした。「データベース」で開いて応答を確認し、ディスクの空き容量を確かめてから、もう一度バックアップしてください。',
    sin_lista:
      '{nombre} がデータベースの一覧を返しませんでした。「サービス」で再起動してから、もう一度バックアップしてください。',
    instancia_apagada:
      '{nombre} のデータベースは、インスタンスが停止しているため含まれていません。「サービス」で起動してから、もう一度バックアップしてください。',
  },
  ko: {
    config_fallo:
      'WolfCore Dev 구성을 내보낼 수 없습니다. 백업을 다시 실행하고, 다시 발생하면 로그를 확인하세요.',
    proyecto_ilegible:
      '프로젝트 {nombre}의 폴더를 읽을 수 없습니다. 폴더가 있고 읽기 권한이 있는지 확인한 뒤 백업을 다시 실행하세요.',
    sin_ca: '이 컴퓨터에 CA가 없습니다. 설정 › HTTPS에서 생성하거나 CA 확인란을 해제하세요.',
    inventario_fallo:
      '어떤 데이터베이스가 있는지 확인할 수 없습니다. 서비스에서 데이터베이스 엔진이 응답하는지 확인한 뒤 백업을 다시 실행하세요.',
    volcado_fallo:
      '데이터베이스 {nombre}을(를) 덤프할 수 없습니다. 데이터베이스에서 열어 응답하는지 확인하고 디스크 여유 공간을 확인한 뒤 백업을 다시 실행하세요.',
    sin_lista:
      '{nombre}이(가) 데이터베이스 목록을 반환하지 않았습니다. 서비스에서 다시 시작한 뒤 백업을 다시 실행하세요.',
    instancia_apagada:
      '{nombre}의 데이터베이스는 인스턴스가 꺼져 있어 포함되지 않았습니다. 서비스에서 켠 뒤 백업을 다시 실행하세요.',
  },
  hi: {
    config_fallo:
      'WolfCore Dev का कॉन्फ़िगरेशन निर्यात नहीं हो सका। बैकअप दोबारा चलाएँ; फिर ऐसा हो तो लॉग देखें।',
    proyecto_ilegible:
      'प्रोजेक्ट {nombre} का फ़ोल्डर पढ़ा नहीं जा सका। जाँचें कि वह मौजूद है और पढ़ने की अनुमति है, फिर बैकअप दोबारा चलाएँ।',
    sin_ca: 'इस कंप्यूटर पर कोई CA नहीं है। सेटिंग्स › HTTPS में इसे बनाएँ या CA का बॉक्स अनचेक करें।',
    inventario_fallo:
      'यह पता नहीं चल सका कि कौन-से डेटाबेस हैं। सेवाओं में जाँचें कि डेटाबेस इंजन जवाब दे रहे हैं और बैकअप दोबारा चलाएँ।',
    volcado_fallo:
      'डेटाबेस {nombre} का डंप नहीं बन सका। डेटाबेस में इसे खोलकर जाँचें कि यह जवाब देता है, डिस्क की खाली जगह देखें और बैकअप दोबारा चलाएँ।',
    sin_lista: '{nombre} ने अपने डेटाबेस की सूची नहीं दी। सेवाओं में सेवा को पुनः आरंभ करें और बैकअप दोबारा चलाएँ।',
    instancia_apagada:
      '{nombre} के डेटाबेस शामिल नहीं हुए क्योंकि इंस्टेंस बंद है। सेवाओं में इसे चालू करें और बैकअप दोबारा चलाएँ।',
  },
  tr: {
    config_fallo:
      'WolfCore Dev yapılandırması dışa aktarılamadı. Yedeği yeniden alın; tekrar olursa Günlükler bölümüne bakın.',
    proyecto_ilegible:
      '{nombre} projesinin klasörü okunamadı. Var olduğunu ve okuma izninizin bulunduğunu kontrol edin, ardından yedeği yeniden alın.',
    sin_ca:
      'Bu bilgisayarda bir CA yok. Ayarlar › HTTPS bölümünde oluşturun veya CA kutusunun işaretini kaldırın.',
    inventario_fallo:
      'Hangi veritabanlarının olduğu sorgulanamadı. Hizmetler bölümünde veritabanı motorlarının yanıt verdiğini kontrol edin ve yedeği yeniden alın.',
    volcado_fallo:
      '{nombre} veritabanının dökümü alınamadı. Yanıt verdiğini görmek için Veritabanları bölümünde açın, boş disk alanını kontrol edin ve yedeği yeniden alın.',
    sin_lista:
      '{nombre} veritabanı listesini vermedi. Hizmetler bölümünde hizmeti yeniden başlatın ve yedeği yeniden alın.',
    instancia_apagada:
      '{nombre} veritabanları, örnek kapalı olduğu için dahil edilmedi. Hizmetler bölümünde başlatın ve yedeği yeniden alın.',
  },
  id: {
    config_fallo:
      'Konfigurasi WolfCore Dev tidak dapat diekspor. Ulangi pencadangan; jika terjadi lagi, periksa Log.',
    proyecto_ilegible:
      'Folder proyek {nombre} tidak dapat dibaca. Pastikan folder ada dan Anda memiliki izin baca, lalu ulangi pencadangan.',
    sin_ca: 'Tidak ada CA di komputer ini. Buat di Pengaturan › HTTPS atau hapus centang kotak CA.',
    inventario_fallo:
      'Tidak dapat mengetahui basis data apa saja yang ada. Periksa di Layanan apakah mesin basis data merespons, lalu ulangi pencadangan.',
    volcado_fallo:
      'Basis data {nombre} tidak dapat di-dump. Buka di Basis Data untuk memastikan ia merespons, periksa ruang kosong disk, lalu ulangi pencadangan.',
    sin_lista:
      '{nombre} tidak memberikan daftar basis datanya. Mulai ulang layanan di Layanan lalu ulangi pencadangan.',
    instancia_apagada:
      'Basis data {nombre} tidak ikut karena instansnya mati. Nyalakan di Layanan lalu ulangi pencadangan.',
  },
  pl: {
    config_fallo:
      'Nie udało się wyeksportować konfiguracji WolfCore Dev. Powtórz kopię; jeśli to się powtórzy, sprawdź Dzienniki.',
    proyecto_ilegible:
      'Nie udało się odczytać folderu projektu {nombre}. Sprawdź, czy istnieje i czy masz prawo odczytu, i powtórz kopię.',
    sin_ca: 'Na tym komputerze nie ma CA. Utwórz je w Ustawieniach › HTTPS lub odznacz pole CA.',
    inventario_fallo:
      'Nie udało się ustalić, jakie bazy istnieją. Sprawdź w Usługach, czy silniki baz danych odpowiadają, i powtórz kopię.',
    volcado_fallo:
      'Nie udało się zrzucić bazy {nombre}. Otwórz ją w Bazach danych, aby sprawdzić, czy odpowiada, sprawdź wolne miejsce na dysku i powtórz kopię.',
    sin_lista:
      '{nombre} nie zwróciła listy swoich baz. Uruchom usługę ponownie w Usługach i powtórz kopię.',
    instancia_apagada:
      'Bazy {nombre} nie zostały uwzględnione, ponieważ instancja jest wyłączona. Uruchom ją w Usługach i powtórz kopię.',
  },
  nl: {
    config_fallo:
      'De configuratie van WolfCore Dev kon niet worden geëxporteerd. Maak de back-up opnieuw; gebeurt het weer, bekijk dan de Logboeken.',
    proyecto_ilegible:
      'De map van project {nombre} kon niet worden gelezen. Controleer of deze bestaat en of u leesrechten hebt, en maak de back-up opnieuw.',
    sin_ca:
      'Er is geen CA op deze computer. Maak er een aan onder Instellingen › HTTPS of vink het CA-vakje uit.',
    inventario_fallo:
      'Er kon niet worden nagegaan welke databases er zijn. Controleer onder Services of de database-engines reageren en maak de back-up opnieuw.',
    volcado_fallo:
      'De database {nombre} kon niet worden gedumpt. Open deze onder Databases om te controleren of ze reageert, controleer de vrije schijfruimte en maak de back-up opnieuw.',
    sin_lista:
      '{nombre} gaf de lijst met databases niet terug. Herstart de service onder Services en maak de back-up opnieuw.',
    instancia_apagada:
      'De databases van {nombre} ontbreken omdat de instantie uit staat. Start deze onder Services en maak de back-up opnieuw.',
  },
  uk: {
    config_fallo:
      'Не вдалося експортувати конфігурацію WolfCore Dev. Повторіть копіювання; якщо помилка повториться, перегляньте журнали.',
    proyecto_ilegible:
      'Не вдалося прочитати папку проєкту {nombre}. Перевірте, що вона існує і доступна для читання, і повторіть копіювання.',
    sin_ca:
      'На цьому комп’ютері немає центру сертифікації. Створіть його в розділі «Налаштування › HTTPS» або зніміть прапорець ЦС.',
    inventario_fallo:
      'Не вдалося дізнатися, які бази існують. Перевірте в розділі «Служби», що сервери баз даних відповідають, і повторіть копіювання.',
    volcado_fallo:
      'Не вдалося вивантажити базу {nombre}. Відкрийте її в розділі «Бази даних», щоб перевірити, що вона відповідає, перевірте вільне місце на диску і повторіть копіювання.',
    sin_lista:
      '{nombre} не повернув список своїх баз. Перезапустіть службу в розділі «Служби» і повторіть копіювання.',
    instancia_apagada:
      'Бази {nombre} не увійшли, бо екземпляр зупинено. Запустіть його в розділі «Служби» і повторіть копіювання.',
  },
};
