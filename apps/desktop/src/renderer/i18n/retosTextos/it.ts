import type { TextosRetos } from './tipos';

/** Explicaciones y preguntas de los retos en este idioma, traducidas del inglés. */
export const retosIt: TextosRetos = {
  'js-typeof-null': {
    explicacion:
      'typeof null restituisce "object": è un vecchio bug storico di JavaScript che resta per compatibilità.',
  },
  'js-suma-texto': {
    explicacion:
      'Se uno degli operandi di + è una stringa, + concatena: 1 diventa "1" e il risultato è "12".',
  },
  'js-length': {
    explicacion: 'length è il numero di elementi: 3. Gli indici vanno da 0 a 2.',
  },
  'js-join': {
    explicacion:
      "join trasforma gli elementi in un'unica stringa con il separatore indicato. split fa l'opposto (su una stringa).",
  },
  'js-const': {
    explicacion:
      'Una const non può essere riassegnata: la riga 2 genera un TypeError. Usa let se il valore cambia.',
  },
  'js-coma-flotante': {
    explicacion:
      'I numeri sono in virgola mobile binaria: 0.1 + 0.2 fa 0.30000000000000004, quindi non è uguale a 0.3.',
  },
  'js-sort': {
    explicacion:
      'sort() senza funzione confronta come stringhe: "10" viene prima di "2". Per i numeri: sort((a, b) => a - b).',
  },
  'js-bloque': {
    explicacion:
      "let ha visibilità di blocco: la x tra le graffe è un'altra variabile. Fuori vale ancora 5.",
  },
  'js-filter': {
    explicacion:
      'filter restituisce un nuovo array con gli elementi che superano la condizione. map li trasformerebbe tutti; find restituisce solo il primo.',
  },
  'js-undefined-prop': {
    explicacion:
      'usuario.direccion è undefined e leggere .calle da undefined genera un TypeError. usuario.direccion?.calle lo evita.',
  },
  'js-multiplica-texto': {
    explicacion: 'A differenza di +, l\'operatore * converte sempre in numeri: "5" * "2" fa 10.',
  },
  'js-typeof-nan': {
    explicacion:
      'NaN («not a number», cioè «non è un numero») è, stranamente, un valore di tipo number. Usa Number.isNaN() per rilevarlo.',
  },
  'js-var-timeout': {
    explicacion:
      'var non crea una variabile per ogni iterazione: quando i timeout vengono eseguiti il ciclo è già finito e i vale 3. Con let stamperebbe 0 1 2.',
  },
  'js-microtarea': {
    explicacion:
      'Il then di una promise risolta viene eseguito come microtask, dopo che il codice corrente è terminato: prima a e c, poi b.',
  },
  'js-spread': {
    explicacion:
      "La spread syntax (...) copia le proprietà di original; l'edad scritta dopo la sovrascrive.",
  },
  'js-await': {
    explicacion:
      'Una funzione async restituisce una promise: alla riga 4 manca await (const valor = await cargar();). Senza di esso viene stampato «[object Promise]1».',
  },
  'py-len': {
    explicacion: 'len conta i caratteri: h, o, l, a sono 4.',
  },
  'py-division-entera': {
    explicacion:
      '// è la divisione intera (arrotonda per difetto): 7 // 2 fa 3. La divisione normale 7 / 2 darebbe 3.5.',
  },
  'py-repetir': {
    explicacion: 'Moltiplicare una stringa per un intero la ripete: "ab" tre volte.',
  },
  'py-append': {
    explicacion:
      'append aggiunge in fondo alla lista. Le liste di Python non hanno push; add appartiene agli insiemi e insert richiede anche una posizione.',
  },
  'py-dos-puntos': {
    explicacion: "Mancano i due punti alla fine dell'if (riga 2): if edad >= 18:",
  },
  'py-indice-negativo': {
    explicacion: "Gli indici negativi contano dalla fine: -1 è l'ultimo elemento.",
  },
  'py-bool-vacio': {
    explicacion: 'Una stringa vuota è «falsa» (falsy) in Python, come 0, None, [] e {}.',
  },
  'py-potencia': {
    explicacion: "** è l'elevamento a potenza. In Python ^ è lo XOR bit a bit, non la potenza.",
  },
  'py-str-int': {
    explicacion:
      'Non si può sommare una stringa e un intero (TypeError alla riga 4). Usa f"Total: {total}" oppure str(total).',
  },
  'py-flotante': {
    explicacion:
      'Come nella maggior parte dei linguaggi, 0.1 + 0.2 fa 0.30000000000000004. Usa math.isclose() per confrontare i decimali.',
  },
  'py-comprension-if': {
    explicacion: 'i % 2 vale 1 (vero) per i numeri dispari: da 0 a 4 restano 1 e 3.',
  },
  'py-sorted': {
    explicacion:
      "sorted() restituisce una nuova lista e lascia intatta l'originale. numeros.sort() la modificherebbe (e restituirebbe None).",
  },
  'py-defecto-mutable': {
    explicacion:
      "Il valore predefinito [] viene creato una sola volta, quando la funzione è definita, e condiviso tra le chiamate. Usa lista=None e crea la lista all'interno.",
  },
  'py-referencia': {
    explicacion:
      'b = a non copia la lista: entrambi i nomi puntano alla stessa lista. Usa a.copy() o list(a) per copiarla.',
  },
  'py-items': {
    explicacion:
      'items() fornisce coppie (chiave, valore) che vengono spacchettate in nombre e edad. entries non esiste in Python.',
  },
  'py-global': {
    explicacion:
      'Assegnare contador dentro la funzione la rende locale, quindi la riga 3 la legge prima che abbia un valore (UnboundLocalError). Serve global contador.',
  },
  'php-strlen': {
    explicacion: 'strlen restituisce la lunghezza della stringa: 4.',
  },
  'php-suma-texto': {
    explicacion:
      'In PHP + è sempre una somma: la stringa numerica "5" diventa 5. Le stringhe si uniscono con il punto (.).',
  },
  'php-interpolacion': {
    explicacion:
      'Tra virgolette doppie PHP sostituisce le variabili. Con le virgolette singole stamperebbe «Hola $nombre».',
  },
  'php-count': {
    explicacion:
      'count() conta gli elementi di un array. strlen serve per le stringhe; length e size non sono funzioni di PHP.',
  },
  'php-punto-y-coma': {
    explicacion:
      'Manca il punto e virgola alla fine della riga 2. PHP segnala la riga 3 («unexpected token echo») perché è lì che si accorge del problema.',
  },
  'php-division': {
    explicacion:
      '/ restituisce un decimale (float) quando la divisione non è esatta: 2.5. Usa intdiv(10, 4) per la divisione intera.',
  },
  'php-comparacion-8': {
    explicacion:
      'Da PHP 8, confrontare un numero con una stringa non numerica li confronta come stringhe: "0" non è "a". In PHP 7 restituiva true.',
  },
  'php-precedencia-punto': {
    explicacion:
      'Da PHP 8, + e - hanno la precedenza sul punto: si calcola prima 3 + 2 e poi si concatena. In PHP 7 era un errore di tipo.',
  },
  'php-array-filter': {
    explicacion:
      "=== confronta valore e tipo: i numeri pari hanno resto 0. Un solo = sarebbe un'assegnazione e qui è un errore di sintassi.",
  },
  'php-argumentos': {
    explicacion:
      'doble() richiede un argomento e la riga 5 la chiama senza nessuno: ArgumentCountError.',
  },
  'php-repeat': {
    explicacion:
      'str_repeat ripete «ab» due volte e strtoupper rende «c» maiuscola; il punto le unisce.',
  },
  'php-referencia-foreach': {
    explicacion:
      'Dopo il primo foreach, $v è ancora un riferimento a $a[2]. Il secondo foreach scrive ogni valore in $a[2]: 1, poi 2 e poi se stesso (2). Esegui unset($v) dopo un foreach per riferimento.',
  },
  'php-intdiv': {
    explicacion: 'intdiv(7, 2) fa 3 e % ha la precedenza sul punto: 7 % 3 fa 1. Risultato «3 1».',
  },
  'php-null-coalescing': {
    explicacion:
      '?? restituisce il valore di sinistra se esiste e non è null; altrimenti quello di destra.',
  },
  'php-promocion': {
    explicacion:
      'La constructor property promotion (PHP 8) dichiara e assegna $x scrivendo semplicemente la sua visibilità: public int $x.',
  },
  'php-privada': {
    explicacion:
      'La proprietà è private: fuori dalla classe non si può leggere (riga 6, «Cannot access private property»). Aggiungi un metodo getNombre() oppure rendila public.',
  },
  'sql-count': {
    explicacion: 'COUNT(*) conta tutte le righe, comprese quelle con NULL: 4.',
  },
  'sql-where': {
    explicacion: 'WHERE mantiene solo le righe di Cali: quella di Luis.',
  },
  'sql-count-distinct': {
    explicacion: 'DISTINCT elimina i duplicati: Bogotá, Cali e Medellín sono 3.',
  },
  'sql-completa-where': {
    explicacion:
      'WHERE filtra le righe. HAVING filtra i gruppi (dopo GROUP BY); IF e WHEN non vanno qui.',
  },
  'sql-order-by': {
    explicacion: 'Manca BY: si scrive ORDER BY nombre (riga 4).',
  },
  'sql-count-columna': {
    explicacion: "COUNT(colonna) salta i NULL: Juan non ha l'età, quindi fa 3.",
  },
  'sql-group-by': {
    explicacion:
      "GROUP BY crea un gruppo per città; Bogotá ha 2 clienti e viene per prima con l'ordinamento decrescente.",
  },
  'sql-igual-null': {
    explicacion:
      'Niente è uguale a NULL (nemmeno NULL): il confronto è sconosciuto e non torna nessuna riga. Si scrive WHERE edad IS NULL.',
  },
  'sql-avg': {
    explicacion: 'AVG ignora i NULL: (30 + 25 + 41) / 3 = 32. Alcuni motori lo mostrano come 32.0.',
  },
  'sql-having': {
    explicacion: "Per filtrare in base a un'aggregazione (COUNT) dopo GROUP BY, si usa HAVING.",
  },
  'sql-coalesce': {
    explicacion:
      "COALESCE restituisce il primo valore non NULL: l'età di Juan è NULL, quindi dà 0.",
  },
  'sql-join-suma': {
    explicacion:
      'JOIN abbina ogni ordine al suo cliente; Ana ha due ordini (100 + 50) e la somma più alta.',
  },
  'sql-left-join': {
    explicacion:
      'LEFT JOIN mantiene tutti i clienti: Ana compare due volte (due ordini) e Luis, Eva e Juan una volta ciascuno: 5 righe.',
  },
  'sql-in-subconsulta': {
    explicacion:
      'La sottoquery restituisce più righe (1, 1, 3): serve IN. Con = la maggior parte dei motori dà errore perché si aspetta un solo valore.',
  },
  'sql-agregado-where': {
    explicacion:
      'Le funzioni di aggregazione non si possono usare in WHERE (riga 3). Usa una sottoquery: WHERE edad > (SELECT AVG(edad) FROM clientes).',
  },
  'sql-group-by-columna': {
    explicacion:
      "nombre non è in GROUP BY né dentro una funzione di aggregazione (riga 1): PostgreSQL e MySQL (con ONLY_FULL_GROUP_BY, l'impostazione predefinita) lo rifiutano. SQLite lo permette, ma il nome che sceglie è arbitrario.",
  },
  'git-init': {
    explicacion: 'git init crea la cartella .git con un repository vuoto.',
    pregunta: 'Quale comando crea un nuovo repository nella cartella corrente?',
  },
  'git-status': {
    explicacion:
      'git status riassume lo stato: modifiche non preparate e preparate (staged) e file nuovi.',
    pregunta: 'Quale comando mostra quali file sono cambiati e quali sono pronti per il commit?',
  },
  'git-commit-m': {
    explicacion: "-m (o --message) fornisce il messaggio senza aprire l'editor.",
    pregunta: 'Fai un commit con il suo messaggio sulla stessa riga:',
  },
  'git-push': {
    explicacion: "git push invia i tuoi commit al remoto. pull e fetch fanno l'opposto: scaricano.",
    pregunta: 'Quale comando carica i tuoi commit sul branch remoto?',
  },
  'git-switch-c': {
    explicacion: 'git switch -c crea il branch e passa a esso. Con checkout era git checkout -b.',
    pregunta: 'Crea un branch e passa a esso in un solo passaggio:',
  },
  'git-fetch': {
    explicacion: 'fetch si limita a scaricare; pull è fetch + merge (o rebase).',
    pregunta: 'Quale comando scarica le modifiche remote SENZA unirle al tuo branch?',
  },
  'git-restore': {
    explicacion:
      "git restore file riporta il file alla versione preparata o all'ultimo commit. reset --hard scarterebbe TUTTO il lavoro.",
    pregunta: 'Scarta le modifiche NON preparate in app.js:',
  },
  'git-restore-staged': {
    explicacion:
      "--staged toglie il file solo dall'area di staging; le modifiche restano nella cartella di lavoro.",
    pregunta: "Togli app.js dall'area di staging senza perdere le sue modifiche:",
  },
  'git-stash': {
    explicacion: 'git stash le mette da parte; git stash pop le recupera.',
    pregunta: 'Metti da parte alcune modifiche a metà per cambiare branch e riaverle dopo:',
  },
  'git-log-oneline': {
    explicacion:
      "--oneline mostra l'id breve e il titolo di ogni commit. -1 mostrerebbe solo l'ultimo.",
    pregunta: 'Mostra la cronologia con una riga per commit:',
  },
  'git-reset-soft': {
    explicacion:
      '--soft sposta il branch indietro di un commit e mantiene le modifiche in staging. --hard le cancellerebbe; revert creerebbe un altro commit.',
    pregunta:
      "Annulla l'ultimo commit (non ancora pubblicato) mantenendo le sue modifiche in staging:",
  },
  'git-revert': {
    explicacion:
      "revert crea un nuovo commit con le modifiche opposte: la cronologia condivisa resta com'è, quindi nessuno perde lavoro.",
    pregunta: 'Annulla un commit GIÀ pubblicato senza riscrivere la cronologia:',
  },
  'git-resuelto': {
    explicacion:
      'git add mette in staging la versione risolta; poi git commit (o git merge --continue) termina il merge.',
    pregunta:
      'Dopo aver modificato un file in conflitto durante un merge, che cosa lo segna come risolto?',
  },
  'git-amend': {
    explicacion: "--amend sostituisce l'ultimo commit; non usarlo su commit già condivisi.",
    pregunta: "Cambia il messaggio dell'ultimo commit (non ancora pubblicato):",
  },
  'git-cherry-pick': {
    explicacion:
      'cherry-pick applica le modifiche di quel commit come nuovo commit sul tuo branch.',
    pregunta: 'Porta un singolo commit da un altro branch in quello corrente:',
  },
  'git-diff-staged': {
    explicacion:
      "git diff da solo confronta la cartella di lavoro con le modifiche in staging; --staged (o --cached) confronta quelle in staging con l'ultimo commit.",
    pregunta: "Vedi cosa è cambiato tra le modifiche in staging e l'ultimo commit:",
  },
};
