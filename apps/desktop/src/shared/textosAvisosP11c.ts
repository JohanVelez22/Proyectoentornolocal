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
