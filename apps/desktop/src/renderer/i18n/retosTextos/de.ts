import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosDe: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null gibt „object“ zurück: ein historischer JavaScript-Fehler, der aus Kompatibilitätsgründen beibehalten wird.',
  },
  'js-suma-texto': {
    explicacion:
      'Ist einer der Operanden von + ein String, verkettet + die Werte: 1 wird zu „1“ und das Ergebnis ist „12“.',
  },
  'js-length': {
    explicacion: 'length ist die Anzahl der Elemente: 3. Die Indizes laufen von 0 bis 2.',
  },
  'js-join': {
    explicacion:
      'join fügt die Elemente mit dem angegebenen Trennzeichen zu einem String zusammen. split macht das Gegenteil (bei einem String).',
  },
  'js-const': {
    explicacion:
      'Eine const kann nicht neu zugewiesen werden: Zeile 2 löst einen TypeError aus. Verwenden Sie let, wenn sich der Wert ändert.',
  },
  'js-coma-flotante': {
    explicacion:
      'Zahlen sind binäre Gleitkommazahlen: 0.1 + 0.2 ergibt 0.30000000000000004 und ist daher nicht gleich 0.3.',
  },
  'js-sort': {
    explicacion:
      'sort() ohne Funktion vergleicht als Strings: „10“ kommt vor „2“. Für Zahlen: sort((a, b) => a - b).',
  },
  'js-bloque': {
    explicacion:
      'let hat Blockgültigkeitsbereich: das x innerhalb der geschweiften Klammern ist eine andere Variable. Außerhalb ist es weiterhin 5.',
  },
  'js-filter': {
    explicacion:
      'filter gibt ein neues Array mit den Elementen zurück, die den Test bestehen. map würde alle umwandeln; find gibt nur das erste zurück.',
  },
  'js-undefined-prop': {
    explicacion:
      'usuario.direccion ist undefined, und das Lesen von .calle aus undefined löst einen TypeError aus. usuario.direccion?.calle vermeidet das.',
  },
  'js-multiplica-texto': {
    explicacion: 'Anders als + wandelt der Operator * immer in Zahlen um: „5“ * „2“ ergibt 10.',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN („Not a Number“) ist merkwürdigerweise ein Wert vom Typ number. Verwenden Sie Number.isNaN(), um ihn zu erkennen.',
  },
  'js-var-timeout': {
    explicacion:
      'var erzeugt keine eigene Variable pro Durchlauf: Wenn die Timeouts ausgeführt werden, ist die Schleife schon beendet und i ist 3. Mit let würde 0 1 2 ausgegeben.',
  },
  'js-microtarea': {
    explicacion:
      'Das then eines aufgelösten Promise läuft als Microtask, nachdem der aktuelle Code beendet ist: zuerst a und c, danach b.',
  },
  'js-spread': {
    explicacion:
      'Die Spread-Syntax (...) kopiert die Eigenschaften von original; das danach geschriebene edad überschreibt sie.',
  },
  'js-await': {
    explicacion:
      'Eine async-Funktion gibt ein Promise zurück: In Zeile 4 fehlt await (const valor = await cargar();). Ohne await wird „[object Promise]1“ ausgegeben.',
  },
  'py-len': {
    explicacion: 'len zählt die Zeichen des Strings: h, o, l, a sind 4.',
  },
  'py-division-entera': {
    explicacion:
      '// ist die Ganzzahldivision (rundet ab): 7 // 2 ist 3. Die normale Division 7 / 2 ergäbe 3.5.',
  },
  'py-repetir': {
    explicacion:
      'Wird ein String mit einer ganzen Zahl multipliziert, wird er wiederholt: „ab“ dreimal.',
  },
  'py-append': {
    explicacion:
      'append fügt am Ende der Liste hinzu. Python-Listen haben kein push; add gehört zu Mengen (Sets), und insert braucht zusätzlich eine Position.',
  },
  'py-dos-puntos': {
    explicacion: 'Am Ende des if (Zeile 2) fehlt der Doppelpunkt: if edad >= 18:',
  },
  'py-indice-negativo': {
    explicacion: 'Negative Indizes zählen vom Ende: -1 ist das letzte Element.',
  },
  'py-bool-vacio': {
    explicacion: 'Ein leerer String ist in Python „falsy“, genau wie 0, None, [] und {}.',
  },
  'py-potencia': {
    explicacion: '** ist die Potenz. ^ ist in Python das bitweise XOR, nicht die Potenz.',
  },
  'py-str-int': {
    explicacion:
      'Ein String und ein int lassen sich nicht addieren (TypeError in Zeile 4). Verwenden Sie f"Total: {total}" oder str(total).',
  },
  'py-flotante': {
    explicacion:
      'Wie in fast allen Sprachen ergibt 0.1 + 0.2 den Wert 0.30000000000000004. Zum Vergleichen von Dezimalzahlen verwenden Sie math.isclose().',
  },
  'py-comprension-if': {
    explicacion: 'i % 2 ist für ungerade Zahlen 1 (wahr): von 0 bis 4 bleiben 1 und 3 übrig.',
  },
  'py-sorted': {
    explicacion:
      'sorted() gibt eine neue Liste zurück und lässt die ursprüngliche unverändert. numeros.sort() würde sie ändern (und None zurückgeben).',
  },
  'py-defecto-mutable': {
    explicacion:
      'Der Standardwert [] wird nur einmal beim Definieren der Funktion erzeugt und von allen Aufrufen gemeinsam genutzt. Verwenden Sie lista=None und erzeugen Sie die Liste innerhalb der Funktion.',
  },
  'py-referencia': {
    explicacion:
      'b = a kopiert die Liste nicht: Beide Namen zeigen auf dieselbe Liste. Zum Kopieren verwenden Sie a.copy() oder list(a).',
  },
  'py-items': {
    explicacion:
      'items() liefert (Schlüssel, Wert)-Paare, die in nombre und edad entpackt werden. entries gibt es in Python nicht.',
  },
  'py-global': {
    explicacion:
      'Wird contador innerhalb der Funktion zugewiesen, behandelt Python die Variable als lokal, und Zeile 3 liest sie, bevor sie einen Wert hat (UnboundLocalError). Es braucht global contador.',
  },
  'php-strlen': {
    explicacion: 'strlen gibt die Länge des Strings zurück: 4.',
  },
  'php-suma-texto': {
    explicacion:
      'In PHP ist + immer eine Addition: der numerische String „5“ wird zu 5. Strings werden mit dem Punkt (.) verbunden.',
  },
  'php-interpolacion': {
    explicacion:
      'In doppelten Anführungszeichen ersetzt PHP Variablen. Mit einfachen Anführungszeichen würde „Hola $nombre“ ausgegeben.',
  },
  'php-count': {
    explicacion:
      'count() zählt die Elemente eines Arrays. strlen ist für Strings; length und size sind keine PHP-Funktionen.',
  },
  'php-punto-y-coma': {
    explicacion:
      'Am Ende von Zeile 2 fehlt das Semikolon. PHP meldet Zeile 3 („unexpected token echo“), weil es das Problem erst dort bemerkt.',
  },
  'php-division': {
    explicacion:
      '/ gibt eine Dezimalzahl zurück, wenn die Division nicht aufgeht: 2.5. Für die Ganzzahldivision verwenden Sie intdiv(10, 4).',
  },
  'php-comparacion-8': {
    explicacion:
      'Seit PHP 8 werden beim Vergleich einer Zahl mit einem nicht numerischen String beide als Strings verglichen: „0“ ist nicht „a“. In PHP 7 ergab das true.',
  },
  'php-precedencia-punto': {
    explicacion:
      'Seit PHP 8 binden + und - stärker als der Punkt: Zuerst wird 3 + 2 berechnet und dann verbunden. In PHP 7 war das ein Typfehler.',
  },
  'php-array-filter': {
    explicacion:
      '=== vergleicht Wert und Typ: gerade Zahlen haben den Rest 0. Ein einzelnes = wäre eine Zuweisung und ist hier ein Syntaxfehler.',
  },
  'php-argumentos': {
    explicacion:
      'doble() braucht ein Argument, und Zeile 5 ruft die Funktion ohne eines auf: ArgumentCountError.',
  },
  'php-repeat': {
    explicacion:
      'str_repeat wiederholt „ab“ zweimal, und strtoupper wandelt „c“ in einen Großbuchstaben um; der Punkt verbindet beides.',
  },
  'php-referencia-foreach': {
    explicacion:
      'Nach dem ersten foreach ist $v weiterhin eine Referenz auf $a[2]. Das zweite foreach schreibt jeden Wert in $a[2]: 1, dann 2 und dann sich selbst (2). Rufen Sie nach einem foreach mit Referenz unset($v) auf.',
  },
  'php-intdiv': {
    explicacion:
      'intdiv(7, 2) ist 3, und % bindet stärker als der Punkt: 7 % 3 ist 1. Ergebnis „3 1“.',
  },
  'php-null-coalescing': {
    explicacion:
      '?? gibt den linken Wert zurück, wenn er gesetzt und nicht null ist; andernfalls den rechten.',
  },
  'php-promocion': {
    explicacion:
      'Die Constructor Property Promotion (PHP 8) deklariert und weist $x zu, indem man nur die Sichtbarkeit angibt: public int $x.',
  },
  'php-privada': {
    explicacion:
      'Die Eigenschaft ist private: Außerhalb der Klasse kann sie nicht gelesen werden (Zeile 6, „Cannot access private property“). Fügen Sie eine Methode getNombre() hinzu oder machen Sie sie public.',
  },
  'sql-count': {
    explicacion: 'COUNT(*) zählt alle Zeilen, auch die mit NULL: 4.',
  },
  'sql-where': {
    explicacion: 'WHERE behält nur die Zeilen aus Cali: die von Luis.',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT entfernt Duplikate: Bogotá, Cali und Medellín sind 3.',
  },
  'sql-completa-where': {
    explicacion:
      'WHERE filtert Zeilen. HAVING filtert Gruppen (nach GROUP BY); IF und WHEN gehören nicht hierher.',
  },
  'sql-order-by': {
    explicacion: 'BY fehlt: Es heißt ORDER BY nombre (Zeile 4).',
  },
  'sql-count-columna': {
    explicacion:
      'COUNT(Spalte) überspringt NULL-Werte: Bei Juan fehlt das Alter, daher ergibt es 3.',
  },
  'sql-group-by': {
    explicacion:
      'GROUP BY bildet eine Gruppe pro Stadt; Bogotá hat 2 Kunden und steht bei absteigender Sortierung an erster Stelle.',
  },
  'sql-igual-null': {
    explicacion:
      'Nichts ist gleich NULL (nicht einmal NULL): Der Vergleich ergibt „unbekannt“, und es wird keine Zeile zurückgegeben. Richtig ist WHERE edad IS NULL.',
  },
  'sql-avg': {
    explicacion:
      'AVG ignoriert NULL-Werte: (30 + 25 + 41) / 3 = 32. Manche Datenbanken zeigen 32.0 an.',
  },
  'sql-having': {
    explicacion:
      'Um nach dem Ergebnis einer Aggregatfunktion (COUNT) nach GROUP BY zu filtern, verwendet man HAVING.',
  },
  'sql-coalesce': {
    explicacion:
      'COALESCE gibt den ersten Wert zurück, der nicht NULL ist: Das Alter von Juan ist NULL, daher ergibt es 0.',
  },
  'sql-join-suma': {
    explicacion:
      'JOIN ordnet jede Bestellung ihrem Kunden zu; Ana hat zwei Bestellungen (100 + 50) und die größte Summe.',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN behält alle Kunden: Ana erscheint zweimal (zwei Bestellungen), Luis, Eva und Juan jeweils einmal: 5 Zeilen.',
  },
  'sql-in-subconsulta': {
    explicacion:
      'Die Unterabfrage liefert mehrere Zeilen (1, 1, 3): Es braucht IN. Mit = schlagen die meisten Datenbanken fehl, weil sie nur einen einzelnen Wert erwarten.',
  },
  'sql-agregado-where': {
    explicacion:
      'Aggregatfunktionen können nicht in WHERE verwendet werden (Zeile 3). Verwenden Sie eine Unterabfrage: WHERE edad > (SELECT AVG(edad) FROM clientes).',
  },
  'sql-group-by-columna': {
    explicacion:
      'nombre steht weder in GROUP BY noch in einer Aggregatfunktion (Zeile 1): PostgreSQL und MySQL (mit ONLY_FULL_GROUP_BY, dem Standardmodus) lehnen das ab. SQLite erlaubt es, aber der Name, den es auswählt, ist willkürlich.',
  },
  'git-init': {
    explicacion: 'git init erstellt den Ordner .git mit einem leeren Repository.',
    pregunta: 'Welcher Befehl erstellt ein neues Repository im aktuellen Ordner?',
  },
  'git-status': {
    explicacion:
      'git status fasst den Zustand zusammen: nicht vorgemerkte und vorgemerkte Änderungen sowie neue Dateien.',
    pregunta:
      'Welcher Befehl zeigt, welche Dateien geändert wurden und welche für den Commit vorgemerkt sind?',
  },
  'git-commit-m': {
    explicacion: '-m (oder --message) übergibt die Nachricht, ohne den Editor zu öffnen.',
    pregunta: 'Einen Commit mit seiner Nachricht in derselben Zeile erstellen:',
  },
  'git-push': {
    explicacion:
      'git push sendet Ihre Commits an das Remote-Repository. pull und fetch machen das Gegenteil: Sie laden herunter.',
    pregunta: 'Welcher Befehl lädt Ihre Commits in den Remote-Branch hoch?',
  },
  'git-switch-c': {
    explicacion:
      'git switch -c erstellt den Branch und wechselt zu ihm. Mit checkout war es git checkout -b.',
    pregunta: 'Einen Branch erstellen und in einem Schritt zu ihm wechseln:',
  },
  'git-fetch': {
    explicacion: 'fetch lädt nur herunter; pull ist fetch + merge (oder rebase).',
    pregunta:
      'Welcher Befehl lädt Änderungen vom Remote herunter, OHNE sie in Ihren Branch zu mergen?',
  },
  'git-restore': {
    explicacion:
      'git restore Datei setzt die Datei auf die vorgemerkte Version oder den letzten Commit zurück. reset --hard würde die GESAMTE Arbeit verwerfen.',
    pregunta: 'Die NICHT vorgemerkten Änderungen in app.js verwerfen:',
  },
  'git-restore-staged': {
    explicacion:
      '--staged nimmt die Datei nur aus der Vormerkung heraus; die Änderungen bleiben im Arbeitsordner erhalten.',
    pregunta: 'app.js aus dem Staging-Bereich nehmen, ohne die Änderungen zu verlieren:',
  },
  'git-stash': {
    explicacion: 'git stash legt sie beiseite; git stash pop holt sie zurück.',
    pregunta:
      'Halb fertige Änderungen beiseitelegen, um den Branch zu wechseln, und sie später zurückholen:',
  },
  'git-log-oneline': {
    explicacion:
      '--oneline zeigt die kurze ID und den Titel jedes Commits. -1 würde nur den letzten anzeigen.',
    pregunta: 'Den Verlauf mit einer Zeile pro Commit anzeigen:',
  },
  'git-reset-soft': {
    explicacion:
      '--soft setzt den Branch um einen Commit zurück und lässt die Änderungen vorgemerkt. --hard würde sie löschen; revert würde einen weiteren Commit erzeugen.',
    pregunta:
      'Den letzten (noch nicht veröffentlichten) Commit rückgängig machen und seine Änderungen vorgemerkt lassen:',
  },
  'git-revert': {
    explicacion:
      'revert erzeugt einen neuen Commit mit den umgekehrten Änderungen: Der gemeinsame Verlauf bleibt unverändert, sodass niemand Arbeit verliert.',
    pregunta:
      'Einen BEREITS veröffentlichten Commit rückgängig machen, ohne den Verlauf umzuschreiben:',
  },
  'git-resuelto': {
    explicacion:
      'git add merkt die aufgelöste Version vor; danach schließt git commit (oder git merge --continue) den Merge ab.',
    pregunta:
      'Was markiert eine Datei mit Konflikt nach dem Bearbeiten während eines Merge als aufgelöst?',
  },
  'git-amend': {
    explicacion:
      '--amend ersetzt den letzten Commit; verwenden Sie es nicht bei bereits geteilten Commits.',
    pregunta: 'Die Nachricht des letzten (noch nicht veröffentlichten) Commits ändern:',
  },
  'git-cherry-pick': {
    explicacion:
      'cherry-pick wendet die Änderungen dieses Commits als neuen Commit auf Ihren Branch an.',
    pregunta: 'Einen einzelnen Commit aus einem anderen Branch in den aktuellen übernehmen:',
  },
  'git-diff-staged': {
    explicacion:
      'Ein einfaches git diff vergleicht den Arbeitsordner mit den vorgemerkten Änderungen; --staged (oder --cached) vergleicht die vorgemerkten Änderungen mit dem letzten Commit.',
    pregunta:
      'Anzeigen, was sich zwischen den vorgemerkten Änderungen und dem letzten Commit geändert hat:',
  },
};
