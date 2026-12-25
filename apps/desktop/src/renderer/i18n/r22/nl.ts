/* Textos de «Auditar seguridad» (R20). Generado; editar con cuidado. */
import type { TextosR22 } from './es';

export const r22Nl: TextosR22 = {
  auditoria: {
    titulo: 'Beveiliging controleren',
    intro:
      'Controleert dit lokale project op bekende beveiligingsproblemen. Het leest alleen: het voert niets uit, raakt de database niet aan en verlaat deze computer nooit.',
    avisoLegal:
      'Alleen voor je eigen projecten, op deze computer. Het is een hulp, geen garantie: controleer elke bevinding.',
    elegir: 'Kies een project',
    sinProyectos: 'Nog geen projecten.',
    opcionSondas: 'Test ook de draaiende site',
    opcionSondasAyuda:
      'Vraagt pagina’s op bij de lokale site (alleen lezen) om zichtbare gevoelige bestanden, headers, cookies en reacties op invoer met «<>» of aanhalingstekens te zien. Het project moet aanstaan.',
    opcionCapturas: 'Een bewijs-schermafbeelding opslaan',
    opcionCapturasAyuda:
      'Slaat een afbeelding van de startpagina op voor het rapport. Je kunt die later verwijderen.',
    auditar: 'Controleren',
    auditando: 'Bezig met controleren…',
    cancelar: 'Annuleren',
    faseCodigo: 'Code controleren…',
    faseSondas: 'Site testen…',
    faseCapturas: 'Schermafbeelding opslaan…',
    sinHallazgos: 'Geen bekende problemen gevonden.',
    sinHallazgosNota:
      'Dit is geen garantie dat het veilig is: het dekt de meest voorkomende problemen.',
    estadoSinProyecto: 'Het project kon niet worden gelezen.',
    estadoNoAbre: 'De site antwoordde niet; alleen de code is gecontroleerd.',
    archivosMirados: 'bestanden gecontroleerd',
    conSondas: 'De draaiende site is getest.',
    donde: 'Waar',
    evidencia: 'Wat is gezien',
    comoArreglar: 'Hoe op te lossen',
    casos: 'gevallen',
    caso: 'geval',
    copiarInforme: 'Rapport kopiëren',
    guardarInforme: 'Rapport opslaan',
    informeCopiado: 'Rapport gekopieerd.',
    evidenciaTitulo: 'Bewijs',
    personalizadosTitulo: 'Projecteigen audits',
    arregloLabel: 'Hoe op te lossen',
    borrarCapturas: 'Schermafbeeldingen verwijderen',
    capturasBorradas: 'Schermafbeeldingen verwijderd.',
    resumenTitulo: 'Resultaat',
    ultima: 'Laatste controle',
    verInforme: 'Rapport bekijken',
    noLocalAviso:
      'De site wordt alleen gecontroleerd als die lokaal is (localhost of een .test/.localhost-domein).',
    niveles: {
      critico: 'Kritiek',
      alto: 'Hoog',
      medio: 'Middel',
      bajo: 'Laag',
    },
    tipos: {
      inyeccion_sql: {
        titulo: 'SQL-injectie',
        texto:
          'Een query wordt gebouwd door gegevens van buiten te plakken. Iemand zou de database kunnen lezen of wissen. Gebruik voorbereide queries met parameters (? of :naam); plak nooit tekst.',
      },
      inyeccion_comandos: {
        titulo: 'Commando-injectie',
        texto:
          'Er wordt iets op het systeem uitgevoerd met gegevens van buiten. Er kunnen commando’s op je machine draaien. Roep het systeem niet aan met gebruikersgegevens; als het moet, valideer en escape strikt.',
      },
      secreto_en_codigo: {
        titulo: 'Geheim in de code',
        texto:
          'Er staat een sleutel, token of wachtwoord in de code. Wie de code ziet, heeft het. Verplaats het naar een .env of de geheimenkluis en wijzig het als het al gelekt is.',
      },
      env_versionado: {
        titulo: '.env in de repository',
        texto:
          'De .env staat niet in .gitignore: de geheimen kunnen naar de repository worden gepusht. Voeg het toe aan .gitignore en wissel reeds gepushte sleutels.',
      },
      depuracion_activa: {
        titulo: 'Debugmodus aan',
        texto:
          'De debugmodus toont iedereen fouten, paden en interne gegevens. Zet hem uit in productie (APP_DEBUG=false, DEBUG=False, display_errors=Off).',
      },
      xss_salida: {
        titulo: 'Niet-ge-escapete uitvoer (XSS)',
        texto:
          'Gegevens van buiten worden zonder escaping op de pagina getoond. Er kunnen scripts worden geïnjecteerd. Escape uitvoer altijd (htmlspecialchars, templates met auto-escaping; vermijd v-html of innerHTML met gebruikersgegevens).',
      },
      clave_insegura: {
        titulo: 'Onveilige app-sleutel',
        texto:
          'De applicatiesleutel is leeg of de voorbeeldsleutel. Genereer je eigen willekeurige sleutel (bijv. php artisan key:generate).',
      },
      credencial_debil: {
        titulo: 'Zwakke inloggegevens',
        texto:
          'Er is een leeg of veelvoorkomend wachtwoord (root, admin…). Stel een sterk en uniek wachtwoord in.',
      },
      cors_abierto: {
        titulo: 'CORS open voor iedereen',
        texto:
          'Toegang is toegestaan vanaf elke oorsprong (Access-Control-Allow-Origin: *). Beperk het tot de oorsprongen die je echt nodig hebt.',
      },
      archivo_expuesto: {
        titulo: 'Gevoelig bestand zichtbaar',
        texto:
          'Een privébestand is te downloaden van het web (.env, .git, .sql-back-ups…). Blokkeer het op de server of haal het uit de publieke map.',
      },
      xss_reflejado: {
        titulo: 'Reflected XSS',
        texto:
          'De site gaf een «<>»-markering ongescaped terug: kwetsbaar voor scripts die via het adres worden geïnjecteerd. Escape de uitvoer.',
      },
      sql_error: {
        titulo: 'SQL-fout blootgesteld',
        texto:
          'Een aanhalingsteken aan een parameter leverde een databasefout op: mogelijke SQL-injectie. Gebruik voorbereide queries en toon geen fouten.',
      },
      sin_cabeceras: {
        titulo: 'Beveiligingsheaders ontbreken',
        texto:
          'De site stuurt geen headers die de browser beschermen (X-Content-Type-Options, X-Frame-Options of CSP, Referrer-Policy…). Voeg ze toe op de server.',
      },
      cookie_insegura: {
        titulo: 'Onveilige cookie',
        texto:
          'Een cookie mist HttpOnly, Secure of SameSite, waardoor die makkelijker te stelen of misbruiken is. Voeg die kenmerken toe.',
      },
      listado_directorios: {
        titulo: 'Maplijst open',
        texto: 'De server toont de inhoud van een map (Index of /). Zet directory listing uit.',
      },
      revela_version: {
        titulo: 'Serverversie zichtbaar',
        texto:
          'De server noemt de exacte versie (Server, X-Powered-By), wat een aanvaller helpt. Verberg die.',
      },
    },
  },
};
