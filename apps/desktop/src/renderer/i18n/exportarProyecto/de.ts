import type { TextosExportarProyecto } from './es';

export const exportarProyectoDe: TextosExportarProyecto = {
  codigos: {
    'portable.destino_invalido':
      'Wählen Sie im Dialog aus, wo die .wolfcore-Datei gespeichert werden soll.',
    'portable.sin_carpeta': 'Der Projektordner existiert nicht mehr.',
    'portable.clave_requerida':
      'Ein Passwort ist erforderlich: Die .env und die verschlüsselte Datenbank werden nur damit übertragen oder geöffnet.',
    'portable.clave_incorrecta':
      'Das Passwort gehört nicht zu dieser Datei. Auf diesem Computer wurde nichts geändert.',
    'portable.no_existe': 'Die Datei befindet sich nicht mehr am ausgewählten Speicherort.',
    'portable.danado':
      'Die Datei ist kein gültiges WolfCore-Dev-Projekt oder sie ist beschädigt. Es wurde nichts geändert.',
    'portable.version_no_soportada':
      'Die Datei wurde mit einer neueren Version von WolfCore Dev erstellt (Format {version}). Aktualisieren Sie die Anwendung, um sie zu importieren.',
    'portable.demasiado_grande':
      'Das Projekt überschreitet die maximal zulässige Größe ({maximo}).',
    'portable.demasiados_archivos': 'Das Projekt enthält zu viele Dateien (maximal {maximo}).',
    'portable.sin_confirmar': 'Der Import muss noch bestätigt werden.',
    'portable.dominio_ocupado':
      'Die Domain {dominio} wird bereits von einem anderen Projekt verwendet: Wählen Sie eine andere.',
    'portable.origen_invalido':
      'Diese Datei erlaubt es nicht, die Dateien auf diese Weise zu übernehmen.',
    'portable.carpeta_invalida':
      'Dieser Ordner ist nicht geeignet: Wählen Sie einen anderen, der kein Systemordner ist, mit einem Namen ohne Schrägstriche und ohne Punkt am Ende.',
    'portable.carpeta_en_uso': 'Dieser Ordner gehört bereits zu einem anderen Projekt.',
    'portable.carpeta_no_vacia':
      'Der Zielordner existiert bereits und ist nicht leer: Wählen Sie einen anderen Namen oder einen anderen Ordner.',
    'portable.sin_puerto': 'Das Projekt benötigt einen Port, und die Datei enthält keinen.',
    'portable.base_invalida': 'Der Name der Datenbank ist ungültig.',
    'portable.base_existe':
      'Eine Datenbank namens {nombre} existiert bereits: Geben Sie einen anderen Namen ein, damit sie nicht überschrieben wird.',
    'portable.en_curso': 'Es läuft bereits ein Export oder Import eines Projekts.',
  },
  ui: {
    menu: 'Projekt exportieren…',
    exportar: {
      titulo: (nombre: string) => `„${nombre}“ exportieren`,
      intro:
        'Es wird eine einzelne .wolfcore-Datei gespeichert, mit der Sie dieses Projekt auf einem anderen Computer mit WolfCore Dev öffnen können.',
      siempre: 'Immer enthalten',
      siempreTexto:
        'Name, Domain und Endung; Typ und Framework; PHP- und Node-Version sowie PHP-Erweiterungen; Webserver, öffentlicher Ordner und Website-Optionen (HTTPS, Subdomains, Xdebug, eigene php.ini); Datenbank-Engine und -Version.',
      nunca: 'Schlüssel, Tokens und Dienstpasswörter von WolfCore Dev werden nie eingeschlossen.',
      opcional: 'Wählen Sie, was zusätzlich enthalten sein soll',
      base: 'Datenbank-Dump',
      baseDetalle: (nombre: string, tamano: string) => `Datenbank ${nombre} (${tamano}).`,
      baseApagada:
        'Die Datenbank befindet sich nicht auf einem laufenden WolfCore-Dev-Server: Starten Sie ihn, um sie einschließen zu können.',
      sinBase: 'Dieses Projekt hat keine zugehörige Datenbank.',
      archivos: 'Projektdateien',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `${total} Dateien (${tamano}). Ausgeschlossen sind ${fuera}: vendor, node_modules, Caches, Protokolle und Dateien mit Geheimnissen.`,
      gitConRepositorio:
        'Es gibt kein Git-Remote: Der Ordner .git wird mit den Dateien übertragen.',
      gitSinRepositorio: (remoto: string, rama: string) =>
        `Der Ordner .git wird nicht übertragen: Gespeichert werden die Adresse des Remotes (${remoto}) und der Branch (${rama}).`,
      env: '.env-Datei, mit Passwort verschlüsselt',
      envAviso:
        'Die .env kann Passwörter und Schlüssel enthalten. Sie wird nur verschlüsselt mit dem hier eingegebenen Passwort übertragen; wer die Datei erhält, benötigt es.',
      envSinMarcar: {
        archivo: 'Ohne Häkchen wird die Vorlage .env.example exportiert.',
        claves: 'Ohne Häkchen werden nur die Namen der Variablen ohne ihre Werte exportiert.',
        ninguno: 'Dieses Projekt hat keine .env.',
      },
      clave: 'Passwort',
      claveOpcional: 'Passwort (optional)',
      claveRepetir: 'Passwort wiederholen',
      claveAyuda:
        'Mindestens 10 Zeichen. Es wird nirgendwo gespeichert: Wenn Sie es vergessen, lassen sich die verschlüsselten Daten nicht wiederherstellen.',
      claveBase: 'Mit Passwort wird auch der Datenbank-Dump verschlüsselt übertragen.',
      claveCorta: 'Das Passwort muss mindestens 10 Zeichen lang sein.',
      claveDistinta: 'Die beiden Passwörter stimmen nicht überein.',
      vista: 'Vorschau',
      calculando: 'Wird berechnet…',
      tamano: (tamano: string) => `Ungefähre Größe: ${tamano} unkomprimiert.`,
      entra: {
        datos: 'Projektdaten und Konfiguration',
        base: 'Datenbank-Dump',
        baseCifrada: 'Datenbank-Dump (verschlüsselt)',
        archivos: (total: number) => `${total} Projektdateien`,
        repositorio: 'Ordner .git',
        envCifrado: 'Verschlüsselte .env',
        envEjemplo: '.env-Vorlage ohne Geheimnisse',
      },
      exportarBoton: 'Exportieren…',
      exportando: 'Export läuft…',
      fases: {
        archivos: 'Dateien werden gesammelt…',
        base: 'Datenbank wird gesichert…',
        empaquetar: 'Datei wird erstellt…',
      },
      hecho: (archivo: string, tamano: string) => `Projekt nach ${archivo} exportiert (${tamano}).`,
      avisos: {
        base_no_incluida: 'Die Datenbank wurde nicht eingeschlossen: Sie war nicht verfügbar.',
        base_fallo:
          'Die Datenbank konnte nicht gesichert werden; die Datei wurde ohne sie erstellt.',
        env_no_incluido: 'Die .env wurde nicht eingeschlossen: Das Projekt hat keine.',
      },
    },
    importar: {
      boton: 'WolfCore-Projekt importieren…',
      titulo: 'WolfCore-Projekt importieren',
      soltar: 'Legen Sie die .wolfcore-Datei hier ab, um sie zu importieren',
      pasos: {
        archivo: 'Datei',
        archivos: 'Dateien',
        dominio: 'Domain',
        requisitos: 'Voraussetzungen',
        opciones: 'Optionen',
        resumen: 'Zusammenfassung',
      },
      archivo: {
        texto:
          'Wählen Sie die .wolfcore-Datei aus, die auf einem anderen Computer exportiert wurde. Sie wird vollständig geprüft, bevor etwas geändert wird, und nichts von ihrem Inhalt wird jemals ausgeführt.',
        elegir: 'Datei auswählen…',
        cambiar: 'Andere Datei auswählen',
        ninguno: 'Keine Datei ausgewählt.',
        leyendo: 'Datei wird gelesen und geprüft…',
        origen: (fecha: string, version: string) =>
          `Exportiert am ${fecha} mit WolfCore Dev ${version}.`,
        ignoradas: (n: number) =>
          `${n} Einträge der Datei, die nicht zu einem Projekt gehören, werden ignoriert.`,
        trae: 'Inhalt',
        proyecto: (nombre: string, tipo: string) => `Projekt ${nombre} (${tipo})`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `Datenbank ${nombre} (${motor})`,
        baseSinVolcado: 'ohne Dump',
        baseCifrada: 'verschlüsselter Dump',
        baseEnClaro: 'mit Dump',
        archivos: (total: number, tamano: string) => `${total} Dateien (${tamano})`,
        sinArchivos: 'Die Projektdateien sind nicht enthalten.',
        remoto: (remoto: string) => `Git-Remote: ${remoto}`,
        env: {
          cifrado: 'Mit Passwort verschlüsselte .env',
          ejemplo: '.env-Vorlage ohne Geheimnisse',
          ninguno: 'Keine .env',
        },
      },
      archivos: {
        titulo: 'Woher stammen die Projektdateien?',
        origenes: {
          paquete: 'Aus der Datei extrahieren',
          clonar: 'Aus dem gespeicherten Git-Remote klonen',
          carpeta: 'Ich habe sie bereits in einem Ordner auf diesem Computer',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto} (Branch ${rama})`,
        carpetaPadre: 'Ordner, in dem das Projekt angelegt wird',
        carpetaExistente: 'Projektordner',
        elegirCarpeta: 'Ordner auswählen…',
        sinCarpeta: 'Kein Ordner ausgewählt.',
        nombre: 'Name des neuen Ordners',
        nombreInvalido:
          'Geben Sie einen Ordnernamen ohne Schrägstriche, ohne Doppelpunkt und ohne abschließenden Punkt ein.',
        destino: (ruta: string) => `${ruta} wird angelegt.`,
        noSeToca:
          'Dateien, die in diesem Ordner bereits vorhanden sind, werden weder gelöscht noch überschrieben.',
      },
      dominio: {
        titulo: 'Domain auf diesem Computer',
        nombre: 'Name',
        ocupado: (original: string) =>
          `${original} wird bereits von einem anderen Projekt auf diesem Computer verwendet: Es wird ein anderer Name vorgeschlagen.`,
        resultado: (dominio: string) => `Das Projekt wird unter ${dominio} geöffnet.`,
        invalido: 'Geben Sie einen Namen aus Buchstaben, Ziffern oder Bindestrichen ein.',
        faltaConfirmar: 'Setzen Sie das Häkchen, um diese Endung zu bestätigen.',
      },
      requisitos: {
        texto:
          'Das benötigt das Projekt auf diesem Computer. Sie können das Fehlende jetzt installieren oder fortfahren und es später unter „Dienste“ installieren.',
        seguirSin:
          'Es fehlt noch etwas: Das Projekt wird angelegt, lässt sich aber erst nach der Installation öffnen.',
      },
      opciones: {
        titulo: 'Was beim Import geschehen soll',
        base: 'Datenbank wiederherstellen',
        baseNombre: 'Name der Datenbank auf diesem Computer',
        baseNoSePisa: 'Eine bereits vorhandene Datenbank wird nie überschrieben.',
        baseNombreInvalido:
          'Verwenden Sie nur Buchstaben, Ziffern, Bindestriche und Unterstriche (maximal 64).',
        env: '.env aus der Datei verwenden',
        envAjuste:
          'Die .env wird an diesen Computer angepasst (Adresse der Website sowie Server und Port der Datenbank), mit vorheriger Sicherung, falls bereits eine existierte.',
        envEjemplo:
          'Ohne die .env aus der Datei wird die Vorlage verwendet, und Sie müssen deren Werte ausfüllen.',
        clave: 'Passwort der Datei',
        claveAyuda:
          'Das beim Export eingegebene. Es wird für die .env und für die verschlüsselte Datenbank benötigt.',
        composer: 'composer install ausführen',
        npm: 'npm install ausführen',
        sinScripts:
          'Aus Sicherheitsgründen werden sie ohne Ausführung der Projektskripte installiert. Prüfen Sie den Code und führen Sie sie selbst aus, wenn Sie ihm vertrauen.',
        confirmar:
          'Mir ist bewusst, dass das Projekt mit dem Inhalt der Datei auf diesem Computer angelegt wird.',
        importarBoton: 'Projekt importieren',
        faltaClave:
          'Geben Sie das Passwort der Datei ein oder deaktivieren Sie die .env und die Datenbank.',
        faltaConfirmar: 'Setzen Sie das Häkchen bei der Bestätigung.',
      },
      progreso: {
        titulo: 'Projekt wird importiert…',
        noCierre: 'Schließen Sie WolfCore Dev nicht, bis der Vorgang abgeschlossen ist.',
        fases: {
          validar: 'Datei wird geprüft…',
          archivos: 'Dateien werden vorbereitet…',
          env: '.env wird vorbereitet…',
          sitio: 'Website wird angelegt…',
          base: 'Datenbank wird wiederhergestellt…',
          dependencias: 'Abhängigkeiten werden installiert…',
        },
      },
      resumen: {
        listo: (dominio: string) => `Das Projekt wurde unter ${dominio} importiert.`,
        parcial: 'Der Import wurde mit zu prüfenden Punkten abgeschlossen.',
        sinSitio:
          'Die Dateien liegen in ihrem Ordner, aber die Website konnte nicht angelegt werden.',
        carpeta: (ruta: string) => `Ordner: ${ruta}`,
        copiaEnv: (ruta: string) => `Sicherung der vorherigen .env: ${ruta}`,
        hecho: 'Was erledigt ist',
        falta: 'Was noch zu tun ist',
        nadaPendiente: 'Es steht nichts mehr aus.',
        pasos: {
          archivos: 'Projektdateien',
          env: '.env-Datei',
          sitio: 'Website und Domain',
          base: 'Datenbank',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: 'Fertig', omitido: 'Nicht ausgeführt', fallo: 'Fehlgeschlagen' },
        motivos: {
          no_pedido: 'nicht angefordert',
          no_viene: 'die Datei enthält es nicht',
          sin_servidor: 'es ist kein Server dieser Engine installiert',
          base_existe: 'eine Datenbank mit diesem Namen existierte bereits und blieb unverändert',
          sin_sitio: 'die Website wurde nicht angelegt',
          sin_env: 'das Projekt hat keine .env',
          ya_habia_env: 'der Ordner enthielt bereits eine .env, sie wurde beibehalten',
          sin_composer_json: 'es gibt keine composer.json',
          sin_package_json: 'es gibt keine package.json',
          error: 'es ist ein Fehler aufgetreten',
        },
        pendientes: {
          confiar:
            'Das Projekt stammt von einem anderen Computer und ist nicht als vertrauenswürdig markiert: Prüfen Sie seinen Code und markieren Sie es als vertrauenswürdig, um seine Befehle und Prozesse zu verwenden.',
          subdominios:
            'Die Subdomains wurden nicht angelegt: Fügen Sie sie unter „Projekt bearbeiten“ hinzu.',
          extensiones_php: (lista: string) =>
            `Aktivieren Sie diese PHP-Erweiterungen, die das Projekt verwendet hat: ${lista}.`,
          php_ini:
            'Einige php.ini-Einstellungen aus der Datei wurden aus Sicherheitsgründen nicht übernommen: Prüfen Sie sie unter „Projekt bearbeiten“.',
          xdebug:
            'Xdebug wurde deaktiviert übernommen: Aktivieren Sie es bei Bedarf unter „Projekt bearbeiten“.',
          apache:
            'Das Projekt verwendete Apache, der nicht installiert ist: Es wurde mit Nginx angelegt.',
          env_revisar: 'Füllen Sie die Werte der .env aus: Sie wurde aus der Vorlage erstellt.',
          wp_config: 'Prüfen Sie die Datenbankangaben in wp-config.php.',
          dependencias: 'Installieren Sie die Abhängigkeiten des Projekts (Composer oder npm).',
          sin_scripts:
            'Die Abhängigkeiten wurden ohne Ausführung von Skripten installiert: Führen Sie diese selbst aus, wenn Sie dem Projekt vertrauen.',
          usuario_bd:
            'Der eigene Datenbankbenutzer konnte nicht angelegt werden: Die .env behält den vorherigen.',
          repositorio_sin_remoto:
            'Das Git-Repository wurde ohne Remote und ohne Hooks übernommen: Richten Sie das Remote bei Bedarf ein.',
        },
        abrir: 'Website öffnen',
      },
      siguiente: 'Weiter',
      atras: 'Zurück',
    },
  },
};
