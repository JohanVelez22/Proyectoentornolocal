# El ejecutor de CI de Windows trabaja como administrador y así algunas cosas no son como en un
# equipo normal: PostgreSQL se niega a arrancar, y lo que se crea es del grupo Administradores (la
# app no guarda entonces su token). Esto corre una orden con el nivel de un usuario corriente
# (`runas /trustlevel`), espera a que termine, muestra lo que escribió y sale con su código.
#
#   ./scripts/ci-sin-admin.ps1 -Nombre pg -Carpeta packages/core -Orden 'npx vitest run …'
param(
  [Parameter(Mandatory)] [string] $Nombre,
  [Parameter(Mandatory)] [string] $Orden,
  [string] $Carpeta = '.',
  [int] $Minutos = 20
)
$ErrorActionPreference = 'Stop'
if ($env:GITHUB_ACTIONS -ne 'true') { throw 'Solo corre en el CI de Windows.' }

$donde = (Resolve-Path $Carpeta).Path
$registro = Join-Path $env:RUNNER_TEMP "$Nombre.log"
$fin = Join-Path $env:RUNNER_TEMP "$Nombre.fin"
$guion = Join-Path $env:RUNNER_TEMP "$Nombre.cmd"

# Sin el grupo de administradores, el usuario necesita permiso propio sobre estas carpetas.
foreach ($c in $env:GITHUB_WORKSPACE, $env:WOLFCORE_PRUEBA_BIN, $env:RUNNER_TEMP) {
  if ($c) { icacls $c /grant "${env:USERNAME}:(OI)(CI)F" /Q | Out-Null }
}

$variables = 'PATH', 'CI', 'GITHUB_ACTIONS', 'RUNNER_TEMP', 'WOLFCORE_PRUEBA_BIN',
  'WOLFCORE_PRUEBA_BIN_DESECHABLE'
$entorno = foreach ($v in $variables) {
  $valor = [Environment]::GetEnvironmentVariable($v)
  if ($valor) { "set `"$v=$valor`"" }
}
@(
  '@echo off'
  "cd /d `"$donde`""
  $entorno
  "call $Orden > `"$registro`" 2>&1"
  "> `"$fin.tmp`" echo %errorlevel%"
  "move /y `"$fin.tmp`" `"$fin`" > nul"
) | Set-Content -Path $guion -Encoding ascii

runas /trustlevel:0x20000 "cmd.exe /c $guion"
$limite = (Get-Date).AddMinutes($Minutos)
while (-not (Test-Path $fin) -and (Get-Date) -lt $limite) { Start-Sleep -Seconds 3 }
if (Test-Path $registro) { Get-Content $registro -Encoding utf8 }
if (-not (Test-Path $fin)) { throw "«$Nombre» no terminó en $Minutos minutos." }
exit [int](Get-Content $fin).Trim()
