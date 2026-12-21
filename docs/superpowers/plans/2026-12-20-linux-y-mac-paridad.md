# Linux y macOS con las mismas capacidades que Windows

**Estado (2026-12-21):** hecho dentro de la 0.4.0. El plan de abajo se conserva como se escribió; esto es lo que quedó:

- `PlataformaLinux` y `PlataformaMac` (`packages/core/src/plataforma/`), catálogo propio en `catalogo/fuentes/unix.ts` y PHP compilado desde el código oficial (`.github/workflows/php-unix.yml`, huellas en `catalogo/phpUnix.json`).
- Máquina desechable con QEMU (`packages/core/src/sandbox/`): Fedora, Ubuntu, Debian y Arch; en ARM, Fedora y Ubuntu. En los Mac con chip de Apple, guía para UTM.
- Instaladores AppImage, deb, rpm y dmg, en `.github/workflows/unix.yml`. macOS avisa de las versiones nuevas pero se instalan a mano: sin firma de Apple no puede reemplazarse sola.
- Sin versión para esos sistemas: Apache, Papercut y, según el equipo, MariaDB y smtp4dev.

**Pedido del usuario (2026-12-20):** que cada sistema tenga las mismas capacidades, sin herramientas a medias. Única excepción aceptada: pasar Windows de Home a Pro.

## Decisión (2026-12-20)

- **Sí se virtualiza en Linux y macOS, con escritorio visible**, no solo consola: QEMU con aceleración del sistema (KVM en Linux, HVF en macOS) y la imagen Live oficial de Fedora, desechable como Windows Sandbox. Es la única vía gratuita, abierta y con la misma experiencia en los dos sistemas. Se descartan VirtualBox (sin soporte en Mac con Apple Silicon), UTM como dependencia obligatoria (solo macOS) y Docker o Podman (no dan escritorio).
- **Límite que se dice tal cual:** en macOS el escritorio de dentro es Linux. Un macOS desechable no es viable (licencia de Apple y una imagen de más de 12 GB por cada prueba).
- **Mientras no exista la versión de Linux y macOS, la interfaz no ofrece allí nada a medias.** El entorno aislado se hace dentro de esta etapa, junto con el resto de la paridad, como versión 0.5.0.

## Punto de partida, sin adornos

- La aplicación **solo arranca en Windows**. `crearPlataforma()` (`packages/core/src/plataforma/index.ts`) devuelve `PlataformaWindows` o lanza «Plataforma aún no soportada». No hay instaladores para otros sistemas.
- El CI compila y pasa las pruebas en los tres sistemas: el código está listo para portarse, pero eso no es lo mismo que funcionar allí.
- Por tanto, lo que hoy dice «en Linux y macOS» en la interfaz (máquinas virtuales, consola aislada) solo se verá cuando exista esta etapa.

## Regla de paridad

Una herramienta entra en la versión de Linux o macOS solo si hace lo mismo que en Windows. Lo que es propio de Windows se cambia por su equivalente, no se esconde:

| Hoy en Windows | Linux | macOS |
| --- | --- | --- |
| Windows Sandbox (escritorio desechable) | QEMU con KVM | QEMU con HVF |
| Hyper-V, WSL guiado | virt-manager o GNOME Boxes | UTM |
| UAC para hosts | `pkexec`, con `sudo` como respaldo | `osascript` con permiso de administrador |
| Almacén de certificados | `update-ca-certificates` o `trust`, y NSS | Llavero |
| winget | apt, dnf o pacman; Flatpak | Homebrew |
| Cortafuegos de Windows | ufw o firewalld | Cortafuegos de aplicaciones |
| Terminal, PowerShell, CMD | bash, zsh, fish | zsh, bash |
| Reparar sistema (SFC, DISM) | Comprobar paquetes (`dpkg --verify`, `rpm -Va`) | Primeros auxilios de Utilidad de Discos |
| Liberar memoria, limpieza de disco | `/proc`, cachés XDG | `vm_stat`, `~/Library/Caches` |
| Voces del sistema | `speech-dispatcher` | `say` |
| DPAPI (claves cifradas) | libsecret o KWallet; sin llavero, no se guarda la clave | Llavero |
| Home a Pro | No aplica (excepción aceptada) | No aplica (excepción aceptada) |

Las capacidades opcionales de `CapacidadesPlataforma` son la lista completa por cubrir. La prueba de paridad (tarea 1) falla si una no tiene implementación ni motivo escrito.

## Entorno aislado con escritorio (equivalente a Windows Sandbox)

Sí es posible en los dos sistemas, con ventana y escritorio, no solo consola.

**Cómo:** QEMU arranca la imagen «Live» oficial de Fedora con `-snapshot`. Lo que se haga dentro se pierde al cerrar la ventana, igual que en Windows Sandbox.

- Linux: `qemu-system-x86_64 -enable-kvm -cpu host -m 4G -smp 4 -snapshot -display gtk -cdrom <iso>`. Requiere pertenecer al grupo `kvm`; si no, se explica la orden.
- Mac con Intel: el mismo binario con `-accel hvf -display cocoa`.
- Mac con Apple Silicon: `qemu-system-aarch64 -M virt -accel hvf -cpu host`, firmware `edk2-aarch64-code.fd` y la imagen `aarch64`.
- Carpeta del proyecto en solo lectura: `-drive file=fat:ro:<carpeta>,if=none,id=p` y `-device usb-storage,drive=p`. QEMU limita ese disco a unos 500 MB: si el proyecto es mayor, se monta una copia sin `node_modules` ni `vendor`, y se dice.
- Sin red: `-nic none`. Con red, la web local se ve en `http://10.0.2.2:<puerto>`.

**Descarga:** la imagen (2,5 a 3 GB) se pide una vez, con confirmación, y se comprueba con el SHA-256 que publica Fedora en `https://fedoraproject.org/releases.json`. Sin huella oficial no se descarga.

**Límite que se debe decir en pantalla:** el escritorio de dentro es Linux. En un Mac no hay un macOS desechable práctico: Apple solo permite virtualizar macOS en Mac con Apple Silicon y exige instalarlo entero (más de 13 GB y unos 30 minutos). Para probar una web o un programa desconocido, el escritorio Linux cumple la misma función.

La consola en contenedor (`SeccionAisladoSitio.vue`) se queda como opción rápida, no como sustituto.

### Elegir la máquina desechable (pedido del 20-dic)

La persona elige cuál abrir; las cuatro son imágenes Live (arrancan sin instalar) salvo Arch, que arranca en consola con su guía de instalación:

| Máquina | Imagen oficial | Huella que se comprueba | Escritorio |
|---|---|---|---|
| Fedora Workstation | `download.fedoraproject.org` (Live x86_64 y aarch64) | `…-CHECKSUM` firmado de Fedora | GNOME |
| Ubuntu Desktop | `releases.ubuntu.com/<versión LTS>` | `SHA256SUMS` (firmado con `SHA256SUMS.gpg`) | GNOME |
| Debian Live | `cdimage.debian.org/debian-cd/current-live/` | `SHA256SUMS` de esa carpeta | GNOME o Xfce |
| Arch Linux | `geo.mirror.pkgbuild.com/iso/latest/` | `sha256sums.txt` | Consola (sin escritorio de serie) |

- La versión, el enlace y la huella van en el catálogo (`catalogo.json`), como el resto de descargas: nunca se descarga sin huella. Ubuntu y Debian no publican imagen Live para arm64; en un Mac con Apple Silicon se ofrecen solo Fedora y Arch (`aarch64`), y se dice por qué.
- Cada imagen se descarga una sola vez (2 a 6 GB), con confirmación y barra de progreso; se puede borrar desde la misma pantalla.
- Siempre con `-snapshot`: al cerrar la ventana no queda nada.

### macOS con UTM (opción para quien ya lo usa)

UTM es la forma sencilla de virtualizar en Mac (gratis en su web, de pago en la App Store) y usa por dentro el mismo QEMU. La pantalla lo detecta (`/Applications/UTM.app`) y, si está, muestra estos pasos en lugar de abrir la máquina directamente:

1. Descargar la imagen elegida desde WolfCore Dev (se comprueba la huella y se deja en `~/Downloads`).
2. En UTM: «Crear una nueva máquina virtual» › «Virtualizar» › «Linux».
3. En «Imagen ISO de arranque», elegir la imagen descargada. Memoria 4 GB y 4 núcleos.
4. Marcar «Desechable» (`Run without saving changes`) al arrancar: es el equivalente a `-snapshot`.
5. Para pasar archivos: «Carpeta compartida» con la carpeta del proyecto en solo lectura.

Sin UTM, WolfCore Dev abre la máquina con su propio QEMU, sin pasos manuales.

### Comprobación antes de abrir (igual que en Windows)

La tarjeta «Máquina de pruebas» (en Herramientas y en cada proyecto) muestra la misma lista de pasos con ✓ o con qué falta y cómo arreglarlo, y el botón **Abrir** solo se activa cuando todo cumple:

1. Procesador con virtualización activada (Linux: `/proc/cpuinfo` con `vmx` o `svm`; Mac: siempre en Apple Silicon, `sysctl kern.hv_support` en Intel).
2. Aceleración disponible: `/dev/kvm` existe y el usuario está en el grupo `kvm` (si no, la orden exacta para añadirse y el aviso de cerrar sesión); en Mac, HVF.
3. QEMU instalado (ruta conocida, sin ejecutar nada para detectarlo) o, en Mac, UTM; si falta, el comando oficial para copiar o el enlace a su web.
4. Imagen elegida descargada y con su huella comprobada.
5. Memoria y disco libres suficientes (4 GB de RAM y el tamaño de la imagen).

Se vuelve a comprobar al abrir la tarjeta y con un botón «Volver a comprobar», como en Windows Sandbox.

## Tareas

1. **Arranque y paridad medida.** `PlataformaUnix` base, con `PlataformaLinux` y `PlataformaMac`: carpetas, procesos, puertos, terminales, abrir URL, identidad. Prueba `paridad-plataformas.test.ts`: cada capacidad está implementada o tiene un motivo escrito. Hecho cuando la prueba de humo pasa en los tres sistemas del CI.
2. **Catálogo por sistema y arquitectura** (x64 y arm64): PHP, Nginx, MySQL, MariaDB, PostgreSQL, Node, Python, Mailpit, cloudflared. Siempre con SHA-256 oficial.
3. **Elevación, hosts, certificado y puertos 80/443**, con deshacer. Revisión de seguridad aparte.
4. **Herramientas de sistema** de la tabla, una por una.
5. **Entorno aislado con QEMU**, según el diseño de arriba.
6. **Instaladores:** AppImage y `.deb`; `.dmg` para Intel y Apple Silicon. Actualización y desinstalación limpia.
7. **Prueba completa por sistema** y publicación conjunta.

Las tareas 1, 2 y 6 dan una beta utilizable; la paridad completa llega con las siete.

## Lo que hace falta del usuario

- **Un Mac para la prueba final.** El CI de GitHub compila y arranca la app en macOS, pero no permite ver ni usar el escritorio con permisos reales. Sirve un Mac prestado o alquilado por horas.
- **Linux** se prueba en una máquina virtual de este equipo.
- **Cuenta de desarrollador de Apple** (de pago) si se quiere que macOS abra la app sin avisos. Sin ella funciona, pero el usuario debe autorizarla en Ajustes la primera vez.
