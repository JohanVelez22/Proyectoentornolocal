import type { FormasPlural } from '../../utilidades/plurales';
import type { TextosTraslado } from './es';

/** Cambio de versión de una base de datos (nl). Misma forma que `es.ts`. */
export const trasladoNl: TextosTraslado = {
  tipos: {
    tabla: 'tabel',
    vista: 'view',
    vista_materializada: 'gematerialiseerde view',
    secuencia: 'sequence',
    indice: 'index',
    funcion: 'functie',
    procedimiento: 'procedure',
    disparador: 'trigger',
    evento: 'gebeurtenis',
    tipo: 'type',
    restriccion: 'constraint',
    esquema: 'schema',
    extension: 'extensie',
  },
  objeto: '{tipo} {nombre}',
  objetoEnTabla: '{tipo} {nombre} op {tabla}',
  separador: ', ',
  yMas: {
    one: '{lista} en nog {n}',
    few: '{lista} en nog {n}',
    many: '{lista} en nog {n}',
    other: '{lista} en nog {n}',
  } satisfies FormasPlural,
  conBase: '{base}: {texto}',
  avisos: {
    'traslado.recreados': {
      uno: 'De dump heeft dit object niet goed overgezet ({lista}): het is opnieuw aangemaakt op {destino} vanuit {origen}. U hoeft niets te doen.',
      varios:
        'De dump heeft deze objecten niet goed overgezet ({lista}): ze zijn opnieuw aangemaakt op {destino} vanuit {origen}. U hoeft niets te doen.',
    },
    'traslado.objeto_no_trasladado':
      'Niet overgezet: {objeto}. Het staat nog op {origen}, waaraan niets is gewijzigd. Om het terug te halen voert u daar {sql} uit en voert u het resultaat uit in deze database op {destino}.',
    'traslado.usuario_no_copiado':
      'De gebruiker {usuario} kon niet naar {destino} worden gekopieerd. Maak deze daar aan met hetzelfde wachtwoord en geef de bijbehorende rechten: {sql}',
    'traslado.definidores_sin_cuenta': {
      uno: 'Er zijn views, routines, triggers of gebeurtenissen op naam van {lista}; dat account bestaat niet op {destino}: ze mislukken bij gebruik. Maak dat account daar aan of maak die objecten opnieuw met een andere DEFINER.',
      varios:
        'Er zijn views, routines, triggers of gebeurtenissen op naam van {lista}; die accounts bestaan niet op {destino}: ze mislukken bij gebruik. Maak die accounts daar aan of maak die objecten opnieuw met een andere DEFINER.',
    },
    'traslado.pg_objetos_no_trasladados': {
      uno: 'Niet overgezet: {lista}. Het staat nog op {origen}, waaraan niets is gewijzigd: om het terug te halen maakt u daar een back-up van de database en zet u die terug op {destino}, of maakt u handmatig aan wat ontbreekt.',
      varios:
        'Niet overgezet: {lista}. Ze staan nog op {origen}, waaraan niets is gewijzigd: om ze terug te halen maakt u daar een back-up van de database en zet u die terug op {destino}, of maakt u handmatig aan wat ontbreekt.',
    },
    'traslado.pg_dueno_no_copiado':
      'De gebruiker {usuario}, eigenaar van de database, kon niet naar {destino} worden gekopieerd: het project dat deze gebruikt, kan niet inloggen. Maak de gebruiker daar aan met hetzelfde wachtwoord en geef de database terug: {sql} Daarna, binnen de database: {sqlEnBase}',
    'traslado.pg_roles_sin_copiar': {
      uno: 'De database werd ook gebruikt door de gebruiker {lista}, die niet bestaat op {destino}: alleen de eigenaar van elke database wordt gekopieerd. Om deze weer te laten inloggen maakt u de gebruiker daar aan met het bijbehorende wachtwoord ({sql}) en geeft u de rechten opnieuw met GRANT.',
      varios:
        'De database werd ook gebruikt door de gebruikers {lista}, die niet bestaan op {destino}: alleen de eigenaar van elke database wordt gekopieerd. Om ze weer te laten inloggen maakt u ze daar aan met hun wachtwoord ({sql}) en geeft u hun rechten opnieuw met GRANT.',
    },
    'traslado.sin_comprobar':
      'Er kon niet worden gecontroleerd of de database volledig is aangekomen, en de gebruikers konden niet naar {destino} worden gekopieerd. Bij MySQL en MariaDB zijn ook de routines, triggers en events niet gekopieerd: ze staan nog op {origen}, waaraan niets is gewijzigd. Vergelijk de tabellen, views en routines met die op {origen}, waaraan niets is gewijzigd, en maak op {destino} de gebruiker aan die het project gebruikt.',
    'traslado.con_definer':
      'Bevat views, routines of triggers met DEFINER, en gebruikers worden niet naar {destino} gekopieerd: maak ze daar aan of wijzig de DEFINER.',
    'traslado.proyecto_en_origen':
      'Het project {proyecto} is nog verbonden met {origen} (poort {puertoOrigen}), waaraan niets is gewijzigd. Om het {destino} te laten gebruiken wijzigt u de poort van de database in {puertoDestino} in het bestand {archivo}: de databasenaam, de gebruiker en het wachtwoord blijven hetzelfde.',
  },
  env: {
    titulo: 'Projecten die nog op de vorige instantie staan',
    ayuda:
      'Hun database is goed gekopieerd naar {destino}, maar hun configuratie verwijst nog naar {origen}, waaraan niets is gewijzigd. U kunt ze hier naar de nieuwe instantie laten verwijzen: voordat er iets wordt geschreven, ziet u wat er verandert.',
    detalle: 'Database {base} · poort {puertoOrigen} → {puertoDestino}',
    apuntar: 'Laten verwijzen naar {destino}',
    leyendo: 'De .env van het project wordt gelezen…',
    escribiendo: 'De .env wordt geschreven…',
    archivo: 'Bestand dat verandert:',
    linea: 'Regel {n}',
    antes: 'Voor',
    despues: 'Na',
    nota: 'Alleen die regels veranderen; de rest van het bestand blijft exact hetzelfde. Voor het schrijven wordt een kopie van de huidige .env opgeslagen in de gegevensmap van WolfCore Dev.',
    confirmar: 'Wijziging schrijven',
    hecho: {
      one: '{proyecto} verwijst nu naar {destino}: {n} regel van de .env is gewijzigd.',
      few: '{proyecto} verwijst nu naar {destino}: {n} regels van de .env zijn gewijzigd.',
      many: '{proyecto} verwijst nu naar {destino}: {n} regels van de .env zijn gewijzigd.',
      other: '{proyecto} verwijst nu naar {destino}: {n} regels van de .env zijn gewijzigd.',
    } satisfies FormasPlural,
    copiaGuardada: 'Er is een kopie van de vorige .env opgeslagen.',
    cacheLaravel:
      'Dit project heeft de Laravel-configuratie in de cache staan (bootstrap/cache/config.php): de wijziging werkt pas nadat u deze opdracht in de projectmap hebt uitgevoerd. WolfCore Dev voert deze niet voor u uit.',
    falloTitulo: 'De .env kon niet worden gewijzigd',
    falloQueHacer:
      'Het bestand is niet gewijzigd. U kunt het opnieuw proberen of de poort handmatig wijzigen in de .env van het project.',
    herramienta: 'Versiewijziging van een database',
    manualTitulo: 'Dit moet handmatig worden gewijzigd',
    manualPasos:
      'Om het {destino} te laten gebruiken opent u {archivo} en stelt u de databasepoort in op {puertoDestino} (bijvoorbeeld: {ejemplo}). De databasenaam, de gebruiker en het wachtwoord blijven hetzelfde.',
    motivos: {
      no_confiado:
        'Het project is niet als vertrouwd gemarkeerd, dus WolfCore Dev wijzigt de bestanden ervan niet. Vertrouw het om de wijziging hier door te voeren, of doe het handmatig.',
      wp_config:
        'Dit project bewaart de verbinding in wp-config.php, een bestand dat WolfCore Dev niet wijzigt.',
      sin_env: 'Dit project heeft geen .env-bestand.',
      env_local:
        'De databaseserver staat in .env.local, dat voorrang heeft op .env. WolfCore Dev wijzigt dat bestand niet.',
      no_normal:
        'De .env van dit project is een koppeling of staat buiten de projectmap, en WolfCore Dev schrijft niet via koppelingen.',
      no_legible:
        'De .env is te groot of gebruikt een codering die niet veilig kan worden bewerkt.',
      sin_puerto:
        'De .env vermeldt de databasepoort niet (de standaardpoort van de engine wordt gebruikt), dus er is geen regel om te wijzigen.',
      valor_distinto:
        'De poort in de .env is niet die van {origen} ({puertoOrigen}); mogelijk hebt u deze al gewijzigd.',
    },
  },
};
