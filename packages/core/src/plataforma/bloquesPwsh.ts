/**
 * Cuerpo de los bloques que «Personalizar terminal» y «Utilidades de terminal» escriben en el
 * perfil de PowerShell (`$PROFILE`). Viven en `plataforma/` porque son texto propio de PowerShell.
 *
 * Todos son ASCII, constantes (sin nada del usuario) y se protegen: si el módulo o el programa no
 * está, el bloque no hace nada (una terminal nunca se llena de errores por una pieza que falta).
 */
export type IntegracionPwsh =
  | 'ps-autocompletado'
  | 'ps-historial'
  | 'ps-iconos'
  | 'ps-git'
  | 'ps-predictor'
  | 'iconos-ls'
  | 'fzf'
  | 'zoxide';

export const BLOQUES_PWSH: Record<IntegracionPwsh, readonly string[]> = {
  // Predicciones en lista (PSReadLine 2.2+; el origen con plugins pide PowerShell 7.2+) y Tab con menú.
  'ps-autocompletado': [
    '$wolfPsrl = Get-Module -ListAvailable -Name PSReadLine | Sort-Object Version -Descending | Select-Object -First 1',
    "if ($wolfPsrl -and $wolfPsrl.Version -ge [version]'2.2.0') {",
    '  Import-Module PSReadLine -MinimumVersion 2.2.0',
    "  $wolfFuente = if ($PSVersionTable.PSVersion -ge [version]'7.2') { 'HistoryAndPlugin' } else { 'History' }",
    '  Set-PSReadLineOption -PredictionSource $wolfFuente -PredictionViewStyle ListView',
    '  Set-PSReadLineKeyHandler -Key Tab -Function MenuComplete',
    '}',
  ],
  // Historial persistente sin duplicados y búsqueda con las flechas por lo ya escrito.
  'ps-historial': [
    'if (Get-Command Set-PSReadLineOption -ErrorAction SilentlyContinue) {',
    '  Set-PSReadLineOption -HistoryNoDuplicates -HistorySearchCursorMovesToEnd -MaximumHistoryCount 20000 -HistorySaveStyle SaveIncrementally',
    '  Set-PSReadLineKeyHandler -Key UpArrow -Function HistorySearchBackward',
    '  Set-PSReadLineKeyHandler -Key DownArrow -Function HistorySearchForward',
    '}',
  ],
  'ps-iconos': [
    'if (Get-Module -ListAvailable -Name Terminal-Icons) {',
    '  Import-Module Terminal-Icons',
    '}',
  ],
  // Estado de Git y Tab de git (si hay Oh My Posh, su prompt sigue mandando).
  'ps-git': ['if (Get-Module -ListAvailable -Name posh-git) {', '  Import-Module posh-git', '}'],
  // Predicciones del autocompletado en la lista de PSReadLine (PowerShell 7.2 o posterior).
  'ps-predictor': [
    "if ($PSVersionTable.PSVersion -ge [version]'7.2' -and (Get-Module -ListAvailable -Name CompletionPredictor)) {",
    '  Import-Module CompletionPredictor',
    '  if (Get-Command Set-PSReadLineOption -ErrorAction SilentlyContinue) {',
    '    Set-PSReadLineOption -PredictionSource HistoryAndPlugin',
    '  }',
    '}',
  ],
  // eza con iconos en ll y lt (ls sigue siendo el de PowerShell: Terminal-Icons ya le pone iconos).
  'iconos-ls': [
    'if (Get-Command eza -CommandType Application -ErrorAction SilentlyContinue) {',
    '  function ll { eza -l --icons=auto --git --group-directories-first @args }',
    '  function lt { eza --tree --level=2 --icons=auto @args }',
    '}',
  ],
  // Ctrl+T (archivos) y Ctrl+R (historial) con fzf, por el módulo PSFzf.
  fzf: [
    'if ((Get-Command fzf -CommandType Application -ErrorAction SilentlyContinue) -and (Get-Module -ListAvailable -Name PSFzf)) {',
    '  Import-Module PSFzf',
    "  Set-PsFzfOption -PSReadlineChordProvider 'Ctrl+t' -PSReadlineChordReverseHistory 'Ctrl+r'",
    '}',
  ],
  zoxide: [
    'if (Get-Command zoxide -CommandType Application -ErrorAction SilentlyContinue) {',
    '  Invoke-Expression (& { (zoxide init powershell | Out-String) })',
    '}',
  ],
};

/** Página oficial de PSReadLine (del equipo de PowerShell). */
export const WEB_PSREADLINE = 'https://github.com/PowerShell/PSReadLine';

/** Página oficial de CompletionPredictor (del equipo de PowerShell). */
export const WEB_COMPLETION_PREDICTOR = 'https://github.com/PowerShell/CompletionPredictor';

export const esIntegracionPwsh = (x: string): x is IntegracionPwsh =>
  Object.hasOwn(BLOQUES_PWSH, x);
