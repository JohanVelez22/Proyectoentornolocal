# 14 · Doctor, Depuración y problemas

## Para qué sirve

WolfCore Dev incluye tres pantallas en el grupo **Utilidades** para diagnosticar y resolver fallos sin adivinar: **Doctor** revisa el entorno y propone reparaciones guiadas, **Depuración** captura volcados `dump()`/`dd()` y agrupa errores de los registros, y **Registros** sigue en vivo los archivos de log de servicios, sitios, procesos y túneles. **Depuración** y **Registros** se ven en el menú desde el perfil de uso **Intermedio**; en **Novato** se abren con `Ctrl+K`. Si el fallo es de la propia aplicación, este capítulo explica también cómo **reportar un problema**.

## Paso a paso

### 1. Diagnosticar y reparar con `Doctor`

1. Abra **Doctor** en la barra lateral (también corre una revisión en segundo plano al iniciar la app).
2. Pulse **Revisar ahora**. Doctor comprueba:
   - **Puertos** ocupados (identifica IIS, Skype, XAMPP y otras herramientas de entorno local) y **Rangos reservados** por Hyper-V/WSL/Docker.
   - **Autoridad de certificados (CA)** y **Certificados** vencidos o por vencer.
   - **Confianza de la CA** en Node, Python y Firefox.
   - **Archivo hosts** (bloques duplicados o sin cierre, codificación UTF-16, solo lectura, dominios faltantes).
   - **PATH del usuario**, **Visual C++** (`vcredist`), **Enlazador de C++** (para Rust/pgvector), **Antivirus**, **Cortafuegos** (reglas de entrada que dejan programas abiertos a la red; ver el paso 2) y **Servicios** en error.
   Cuando algo falla en otra pantalla, el propio error trae **Buscar la causa con Doctor** (lo abre ya revisando) y **Pedir ayuda a Zen-Pas** (abre el asistente con la pregunta escrita, sin enviarla; también por delante de un asistente abierto).
3. Los hallazgos se agrupan en **Errores**, **Avisos** e **Información**, cada uno con **Lo que se vio** (evidencia).
4. En cada hallazgo reparable, pulse **Reparar** (o **Mover el puerto de WolfCore Dev** si prefiere no tocar un programa externo): se abre **Confirmar la reparación** mostrando exactamente qué se hará y si Windows pedirá administrador. Nada cambia hasta que pulse **Aplicar**.
5. En hallazgos que WolfCore Dev nunca cambia solo (exclusiones de antivirus, rangos reservados o Build Tools), pulse **Copiar comando** para ejecutarlo usted mismo en una consola de administrador si lo decide. En el del antivirus, **Abrir las exclusiones** lleva a la ventana de Windows y **Copiar la carpeta** le deja lista la que debe elegir. WolfCore Dev no trae antivirus: se refiere al de su equipo.
6. Después de reparar o de cambiar algo por su cuenta, **Volver a comprobar** confirma si quedó resuelto.

### 2. Revisar el cortafuegos y quitar reglas peligrosas

La revisión **Cortafuegos** de Doctor lee las reglas de entrada del Firewall de Windows. Una regla de entrada que permite conexiones a un programa de WolfCore Dev (nginx, PHP o una base de datos) en los perfiles de red indicados deja ese programa **abierto a toda la red**, no solo a su equipo. Doctor separa lo que ve en cuatro grupos, que aparecen como **Lo que se vio**:

- **WolfCore Dev:** reglas de programas de WolfCore Dev abiertas a la red, junto con los **restos de pruebas de WolfCore**, si los hay. Son las únicas que Doctor puede quitar.
- **Reglas acotadas a la red local:** reglas de programas de WolfCore Dev limitadas al perfil privado, a la subred local y a puertos concretos (como las que la propia aplicación recomienda al compartir un sitio en la red local). Solo se muestran: no se quitan desde aquí.
- **Reglas de otros programas:** reglas de otras herramientas (Laragon, XAMPP…) con nginx, PHP o bases de datos. No son de WolfCore Dev: solo se muestran, **nunca se quitan desde aquí**.
- **Reglas quitadas que se pueden restaurar:** las que Doctor quitó antes y de las que guardó una copia.

Para quitar las reglas de WolfCore Dev abiertas a la red:

1. Pulse **Reparar** en el hallazgo de cortafuegos. Se abre **Confirmar la reparación** con la lista **Reglas afectadas: desmarque las que no quiera tocar** (debe dejar marcada al menos una) y el botón **Aplicar**.
2. La reparación **Quitar esas reglas de entrada del cortafuegos** elimina las reglas una por una y por su nombre exacto. Antes de tocar cada regla comprueba que sigue siendo la misma que se mostró; si cambió, la salta. Antes de quitarlas se guarda una copia protegida en el registro de Windows (`HKLM\SOFTWARE\WolfCoreDev\Cortafuegos`, que solo puede modificar un administrador) para poder recrearlas, y Windows pide permiso de administrador. Nada cambia hasta que confirme.
3. Si antes quitó reglas, el hallazgo **Reglas quitadas que se pueden restaurar** permite volver a crearlas, las que usted marque, con los mismos programa, perfil, protocolo, puertos y direcciones, a partir de la copia protegida. Tenga presente que esos programas volverán a poder recibir conexiones de la red.

Resultados y avisos posibles de esta revisión:

- **No se pudo comprobar el cortafuegos de Windows (puede hacer falta administrador):** Doctor no pudo leer las reglas; no cambia nada.
- **Se quitaron algunas reglas, pero otras no:** cambiaron desde que se mostró la lista, no eran de WolfCore Dev o Windows no dejó quitarlas. Vuelva a revisar.
- **No se cambió ninguna regla:** ya no coinciden con lo que se mostró o no se pudieron cambiar.
- **La copia protegida de las reglas no es de fiar:** sus permisos o contenido no son los esperados; en ese caso no se crea ni se cambia ninguna regla.

### 3. Configurar Confianza de la CA en Node, Python y Firefox

En el menú, **Certificados** explica qué es el candado de `https://`, para qué sirve y si es seguro. Su sección **Confianza de la CA** muestra cómo confía cada herramienta en sus certificados `.test`:

- **Node:** los procesos de proyecto y la terminal de WolfCore Dev ya reciben `NODE_EXTRA_CA_CERTS`. Opcionalmente active el interruptor **También como variable del usuario** para otras terminales (no reemplaza una `NODE_EXTRA_CA_CERTS` suya ya existente).
- **Python:** los proyectos con `.venv` reciben automáticamente `REQUESTS_CA_BUNDLE` y `SSL_CERT_FILE` combinando las raíces de `certifi` (o Windows) con la CA local.
- **Firefox:** cierre Firefox y pulse **Activar en Firefox** para escribir `security.enterprise_roots.enabled` en `user.js` de cada perfil (con copia previa en `etc/respaldos`; `prefs.js` no se toca y los perfiles abiertos se saltan). Puede revertirlo con **Quitar de Firefox**.

### 4. Capturar `dump()`, `dd()`, `wd()` y ver errores agrupados (`Depuración`)

1. Abra **Depuración** en la barra lateral.
2. En la pestaña **Volcados**, active la **Captura de dumps** (escucha en `127.0.0.1:9912` con un token de sesión aleatorio).
3. En la lista **Sitios**, active el interruptor del sitio PHP o FastAPI que desea capturar y confirme:
   - **PHP:** inyecta `auto_prepend_file` solo en el PHP propio de ese sitio. En Laravel/Symfony use `dump($x)` y `dd($x)` como siempre; en CodeIgniter 3 u otros, use `wd($x)` para enviar el volcado sin mostrar nada en la página.
   - **Python (FastAPI):** agrega el módulo `wolfdump` al `PYTHONPATH` desde el próximo reinicio del proceso (`from wolfdump import dump` y `dump(valor)`).
4. Filtre los volcados por sitio, origen o texto (se guardan solo los últimos 500 en memoria y se pierden al cerrar; **Copiar** enmascara claves conocidas).
5. Abra la pestaña **Errores** para ver agrupados los errores de PHP, Nginx, `laravel.log`, CodeIgniter 3 y Python con su contador, primera/última vez, traza y botón **Abrir en el editor** (abre el archivo directamente en la línea del error).

### 5. Seguir logs en tiempo real (`Registros`)

1. Abra **Registros** en la barra lateral (o **Ver registros** desde el menú de una tarjeta de proyecto).
2. Elija la fuente en el desplegable superior (Nginx, PHP, bases de datos, `laravel.log`, procesos de proyecto o túneles).
3. Use el filtro de texto y nivel, pause la lectura si necesita copiar líneas o pulse **Abrir carpeta** para ver el archivo original en el Explorador.

### 6. Reportar un problema

Si el fallo parece de WolfCore Dev y no de su proyecto, puede avisar a quienes lo hacen. El botón **Reportar un problema** está en **Ayuda** y en **Doctor**; los avisos de error traen **Reportar este problema**, y en **Ajustes → Actualizaciones** está **Reportar un problema o pedir una función**. Todos abren el mismo formulario:

1. Responda a las tres preguntas: **¿Qué estaba haciendo?**, **¿Qué esperaba que pasara?** y **¿Qué pasó en realidad?** Si llegó desde un aviso de error, la tercera ya trae el mensaje del error.
2. Decida si deja marcada **Incluir el resumen técnico (recomendado)**. El resumen lleva la versión de WolfCore Dev, la de Windows, sus servicios con su versión y su estado, y los últimos errores (solo dónde ocurrieron y su código).
3. Lea el texto completo en la vista previa: eso, y nada más, es lo que se va a copiar.
4. Pulse **Copiar y abrir GitHub**: el texto queda en el portapapeles y se abre en su navegador la página de reportes del proyecto. Péguelo allí (`Ctrl+V`) y publíquelo con su cuenta de GitHub. **Solo copiar** lo copia sin abrir nada, por si prefiere enviarlo por otro medio.

Tenga en cuenta:

- **Los reportes son públicos:** cualquier persona puede leerlos. No escriba contraseñas, claves ni datos de sus clientes.
- **Nada se envía solo:** WolfCore Dev no manda el reporte ni lo adjunta a ninguna dirección. Usted lo pega y decide si lo publica.
- **Lo privado se quita antes de mostrarlo:** las claves y tokens se ocultan, y su nombre de usuario, el nombre del equipo, las rutas personales, los nombres y dominios de sus proyectos, las direcciones IP y los correos se cambian por marcas como `[usuario]`, `[ruta]`, `[proyecto]`, `[dominio]`, `[ip]` o `[correo]`. Lo mismo se aplica a lo que usted escriba en las tres preguntas. Aun así, revise la vista previa: ningún filtro automático es perfecto.

## Ejemplo

Su sitio `https://mi-tienda.test` devuelve error `500` y una petición con `fetch` desde Node rechaza el certificado local:

1. Abra **Depuración → Errores**, haga clic en el error más reciente de `laravel.log`, revise la traza y pulse **Abrir en el editor** para corregir el fallo en la línea exacta.
2. Abra **Doctor**, baje a **Confianza de la CA → Node** y verifique que `NODE_EXTRA_CA_CERTS` esté activa para sus terminales.

## Si algo falla

- **Cree que el fallo es de WolfCore Dev:** use **Reportar un problema** (paso 6). Los reportes son públicos y nada se envía solo.
- **Un sitio PHP da error de función redeclarada al activar Depuración:** el proyecto define su propia función `dump()` o `dd()` sin comprobar `function_exists`; desactive la captura en ese sitio.
- **Firefox sigue mostrando advertencia de certificado después de activar la confianza:** asegúrese de que Firefox estaba completamente cerrado al pulsar **Activar en Firefox** (los perfiles marcados como **Abierto** se saltan). Ciérrelo y vuelva a pulsar **Activar en Firefox**.
- **Depuración y Xdebug `trace`:** no use la captura de dumps a la vez que `xdebug.mode=trace` si le preocupa que los argumentos internos queden en el archivo de traza de Xdebug.
- **La pantalla Registros aparece vacía:** los archivos de log aparecen en cuanto un servicio, sitio o proceso escribe su primera línea; encienda el servicio correspondiente y vuelva a seleccionar la fuente.
