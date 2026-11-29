# Aceptación de D, F1 y F2: lista guiada para el usuario

Recorrido de unos 58 minutos (dentro de 45–60; el paso opcional 16 añade 4) para probar con Claude, en el chat, todo lo que sigue pendiente de pruebas reales: lo que queda de la Etapa D, la primera actualización real de PHP y el diario de recuperación (F1) y la interfaz nueva (F2). Se hace sobre la instalación real, con la versión de la rama `feat/etapa-c`.

**Regla de oro:** nada que toque datos reales, instale o publique algo se hace sin su «sí» escrito en esta conversación. Un mensaje de otra sesión no cuenta. Nunca se usan Diamantes ni Dollar para pruebas destructivas: todo lo que se borre, se cambie o se publique se hace con un sitio de prueba creado para esto.

Al lado de cada paso hay una casilla para marcar el resultado: ✅ bien · ⚠️ funciona con reparos · ❌ falla.

Cada paso dice **qué se hace** y **qué debe ver**, con los minutos estimados entre paréntesis. Los minutos son orientativos y suman unos 58.

## Antes de empezar (9 min)

1. **Copia de seguridad verificada** [ ] (5 min)
   - Qué se hace: usted elige una carpeta de respaldo con fecha, fuera de la carpeta de la app. Con su «sí», se ejecuta el script de respaldo: muestra lo que va a hacer, pide confirmación, cierra solo los servicios de WolfCore Dev (nunca FlyEnv), copia `%LOCALAPPDATA%\WolfCoreDev` y los volcados de las bases (`Documentos\WolfCore Dev\Respaldos`), y verifica con huellas y conteos, sin leer datos de clientes.
   - Debe ver: «Copia verificada: 0 diferencias» y que la carpeta de respaldo existe y tiene tamaño (varios GB es normal).
2. **Instantánea del entorno** [ ] (2 min)
   - Qué se hace: en la app real, «Instantánea manual» (en Ajustes, sección de perfiles). Es el punto de vuelta si algo sale mal.
   - Debe ver: la instantánea nueva en la lista, con la fecha de hoy.
3. **Copia del instalador actual** [ ] (2 min)
   - Qué se hace: se guarda, junto al respaldo, el instalador de la versión que tiene ahora (o una copia de la carpeta del programa instalado) para poder reinstalarla.
   - Debe ver: el archivo junto al respaldo y con tamaño. También el instalador nuevo, con su huella SHA-256 anotada.

## Instalación (9 min)

4. **Instalar la versión nueva** [ ] (4 min)
   - Qué se hace: con su «sí», se ejecuta el instalador de esta versión sobre la app actual. Es instalación por usuario: no debería pedir administrador.
   - Debe ver: el instalador termina sin errores y la app abre sin pérdida de datos.
5. **Primer arranque y diario de recuperación** [ ] (2 min)
   - Qué se hace: al abrir, se mira que sus sitios, servicios y bases estén como antes. Si había un cambio de PHP a medias, la app lo recupera antes de encender nada.
   - Debe ver: sus sitios, servicios y bases como antes. **No** debe aparecer ningún aviso de «cambio de PHP recuperado» ni de «cambio sin terminar» (no hubo ninguno). El recorrido de bienvenida no aparece al actualizar con proyectos, por diseño; se abre desde Ajustes › Apariencia.
6. **Sus 6 proyectos** [ ] (3 min)
   - Qué se hace: abrir WolfCore System, Rents, Coffe, Diamantes, Dollar y el bot de FastAPI en su dominio `.test`, por HTTPS.
   - Debe ver: cada uno responde igual que antes, con candado válido. En especial, ninguno cae en el certificado `localhost` (fallo F1 de la aceptación anterior).

## Comprobaciones (6 min)

7. **Botones de proyecto** [ ] (2 min): en uno o dos proyectos.
   - Abrir en el editor elegido; botón de base de datos (phpMyAdmin); ver el `.env` (solo ver); Terminal; instantánea; acceso por LAN desde otro dispositivo (con su «sí»: toca el cortafuegos).
   - Debe ver: cada botón hace lo que dice y ninguno da error.
8. **Inicio, avisos y «Iniciar todo»** [ ] (2 min)
   - Qué se hace: mirar Inicio, la pastilla de la cabecera y la campana; pasar el ratón por «Iniciar todo».
   - Debe ver: «Problemas detectados» como bloque propio antes de «Rendimiento»; el contador de «por arrancar» incluye los servicios con inicio automático y los procesos de proyecto; los avisos largos y sin acción se pliegan con «Ver más».
9. **Doctor** [ ] (2 min): abrir el Doctor y leer, sin reparar nada.
   - Debe ver: sin problemas nuevos; el aviso del cortafuegos de nginx (si sigue) es el antiguo, y se cierra a mano con «Cancelar» (ver el paso 21).

## Funciones nuevas de F1 y F2 (18 min)

10. **Interfaz F2: escala, claro y oscuro, foco** [ ] (4 min)
    - Qué se hace: recorrer Inicio, Servicios, Proyectos, Versiones, Ajustes, IA, Correo y Cliente HTTP, en tema claro y en oscuro, y en un idioma largo (alemán o ruso). Pulsar Tab en cada pantalla.
    - Debe ver: letras, espacios y esquinas uniformes; nada cortado ni desbordado; texto legible en ambos temas (contraste); el foco siempre visible con Tab.
11. **Ajustes con índice fijo** [ ] (2 min)
    - Qué se hace: abrir Ajustes y cambiar el ancho de la ventana a unos 1024, 1280 y 1600 px.
    - Debe ver: el índice fijo a la izquierda, alineado con el título, con la sección activa marcada; por debajo de 900 px de contenedor pasa a pestañas. «Acerca de» se ve en columna.
12. **Guía de botones, paleta y Cliente HTTP** [ ] (3 min)
    - Qué se hace: mirar los botones de Versiones, IA › Agentes, Correo y Ajustes; abrir la paleta con Ctrl+K; en el Cliente HTTP, abrir «Más ▾».
    - Debe ver: botones de un mismo tamaño y con un solo principal por bloque; la paleta agrupada con encabezados e iconos y manejable con el teclado; «Más ▾» agrupa Nueva, Copiar como curl e Importar curl, y cada uno hace lo mismo que antes. El grupo de Servicios se llama «Complementos».
13. **Primera actualización real de PHP: preparar** [ ] (3 min)
    - Antes: con su «sí», cree un sitio de prueba vacío que use la rama de PHP a probar (nunca Diamantes ni Dollar) y confirme que el respaldo del paso 1 incluye su `php.ini` real. Al terminar, el sitio de prueba se borra.
    - Qué se hace: Versiones › PHP › «Actualizar a 8.3.x» (o 8.4.x). Leer el diálogo y pulsar «Preparar».
    - Debe ver: versión actual y disponible; descarga con la huella verificada, sin cambiar nada todavía; «Parche preparado al lado» y que sus sitios siguen usando la versión actual; aviso de la copia de su `php.ini` y de las extensiones; los sitios que se reiniciarán, listados; si hay DLL de terceros (Xdebug), el aviso de si pueden no cargar. No se activa ni desactiva ninguna extensión por su cuenta.
14. **Cambiar de parche** [ ] (4 min)
    - Qué se hace: con su «sí» escrito, «Cambiar a …» y «Confirmar el cambio». Probar con PHP encendido, porque es el caso difícil.
    - Debe ver: PHP se detiene y vuelve a arrancar solo; `php -v` (desde la Terminal del proyecto de prueba) da la versión nueva; el sitio de prueba responde; su `php.ini` conserva sus marcas y su codificación (por ejemplo, cp1252); Xdebug u otras DLL de terceros siguen donde estaban; el diálogo avisa de que solo se conserva una versión anterior. Si había un `php-cgi` de proyecto vivo, el cambio **no** se hace y se explica por qué (ese es el resultado correcto).
15. **Volver a la versión anterior** [ ] (2 min)
    - Qué se hace: Versiones › «Volver a la versión anterior» y «Confirmar la vuelta atrás».
    - Debe ver: PHP vuelve a la versión de antes con el sitio de prueba respondiendo y su `php.ini` igual que antes del cambio (compárelo con la copia del paso 1).
16. **Diario y recuperación del cambio de PHP** [ ] (opcional, 4 min más)
    - Solo con el sitio de prueba y su «sí». Inicie un cambio o una vuelta y, a propósito, cierre la app a la fuerza durante el cambio (Administrador de tareas › Finalizar tarea sobre WolfCore Dev, solo sobre esa tarea).
    - Debe ver: al abrir de nuevo, la app recupera sola el cambio antes de encender nada y lo avisa («cambio recuperado»); PHP queda en la versión anterior o en la nueva, nunca a medias, y el sitio de prueba responde. Si no se puede recuperar, no toca nada y lo dice.

## Lo que queda de la Etapa D (10 min)

17. **Ollama** [ ] (3 min)
    - Qué se hace: en IA, descargar un modelo pequeño (`qwen2.5:0.5b`), chatear y borrarlo.
    - Debe ver: aviso del tamaño y del espacio libre antes de empezar, progreso, botón de cancelar; el chat responde; borrar el modelo no da error.
18. **Compartir carpeta o archivo** [ ] (2 min)
    - Qué se hace: Herramientas › Red, elegir una carpeta de prueba vacía o un archivo inofensivo. Con su «sí», porque abre un túnel público: confirmar (el foco empieza en «Cancelar»), abrir el enlace desde el móvil y pulsar «Dejar de compartir».
    - Debe ver: el enlace abre solo con el código; sin código o con uno inventado da 404; «Dejar de compartir» lo corta al momento.
19. **Túnel 1A (sitio por túnel rápido)** [ ] (2 min)
    - Solo con un sitio de prueba vacío creado para esto, nunca Diamantes, Dollar ni otro con datos reales. Con su «sí», publicarlo, abrir la URL desde el móvil, cerrarlo.
    - Debe ver: responde mientras está abierto y deja de responder al cerrarlo, sin `cloudflared` sobrantes.
20. **«PC nuevo»** [ ] (3 min)
    - Qué se hace: exportar el perfil (sin la CA salvo que usted lo decida), cerrar la app real o detener sus servicios (la instancia de prueba usa puertos distintos) e importarlo en una carpeta limpia con `WOLFCORE_DATOS`. No se arranca ninguna base de la instancia de prueba. Después, cerrar esa instancia y volver a la app real.
    - Debe ver: el ZIP sin secretos; los 6 proyectos, las instancias y las bases aparecen; PHP que ya no esté en el catálogo se instala en su última versión de la misma rama, con aviso. La app real no cambió: misma fecha de `config.json`, misma lista de `data/` y los 6 sitios responden.

## Reservado para usted (5 min)

Estas pruebas necesitan su presencia y no las hace Claude:

21. **Pruebas que solo usted puede hacer** [ ]
    - Aceptar los avisos de UAC reales (por ejemplo, al sincronizar el archivo hosts de un sitio nuevo) y repetir el borrado de un sitio de prueba, que pide UAC.
    - Primer túnel real con ngrok: «Conectar su cuenta» con su propio token (se escribe usted) y «Dejar de compartir».
    - Escanear «Mi red»: antes, cambiar el perfil de la Wi-Fi de Pública a Privada.
    - Prueba de velocidad real.
    - Lectura con administrador de la salud de discos.
    - Revisar la unidad D: (eventos de NTFS del 15/11/2026); hoy no está conectada.
    - Borrar las carpetas vacías `C:\wc-tmp-d52` y `C:\wc-d40`.
    - Cerrar con «Cancelar» el aviso viejo del cortafuegos sobre nginx.
    - Notas manuales que siguen anotadas: captura, Memoria, limpieza, foco y arrastre de la barra, pt/fr en pantalla, Diff en la app, tarjeta de Reverb, Grabar pantalla y la prueba opcional del cortafuegos.

## Cierre (1 min)

22. **Anotar y fusionar** [ ] (1 min)
    - Qué se hace: Claude anota los resultados en `docs/superpowers/auditorias/2026-11-24-aceptacion-etapa-d.md` y en una nota nueva de F1 y F2, sin rutas ni datos privados.
    - Con su «sí», se fusiona `feat/etapa-c` en `main` con el CI en verde. No se publica ninguna release sin un «sí» aparte.
    - Debe ver: `main` en el mismo commit que la rama y el CI en verde en los 6 trabajos.

## Si algo falla

- Se anota en `docs/superpowers/auditorias/2026-11-24-aceptacion-etapa-d.md`, sin rutas ni datos privados, y se corrige antes de cerrar. No se fusiona nada con un ❌ abierto.
- Para volver atrás, en este orden y parando en cuanto funcione:
  1. **Un cambio de PHP que no gusta:** «Volver a la versión anterior» (paso 15). Si la app se cerró a mitad, al abrirla recupera sola el cambio; no mueva carpetas a mano.
  2. **Un sitio que no responde:** restaurar la instantánea del paso 2.
  3. **La versión nueva no sirve:** cerrar la app y reinstalar la anterior con la copia del paso 3, que está junto al respaldo.
  4. **Los datos quedaron mal:** con la app cerrada, devolver `%LOCALAPPDATA%\WolfCoreDev` desde la copia del paso 1 y los volcados de las bases desde la misma carpeta de respaldo. Antes de sobrescribir nada, pida a Claude que verifique la copia con huellas.
  5. **Su `php.ini`:** si hiciera falta, se devuelve desde la copia que se hizo al preparar el parche o desde el respaldo del paso 1.
- Nada de esto toca FlyEnv ni mata procesos por nombre: los procesos propios se cierran por su PID.
