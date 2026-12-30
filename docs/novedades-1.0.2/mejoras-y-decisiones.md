# WolfCore Dev 1.0.1 → 1.0.2 — mejoras y decisiones

Documento de cierre de la versión 1.0.2: qué mejora respecto de la 1.0.1 y, sobre todo, **por qué**
se decidió así cada cosa delicada. Complementa [el README de novedades](README.md) (dirigido a quien
usa la app) con las decisiones de diseño y seguridad (para el repositorio y la revisión).

> Todas las capturas usan datos **ficticios**: proyectos `.test`, servidores, cuentas y claves que no
> existen. Ninguna muestra nombre de Wi-Fi, direcciones IP reales, carpetas del usuario ni datos de
> clientes.

## 1. Lo nuevo de la 1.0.2

### Conexión remota (SSH, Escritorio remoto y archivos)

Un solo sitio para entrar a los servidores, al estilo de Escritorio remoto y Remmina
(**Herramientas → Red → Conexión remota**). Linux/VPS abre una terminal SSH en pestañas; Windows
abre el Escritorio remoto ya rellenado. Los servidores se guardan por grupos, con buscador, y la
contraseña queda **cifrada**.

- **Transferencia de dos paneles (estilo WinSCP).** Con una conexión SSH abierta, el botón
  **Archivos** y el modo **Dos paneles** permiten subir, bajar, renombrar y borrar archivos del
  servidor reutilizando la misma conexión SFTP.
- **Recursos de red SMB/Samba.** Desde el panel local se puede abrir un recurso `\\servidor\recurso`
  (ver la decisión «SMB camino 3» más abajo).

### Editor de código con IA integrada

El editor y la IA quedan **juntos** (estilo Cursor/Antigravity): el botón **IA** abre un panel al
lado del código; **Editar con IA** sigue como acceso directo. Los cambios se revisan en rojo y verde
en su propia pestaña y **nada se escribe hasta que usted lo acepta**. **Ctrl+L** pregunta por las
líneas seleccionadas.

### WireGuard asistido

Asistente para crear y usar túneles WireGuard, con **instalador verificado**: versión fijada y dos
barreras de comprobación (firma Authenticode + hash SHA‑256) antes de instalar. La clave privada
queda protegida; solo se entrega la pública.

### Optimizar Windows (conservador, con punto de restauración)

Ajustes de rendimiento y privacidad de Windows con **vista previa**, **punto de restauración
opcional** antes de aplicar y **Deshacer** con confirmación nativa. Nunca toca Defender, Firewall,
UAC, Windows Update, SmartScreen, aislamiento del núcleo/VBS, BitLocker ni el archivo `hosts`.

### Dominios y subdominios

Gestión de dominios y subdominios locales para los sitios (P2).

### Avisos de vencimiento de certificados (Let's Encrypt/ACME)

La app avisa cuando un certificado de la CA/HTTPS o de Let's Encrypt está por vencer, con antelación
de **30 y 7 días**; el aviso de la CA lleva directo a **Ajustes → HTTPS** (P3).

### Permisos explicados y Doctor/Solucionar

Cuando algo necesita administrador, WolfCore Dev lo explica primero en su propia ventana (para qué
es y qué verá). **Solucionar** lleva cada problema de Revisar proyecto a la IA con los archivos
exactos y comprueba si quedó resuelto. **Volver a comprobar** revisa solo una tarjeta de Doctor.

### Diseño y velocidad

- **Cada botón lleva el color de su acción** (convención única en toda la app,
  [docs/convencion-botones.md](../convencion-botones.md)): detener en rojo, guardar/instalar en
  verde, consultar/copiar en azul, cambiar/deshacer en ámbar, abrir/ir en acento; el rojo con borde
  y sin relleno es para salir (Cancelar, Cerrar, Volver). Un botón desactivado **siempre dice por qué**.
- **Carga optimista:** los apartados que tardaban entre 3 y 8 s muestran al momento lo último que se
  supo y se actualizan por detrás.

### Mi red, Zen-Pas, Nuevo proyecto y consola interactiva

- **Mi red** (Herramientas → Red): ve los equipos de la red local leyendo la **tabla ARP** del propio
  equipo (inmediata, no envía nada); el barrido por ping solo se hace si la persona lo confirma.
  Marca como posible **intruso** todo equipo con MAC que no sea el suyo ni el router y que no haya
  marcado como de confianza, para que decida si lo bloquea.
- **Asistente Zen-Pas:** el lobo **translúcido** que explica la app; responde con el modelo elegido
  (automático, local con Ollama/LM Studio, o un proveedor de la nube) y **precarga** el local al
  acercar el cursor. Solo lee y explica (no cambia ni ejecuta nada) y se puede **ocultar** —no se
  minimiza.
- **Nuevo proyecto:** asistente de tres pasos (Tipo → Datos → Resumen), con muchos tipos de frontend
  y backend, cada uno con su **creador oficial** (sin plantillas que se queden anticuadas).
- **Consola interactiva de Crear scripts:** la consola de prueba es una **simulación** (no ejecuta
  nada) y ahora se detiene en cada punto donde el script pide un dato (`read`, `Read-Host`, `set /p`,
  `pause`).

## 2. Decisiones delicadas (y por qué)

### SMB/Samba — «camino 3»: la autenticación la hace el sistema, nunca la app

No se añadió ninguna librería SMB de terceros ni se usan `net use`/`cmdkey`. En Windows, el usuario
escribe `\\servidor\recurso` y, si **ya tiene acceso**, se lee con `node:fs` como una raíz más; en
Linux/Mac se monta con el propio sistema y se navega el punto de montaje. **La app nunca ve ni
guarda la contraseña**; si Windows deniega el acceso, se ofrece abrir el recurso en el Explorador
para que Windows pida las credenciales en su propio diálogo.

- **Formato UNC cerrado:** solo `\\host\recurso\sub…` con host (nombre o IP) válido; se rechazan
  rutas de dispositivo (`\\?\`, `\\.\`), `..`, flujos ADS, nombres reservados y caracteres de
  control. El recorrido se comprueba contra la raíz del recurso.
- **Lista blanca con confirmación nativa:** la app solo toca una raíz que la persona **añadió antes**
  mediante una confirmación nativa en el proceso principal (Cancelar por defecto). Así, un renderer
  comprometido no puede forzar a Windows a contactar un host cualquiera para filtrar el hash NTLM.

**Por qué:** evita una dependencia nueva en una función sensible y deja la seguridad de credenciales
en manos del sistema operativo, que es quien debe tenerlas.

### Transferencia de archivos — «Opción B» (integrada)

El usuario eligió integrar la transferencia en el **explorador remoto existente** (dos paneles que
reutilizan la conexión SSH/SFTP), en vez de una herramienta aparte. La copia va por lotes con un
**confirmador que falla cerrado** (si no hay confirmación, no copia) y validación contra la raíz de
cada panel; la bajada no es destructiva.

### Optimizar Windows — dos UAC y modo conservador

El **punto de restauración se crea en su propia elevación (su propio UAC) ANTES de tocar nada**; la
optimización va después en su UAC. Si el punto no se puede crear, la app **informa del motivo**
(protección apagada, punto reciente de las últimas 24 h, o fallo) y deja **aplicar usándolo** o
cancelar — nunca cambia por su cuenta la frecuencia de puntos ni activa la protección del sistema.

**Por qué dos UAC:** mantiene la creación del punto y la optimización como pasos separados y
auditables; si el usuario cancela el segundo, el punto ya existe y el sistema quedó intacto.

### «Alto rendimiento» y la batería

La casilla **Alto rendimiento** solo se marca por defecto cuando **se sabe** que el equipo está
enchufado (la API del navegador informa `charging === true`). Con batería, o si no se puede saber,
queda **sin marcar** (prudente, para no gastar batería sin querer). El renderer solo decide la
casilla inicial; la lista final siempre pasa por la confirmación nativa del proceso principal.

### Git de proyectos — errores sin filtrar claves, y ramas solo remotas

Los errores de **Traer** se clasifican y traducen (sin sesión en GitHub, sin red, u otro motivo) en
vez de volcar el texto técnico de git; las **credenciales** incrustadas en una dirección se **ocultan**
antes de mostrar o registrar nada (guardia de secretos). **Subir** toma el remoto que sigue la rama
(o el único que haya), no «origin» a secas, y avisa con claridad cuando no hay ningún commit.
**Cambiar** a una rama que solo está en el remoto crea la copia local que la sigue (`switch --track`),
y el nombre se valida siempre con `git check-ref-format` (se admiten tildes y ñ). El mensaje de
«Guardar» (commit) se pasa por la entrada estándar, nunca interpolado, para que un «#» inicial no lo
vacíe ni nada del texto llegue a la línea de órdenes.

**Por qué:** un mensaje de error nunca debe exponer una contraseña ni un token de la dirección del
remoto, y el día a día con Git (remotos con otro nombre, ramas con tildes, ramas solo remotas,
mensajes con «#») no debe fallar con un error técnico.

## 3. Seguimientos (no prioritarios) para después de la 1.0.2

- **Fecha exacta del punto de restauración (código 42).** Cuando ya existe un punto reciente
  (<24 h), el diálogo muestra un texto genérico («Windows ya tiene un punto reciente de las últimas
  24 h») con **Aplicar usándolo**/**Cancelar**. Mostrar la fecha exacta exigiría ensanchar el
  ejecutor elevado (hoy solo comunica por código de salida, no captura texto) o escribir ficheros
  desde el lado elevado; se decidió **no** hacerlo en 1.0.2 por ser cosmético. Queda como mejora
  futura si algún día el ejecutor elevado devuelve datos.
