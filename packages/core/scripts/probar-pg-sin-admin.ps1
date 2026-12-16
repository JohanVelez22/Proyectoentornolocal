# PostgreSQL se niega a arrancar con permisos de administrador, y el ejecutor de CI los tiene: estas
# pruebas corren con el nivel de un usuario corriente (`runas /trustlevel`), como en un equipo normal.
$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true') { throw 'Solo corre en el CI de Windows.' }

$core = Split-Path $PSScriptRoot -Parent
$registro = Join-Path $env:RUNNER_TEMP 'pg.log'
$fin = Join-Path $env:RUNNER_TEMP 'pg.fin'
$guion = Join-Path $env:RUNNER_TEMP 'pg.cmd'

# Sin el grupo de administradores, el usuario necesita permiso propio sobre estas carpetas.
foreach ($carpeta in $env:GITHUB_WORKSPACE, $env:WOLFCORE_PRUEBA_BIN, $env:RUNNER_TEMP) {
  icacls $carpeta /grant "${env:USERNAME}:(OI)(CI)F" /Q | Out-Null
}

@"
@echo off
cd /d "$core"
set "PATH=$env:PATH"
set "WOLFCORE_PRUEBA_BIN=$env:WOLFCORE_PRUEBA_BIN"
set "WOLFCORE_PRUEBA_BIN_DESECHABLE=1"
call npx vitest run bd-servidores-reales nueva-rama-real -t PostgreSQL > "$registro" 2>&1
> "$fin.tmp" echo %errorlevel%
move /y "$fin.tmp" "$fin" > nul
"@ | Set-Content -Path $guion -Encoding ascii

runas /trustlevel:0x20000 "cmd.exe /c $guion"
$limite = (Get-Date).AddMinutes(20)
while (-not (Test-Path $fin) -and (Get-Date) -lt $limite) { Start-Sleep -Seconds 3 }
if (Test-Path $registro) { Get-Content $registro }
if (-not (Test-Path $fin)) { throw 'Las pruebas de PostgreSQL no terminaron a tiempo.' }
exit [int](Get-Content $fin).Trim()
