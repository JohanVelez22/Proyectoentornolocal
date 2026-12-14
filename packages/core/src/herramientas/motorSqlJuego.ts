/**
 * Motor de SQL del «Área de juego» (P7): un guion fijo de Python que abre una base SQLite EN
 * MEMORIA, carga los datos de ejemplo que llegan por la entrada estándar y ejecuta la consulta del
 * usuario (que viaja en un archivo, nunca en la línea de comandos).
 *
 * - Nunca toca una base real: la conexión es `:memory:` y un autorizador rechaza `ATTACH` y
 *   `DETACH` (también el `VACUUM INTO`, que adjunta por dentro), así que no se puede abrir ni crear
 *   ningún archivo de base de datos.
 * - Cada consulta que devuelve filas escribe una línea con los nombres de las columnas y una línea
 *   por fila, con ` | ` entre valores; `NULL` para los nulos. Entre dos resultados, una línea vacía.
 * - Un error de SQL sale por el error estándar con código 1 (2 si el fallo está en los datos).
 */
export const ARCHIVO_MOTOR_SQL = 'motor_sql.py';

export const MOTOR_SQL_PYTHON = `import sqlite3
import sys


def trozos(texto):
    partes, actual, i, n = [], [], 0, len(texto)
    while i < n:
        c = texto[i]
        if c in ("'", '"', '\`'):
            j = i + 1
            while j < n:
                if texto[j] == c:
                    if j + 1 < n and texto[j + 1] == c:
                        j += 2
                        continue
                    break
                j += 1
            actual.append(texto[i:j + 1])
            i = j + 1
            continue
        if texto.startswith('--', i):
            j = texto.find('\\n', i)
            i = n if j < 0 else j
            continue
        if texto.startswith('/*', i):
            j = texto.find('*/', i + 2)
            i = n if j < 0 else j + 2
            continue
        actual.append(c)
        if c == ';':
            partes.append(''.join(actual))
            actual = []
        i += 1
    partes.append(''.join(actual))
    return partes


def vacia(s):
    return s.strip().strip(';').strip() == ''


def sentencias(texto):
    pendiente = ''
    for t in trozos(texto):
        pendiente += t
        if sqlite3.complete_statement(pendiente):
            if not vacia(pendiente):
                yield pendiente
            pendiente = ''
    if not vacia(pendiente):
        yield pendiente


def celda(v):
    if v is None:
        return 'NULL'
    if isinstance(v, float):
        return '%.10g' % v
    if isinstance(v, (bytes, bytearray)):
        return bytes(v).hex()
    return str(v)


def autorizar(accion, *_resto):
    if accion in (sqlite3.SQLITE_ATTACH, sqlite3.SQLITE_DETACH):
        return sqlite3.SQLITE_DENY
    return sqlite3.SQLITE_OK


def main():
    for flujo in (sys.stdout, sys.stderr):
        flujo.reconfigure(encoding='utf-8', newline='\\n')
    datos = ''
    if sys.stdin is not None:
        datos = sys.stdin.buffer.read().decode('utf-8', 'replace')
    with open(sys.argv[1], encoding='utf-8') as f:
        consulta = f.read()
    con = sqlite3.connect(':memory:')
    con.set_authorizer(autorizar)
    con.execute('PRAGMA foreign_keys = ON')
    try:
        for s in sentencias(datos):
            con.execute(s)
        con.commit()
    except sqlite3.Error as e:
        sys.stderr.write('SQL (datos): %s\\n' % e)
        return 2
    primero = True
    try:
        for s in sentencias(consulta):
            cursor = con.execute(s)
            if cursor.description is None:
                continue
            if not primero:
                sys.stdout.write('\\n')
            primero = False
            sys.stdout.write(' | '.join(d[0] for d in cursor.description) + '\\n')
            for fila in cursor:
                sys.stdout.write(' | '.join(celda(v) for v in fila) + '\\n')
        con.commit()
    except sqlite3.Error as e:
        sys.stdout.flush()
        sys.stderr.write('SQL: %s\\n' % e)
        return 1
    return 0


sys.exit(main())
`;
