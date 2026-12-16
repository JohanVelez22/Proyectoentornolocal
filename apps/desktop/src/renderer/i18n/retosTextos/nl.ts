import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosNl: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null geeft "object" terug: een historische JavaScript-bug die om compatibiliteitsredenen is blijven bestaan.',
  },
  'js-suma-texto': {
    explicacion:
      'Als een van de operanden van + een string is, voegt + samen: 1 wordt "1" en het resultaat is "12".',
  },
  'js-length': {
    explicacion: 'length is het aantal elementen: 3. De indexen lopen van 0 tot 2.',
  },
  'js-join': {
    explicacion:
      'join zet de elementen om in één string met het opgegeven scheidingsteken. split doet het omgekeerde (op een string).',
  },
  'js-const': {
    explicacion:
      'Een const kan niet opnieuw worden toegewezen: regel 2 geeft een TypeError. Gebruik let als de waarde verandert.',
  },
  'js-coma-flotante': {
    explicacion:
      'Getallen zijn binaire drijvende-kommagetallen: 0.1 + 0.2 is 0.30000000000000004, dus het is niet gelijk aan 0.3.',
  },
  'js-sort': {
    explicacion:
      'sort() zonder functie vergelijkt als strings: "10" komt vóór "2". Voor getallen: sort((a, b) => a - b).',
  },
  'js-bloque': {
    explicacion:
      'let heeft bloksgebonden bereik: de x binnen de accolades is een andere variabele. Daarbuiten is hij nog steeds 5.',
  },
  'js-filter': {
    explicacion:
      'filter geeft een nieuwe array terug met de elementen die aan de voorwaarde voldoen. map zou alle elementen omzetten; find geeft alleen het eerste terug.',
  },
  'js-undefined-prop': {
    explicacion:
      'usuario.direccion is undefined en .calle lezen van undefined geeft een TypeError. usuario.direccion?.calle voorkomt dit.',
  },
  'js-multiplica-texto': {
    explicacion:
      'In tegenstelling tot + zet de operator * altijd om naar getallen: "5" * "2" is 10.',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN («not a number») is, vreemd genoeg, een waarde van het type number. Gebruik Number.isNaN() om het te herkennen.',
  },
  'js-var-timeout': {
    explicacion:
      'var maakt geen aparte variabele per iteratie: wanneer de timeouts worden uitgevoerd, is de lus al klaar en is i gelijk aan 3. Met let zou 0 1 2 worden afgedrukt.',
  },
  'js-microtarea': {
    explicacion:
      'De then van een afgeronde promise wordt als microtaak uitgevoerd, nadat de huidige code klaar is: eerst a en c, daarna b.',
  },
  'js-spread': {
    explicacion:
      'Spread-syntaxis (...) kopieert de eigenschappen van original; de edad die erna komt overschrijft de oude waarde.',
  },
  'js-await': {
    explicacion:
      'Een async-functie geeft een promise terug: op regel 4 ontbreekt await (const valor = await cargar();). Zonder await wordt «[object Promise]1» afgedrukt.',
  },
  'py-len': {
    explicacion: 'len telt de tekens: h, o, l, a zijn er 4.',
  },
  'py-division-entera': {
    explicacion:
      '// is gehele deling (naar beneden afgerond): 7 // 2 is 3. Gewone deling 7 / 2 zou 3.5 geven.',
  },
  'py-repetir': {
    explicacion: 'Een string vermenigvuldigen met een geheel getal herhaalt hem: "ab" drie keer.',
  },
  'py-append': {
    explicacion:
      'append voegt toe aan het einde van de lijst. Python-lijsten hebben geen push; add hoort bij sets en insert heeft ook een positie nodig.',
  },
  'py-dos-puntos': {
    explicacion: 'De dubbele punt aan het einde van de if ontbreekt (regel 2): if edad >= 18:',
  },
  'py-indice-negativo': {
    explicacion: 'Negatieve indexen tellen vanaf het einde: -1 is het laatste element.',
  },
  'py-bool-vacio': {
    explicacion: 'Een lege string is «falsy» in Python, net als 0, None, [] en {}.',
  },
  'py-potencia': {
    explicacion: '** is machtsverheffing. In Python is ^ de bitsgewijze XOR, geen macht.',
  },
  'py-str-int': {
    explicacion:
      'Je kunt een string en een int niet optellen (TypeError op regel 4). Gebruik f"Total: {total}" of str(total).',
  },
  'py-flotante': {
    explicacion:
      'Zoals in de meeste talen is 0.1 + 0.2 gelijk aan 0.30000000000000004. Gebruik math.isclose() om decimale getallen te vergelijken.',
  },
  'py-comprension-if': {
    explicacion: 'i % 2 is 1 (waar) voor oneven getallen: van 0 tot 4 blijven 1 en 3 over.',
  },
  'py-sorted': {
    explicacion:
      'sorted() geeft een nieuwe lijst terug en laat het origineel ongemoeid. numeros.sort() zou het wel wijzigen (en None teruggeven).',
  },
  'py-defecto-mutable': {
    explicacion:
      'De standaardwaarde [] wordt één keer gemaakt, bij het definiëren van de functie, en wordt tussen aanroepen gedeeld. Gebruik lista=None en maak de lijst binnen de functie aan.',
  },
  'py-referencia': {
    explicacion:
      'b = a kopieert de lijst niet: beide namen wijzen naar dezelfde lijst. Gebruik a.copy() of list(a) om te kopiëren.',
  },
  'py-items': {
    explicacion:
      'items() levert (sleutel, waarde)-paren op die worden uitgepakt in nombre en edad. entries bestaat niet in Python.',
  },
  'py-global': {
    explicacion:
      'Door contador in de functie toe te wijzen, wordt de variabele lokaal, dus regel 3 leest hem voordat hij een waarde heeft (UnboundLocalError). Er is global contador nodig.',
  },
  'php-strlen': {
    explicacion: 'strlen geeft de lengte van de string terug: 4.',
  },
  'php-suma-texto': {
    explicacion:
      'In PHP is + altijd optellen: de numerieke string "5" wordt 5. Strings voeg je samen met de punt (.).',
  },
  'php-interpolacion': {
    explicacion:
      'Tussen dubbele aanhalingstekens vervangt PHP variabelen door hun waarde. Met enkele aanhalingstekens zou «Hola $nombre» worden afgedrukt.',
  },
  'php-count': {
    explicacion:
      'count() telt de elementen van een array. strlen is voor strings; length en size zijn geen PHP-functies.',
  },
  'php-punto-y-coma': {
    explicacion:
      'De puntkomma aan het einde van regel 2 ontbreekt. PHP meldt regel 3 («unexpected token echo») omdat het het probleem daar pas opmerkt.',
  },
  'php-division': {
    explicacion:
      '/ geeft een decimaal getal terug als de deling niet exact is: 2.5. Gebruik intdiv(10, 4) voor een gehele deling.',
  },
  'php-comparacion-8': {
    explicacion:
      'Sinds PHP 8 worden bij het vergelijken van een getal met een niet-numerieke string beide als strings vergeleken: "0" is niet "a". PHP 7 gaf true.',
  },
  'php-precedencia-punto': {
    explicacion:
      'Sinds PHP 8 gaan + en - voor op de punt: eerst wordt 3 + 2 berekend en daarna samengevoegd. In PHP 7 was dit een typefout.',
  },
  'php-array-filter': {
    explicacion:
      '=== vergelijkt waarde en type: even getallen hebben rest 0. Een enkele = zou een toewijzing zijn en is hier een syntaxisfout.',
  },
  'php-argumentos': {
    explicacion:
      'doble() heeft één argument nodig en regel 5 roept de functie zonder argument aan: ArgumentCountError.',
  },
  'php-repeat': {
    explicacion:
      'str_repeat herhaalt «ab» twee keer en strtoupper zet «c» om naar hoofdletter; de punt voegt ze samen.',
  },
  'php-referencia-foreach': {
    explicacion:
      'Na de eerste foreach is $v nog steeds een referentie naar $a[2]. De tweede foreach schrijft elke waarde in $a[2]: 1, dan 2 en dan zichzelf (2). Gebruik unset($v) na een foreach per referentie.',
  },
  'php-intdiv': {
    explicacion: 'intdiv(7, 2) is 3 en % gaat voor op de punt: 7 % 3 is 1. Resultaat «3 1».',
  },
  'php-null-coalescing': {
    explicacion:
      '?? geeft de linkerwaarde terug als die bestaat en niet null is; anders de rechterwaarde.',
  },
  'php-promocion': {
    explicacion:
      'Constructor property promotion (PHP 8) declareert en wijst $x toe door alleen de zichtbaarheid te schrijven: public int $x.',
  },
  'php-privada': {
    explicacion:
      'De eigenschap is private: buiten de klasse kan hij niet worden gelezen (regel 6, «Cannot access private property»). Voeg een methode getNombre() toe of maak hem public.',
  },
  'sql-count': {
    explicacion: 'COUNT(*) telt alle rijen, ook die met NULL-waarden: 4.',
  },
  'sql-where': {
    explicacion: 'WHERE houdt alleen de rijen van Cali over: die van Luis.',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT verwijdert duplicaten: Bogotá, Cali en Medellín zijn er 3.',
  },
  'sql-completa-where': {
    explicacion:
      'WHERE filtert rijen. HAVING filtert groepen (na GROUP BY); IF en WHEN horen daar niet.',
  },
  'sql-order-by': {
    explicacion: 'BY ontbreekt: het is ORDER BY nombre (regel 4).',
  },
  'sql-count-columna': {
    explicacion:
      'COUNT(kolom) slaat NULL-waarden over: Juan heeft geen leeftijd, dus het resultaat is 3.',
  },
  'sql-group-by': {
    explicacion:
      'GROUP BY maakt één groep per stad; Bogotá heeft 2 klanten en staat bovenaan bij aflopend sorteren.',
  },
  'sql-igual-null': {
    explicacion:
      'Niets is gelijk aan NULL (zelfs NULL niet): de vergelijking is onbekend en er komt geen enkele rij terug. Schrijf WHERE edad IS NULL.',
  },
  'sql-avg': {
    explicacion:
      'AVG negeert NULL-waarden: (30 + 25 + 41) / 3 = 32. Sommige databases tonen het als 32.0.',
  },
  'sql-having': {
    explicacion:
      'Om te filteren op het resultaat van een aggregatiefunctie (COUNT) na GROUP BY gebruik je HAVING.',
  },
  'sql-coalesce': {
    explicacion:
      'COALESCE geeft de eerste waarde terug die niet NULL is: Juan heeft een NULL-leeftijd, dus het resultaat is 0.',
  },
  'sql-join-suma': {
    explicacion:
      'JOIN koppelt elke bestelling aan zijn klant; Ana heeft twee bestellingen (100 + 50) en de grootste som.',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN behoudt alle klanten: Ana komt twee keer voor (twee bestellingen) en Luis, Eva en Juan elk één keer: 5 rijen.',
  },
  'sql-in-subconsulta': {
    explicacion:
      'De subquery geeft meerdere rijen terug (1, 1, 3): IN is nodig. Met = geven de meeste databases een fout omdat ze één enkele waarde verwachten.',
  },
  'sql-agregado-where': {
    explicacion:
      'Aggregatiefuncties kunnen niet in WHERE worden gebruikt (regel 3). Gebruik een subquery: WHERE edad > (SELECT AVG(edad) FROM clientes).',
  },
  'sql-group-by-columna': {
    explicacion:
      'nombre staat niet in GROUP BY en zit ook niet in een aggregatiefunctie (regel 1): PostgreSQL en MySQL (met ONLY_FULL_GROUP_BY, de standaardinstelling) weigeren dit. SQLite staat het toe, maar de naam die het kiest is willekeurig.',
  },
  'git-init': {
    explicacion: 'git init maakt de map .git aan met een lege repository.',
    pregunta: 'Welk commando maakt een nieuwe repository in de huidige map?',
  },
  'git-status': {
    explicacion:
      'git status geeft een overzicht van de status: niet-gestagede en gestagede wijzigingen en nieuwe bestanden.',
    pregunta:
      'Welk commando toont welke bestanden zijn gewijzigd en welke klaarstaan voor de commit?',
  },
  'git-commit-m': {
    explicacion: '-m (of --message) geeft het bericht mee zonder de editor te openen.',
    pregunta: 'Maak een commit met het bericht op dezelfde regel:',
  },
  'git-push': {
    explicacion:
      'git push stuurt je commits naar de remote. pull en fetch doen het omgekeerde: ze halen binnen.',
    pregunta: 'Welk commando uploadt je commits naar de remote branch?',
  },
  'git-switch-c': {
    explicacion:
      'git switch -c maakt de branch aan en schakelt ernaartoe over. Met checkout was dat git checkout -b.',
    pregunta: 'Maak een branch aan en schakel er in één stap naartoe over:',
  },
  'git-fetch': {
    explicacion: 'fetch downloadt alleen; pull is fetch + merge (of rebase).',
    pregunta:
      'Welk commando haalt wijzigingen van de remote op ZONDER ze in je branch samen te voegen?',
  },
  'git-restore': {
    explicacion:
      'git restore bestand zet het bestand terug naar de gestagede versie of de laatste commit. reset --hard zou ALLE gemaakte wijzigingen weggooien.',
    pregunta: 'Gooi de NIET-gestagede wijzigingen in app.js weg:',
  },
  'git-restore-staged': {
    explicacion:
      '--staged haalt het bestand alleen uit de staging; de wijzigingen blijven in de werkmap staan.',
    pregunta: 'Haal app.js uit de staging zonder de wijzigingen kwijt te raken:',
  },
  'git-stash': {
    explicacion: 'git stash legt ze opzij; git stash pop haalt ze terug.',
    pregunta:
      'Leg half afgemaakte wijzigingen opzij om van branch te wisselen en ze later terug te halen:',
  },
  'git-log-oneline': {
    explicacion:
      '--oneline toont de korte id en de titel van elke commit. -1 zou alleen de laatste tonen.',
    pregunta: 'Toon de geschiedenis met één regel per commit:',
  },
  'git-reset-soft': {
    explicacion:
      '--soft verplaatst de branch één commit terug en laat de wijzigingen gestaged. --hard zou ze verwijderen; revert zou een nieuwe commit maken.',
    pregunta:
      'Maak de laatste (nog niet gepubliceerde) commit ongedaan en houd de wijzigingen gestaged:',
  },
  'git-revert': {
    explicacion:
      'revert maakt een nieuwe commit met de omgekeerde wijzigingen: de gedeelde geschiedenis blijft zoals hij is, dus niemand verliest werk.',
    pregunta: 'Maak een AL gepubliceerde commit ongedaan zonder de geschiedenis te herschrijven:',
  },
  'git-resuelto': {
    explicacion:
      'git add stage de opgeloste versie; daarna maakt git commit (of git merge --continue) de merge af.',
    pregunta:
      'Wat markeert een bestand met een conflict als opgelost nadat je het tijdens een merge hebt bewerkt?',
  },
  'git-amend': {
    explicacion:
      '--amend vervangt de laatste commit; gebruik het niet op commits die al zijn gedeeld.',
    pregunta: 'Wijzig het bericht van de laatste (nog niet gepubliceerde) commit:',
  },
  'git-cherry-pick': {
    explicacion:
      'cherry-pick past de wijzigingen van die commit toe als een nieuwe commit op je branch.',
    pregunta: 'Haal één enkele commit van een andere branch naar de huidige:',
  },
  'git-diff-staged': {
    explicacion:
      'Gewone git diff vergelijkt de werkmap met de gestagede wijzigingen; --staged (of --cached) vergelijkt de gestagede wijzigingen met de laatste commit.',
    pregunta: 'Bekijk wat er is gewijzigd tussen de gestagede wijzigingen en de laatste commit:',
  },
};
