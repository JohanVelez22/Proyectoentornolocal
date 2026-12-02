; Nitidez del instalador y del desinstalador en pantallas con escala (125 %, 150 %, 200 %…).
; Sin esto, el manifiesto de NSIS no declara reconocimiento de DPI y Windows dibuja el asistente a
; 96 ppp y lo estira: texto e iconos borrosos. NSIS 3.04 (el de electron-builder) admite las dos
; directivas; `ManifestDPIAwareness` (Windows 10 1607+) pide PerMonitorV2 y, si no, System, y los
; Windows anteriores leen `ManifestDPIAware`. electron-builder incluye este archivo (`nsis.include`).
ManifestDPIAware true
ManifestDPIAwareness "PerMonitorV2,System"
