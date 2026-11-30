# 11 · Agentes e IA

## Para qué sirve

La pantalla **IA** reúne en pestañas (**Agentes**, **Chat**, **Nube**, **Modelos locales**…) todo lo relacionado con inteligencia artificial: gestionar **Agentes** de programación en terminal conectados al servidor MCP de WolfCore Dev, conversar de cualquier tema en el **Chat**, configurar proveedores de **IA en la nube** con claves cifradas y ejecutar modelos locales sin conexión con **Ollama**.

## Paso a paso

### 1. Instalar, registrar y abrir Agentes de IA (`IA → Agentes`)

1. Abra **IA** en la barra lateral y seleccione la pestaña **Agentes** (también accesible desde `Ctrl+K` escribiendo `Agentes`, o desde el menú `…` → **Abrir un agente de IA** en cualquier tarjeta de proyecto).
2. WolfCore Dev detecta agentes compatibles (**Claude Code**, **Codex CLI**, **Hermes Agent**, **Opencode**, **Gemini CLI**, **Qwen Code**, **GitHub Copilot CLI** y **Antigravity CLI**) indicando si están instalados, su origen (propio, npm global o sistema) y si el MCP está registrado.
3. Si desea instalar un agente soportado por npm, pulse **Instalar** y confirme: se instala aislado con el Node de WolfCore Dev en su carpeta de datos, sin tocar su npm global. Para los que no tienen instalador con huella fija, pulse **Guía de instalación**.
4. Para conectar el agente con sus sitios, servicios y bases de datos, pulse **Registrar MCP** y confirme:
   - WolfCore Dev solo añade o actualiza la entrada `wolfcore` en el archivo de configuración del agente, guardando antes una copia con fecha (`<archivo>.wolfcore-AAAAMMDD-HHmmss.bak`, conserva las 5 últimas).
   - **El token del MCP nunca se escribe en archivos**: viaja únicamente en la variable de entorno `WOLFCORE_MCP_TOKEN` de la terminal que abre WolfCore Dev.
5. Pulse **Abrir en un proyecto**, elija el **Proyecto** y opcionalmente un **Proveedor de IA** con clave guardada, y pulse **Abrir terminal**. La primera vez aparece un aviso de costo recordando que un agente consume tokens de su cuenta y puede leer/modificar archivos y ejecutar comandos. **WolfCore Dev nunca abre un agente solo.**

[CAPTURA: Pantalla IA en la pestaña Agentes mostrando las tarjetas de Claude Code, Codex CLI y Opencode con botones Registrar MCP y Abrir en un proyecto]

### 2. Activar y controlar el Servidor MCP (`Ajustes → Servidor MCP`)

1. Vaya a **Ajustes → Servidor MCP** y pulse **Activar** (escucha únicamente en `http://127.0.0.1:7790/mcp`, puerto configurable).
2. Use **Copiar configuración para Claude Code** si desea pegarla manualmente, o **Regenerar token** para invalidar al instante el token anterior.
3. Cuando un agente conectado por MCP intenta realizar una acción delicada (borrar o restaurar una base, correr una receta, finalizar un proceso o limpiar volcados), aparece un diálogo modal **Un asistente pide confirmación** en WolfCore Dev con botones **Aprobar** y **Rechazar**.

### 3. Configurar proveedores de IA en la nube (`IA → Nube`)

1. En **IA**, abra la pestaña **Nube** (su título es **IA en la nube**) y pulse **Agregar proveedor**.
2. Elija entre **OpenAI**, **Anthropic**, **Gemini**, **Hermes** (Nous Research) o un preset **compatible con OpenAI** (como OpenRouter, Groq, LM Studio, Kilo, NVIDIA, OmniRoute o FreeLLMAPI).
3. Escriba su clave API: se guarda cifrada con `safeStorage` en `etc/secretos/` (nunca en `config.json`, URLs ni registros; la interfaz solo muestra los 4 últimos caracteres).
4. Pulse **Probar conexión** (gratis: lista modelos y mide latencia; permite filtrar modelos gratuitos) o **Probar un mensaje** (pide confirmación previa porque consume tokens).
5. Pulse **Usar en un proyecto** para escribir el bloque `.env` del proveedor (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`, `AI_MODEL`, etc.) con vista previa enmascarada, copia previa y protección de `.gitignore`.

### 4. Usar IA local con Ollama (`IA → Modelos locales`)

1. Instale **Ollama** desde **Servicios** y enciéndalo (corre solo en `127.0.0.1:11434`, con modelos en `data/ollama/actual/models`).
2. En **IA**, abra la pestaña **Modelos locales** (su título es **IA local (Ollama)**).
3. Elija una sugerencia (`llama3.2`, `qwen2.5-coder`, `mistral`, `nomic-embed-text`) o escriba el nombre del modelo y pulse **Descargar** (los modelos pueden ocupar de 1 a más de 40 GB).
4. Pruebe cualquier modelo instalado con un mensaje desde la sección de prueba o copie los datos de conexión (`http://127.0.0.1:11434` y el endpoint compatible con OpenAI `http://127.0.0.1:11434/v1`).

### 5. Mensajes de commit sugeridos con IA

En el panel Git de cualquier tarjeta en **Proyectos**, puede pedir una sugerencia de mensaje de commit con un proveedor configurado: WolfCore Dev envía únicamente el `git diff --cached` (excluyendo `.env*`, claves y binarios, hasta 20 000 caracteres) y le deja editar el texto antes de confirmar. **Hacer commit** nunca ejecuta `git add` ni `git push`.

### 6. Reglas de IA para un proyecto (`IA → Reglas`)

Escribe las reglas de WolfCore Dev (servicios solo en `127.0.0.1`, uso de la CLI `wolf`, el `.env` no se sube, nada de claves en archivos) en el archivo que leen los agentes: `AGENTS.md`, `CLAUDE.md` o `.cursor/rules/wolfcore.mdc`.

1. Elija el proyecto, el archivo y el idioma del texto.
2. Pulse **Ver vista previa**: se muestran las líneas que cambian. El texto de las reglas nunca incluye claves ni rutas de sus datos.
3. Pulse **Escribir en el proyecto** y confirme. Solo cambia el bloque entre las marcas `WolfCore Dev reglas`; lo suyo no se toca. Antes se guarda una copia con fecha del archivo anterior (las 5 más nuevas por proyecto y archivo).
4. Para deshacerlo, elija **Quitar el bloque**: tiene la misma vista previa, confirmación y copia.

Si el archivo cambió entre la vista previa y la escritura, no se escribe nada: vuelva a mirar la vista previa. Si las marcas están incompletas o repetidas, arréglelas a mano.

### 7. Combos de IA (`IA → Combos`)

Un combo agrupa un proveedor (de **Nube**), un modelo y un agente, y hasta 3 proveedores de **respaldo** por si el principal falla.

- **Aplicar a un proyecto** escribe en su `.env` el bloque de IA (URL base, `AI_MODEL`, `AI_AGENT`) **sin ninguna clave**. Las claves siguen en el almacén cifrado; si su proyecto la necesita, use **Usar en un proyecto** en **Nube**, que pide su confirmación aparte. Hay vista previa y copia con fecha del `.env`.
- **Probar la cadena** envía un mensaje fijo y muy corto (gasta tokens de su cuenta; nada de su proyecto) por la cadena: un intento por proveedor, hasta 20 s cada uno y 45 s en total. Pasa al siguiente si hay límite de cuota, falta de saldo, tiempo agotado o error del servidor o de la red, y avisa qué proveedor respondió y por qué falló cada uno.

### 8. Zen-Pas, el asistente flotante

Zen-Pas es un botón con la marca del lobo que flota sobre la interfaz y responde preguntas **solo sobre WolfCore Dev**.

- **Mover:** arrástrelo con el ratón o enfóquelo con Tab y use las flechas (Mayús, saltos grandes). Intro o Espacio abren el panel; Esc lo cierra. Queda por debajo de los diálogos, así que nunca tapa una confirmación, y con «reducir movimiento» del sistema no se anima.
- **Qué sabe:** las secciones del manual que encajan con su pregunta y un resumen del estado de la app (servicios y proyectos), sin rutas, sin archivos `.env` y sin claves. Cada pregunta va sola, sin historial.
- **Solo lectura:** Zen-Pas no ejecuta ni cambia nada. A lo sumo sugiere un botón «Ir a…» a una pantalla (Inicio, Proyectos, Servicios, Bases de datos, Correo, IA, Herramientas, Doctor, Registros o Ajustes) y solo navega si usted lo pulsa. Nunca ofrece túneles públicos, administrador, hosts, instalar ni borrar.
- **Dónde se procesa:** por omisión, en su equipo con **Ollama** (necesita un modelo instalado en **IA → Modelos locales**). Si elige un proveedor de la **Nube**, el panel avisa de que la pregunta, unos fragmentos del manual y un resumen del estado **sin nombres de proyectos** salen de su equipo, y no deja preguntar hasta que acepte el aviso. Si Ollama no tiene modelo, no se pasa a la nube por su cuenta. La aceptación del aviso vale solo para esa sesión y ese proveedor: al cambiar de proveedor hay que aceptarla otra vez. Un Ollama que escuche en `127.0.0.1` (o `[::1]`) con otro puerto cuenta como local; `localhost` y cualquier otra dirección cuentan como nube.
- **Qué rechaza:** lo que no tiene que ver con la app, una pregunta que parezca contener una clave o un secreto (no se envía a ningún modelo) y cualquier orden escondida en el manual o en la pregunta: el manual y el estado se tratan como datos, y lo que responde el modelo pasa por filtros (sin claves, sin enlaces, sin HTML).
- **Límites:** hasta 800 caracteres por pregunta, respuesta corta (600 tokens como máximo), 30 s de plazo y un botón **Cancelar**.

### 9. Chat libre (`IA → Chat`)

El **Chat** sirve para conversar de cualquier tema con un modelo, como en una aplicación de chat. Es lo contrario de Zen-Pas en un punto: **no ve WolfCore Dev, ni sus proyectos, ni sus archivos**. Solo recibe una instrucción neutra y corta, la conversación y lo que usted escriba, pegue o adjunte.

- **Modelo:** elija en el selector un modelo local (Ollama o LM Studio, con sus etiquetas de «Recomendado», «Liviano»… y capacidades), un proveedor de la **Nube** o un **combo** (con su estrategia y sus respaldos). Si un combo cambia de proveedor, lo avisa; solo cambia antes de empezar a responder, nunca a mitad de una respuesta.
- **Aviso de la nube:** con un proveedor en la nube (o un combo que lo incluya), la primera vez se le explica que **lo que escriba y las imágenes salen de su equipo** y que el uso puede tener un coste. Se acepta una vez por proveedor y se puede **revocar** desde el propio Chat. Si la dirección del proveedor cambia, se vuelve a pedir. Un Ollama en `127.0.0.1` (o `[::1]`) es local; `localhost` y cualquier otra dirección cuentan como nube.
- **Claves y secretos:** si el mensaje trae algo con forma de clave, token o contraseña (o un bloque de clave privada), se detiene antes de enviar y le deja **quitarlo y enviar**, **enviar así** a sabiendas o **cancelar**. Puede ser un falso positivo (por ejemplo, un identificador largo). Aunque lo envíe, el historial **nunca guarda claves**: se tapan al guardar. La clave de su proveedor jamás llega a la ventana ni al historial.
- **Respuestas:** llegan **por partes** (si el proveedor lo permite) y puede pulsar **Detener**: lo recibido queda guardado como incompleto. **Reintentar** pide otra respuesta a la última pregunta; **Copiar** copia el texto. Se dibujan con Markdown (listas, tablas, enlaces, bloques de código con su botón **Copiar**) **sin HTML**: lo que el modelo escriba como etiqueta se ve como texto, las imágenes remotas no se cargan nunca y solo los enlaces `http` y `https` se abren (en el navegador del sistema, al pulsarlos).
- **Imágenes:** el botón de adjuntar (o pegar o arrastrar una imagen) solo está activo con un modelo con **visión** (etiqueta «visión»); si no, explica por qué. Se admiten hasta 4 imágenes PNG, JPEG o WebP de 5 MB. Se envían en el formato de cada proveedor y **no se guardan** en el historial (solo cuántas había).
- **Historial:** las conversaciones se guardan en este equipo, en la carpeta de datos de WolfCore Dev (`etc/chat.json`, escritura atómica, con tope de conversaciones, mensajes y tamaño; lo más antiguo se descarta primero). El título sale de la primera pregunta; puede **cambiar el nombre**, **borrar** una conversación (con confirmación), **Borrar todo** y **Exportar a .md** (diálogo de «Guardar como»). El historial no entra en los perfiles ni en las copias del entorno.
- **Desde Zen-Pas:** cuando Zen-Pas rechaza una pregunta por no ser de WolfCore Dev, ofrece **Abrir en el Chat**: la pregunta queda escrita en la caja del Chat (sin contexto del programa y sin enviarse sola). Las reglas de Zen-Pas no cambian.
- **Límites:** hasta 20 000 caracteres por mensaje, 3 respuestas a la vez y, de la conversación anterior, se reenvía lo más reciente (unos 120 000 caracteres).

## Ejemplo

Quiere usar Claude Code en `mi-tienda.test` con acceso controlado a los logs y bases locales de WolfCore Dev:

1. Active el **Servidor MCP** en **Ajustes → Servidor MCP**.
2. Vaya a **IA → Agentes**, pulse **Registrar MCP** en la tarjeta de **Claude Code** y confirme.
3. Pulse **Abrir en un proyecto**, seleccione `mi-tienda` y pulse **Abrir terminal**.
4. Cuando Claude Code pida consultar logs o estado, responde de inmediato; si pide correr una receta o restaurar una base, usted aprueba o rechaza desde la ventana de WolfCore Dev.

## Si algo falla

- **El agente ve la entrada `wolfcore` pero no puede conectarse al MCP:** ocurrió porque abrió el agente desde una terminal externa. Ábralo desde **IA → Agentes → Abrir en un proyecto** para que reciba `WOLFCORE_MCP_TOKEN`, y verifique que el **Servidor MCP** esté activo en **Ajustes**.
- **Aviso de que un archivo del agente traía el token escrito:** WolfCore Dev limpió el token en texto plano y lo enmascaró (`***`) en la copia de respaldo. Vaya a **Ajustes → Servidor MCP** y pulse **Regenerar token**.
- **Un agente dice que no soporta registro automático de MCP:** su documentación no admite tomar el token desde una variable de entorno; WolfCore Dev nunca escribe el token en archivos.
- **Al cambiar la URL base de un proveedor de IA aparece una confirmación extra:** es una protección para evitar que su clave guardada se envíe por accidente a otro servidor.
