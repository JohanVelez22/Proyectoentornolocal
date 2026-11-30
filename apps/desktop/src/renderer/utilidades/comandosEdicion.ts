/**
 * Lo que el cambio de Windows Home a Pro ejecuta con permisos de administrador, tal cual se
 * enseña en el diálogo de confirmación. La fuente de verdad es `pasosHomeAPro()` del núcleo (una
 * prueba comprueba que ambas listas coinciden). Es solo texto para mostrar: la ventana no ejecuta
 * nada ni manda estos comandos; el núcleo corre los suyos.
 */
export const COMANDOS_HOME_A_PRO: readonly string[] = [
  'sc.exe config LicenseManager start= auto',
  'net.exe start LicenseManager',
  'sc.exe config wuauserv start= auto',
  'net.exe start wuauserv',
  'changepk.exe /productkey VK7JG-NPHTM-C97JM-9MPGT-3V66T',
];

/**
 * El comando que `wsl.exe` recibe al instalar, tal cual se enseña en el diálogo (`null`: solo el
 * motor). La fuente de verdad es `pasosInstalarWsl()` del núcleo (una prueba comprueba que coinciden).
 */
export const comandoInstalarWsl = (distro: string | null): string =>
  distro === null
    ? 'wsl.exe --install --no-distribution'
    : `wsl.exe --install -d ${distro} --no-launch`;
