import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  generarPlantilla,
  PLANTILLAS_SCRIPT,
  DEFINICIONES_PLANTILLA,
} from '../src/crearScripts/plantillas';
import {
  calcularEntero,
  LIMITES_SIMULACION,
  notaDeOrden,
  partirArgumentos,
  simularScript,
  type LineaConsola,
} from '../src/crearScripts/simulador';
import { TIPOS_DEL_SISTEMA, type SistemaScript } from '../src/crearScripts/tipos';

/**
 * La consola de prueba es una SIMULACIÓN: aquí se comprueba lo que contaría, que nunca ejecuta
 * nada (el módulo es puro) y que siempre termina, ponga lo que ponga el script.
 */
const AHORA = new Date(2026, 11, 24, 9, 5, 7);
const sim = (texto: string, tipo: Parameters<typeof simularScript>[1], argumentos: string[] = []) =>
  simularScript(texto, tipo, { argumentos, ahora: AHORA, nombreArchivo: `prueba.${tipo}` });
const de = (lineas: LineaConsola[], clase: LineaConsola['clase']): LineaConsola[] =>
  lineas.filter((l) => l.clase === clase);
const salidas = (texto: string, tipo: Parameters<typeof simularScript>[1], args: string[] = []) =>
  de(sim(texto, tipo, args).lineas, 'salida')
    .filter((l) => !l.omitida)
    .map((l) => l.texto);

describe('simulador: el módulo es puro', () => {
  it('no importa nada de Node ni abre procesos', () => {
    const fuente = readFileSync(
      path.join(__dirname, '..', 'src', 'crearScripts', 'simulador.ts'),
      'utf8',
    );
    expect(fuente).not.toMatch(/from 'node:|require\(|child_process|process\.|eval\(|new Function/);
    const imports = [...fuente.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
    expect(imports.sort()).toEqual(['./riesgos', './tipos']);
  });
  it('se ofrece a la ventana desde cliente.ts', () => {
    const cliente = readFileSync(path.join(__dirname, '..', 'src', 'cliente.ts'), 'utf8');
    expect(cliente).toMatch(/simularScript/);
    expect(cliente).toMatch(/partirArgumentos/);
  });
});

describe('simulador: cmd (.bat / .cmd)', () => {
  it('muestra el prompt de cmd con los argumentos y lo que dice echo', () => {
    const r = sim('@echo off\r\necho Hola mundo\r\necho.\r\n', 'bat', ['uno', 'dos tres']);
    expect(r.shell).toBe('cmd');
    expect(r.prompt).toBe('C:\\>');
    expect(r.lineas[0]).toMatchObject({ clase: 'inicio', texto: 'C:\\>prueba.bat uno "dos tres"' });
    expect(salidas('@echo off\necho Hola mundo\necho.\n', 'bat')).toEqual(['Hola mundo', '']);
  });

  it('sin @echo off, cmd repite cada orden antes de ejecutarla', () => {
    const r = sim('echo hola\n', 'cmd');
    expect(de(r.lineas, 'eco').map((l) => l.texto)).toEqual(['C:\\>echo hola']);
    expect(salidas('echo hola', 'cmd')).toEqual(['hola']);
  });

  it('guarda variables y las sustituye después, con subcadenas y argumentos', () => {
    const script = [
      '@echo off',
      'set "DESTINO=D:\\Copias"',
      'set NOMBRE=base',
      'echo Copia de %NOMBRE% en %DESTINO%',
      'echo Fecha: %date:~6,4%-%date:~3,2%-%date:~0,2%',
      'echo Primer argumento: %1 y todos: %*',
      'echo Carpeta del script: %~dp0',
      'echo 100%% listo',
    ].join('\n');
    expect(salidas(script, 'bat', ['ana', 'luis'])).toEqual([
      'Copia de base en D:\\Copias',
      'Fecha: 2026-12-24',
      'Primer argumento: ana y todos: ana luis',
      'Carpeta del script: C:\\scripts\\',
      '100% listo',
    ]);
    const asig = de(sim(script, 'bat').lineas, 'asignacion').map((l) => l.texto);
    expect(asig).toEqual(['DESTINO=D:\\Copias', 'NOMBRE=base']);
  });

  it('una variable sin valor queda vacía y se avisa cuál era', () => {
    const r = sim('@echo off\necho [%NO_EXISTE%] [%1]\n', 'bat');
    const l = de(r.lineas, 'salida')[0]!;
    expect(l.texto).toBe('[] []');
    expect(l.vacias).toEqual(['NO_EXISTE', '%1']);
  });

  it('set /a calcula y set /p pide un dato sin esperar a nadie', () => {
    const r = sim(
      '@echo off\nset /a TOTAL=(2+3)*4\nset /a TOTAL+=1\nset /p RESP=¿Seguir? \necho %TOTAL%\n',
      'bat',
    );
    expect(de(r.lineas, 'asignacion').map((l) => l.texto)).toEqual(['TOTAL=20', 'TOTAL=21']);
    expect(de(r.lineas, 'lectura')[0]).toMatchObject({ texto: '¿Seguir? ', destino: 'RESP' });
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['21']);
  });

  it('un if que se puede decidir entra solo en la rama que toca', () => {
    const script = [
      '@echo off',
      'set MODO=rapido',
      'if "%MODO%"=="rapido" (',
      '  echo va rapido',
      ') else (',
      '  echo va lento',
      ')',
      'if /i "%MODO%"=="RAPIDO" echo sin mayusculas',
      'if not defined OTRA echo OTRA no existe',
      'if 5 GTR 3 (echo cinco es mayor) else (echo nunca)',
    ].join('\n');
    const r = sim(script, 'bat');
    const ifs = de(r.lineas, 'bloque').filter((l) => l.bloque === 'si' || l.bloque === 'siNo');
    expect(ifs.map((l) => l.cumple)).toEqual([true, false, true, true, true, false]);
    expect(salidas(script, 'bat')).toEqual([
      'va rapido',
      'sin mayusculas',
      'OTRA no existe',
      'cinco es mayor',
    ]);
    const omitidas = de(r.lineas, 'salida')
      .filter((l) => l.omitida)
      .map((l) => l.texto);
    expect(omitidas).toEqual(['va lento', 'nunca']);
  });

  it('un if que depende del equipo no se decide: lo de dentro queda «si se llega»', () => {
    const r = sim('@echo off\nif exist "C:\\datos" (\n  echo hay datos\n)\n', 'bat');
    const si = de(r.lineas, 'bloque')[0]!;
    expect(si).toMatchObject({ bloque: 'si', cumple: null, texto: 'exist "C:\\datos"' });
    const dentro = de(r.lineas, 'salida')[0]!;
    expect(dentro).toMatchObject({ texto: 'hay datos', condicional: true, nivel: 1 });
    expect(dentro.omitida).toBeUndefined();
  });

  it('for se narra («se repetiría») y su variable no se inventa', () => {
    const r = sim(
      '@echo off\nfor %%f in (*.log) do (\n  echo Revisando %%f\n  set ULTIMO=%%f\n)\necho fin\n',
      'bat',
    );
    const para = de(r.lineas, 'bloque')[0]!;
    expect(para).toMatchObject({ bloque: 'para', texto: '%f in (*.log)', cumple: null });
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['Revisando %f', 'fin']);
    expect(de(r.lineas, 'asignacion')[0]!.texto).toBe('ULTIMO=⟨%f⟩');
  });

  it('las órdenes no se ejecutan: se muestran con su nota y su riesgo', () => {
    const script = [
      '@echo off',
      'mysqldump -u root tienda > "%USERPROFILE%\\copia.sql"',
      'robocopy C:\\a D:\\b /MIR',
      'del /s /q C:\\temp\\*',
      'timeout /t 5',
      'schtasks /create /tn copia /tr x /sc daily',
      'ping -n 1 ejemplo.com',
      'mkdir C:\\nuevo',
    ].join('\n');
    const ordenes = de(sim(script, 'bat').lineas, 'orden');
    expect(ordenes.map((l) => l.nota)).toEqual([
      'copiaMysql',
      'robocopy',
      'borrar',
      'espera',
      'programar',
      'ping',
      'crearCarpeta',
    ]);
    expect(ordenes[0]!.texto).toBe('mysqldump -u root tienda > "C:\\Users\\usuario\\copia.sql"');
    expect(ordenes[2]!.riesgo).toBe('borradoRecursivo');
    expect(ordenes[1]!.riesgo).toBeUndefined();
  });

  it('echo con > escribe en un archivo y con >nul no muestra nada', () => {
    const r = sim(
      '@echo off\necho linea uno> informe.txt\necho otra >> "C:\\a b.txt"\necho nada >nul\n',
      'bat',
    );
    expect(de(r.lineas, 'archivo').map((l) => [l.texto, l.destino])).toEqual([
      ['linea uno', 'informe.txt'],
      ['otra', 'C:\\a b.txt'],
    ]);
    expect(de(r.lineas, 'salida')).toEqual([]);
  });

  it('exit termina con su código; pause espera; lo que viene después no se muestra', () => {
    const r = sim('@echo off\necho antes\npause\nexit /b 3\necho despues\n', 'bat');
    expect(de(r.lineas, 'pausa')).toHaveLength(1);
    expect(r.codigoSalida).toBe(3);
    expect(r.terminoEn).toBe(4);
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['antes']);
  });

  it('un exit dentro de un if sin decidir no corta la simulación', () => {
    const r = sim('@echo off\nif errorlevel 1 exit /b 1\necho sigue\n', 'bat');
    expect(de(r.lineas, 'fin')[0]).toMatchObject({ codigo: 1, condicional: true });
    expect(r.codigoSalida).toBe(0);
    expect(salidas('@echo off\nif errorlevel 1 exit /b 1\necho sigue\n', 'bat')).toEqual(['sigue']);
  });

  it('goto hacia delante salta; hacia atrás se cuenta y no se repite; sin etiqueta, error', () => {
    expect(salidas('@echo off\ngoto fin\necho saltado\n:fin\necho final\n', 'bat')).toEqual([
      'final',
    ]);
    const atras = sim('@echo off\n:menu\necho menu\ngoto menu\necho tras\n', 'bat');
    expect(de(atras.lineas, 'salida').map((l) => l.texto)).toEqual(['menu', 'tras']);
    expect(de(atras.lineas, 'bloque').find((l) => l.bloque === 'ir')!.cumple).toBeNull();
    const sin = sim('@echo off\ngoto nada\necho no\n', 'bat');
    expect(de(sin.lineas, 'error')[0]).toMatchObject({ texto: ':nada', bloque: 'ir' });
    expect(sin.codigoSalida).toBe(1);
    expect(salidas('@echo off\ngoto :eof\necho no\n', 'bat')).toEqual([]);
  });

  it('&& y || : lo de después de || solo pasaría si falla lo anterior', () => {
    const r = sim('@echo off\nmkdir C:\\x && echo creada || echo fallo\n', 'bat');
    expect(de(r.lineas, 'orden')[0]!.nota).toBe('crearCarpeta');
    const falla = de(r.lineas, 'bloque').find((l) => l.bloque === 'siFalla')!;
    expect(falla.cumple).toBeNull();
    expect(de(r.lineas, 'salida').map((l) => [l.texto, l.condicional ?? false])).toEqual([
      ['creada', false],
      ['fallo', true],
    ]);
  });

  it('con delayedexpansion, !VAR! también se sustituye; los comentarios se saltan', () => {
    const r = sim(
      '@echo off\nsetlocal enabledelayedexpansion\nREM comentario\n:: otro\nset X=1\necho !X!\n',
      'bat',
    );
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['1']);
    expect(de(r.lineas, 'orden')[0]!.nota).toBe('ajusteConsola');
  });

  it('la línea que sigue con ^ se une a la anterior', () => {
    expect(salidas('@echo off\necho una ^\n  sola linea\n', 'bat')).toEqual(['una sola linea']);
  });
});

describe('simulador: PowerShell (.ps1)', () => {
  it('$LASTEXITCODE y $? no se dan por cero: el if queda «se sabrá al ejecutarlo»', () => {
    const r = sim(
      'mysqldump base > copia.sql\nif ($LASTEXITCODE -ne 0) { exit 1 }\nif ($?) { "ok" }\n',
      'ps1',
    );
    const bloques = de(r.lineas, 'bloque').filter((l) => l.bloque === 'si');
    expect(bloques.length).toBe(2);
    for (const b of bloques) expect(b.cumple).toBeNull();
  });

  it('prompt PS, Write-Host con colores y Write-Output', () => {
    const r = sim(
      'Write-Host "Hola" -ForegroundColor Green\nWrite-Output \'literal $x\'\n"expresion suelta"\n',
      'ps1',
      ['a b'],
    );
    expect(r.prompt).toBe('PS C:\\>');
    expect(r.lineas[0]!.texto).toBe('PS C:\\> .\\prueba.ps1 "a b"');
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual([
      'Hola',
      'literal $x',
      'expresion suelta',
    ]);
  });

  it('variables, cadenas con $var y $(…), suma de números y de textos, -f', () => {
    const script = [
      '$base = "tienda"',
      "$carpeta = 'D:\\Copias'",
      '$n = 2 + 3',
      '$n += 10',
      '$ruta = Join-Path $carpeta "$base.sql"',
      '$texto = "a" + "b" + $n',
      'Write-Host "Copiando $base a $ruta ($($n * 2))"',
      'Write-Host $texto',
      'Write-Host ("{0}-{1}" -f $base, $n)',
      'Write-Host "Hoy: $(Get-Date -Format \'yyyy-MM-dd\')"',
      'Write-Host "Usuario: $env:USERNAME"',
    ].join('\n');
    expect(salidas(script, 'ps1')).toEqual([
      'Copiando tienda a D:\\Copias\\tienda.sql (30)',
      'ab15',
      'tienda-15',
      'Hoy: 2026-12-24',
      'Usuario: usuario',
    ]);
    const asig = de(sim(script, 'ps1').lineas, 'asignacion').map((l) => l.texto);
    expect(asig).toContain('$n = 15');
    expect(asig).toContain('$ruta = D:\\Copias\\tienda.sql');
  });

  it('param() toma los argumentos escritos (por posición o por nombre) o su valor por omisión', () => {
    const script = [
      '[CmdletBinding()]',
      'param(',
      '  [string]$Origen = "C:\\Datos",',
      '  [int]$Dias = 7,',
      '  $Extra',
      ')',
      'Write-Host "$Origen / $Dias / [$Extra] / $($args.Count)"',
    ].join('\n');
    expect(salidas(script, 'ps1')[0]).toBe('C:\\Datos / 7 / [] / ⟨$($args.Count)⟩');
    expect(salidas(script, 'ps1', ['E:\\x', '-Extra', 'si'])[0]).toMatch(/^E:\\x \/ 7 \/ \[si\]/);
    const r = sim(script, 'ps1');
    expect(de(r.lineas, 'asignacion').map((l) => l.texto)).toEqual([
      '$Origen = C:\\Datos',
      '$Dias = 7',
      '$Extra = ',
    ]);
  });

  it('sin param(), $args[0] es el primer argumento', () => {
    expect(salidas('Write-Host "Hola $($args[0])"', 'ps1', ['Ana'])).toEqual(['Hola Ana']);
  });

  it('if/elseif/else en varias líneas y en una sola; se decide lo que se puede', () => {
    const script = [
      '$modo = "b"',
      'if ($modo -eq "a") {',
      '  Write-Host "es a"',
      '} elseif ($modo -eq "B") {',
      '  Write-Host "es b"',
      '}',
      'else {',
      '  Write-Host "otra"',
      '}',
      'if ($modo -ne "b") { Write-Host "no" } else { Write-Host "si" }',
      'if (Test-Path "C:\\x") { Write-Host "quizas" }',
      'if (-not $faltante) { Write-Host "vacio" }',
    ].join('\n');
    const r = sim(script, 'ps1');
    expect(salidas(script, 'ps1')).toEqual(['es b', 'si', 'quizas', 'vacio']);
    const bloques = de(r.lineas, 'bloque').map((l) => [l.bloque, l.cumple]);
    expect(bloques).toEqual([
      ['si', false],
      ['sinoSi', true],
      ['siNo', false],
      ['si', false],
      ['siNo', true],
      ['si', null],
      ['si', true],
    ]);
    expect(de(r.lineas, 'salida').find((l) => l.texto === 'quizas')!.condicional).toBe(true);
  });

  it('foreach, while, do/while, switch, try/catch y funciones se narran', () => {
    const script = [
      'function Copiar-Todo {',
      '  param($x)',
      '  Remove-Item $x -Recurse',
      '}',
      'foreach ($f in Get-ChildItem *.log) {',
      '  Write-Host "Archivo: $f"',
      '}',
      '$i = 0',
      'do {',
      '  $i++',
      '} while ($i -lt 3)',
      'switch ($i) {',
      '  1 { Write-Host "uno" }',
      '  default { Write-Host "otro" }',
      '}',
      'try {',
      '  Copiar-Todo "C:\\tmp"',
      '} catch {',
      '  Write-Warning "falló"',
      '}',
    ].join('\n');
    const r = sim(script, 'ps1');
    const bloques = de(r.lineas, 'bloque').map((l) => l.bloque);
    expect(bloques).toEqual([
      'funcion',
      'para',
      'hacer',
      'mientras',
      'segun',
      'opcion',
      'opcion',
      'intentar',
      'llamada',
      'capturar',
    ]);
    // El cuerpo de la función solo se define: no se ejecutaría al leerlo.
    const borrar = de(r.lineas, 'orden').find((l) => l.nota === 'borrar')!;
    expect(borrar.omitida).toBe(true);
    expect(borrar.riesgo).toBe('borradoRecursivo');
    expect(de(r.lineas, 'salida').find((l) => l.texto.startsWith('Archivo'))!.texto).toBe(
      'Archivo: ⟨$f⟩',
    );
    expect(de(r.lineas, 'aviso')[0]).toMatchObject({ texto: 'falló', condicional: true });
  });

  it('una asignación desde una orden cuenta la orden y deja la variable «por saber»', () => {
    const r = sim('$archivos = Get-ChildItem "C:\\Logs"\nWrite-Host "Hay $archivos"\n', 'ps1');
    expect(de(r.lineas, 'orden')[0]).toMatchObject({
      nota: 'listar',
      texto: 'Get-ChildItem "C:\\Logs"',
    });
    expect(de(r.lineas, 'asignacion')[0]!.texto).toBe('$archivos = ⟨Get-ChildItem "C:\\Logs"⟩');
    expect(de(r.lineas, 'salida')[0]!.texto).toBe('Hay ⟨$archivos⟩');
  });

  it('Read-Host pide un dato; Write-Error y Write-Warning van aparte; | Out-File va a un archivo', () => {
    const script = [
      '$nombre = Read-Host "¿Cómo se llama?"',
      'Write-Error "algo falló"',
      'Write-Verbose "no se ve"',
      '"informe" | Out-File "C:\\inf.txt"',
      'Write-Host "Hola" -NoNewline',
      'Write-Host " mundo"',
    ].join('\n');
    const r = sim(script, 'ps1');
    expect(de(r.lineas, 'lectura')[0]).toMatchObject({
      texto: '¿Cómo se llama?',
      destino: '$nombre',
    });
    expect(de(r.lineas, 'error')[0]!.texto).toBe('algo falló');
    expect(de(r.lineas, 'archivo')[0]).toMatchObject({ texto: 'informe', destino: 'C:\\inf.txt' });
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['Hola mundo']);
  });

  it('los comentarios de bloque no cuentan y exit termina con su código', () => {
    const r = sim(
      '<#\n Write-Host "no"\n#>\n# tampoco\nWrite-Host "si"\nexit 2\nWrite-Host "nunca"\n',
      'ps1',
    );
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['si']);
    expect(r.codigoSalida).toBe(2);
    expect(r.terminoEn).toBe(6);
  });

  it('throw fuera de un try termina con 1; dentro de un try no', () => {
    expect(sim('throw "mal"\nWrite-Host "x"', 'ps1').codigoSalida).toBe(1);
    const r = sim(
      'try {\n throw "mal"\n} catch { Write-Host "capturado" }\nWrite-Host "sigue"',
      'ps1',
    );
    expect(r.codigoSalida).toBe(0);
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['capturado', 'sigue']);
  });

  it('Compress-Archive, Invoke-WebRequest y Start-Sleep llevan su nota', () => {
    const r = sim(
      'Compress-Archive -Path C:\\a -DestinationPath C:\\a.zip\nInvoke-WebRequest https://ejemplo.com -OutFile x\nStart-Sleep -Seconds 2\n',
      'ps1',
    );
    expect(de(r.lineas, 'orden').map((l) => l.nota)).toEqual(['comprimir', 'red', 'espera']);
  });

  it('una tabla @{ … } en varias líneas no se toma por órdenes', () => {
    const r = sim('$datos = @{\n  Nombre = "x"\n  Edad = 3\n}\nWrite-Host "fin"\n', 'ps1');
    expect(de(r.lineas, 'orden')).toEqual([]);
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['fin']);
  });
});

describe('simulador: bash, sh y zsh (.sh / .command)', () => {
  it('prompt $, shebang, echo con comillas y variables', () => {
    const script = [
      '#!/bin/bash',
      'set -euo pipefail',
      'NOMBRE="mundo"',
      "echo 'Hola $NOMBRE'",
      'echo "Hola $NOMBRE"',
      'echo Hola   ${NOMBRE}  ',
      'echo "Inicio: $HOME, argumento: $1, todos: $@, cuantos: $#"',
    ].join('\n');
    const r = sim(script, 'sh', ['uno', 'dos']);
    expect(r.prompt).toBe('$');
    expect(r.shell).toBe('bash');
    expect(r.lineas[0]!.texto).toBe('$ ./prueba.sh uno dos');
    expect(de(r.lineas, 'orden')[0]!.nota).toBe('opcionesShell');
    expect(salidas(script, 'sh', ['uno', 'dos'])).toEqual([
      'Hola $NOMBRE',
      'Hola mundo',
      'Hola mundo',
      'Inicio: /home/usuario, argumento: uno, todos: uno dos, cuantos: 2',
    ]);
  });

  it('en macOS la carpeta personal es /Users y un #!/bin/zsh es zsh', () => {
    const r = simularScript('#!/bin/zsh\necho ~/Desktop\n', 'command', { sistema: 'macos' });
    expect(r.shell).toBe('zsh');
    expect(de(r.lineas, 'salida')[0]!.texto).toBe('/Users/usuario/Desktop');
  });

  it('date +FORMATO, $((cuentas)), ${X:-por omisión}, basename y dirname se resuelven', () => {
    const script = [
      'FECHA=$(date +%Y-%m-%d_%H%M)',
      'N=$((3 * 4 + 1))',
      'echo "$FECHA $N ${SIN:-defecto} $(basename /var/log/app.log .log) $(dirname /var/log/app.log)"',
      'printf "%s tiene %d años\\n" Ana 30',
    ].join('\n');
    expect(salidas(script, 'sh')).toEqual([
      '2026-12-24_0905 13 defecto app /var/log',
      'Ana tiene 30 años',
    ]);
  });

  it('una sustitución que necesita ejecutar algo cuenta la orden y queda «por saber»', () => {
    const r = sim('TOTAL=$(ls /var/log | wc -l)\necho "Hay $TOTAL"\n', 'sh');
    expect(de(r.lineas, 'orden')[0]).toMatchObject({
      nota: 'listar',
      texto: 'ls /var/log | wc -l',
    });
    expect(de(r.lineas, 'salida')[0]!.texto).toBe('Hay ⟨$TOTAL⟩');
    expect(de(r.lineas, 'asignacion')[0]!.texto).toBe('TOTAL=⟨$(ls /var/log | wc -l)⟩');
  });

  it('if/elif/else/fi en una línea o en varias; [ ] y [[ ]] se deciden si se puede', () => {
    const script = [
      'MODO=b',
      'if [ "$MODO" = "a" ]; then',
      '  echo es a',
      'elif [ "$MODO" = "b" ]; then',
      '  echo es b',
      'else',
      '  echo otro',
      'fi',
      'if [[ $MODO == b* ]]; then echo empieza por b; fi',
      'if [ -f /etc/passwd ]; then echo quizas; fi',
      'if [ 5 -gt 3 ] && [ -z "$NADA" ]; then echo cuentas; fi',
    ].join('\n');
    const r = sim(script, 'sh');
    expect(salidas(script, 'sh')).toEqual(['es b', 'empieza por b', 'quizas', 'cuentas']);
    expect(de(r.lineas, 'bloque').map((l) => [l.bloque, l.cumple])).toEqual([
      ['si', false],
      ['sinoSi', true],
      ['siNo', false],
      ['si', true],
      ['si', null],
      ['si', true],
    ]);
  });

  it('for, while, case y funciones se narran; el cuerpo de una función no se ejecuta al definirla', () => {
    const script = [
      'respaldar() {',
      '  rm -rf /tmp/viejo',
      '}',
      'for f in *.log; do',
      '  echo "Archivo $f"',
      'done',
      'while read -r linea; do echo "$linea"; done < lista.txt',
      'case "$1" in',
      '  inicio) echo arrancando ;;',
      '  parar|stop)',
      '    echo parando',
      '    ;;',
      '  *) echo uso ;;',
      'esac',
      'respaldar',
    ].join('\n');
    const r = sim(script, 'sh', ['inicio']);
    expect(de(r.lineas, 'bloque').map((l) => l.bloque)).toEqual([
      'funcion',
      'para',
      'mientras',
      'segun',
      'opcion',
      'opcion',
      'opcion',
      'llamada',
    ]);
    const rm = de(r.lineas, 'orden').find((l) => l.nota === 'borrar')!;
    expect(rm).toMatchObject({ omitida: true, riesgo: 'borradoRecursivo' });
    expect(de(r.lineas, 'salida').find((l) => l.texto.startsWith('Archivo'))!.texto).toBe(
      'Archivo ⟨$f⟩',
    );
    expect(de(r.lineas, 'bloque').at(-1)).toMatchObject({
      bloque: 'llamada',
      destino: 'respaldar',
    });
  });

  it('cat <<EOF muestra el texto (o lo escribe en un archivo); read pide un dato', () => {
    const script = [
      'NOMBRE=Ana',
      'cat <<EOF',
      'Hola $NOMBRE',
      'EOF',
      "cat > /tmp/nota.txt <<'FIN'",
      'literal $NOMBRE',
      'FIN',
      'read -p "¿Seguir? " RESP',
      'echo "[$RESP]"',
    ].join('\n');
    const r = sim(script, 'sh');
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['Hola Ana', '[]']);
    expect(de(r.lineas, 'archivo')[0]).toMatchObject({
      texto: 'literal $NOMBRE',
      destino: '/tmp/nota.txt',
    });
    expect(de(r.lineas, 'lectura')[0]).toMatchObject({ texto: '¿Seguir? ', destino: 'RESP' });
  });

  it('>&2 va a errores, >/dev/null calla, || es «si falla»', () => {
    const r = sim(
      'echo "aviso" >&2\necho "nada" >/dev/null\nmkdir -p /tmp/x || exit 1\necho "sigue"\n',
      'sh',
    );
    expect(de(r.lineas, 'error')[0]!.texto).toBe('aviso');
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['sigue']);
    expect(de(r.lineas, 'fin')[0]).toMatchObject({ codigo: 1, condicional: true });
    expect(r.codigoSalida).toBe(0);
  });

  it('pg_dump, tar, curl, crontab, sleep y sudo llevan su nota', () => {
    const r = sim(
      'pg_dump -U postgres app > app.sql\ntar -czf a.tgz /a\ncurl -fsS https://x\ncrontab -l\nsleep 5\nsudo systemctl restart nginx\n',
      'sh',
    );
    expect(de(r.lineas, 'orden').map((l) => l.nota)).toEqual([
      'copiaPostgres',
      'comprimir',
      'red',
      'programar',
      'espera',
      'admin',
    ]);
    expect(de(r.lineas, 'orden').at(-1)!.riesgo).toBe('administrador');
  });

  it('exit con código; shift mueve los argumentos; la barra invertida une líneas', () => {
    const r = sim('echo "$1"\nshift\necho "$1"\necho una \\\n  dos\nexit 4\necho no\n', 'sh', [
      'a',
      'b',
    ]);
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['a', 'b', 'una dos']);
    expect(r.codigoSalida).toBe(4);
  });
});

describe('simulador: topes y plantillas', () => {
  it('siempre termina y respeta los topes de entrada y de salida', () => {
    const largo = Array.from(
      { length: LIMITES_SIMULACION.lineasEntrada + 50 },
      (_, i) => `echo ${i}`,
    ).join('\n');
    const r = sim(largo, 'sh');
    expect(r.truncado).toBe(true);
    expect(r.lineas.length).toBeLessThanOrEqual(LIMITES_SIMULACION.lineasSalida);
    // Un bucle con goto hacia atrás no se repite.
    const bucle = sim('@echo off\n:otra\necho vuelta\ngoto otra\n', 'bat');
    expect(de(bucle.lineas, 'salida')).toHaveLength(1);
    // Una línea gigante se ignora sin colgarse.
    const gigante = sim(`echo ${'a'.repeat(LIMITES_SIMULACION.largoLinea + 10)}\necho fin`, 'sh');
    expect(de(gigante.lineas, 'salida').map((l) => l.texto)).toEqual(['fin']);
  });

  it('no se cuelga con entradas raras (comillas sin cerrar, llaves sueltas, nada)', () => {
    for (const tipo of ['bat', 'ps1', 'sh'] as const) {
      for (const t of [
        '',
        '"',
        "'",
        '{',
        '}',
        ')',
        '(',
        'if',
        'if (',
        '$(',
        '`',
        '%',
        '!x!',
        '))',
      ]) {
        const r = sim(t, tipo);
        expect(r.lineas[0]!.clase).toBe('inicio');
      }
    }
  });

  it('todas las plantillas de la app se simulan en todos sus tipos, sin errores ni cortes', () => {
    for (const id of PLANTILLAS_SCRIPT) {
      for (const sistema of DEFINICIONES_PLANTILLA[id].sistemas as readonly SistemaScript[]) {
        for (const tipo of TIPOS_DEL_SISTEMA[sistema]) {
          const g = generarPlantilla({ plantilla: id, sistema, tipo, idioma: 'es' });
          expect(g.ok, `${id} ${sistema} ${tipo}`).toBe(true);
          if (!g.ok) continue;
          const r = simularScript(g.script.contenido, tipo, { sistema, ahora: AHORA });
          expect(r.truncado, `${id} ${tipo}`).toBe(false);
          expect(r.lineas.length, `${id} ${tipo}`).toBeGreaterThan(2);
          // Ninguna plantilla se corta con un error de la simulación (etiqueta que no existe…).
          expect(
            r.lineas.filter((l) => l.clase === 'error' && l.bloque === 'ir'),
            `${id} ${sistema} ${tipo}`,
          ).toEqual([]);
          // Las órdenes que no reconoce tampoco se cuelan como texto en pantalla.
          expect(r.resumen.ordenes + r.resumen.salidas, `${id} ${tipo}`).toBeGreaterThan(0);
        }
      }
    }
  });

  it('la copia diaria de MySQL en .bat cuenta el mysqldump con su nota', () => {
    const g = generarPlantilla({
      plantilla: 'copiaBd',
      sistema: 'windows',
      tipo: 'bat',
      idioma: 'es',
    });
    if (!g.ok) throw new Error('plantilla');
    const r = simularScript(g.script.contenido, 'bat', { ahora: AHORA });
    expect(r.lineas.some((l) => l.clase === 'orden' && l.nota === 'copiaMysql')).toBe(true);
  });
});

describe('simulador: utilidades', () => {
  it('partirArgumentos respeta comillas y los topes', () => {
    expect(partirArgumentos('uno "dos tres" \'cuatro\' ""')).toEqual([
      'uno',
      'dos tres',
      'cuatro',
      '',
    ]);
    expect(partirArgumentos('a b c d e f g h i j k')).toHaveLength(LIMITES_SIMULACION.argumentos);
    expect(partirArgumentos(`x${'y'.repeat(500)}`)[0]!.length).toBe(
      LIMITES_SIMULACION.largoArgumento,
    );
    expect(partirArgumentos('a\u0000b')).toEqual(['ab']);
  });

  it('calcularEntero: cuentas seguras, sin eval', () => {
    const vars: Record<string, string> = { X: '4', Y: '' };
    const buscar = (n: string) => vars[n];
    expect(calcularEntero('(1 + 2) * X - 3 % 2', buscar)).toBe(11);
    expect(calcularEntero('$X / 3', buscar)).toBe(1);
    expect(calcularEntero('Y + 1', buscar)).toBe(1);
    expect(calcularEntero('1 / 0', buscar)).toBeNull();
    expect(calcularEntero('1 +', buscar)).toBeNull();
    expect(calcularEntero('process.exit()', buscar)).toBeNull();
    expect(calcularEntero('1'.repeat(400), buscar)).toBeNull();
  });

  it('notaDeOrden reconoce la orden aunque lleve ruta o .exe', () => {
    expect(notaDeOrden('"C:\\Program Files\\MySQL\\bin\\mysqldump.exe" -u root')).toBe(
      'copiaMysql',
    );
    expect(notaDeOrden('/usr/bin/rsync -a a b')).toBe('copiar');
    expect(notaDeOrden('Remove-Item x')).toBe('borrar');
    expect(notaDeOrden('algo-raro')).toBe('generica');
    expect(notaDeOrden('')).toBe('generica');
  });
});

describe('simulador: modo interactivo (se detiene a esperar cada dato)', () => {
  const inter = (
    texto: string,
    tipo: Parameters<typeof simularScript>[1],
    respuestas: string[] = [],
  ) =>
    simularScript(texto, tipo, {
      ahora: AHORA,
      nombreArchivo: `prueba.${tipo}`,
      interactivo: true,
      respuestas,
    });

  it('sin modo interactivo, la lectura no detiene nada (como siempre)', () => {
    const r = sim('set /p RESP=¿Seguir? \necho hecho\n', 'bat');
    expect(r.esperando).toBeNull();
    expect(salidas('set /p RESP=¿Seguir? \necho hecho\n', 'bat')).toEqual(['hecho']);
  });

  it('cmd: set /p detiene la simulación hasta que llega la respuesta', () => {
    const r = inter('@echo off\nset /p NOMBRE=¿Cómo te llamas? \necho Hola %NOMBRE%\n', 'bat');
    expect(r.esperando).toMatchObject({
      clase: 'lectura',
      indice: 0,
      pregunta: '¿Cómo te llamas? ',
      destino: 'NOMBRE',
    });
    // Se detiene: todavía no muestra el saludo.
    expect(de(r.lineas, 'salida')).toHaveLength(0);
    const prompt = de(r.lineas, 'lectura')[0];
    expect(prompt?.esperando).toBe(true);
  });

  it('cmd: con la respuesta, sigue y sustituye la variable', () => {
    const r = inter('@echo off\nset /p NOMBRE=¿Cómo te llamas? \necho Hola %NOMBRE%\n', 'bat', [
      'Ada',
    ]);
    expect(r.esperando).toBeNull();
    expect(de(r.lineas, 'lectura')[0]).toMatchObject({ respuesta: 'Ada' });
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['Hola Ada']);
  });

  it('PowerShell: Read-Host encadenado espera un dato tras otro', () => {
    const guion = '$a = Read-Host "Primero"\n$b = Read-Host "Segundo"\nWrite-Host "$a y $b"\n';
    const uno = inter(guion, 'ps1', []);
    expect(uno.esperando).toMatchObject({ indice: 0, pregunta: 'Primero' });

    const dos = inter(guion, 'ps1', ['uno']);
    expect(dos.esperando).toMatchObject({ indice: 1, pregunta: 'Segundo' });

    const tres = inter(guion, 'ps1', ['uno', 'dos']);
    expect(tres.esperando).toBeNull();
    expect(de(tres.lineas, 'salida').map((l) => l.texto)).toEqual(['uno y dos']);
  });

  it('bash: read -p se detiene y después reparte el dato', () => {
    const guion = 'read -p "Nombre y apellido: " nom ape\necho "$nom / $ape"\n';
    const cero = inter(guion, 'command', []);
    expect(cero.esperando).toMatchObject({ clase: 'lectura', destino: 'nom ape' });
    expect(de(cero.lineas, 'salida')).toHaveLength(0);

    const lleno = inter(guion, 'command', ['Ada Lovelace']);
    expect(lleno.esperando).toBeNull();
    expect(de(lleno.lineas, 'salida').map((l) => l.texto)).toEqual(['Ada / Lovelace']);
  });

  it('pause también detiene y consume una respuesta (vacía basta)', () => {
    const guion = '@echo off\necho Antes\npause\necho Después\n';
    const parada = inter(guion, 'bat', []);
    expect(parada.esperando).toMatchObject({ clase: 'pausa', indice: 0 });
    expect(de(parada.lineas, 'salida').map((l) => l.texto)).toEqual(['Antes']);

    const seguida = inter(guion, 'bat', ['']);
    expect(seguida.esperando).toBeNull();
    expect(de(seguida.lineas, 'salida').map((l) => l.texto)).toEqual(['Antes', 'Después']);
  });

  it('una lectura dentro de una rama que no se cumple no detiene nada', () => {
    // La condición 1==2 es falsa y se sabe sin ejecutar: la lectura queda omitida.
    const guion =
      'if "1"=="2" (\n  set /p X=Dame algo \n) else (\n  echo rama buena\n)\necho fin\n';
    const r = inter(guion, 'bat', []);
    expect(r.esperando).toBeNull();
    expect(de(r.lineas, 'salida').map((l) => l.texto)).toEqual(['rama buena', 'fin']);
  });

  it('sigue sin ejecutar nada: una orden delicada se cuenta, no se corre', () => {
    const guion = 'set /p OK=¿Borrar? \ndel /f /q C:\\datos\\*\n';
    const r = inter(guion, 'bat', ['s']);
    expect(r.esperando).toBeNull();
    const orden = de(r.lineas, 'orden').find((l) => l.nota === 'borrar');
    expect(orden).toBeTruthy();
    expect(orden?.riesgo).toBeTruthy();
  });
});
