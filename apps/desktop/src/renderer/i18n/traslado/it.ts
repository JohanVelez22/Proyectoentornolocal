import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (it). Misma forma que `es.ts`. */
export const trasladoIt: TextosTraslado = {
  tipos: {
    tabla: 'tabella',
    vista: 'vista',
    vista_materializada: 'vista materializzata',
    secuencia: 'sequenza',
    indice: 'indice',
    funcion: 'funzione',
    procedimiento: 'procedura',
    disparador: 'trigger',
    evento: 'evento',
    tipo: 'tipo',
    restriccion: 'vincolo',
    esquema: 'schema',
    extension: 'estensione',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre} su {tabla}',
  separador: ', ',
  yMas: {
    one: '{lista} e {n} altro',
    few: '{lista} e altri {n}',
    many: '{lista} e altri {n}',
    other: '{lista} e altri {n}',
  } satisfies FormasPlural,
  conBase: '{base}: {texto}',
  avisos: {
    'traslado.recreados': {
      uno: 'Il dump non ha trasferito correttamente questo oggetto ({lista}): è stato ricreato su {destino} a partire da {origen}. Non occorre fare nulla.',
      varios:
        'Il dump non ha trasferito correttamente questi oggetti ({lista}): sono stati ricreati su {destino} a partire da {origen}. Non occorre fare nulla.',
    },
    'traslado.objeto_no_trasladado':
      'Impossibile trasferire {objeto}: si trova ancora su {origen}, che non è stata toccata. Per recuperarlo, esegua lì {sql} ed esegua il risultato in questo database su {destino}.',
    'traslado.usuario_no_copiado':
      'Non è stato possibile copiare l’utente {usuario} su {destino}. Lo crei lì con la stessa password e gli assegni i suoi permessi: {sql}',
    'traslado.definidores_sin_cuenta': {
      uno: 'Ci sono viste, routine, trigger o eventi a nome di {lista}, che non esiste su {destino}: falliranno quando verranno usati. Crei lì quell’account oppure ricrei quegli oggetti con un altro DEFINER.',
      varios:
        'Ci sono viste, routine, trigger o eventi a nome di {lista}, che non esistono su {destino}: falliranno quando verranno usati. Crei lì quegli account oppure ricrei quegli oggetti con un altro DEFINER.',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: 'Non trasferito: {lista}. Si trova ancora su {origen}, che non è stata toccata: per recuperarlo, esegua lì un backup del database e lo ripristini su {destino}, oppure crei a mano ciò che manca.',
      varios:
        'Non trasferiti: {lista}. Si trovano ancora su {origen}, che non è stata toccata: per recuperarli, esegua lì un backup del database e lo ripristini su {destino}, oppure crei a mano ciò che manca.',
    },
    'traslado.pg_dueno_no_copiado':
      'Non è stato possibile copiare su {destino} l’utente {usuario}, proprietario del database: il progetto che lo usa non potrà accedere. Lo crei lì con la stessa password e gli restituisca il database: {sql} Poi, all’interno del database: {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: 'Il database era usato anche dall’utente {lista}, che non esiste su {destino}: viene copiato solo il proprietario di ogni database. Perché possa accedere di nuovo, lo crei lì con la sua password ({sql}) e gli assegni di nuovo i permessi con GRANT.',
      varios:
        'Il database era usato anche dagli utenti {lista}, che non esistono su {destino}: viene copiato solo il proprietario di ogni database. Perché possano accedere di nuovo, li crei lì con la loro password ({sql}) e assegni loro di nuovo i permessi con GRANT.',
    },
    'traslado.sin_comprobar':
      'Non è stato possibile verificare che il database sia arrivato completo né copiare i suoi utenti su {destino}. In MySQL e MariaDB non sono state copiate nemmeno le sue routine, i trigger e gli eventi: restano su {origen}, che non è stata toccata. Confronti tabelle, viste e routine con quelle di {origen}, che non è stata toccata, e crei su {destino} l’utente usato dal progetto.',
    'traslado.con_definer':
      'Contiene viste, routine o trigger con DEFINER, e gli utenti non vengono copiati su {destino}: li crei lì oppure cambi il DEFINER.',
    'traslado.proyecto_en_origen':
      'Il progetto {proyecto} è ancora collegato a {origen} (porta {puertoOrigen}), che non è stata toccata. Perché usi {destino}, cambi la porta del suo database in {puertoDestino} nel suo {archivo}: il nome del database, l’utente e la password sono gli stessi.',
  },
  env: {
    titulo: 'Progetti ancora sull’istanza precedente',
    ayuda:
      'Il loro database è stato copiato correttamente su {destino}, ma la configurazione punta ancora a {origen}, che non è stata toccata. Può farli puntare alla nuova istanza da qui: prima di scrivere vedrà che cosa cambia.',
    detalle: 'Database {base} · porta {puertoOrigen} → {puertoDestino}',
    apuntar: 'Punta a {destino}',
    leyendo: 'Lettura del .env del progetto…',
    escribiendo: 'Scrittura del .env…',
    archivo: 'File che cambia:',
    linea: 'Riga {n}',
    antes: 'Prima',
    despues: 'Dopo',
    nota: 'Cambiano solo quelle righe; il resto del file rimane esattamente uguale. Prima di scrivere viene salvata una copia del .env attuale nella cartella dati di WolfCore Dev.',
    confirmar: 'Scrivi la modifica',
    hecho: {
      one: '{proyecto} ora punta a {destino}: è stata modificata {n} riga del suo .env.',
      few: '{proyecto} ora punta a {destino}: sono state modificate {n} righe del suo .env.',
      many: '{proyecto} ora punta a {destino}: sono state modificate {n} righe del suo .env.',
      other: '{proyecto} ora punta a {destino}: sono state modificate {n} righe del suo .env.',
    } satisfies FormasPlural,
    copiaGuardada: 'È stata salvata una copia del .env precedente.',
    cacheLaravel:
      'Questo progetto ha la configurazione di Laravel in cache (bootstrap/cache/config.php): la modifica non ha effetto finché non esegue questo comando nella cartella del progetto. WolfCore Dev non lo esegue al posto suo.',
    falloTitulo: 'Impossibile modificare il .env',
    falloQueHacer:
      'Il file non è stato modificato. Può riprovare oppure cambiare la porta a mano nel .env del progetto.',
    herramienta: 'Cambio di versione di un database',
    manualTitulo: 'Questo va modificato a mano',
    manualPasos:
      'Perché usi {destino}, apra {archivo} e imposti la porta del database su {puertoDestino} (per esempio: {ejemplo}). Il nome del database, l’utente e la password sono gli stessi.',
    motivos: {
      no_confiado:
        'Il progetto non è contrassegnato come attendibile, quindi WolfCore Dev non modifica i suoi file. Lo autorizzi come attendibile per fare la modifica da qui, oppure la faccia a mano.',
      wp_config:
        'Questo progetto conserva la connessione in wp-config.php, un file che WolfCore Dev non modifica.',
      sin_env: 'Questo progetto non ha un file .env.',
      env_local:
        'Il server del database è dichiarato in .env.local, che prevale su .env. WolfCore Dev non modifica quel file.',
      no_normal:
        'Il .env di questo progetto è un collegamento oppure si trova fuori dalla sua cartella, e WolfCore Dev non scrive attraverso i collegamenti.',
      no_legible:
        'Il .env è troppo grande oppure usa una codifica che non si può modificare senza rischi.',
      sin_puerto:
        'Il .env non dichiara la porta del database (usa quella predefinita del motore), quindi non c’è una riga da cambiare.',
      valor_distinto:
        'La porta dichiarata nel .env non è quella di {origen} ({puertoOrigen}); forse è già stata cambiata.',
    },
  },
};
