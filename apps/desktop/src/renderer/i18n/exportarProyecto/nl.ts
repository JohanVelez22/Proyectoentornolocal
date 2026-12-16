import type { TextosExportarProyecto } from './es';

export const exportarProyectoNl: TextosExportarProyecto = {
  codigos: {
    'portable.destino_invalido': 'Kies in het dialoogvenster waar u het .wolfcore-bestand opslaat.',
    'portable.sin_carpeta': 'De projectmap bestaat niet meer.',
    'portable.clave_requerida':
      'Er is een wachtwoord nodig: de .env en de versleutelde database worden alleen daarmee overgedragen of geopend.',
    'portable.clave_incorrecta':
      'Het wachtwoord hoort niet bij dit bestand. Er is niets gewijzigd op deze computer.',
    'portable.no_existe': 'Het bestand staat niet meer op de gekozen locatie.',
    'portable.danado':
      'Het bestand is geen geldig WolfCore Dev-project of is beschadigd. Er is niets gewijzigd.',
    'portable.version_no_soportada':
      'Het bestand is gemaakt met een nieuwere versie van WolfCore Dev (indeling {version}). Werk de applicatie bij om het te importeren.',
    'portable.demasiado_grande':
      'Het project overschrijdt de maximaal toegestane grootte ({maximo}).',
    'portable.demasiados_archivos': 'Het project bevat te veel bestanden (maximaal {maximo}).',
    'portable.sin_confirmar': 'De import moet nog worden bevestigd.',
    'portable.dominio_ocupado':
      'Het domein {dominio} wordt al door een ander project gebruikt: kies een ander.',
    'portable.origen_invalido':
      'Dit bestand staat niet toe de bestanden op die manier op te halen.',
    'portable.carpeta_invalida':
      'Die map is niet geschikt: kies een andere die geen systeemmap is, en een naam zonder schuine strepen of punt aan het eind.',
    'portable.carpeta_en_uso': 'Die map is al van een ander project.',
    'portable.carpeta_no_vacia':
      'De doelmap bestaat al en is niet leeg: kies een andere naam of een andere map.',
    'portable.sin_puerto': 'Het project heeft een poort nodig en het bestand bevat er geen.',
    'portable.base_invalida': 'De naam van de database is ongeldig.',
    'portable.base_existe':
      'Er bestaat al een database met de naam {nombre}: typ een andere naam om haar niet te overschrijven.',
    'portable.en_curso': 'Er is al een export of import van een project bezig.',
  },
  ui: {
    menu: 'Project exporteren…',
    exportar: {
      titulo: (nombre: string) => `‘${nombre}’ exporteren`,
      intro:
        'Er wordt één .wolfcore-bestand opgeslagen om dit project op een andere computer met WolfCore Dev te openen.',
      siempre: 'Altijd inbegrepen',
      siempreTexto:
        'Naam, domein en extensie; type en framework; PHP- en Node-versie en PHP-extensies; webserver, publieke map en site-opties (HTTPS, subdomeinen, Xdebug, eigen php.ini); database-engine en -versie.',
      nunca:
        'De sleutels van WolfCore Dev, de tokens en de wachtwoorden van de services worden nooit meegenomen.',
      opcional: 'Kies wat u verder wilt opnemen',
      base: 'Dump van de database',
      baseDetalle: (nombre: string, tamano: string) => `Database ${nombre} (${tamano}).`,
      baseApagada:
        'De database staat niet op een ingeschakelde server van WolfCore Dev: schakel die in om de database te kunnen opnemen.',
      sinBase: 'Dit project heeft geen gekoppelde database.',
      archivos: 'Projectbestanden',
      archivosDetalle: (total: number, tamano: string, fuera: number) =>
        `${total} bestanden (${tamano}). ${fuera} blijven buiten beschouwing: vendor, node_modules, caches, logboeken en bestanden met geheimen.`,
      gitConRepositorio:
        'Er is geen externe Git-repository: de map .git gaat mee met de bestanden.',
      gitSinRepositorio: (remoto: string, rama: string) =>
        `De map .git gaat niet mee: het adres van de externe repository (${remoto}) en de branch (${rama}) worden opgeslagen.`,
      env: 'Bestand .env, versleuteld met een wachtwoord',
      envAviso:
        'De .env kan wachtwoorden en sleutels bevatten. Hij wordt alleen versleuteld meegenomen met het wachtwoord dat u hier invoert; wie het bestand ontvangt, heeft dat nodig.',
      envSinMarcar: {
        archivo: 'Zonder vinkje wordt de sjabloon .env.example geëxporteerd.',
        claves:
          'Zonder vinkje worden alleen de namen van de variabelen geëxporteerd, zonder waarden.',
        ninguno: 'Dit project heeft geen .env.',
      },
      clave: 'Wachtwoord',
      claveOpcional: 'Wachtwoord (optioneel)',
      claveRepetir: 'Herhaal het wachtwoord',
      claveAyuda:
        'Minimaal 10 tekens. Het wordt nergens opgeslagen: als u het vergeet, kan het versleutelde niet worden hersteld.',
      claveBase: 'Met een wachtwoord wordt ook de databasedump versleuteld meegenomen.',
      claveCorta: 'Het wachtwoord moet minstens 10 tekens bevatten.',
      claveDistinta: 'De twee wachtwoorden komen niet overeen.',
      vista: 'Voorbeeld',
      calculando: 'Berekenen…',
      tamano: (tamano: string) => `Geschatte grootte: ${tamano} ongecomprimeerd.`,
      entra: {
        datos: 'Gegevens en configuratie van het project',
        base: 'Dump van de database',
        baseCifrada: 'Dump van de database (versleuteld)',
        archivos: (total: number) => `${total} projectbestanden`,
        repositorio: 'Map .git',
        envCifrado: 'Versleutelde .env',
        envEjemplo: 'Sjabloon van de .env, zonder geheimen',
      },
      exportarBoton: 'Exporteren…',
      exportando: 'Exporteren…',
      fases: {
        archivos: 'Bestanden verzamelen…',
        base: 'Database dumpen…',
        empaquetar: 'Bestand maken…',
      },
      hecho: (archivo: string, tamano: string) =>
        `Project geëxporteerd naar ${archivo} (${tamano}).`,
      avisos: {
        base_no_incluida: 'De database is niet opgenomen: ze was niet beschikbaar.',
        base_fallo: 'De database kon niet worden gedumpt; het bestand is zonder database gemaakt.',
        env_no_incluido: 'De .env is niet opgenomen: het project heeft er geen.',
      },
    },
    importar: {
      boton: 'WolfCore-project importeren…',
      titulo: 'Een WolfCore-project importeren',
      soltar: 'Sleep het .wolfcore-bestand hierheen om het te importeren',
      pasos: {
        archivo: 'Bestand',
        archivos: 'Bestanden',
        dominio: 'Domein',
        requisitos: 'Vereisten',
        opciones: 'Opties',
        resumen: 'Overzicht',
      },
      archivo: {
        texto:
          'Kies het .wolfcore-bestand dat op een andere computer is geëxporteerd. Het wordt volledig gecontroleerd voordat er iets wordt gewijzigd en er wordt nooit iets van de inhoud uitgevoerd.',
        elegir: 'Bestand kiezen…',
        cambiar: 'Ander bestand kiezen',
        ninguno: 'Geen bestand gekozen.',
        leyendo: 'Bestand lezen en controleren…',
        origen: (fecha: string, version: string) =>
          `Geëxporteerd op ${fecha} met WolfCore Dev ${version}.`,
        ignoradas: (n: number) =>
          `${n} items in het bestand die niet bij een project horen, worden genegeerd.`,
        trae: 'Wat het bevat',
        proyecto: (nombre: string, tipo: string) => `Project ${nombre} (${tipo})`,
        php: (version: string) => `PHP ${version}`,
        node: (version: string) => `Node.js ${version}`,
        base: (motor: string, nombre: string) => `Database ${nombre} (${motor})`,
        baseSinVolcado: 'zonder dump',
        baseCifrada: 'versleutelde dump',
        baseEnClaro: 'met dump',
        archivos: (total: number, tamano: string) => `${total} bestanden (${tamano})`,
        sinArchivos: 'Bevat de projectbestanden niet.',
        remoto: (remoto: string) => `Externe Git-repository: ${remoto}`,
        env: {
          cifrado: '.env versleuteld met een wachtwoord',
          ejemplo: 'Sjabloon van de .env, zonder geheimen',
          ninguno: 'Geen .env',
        },
      },
      archivos: {
        titulo: 'Waar komen de projectbestanden vandaan?',
        origenes: {
          paquete: 'Uit het bestand uitpakken',
          clonar: 'Klonen vanaf de opgeslagen externe Git-repository',
          carpeta: 'Ik heb ze al in een map op deze computer',
        },
        gitClonarDetalle: (remoto: string, rama: string) => `${remoto} (branch ${rama})`,
        carpetaPadre: 'Map waarin het project wordt aangemaakt',
        carpetaExistente: 'Projectmap',
        elegirCarpeta: 'Map kiezen…',
        sinCarpeta: 'Geen map gekozen.',
        nombre: 'Naam van de nieuwe map',
        nombreInvalido:
          'Voer een mapnaam in zonder schuine strepen, zonder dubbele punten en zonder punt aan het eind.',
        destino: (ruta: string) => `${ruta} wordt aangemaakt.`,
        noSeToca: 'Er wordt geen bestand verwijderd of overschreven dat al in die map staat.',
      },
      dominio: {
        titulo: 'Domein op deze computer',
        nombre: 'Naam',
        ocupado: (original: string) =>
          `${original} wordt al door een ander project op deze computer gebruikt: er wordt een andere naam voorgesteld.`,
        resultado: (dominio: string) => `Het project wordt geopend op ${dominio}.`,
        invalido: 'Voer een naam in met letters, cijfers of koppeltekens.',
        faltaConfirmar: 'Vink het selectievakje aan om die extensie te bevestigen.',
      },
      requisitos: {
        texto:
          'Dit heeft het project nodig op deze computer. U kunt wat ontbreekt nu installeren, of doorgaan en het later installeren via Services.',
        seguirSin:
          'Er moet nog iets worden geïnstalleerd: het project wordt aangemaakt, maar opent pas nadat dat is geïnstalleerd.',
      },
      opciones: {
        titulo: 'Wat te doen bij het importeren',
        base: 'De database herstellen',
        baseNombre: 'Naam van de database op deze computer',
        baseNoSePisa: 'Een bestaande database wordt nooit overschreven.',
        baseNombreInvalido:
          'Gebruik alleen letters, cijfers, koppeltekens en underscores (maximaal 64).',
        env: 'De .env uit het bestand gebruiken',
        envAjuste:
          'De .env wordt aangepast aan deze computer (siteadres en server en poort van de database), met een eerdere kopie als er al een bestond.',
        envEjemplo:
          'Zonder de .env uit het bestand wordt de sjabloon gebruikt en moet u de waarden zelf invullen.',
        clave: 'Wachtwoord van het bestand',
        claveAyuda:
          'Het wachtwoord dat bij het exporteren is ingevoerd. Het is nodig voor de .env en voor de versleutelde database.',
        composer: 'composer install uitvoeren',
        npm: 'npm install uitvoeren',
        sinScripts:
          'Uit veiligheidsoverwegingen worden ze geïnstalleerd zonder de scripts van het project uit te voeren. Controleer de code en voer ze zelf uit als u erop vertrouwt.',
        confirmar:
          'Ik begrijp dat het project op deze computer wordt aangemaakt met wat het bestand bevat.',
        importarBoton: 'Project importeren',
        faltaClave: 'Voer het wachtwoord van het bestand in of vink de .env en de database uit.',
        faltaConfirmar: 'Vink het bevestigingsvakje aan.',
      },
      progreso: {
        titulo: 'Project importeren…',
        noCierre: 'Sluit WolfCore Dev niet af totdat het klaar is.',
        fases: {
          validar: 'Bestand controleren…',
          archivos: 'Bestanden voorbereiden…',
          env: 'De .env voorbereiden…',
          sitio: 'Site aanmaken…',
          base: 'Database herstellen…',
          dependencias: 'Afhankelijkheden installeren…',
        },
      },
      resumen: {
        listo: (dominio: string) => `Het project is geïmporteerd op ${dominio}.`,
        parcial: 'De import is voltooid, maar er zijn nog zaken om na te kijken.',
        sinSitio: 'De bestanden staan in hun map, maar de site kon niet worden aangemaakt.',
        carpeta: (ruta: string) => `Map: ${ruta}`,
        copiaEnv: (ruta: string) => `Kopie van de vorige .env: ${ruta}`,
        hecho: 'Wat klaar is',
        falta: 'Wat nog moet gebeuren',
        nadaPendiente: 'Er staat niets meer open.',
        pasos: {
          archivos: 'Projectbestanden',
          env: 'Bestand .env',
          sitio: 'Site en domein',
          base: 'Database',
          composer: 'composer install',
          npm: 'npm install',
        },
        estados: { listo: 'Klaar', omitido: 'Niet uitgevoerd', fallo: 'Mislukt' },
        motivos: {
          no_pedido: 'niet gevraagd',
          no_viene: 'het bestand bevat het niet',
          sin_servidor: 'er is geen server van dat type geïnstalleerd',
          base_existe: 'er bestond al een database met die naam en die is niet aangeraakt',
          sin_sitio: 'de site is niet aangemaakt',
          sin_env: 'het project heeft geen .env',
          ya_habia_env: 'de map had al een .env en die is behouden',
          sin_composer_json: 'er is geen composer.json',
          sin_package_json: 'er is geen package.json',
          error: 'er is een fout opgetreden',
        },
        pendientes: {
          confiar:
            'Het project komt van een andere computer en is niet vertrouwd: controleer de code en markeer het als vertrouwd om de opdrachten en processen ervan te gebruiken.',
          subdominios: 'De subdomeinen zijn niet aangemaakt: voeg ze toe via Project bewerken.',
          extensiones_php: (lista: string) =>
            `Schakel deze PHP-extensies in die het project gebruikte: ${lista}.`,
          php_ini:
            'Sommige php.ini-instellingen uit het bestand zijn om veiligheidsredenen niet toegepast: controleer ze via Project bewerken.',
          xdebug:
            'Xdebug is uitgeschakeld binnengekomen: schakel het zo nodig in via Project bewerken.',
          apache:
            'Het project gebruikte Apache, dat niet is geïnstalleerd: het is met Nginx aangemaakt.',
          env_revisar: 'Vul de waarden van de .env in: hij is gemaakt op basis van de sjabloon.',
          wp_config: 'Controleer de databasegegevens in wp-config.php.',
          dependencias: 'Installeer de afhankelijkheden van het project (Composer of npm).',
          sin_scripts:
            'De afhankelijkheden zijn geïnstalleerd zonder scripts uit te voeren: voer ze zelf uit als u het project vertrouwt.',
          usuario_bd:
            'De eigen databasegebruiker kon niet worden aangemaakt: de .env behoudt de vorige.',
          repositorio_sin_remoto:
            'De Git-repository is zonder externe repository en hooks binnengekomen: stel de externe repository zo nodig in.',
        },
        abrir: 'Site openen',
      },
      siguiente: 'Volgende',
      atras: 'Terug',
    },
  },
};
