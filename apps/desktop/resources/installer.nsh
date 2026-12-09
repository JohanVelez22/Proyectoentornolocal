; Nitidez del instalador y del desinstalador en pantallas con escala (125 %, 150 %, 200 %…).
; Sin esto, el manifiesto de NSIS no declara reconocimiento de DPI y Windows dibuja el asistente a
; 96 ppp y lo estira: texto e iconos borrosos. NSIS 3.04 (el de electron-builder) admite las dos
; directivas; `ManifestDPIAwareness` (Windows 10 1607+) pide PerMonitorV2 y, si no, System, y los
; Windows anteriores leen `ManifestDPIAware`. electron-builder incluye este archivo (`nsis.include`).
ManifestDPIAware true
ManifestDPIAwareness "PerMonitorV2,System"

; Iconos al día tras instalar o actualizar. Windows guarda en caché los iconos de los .exe por ruta; si
; en la misma ruta hubo antes otra versión o instalación con otro icono (p. ej. el átomo de Electron),
; la barra de tareas y los accesos pueden seguir mostrando el viejo aunque el .exe y el acceso directo
; ya lleven el lobo. SHChangeNotify con SHCNE_ASSOCCHANGED (0x08000000) avisa al Explorador de que los
; iconos cambiaron y lo obliga a releerlos; no toca la caché a mano ni reinicia nada.
; electron-builder ejecuta `customInstall` al final de la sección de instalación.
!macro customInstall
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
!macroend
