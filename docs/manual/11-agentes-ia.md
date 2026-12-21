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

**Guías rápidas de la nube.** Encima de la lista hay una tarjeta por proveedor con el enlace oficial para crear la clave, su dirección, un modelo para empezar y sus límites. Se revisaron en la documentación oficial de cada uno el 16 de diciembre de 2026; los planes cambian a menudo y la página del proveedor manda:

- **Gratis:** Google Gemini (AI Studio, sin facturación; su capa gratuita usa lo enviado para mejorar sus productos), Groq, OpenRouter (modelo `openrouter/free`: 20 peticiones por minuto y 50 al día), Cloudflare Workers AI (10 000 neuronas al día) y NVIDIA (acceso de prueba con su programa de desarrolladores).
- **Con créditos o de pago:** Cerebras (5 USD de prueba durante 30 días, tras añadir un método de pago), Hugging Face (las cuentas gratuitas compran créditos; las PRO incluyen 2 USD al mes) y Mistral (su API ya no tiene uso gratuito: prepago o plan Pro o Team).
- **Free LLM API** (FreeLLMAPI) y **OmniRoute** se instalan en su equipo y usan las claves que usted añade.

### 4. Usar IA local con Ollama (`IA → Modelos locales`)

1. Instale **Ollama** desde **Servicios** y enciéndalo (corre solo en `127.0.0.1:11434`, con modelos en `data/ollama/actual/models`).
2. En **IA**, abra la pestaña **Modelos locales**. Arriba están **Su equipo** y **¿Cuál uso?** (Ollama es lo más simple y se recomienda para empezar; LM Studio es una aplicación con su ventana y modelos GGUF de Hugging Face); debajo, el selector **Ollama | LM Studio** con un punto de estado en cada uno (`/ia/local/ollama` y `/ia/local/lmstudio`). Se abre el motor instalado y encendido (con los dos o ninguno, Ollama) y se recuerda su última elección.
3. Elija una **sugerencia** o escriba el nombre del modelo y pulse **Descargar** (los modelos pueden ocupar de 1 a más de 40 GB). Cada sugerencia es una tarjeta con lo necesario para decidir: para qué sirve (conversar, programar, ver imágenes, razonar o embeddings), sus capacidades (👁 Visión, 🛠 Herramientas, 🧠 Razonamiento, 💻 Código, 📐 Embeddings), el **tamaño aproximado de la descarga**, la **RAM recomendada** (la misma cuenta que «¿Qué cabe en su equipo?») y una insignia de color con lo que pesa en su equipo: verde si es ligero o recomendado, naranja si es equilibrado y rojo si es pesado o difícil. Las que ya tiene dicen **✓ Instalado**. Los datos salen de ollama.com/library (incluye, entre otros, `gemma4`, `qwen3.5`, `qwen3`, `qwen3-vl`, `gpt-oss:20b`, `deepseek-r1:8b`, `devstral-small-2`, `qwen3-coder`, `embeddinggemma` y `qwen3-embedding:0.6b`). Si escribe un modelo que no está en la lista, se avisa de que sus capacidades se conocerán al descargarlo.
4. Pruebe cualquier modelo instalado con un mensaje desde la sección de prueba o copie los datos de conexión (`http://127.0.0.1:11434` y el endpoint compatible con OpenAI `http://127.0.0.1:11434/v1`).

**LM Studio.** Si usa LM Studio, encienda su servidor local (pestaña **Developer**, **Start Server**, puerto 1234). La subpestaña **LM Studio** de **Modelos locales** lo detecta en `127.0.0.1:1234` (API compatible con OpenAI, `GET /v1/models`) y lista sus modelos; **Volver a comprobar** pregunta otra vez. Sus modelos se usan en el **Chat** y en **Zen-Pas** como modelos locales, y **Usar en combos** lo añade como proveedor (marcado **En este equipo**) para elegirlo en **Combos**. Cuenta como local: no es nube y su uso cuesta 0 en **IA → Uso**. WolfCore Dev solo lee la lista: nunca descarga, carga ni borra modelos de LM Studio (igual que con un Ollama instalado aparte).

### 5. Mensajes de commit sugeridos con IA

En el panel Git de cualquier tarjeta en **Proyectos**, puede pedir una sugerencia de mensaje de commit con un proveedor configurado: WolfCore Dev envía únicamente el `git diff --cached` (excluyendo `.env*`, claves y binarios, hasta 20 000 caracteres) y le deja editar el texto antes de confirmar. **Hacer commit** nunca ejecuta `git add` ni `git push`.

### 6. Reglas de IA para un proyecto (`IA → Reglas`)

WolfCore añade a su proyecto un bloque de instrucciones para asistentes de IA como Claude o Cursor (servicios solo en `127.0.0.1`, uso de la CLI `wolf`, el `.env` no se sube, nada de claves en archivos); su propio texto no se toca. Archivos: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursorrules`, `.windsurfrules`, `.github/copilot-instructions.md` o `.cursor/rules/wolfcore.mdc`.

1. Elija el proyecto, el archivo y el idioma del texto. El **Estado** dice si el archivo está **Sin reglas**, con las **Reglas al día** (en verde) o si **Hay una versión nueva** (en naranja) porque el bloque es de una versión anterior de WolfCore Dev.
2. Pulse **Añadir reglas de WolfCore** (o **Actualizar reglas** si ya las tiene): se muestran las líneas que cambian. El texto de las reglas nunca incluye claves ni rutas de sus datos.
3. Pulse **Escribir en el proyecto** y confirme. Solo cambia el bloque entre las marcas `WolfCore Dev reglas`. Antes se guarda una copia con fecha del archivo anterior (las 5 más nuevas por proyecto y archivo).
4. Para deshacerlo, pulse **Quitar reglas de WolfCore**: tiene la misma vista previa, confirmación y copia.
5. En **Contenido del archivo** puede escribir sus propias reglas, sin salir de la pantalla. **Añadir ficha del proyecto** agrega un resumen que cualquier asistente entiende. Al guardar se muestra qué cambia y queda una copia. Si cambia las reglas que puso WolfCore Dev pasan a ser suyas y ya no se actualizan solas.

Si el archivo cambió entre la vista previa y la escritura, no se escribe nada: vuelva a mirar la vista previa. Si las marcas están incompletas o repetidas, arréglelas a mano.

### Habilidades y contexto compartido (`IA → Habilidades`)

Una habilidad es una guía que el Chat sigue cuando su pregunta trata de ese tema (programar, encontrar errores, bases de datos, redactar…). Así responde con método y no inventa.

1. Encienda o apague las incluidas; **Copiar y editar** hace una suya a partir de ellas.
2. **Nueva habilidad** la escribe usted; **Importar SKILL.md** abre una del formato de Claude Code y otros asistentes; **Descubrir en GitHub** las busca en el navegador. Lea el texto antes de guardarlo: la IA lo sigue al pie de la letra.
3. En **Contexto compartido** escriba lo que la IA debe saber siempre. Lo leen el Chat y Zen-Pas. Con un modelo en la nube viaja a ese proveedor: no escriba claves.
4. **Herramientas MCP** lleva a conectar Claude Code, Codex, Cursor y otros con sus proyectos.

#### Plugins

Un plugin reúne habilidades y hooks en el formato de Claude Code. **Abrir carpeta** usa uno que ya tenga; **Desde GitHub** descarga una copia para mirarla. Antes de instalar verá todo lo que trae y nada se ejecuta hasta que usted lo decida. Si sus archivos cambian después de instalarlo, se detiene y se lo dice. Los servidores MCP que declare un plugin se usan desde Claude Code u otro agente, no desde aquí.

#### Hooks

Un hook es un programa (`.js`, `.php` o `.py`) que corre solo en uno de estos momentos: antes de enviar una pregunta en el Chat, al terminar una respuesta, o al aceptar un cambio de **Editar con IA** (por ejemplo, para dar formato al archivo).

1. Encienda **Permitir hooks**. Viene apagado.
2. Pulse **Añadir hook**, elija el archivo y el momento.
3. Pulse **Revisar y aprobar**: se le enseña el contenido exacto. Léalo antes de aprobar, porque un hook puede hacer en este equipo lo mismo que usted.

Si el archivo cambia después, el permiso deja de valer y se le pregunta otra vez. **Quitar permiso** lo detiene sin borrarlo.

### 7. Combos de IA (`IA → Combos`)

Un combo agrupa un proveedor (de **Nube**, o LM Studio añadido con **Usar en combos**), un modelo y un agente, y hasta 3 proveedores de **respaldo** por si el principal falla. Cada combo ocupa todo el ancho de la vista, también al ver el resultado de una prueba.

- **Aplicar a un proyecto** escribe en su `.env` el bloque de IA (URL base, `AI_MODEL`, `AI_AGENT`) **sin ninguna clave**. Las claves siguen en el almacén cifrado; si su proyecto la necesita, use **Usar en un proyecto** en **Nube**, que pide su confirmación aparte. Hay vista previa y copia con fecha del `.env`.
- **Probar la cadena** envía un mensaje fijo y muy corto (gasta tokens de su cuenta; nada de su proyecto) por la cadena: un intento por proveedor, hasta 20 s cada uno y 45 s en total. Pasa al siguiente si hay límite de cuota, falta de saldo, tiempo agotado o error del servidor o de la red, y avisa qué proveedor respondió y por qué falló cada uno.

### 8. Zen-Pas, el asistente flotante

Zen-Pas es un botón con la marca del lobo que flota sobre la interfaz y responde preguntas sobre WolfCore Dev y sobre cualquier otro tema.

- **Mover:** arrástrelo con el ratón o enfóquelo con Tab y use las flechas (Mayús, saltos grandes). Intro o Espacio abren el panel; Esc lo cierra. Queda por debajo de los diálogos, así que nunca tapa una confirmación, y con «reducir movimiento» del sistema no se anima.
- **Qué sabe:** las secciones del manual que encajan con su pregunta y un resumen del estado de la app (servicios y proyectos), sin rutas, sin archivos `.env` y sin claves. Cada pregunta va sola, sin historial.
- **Qué puede hacer por usted:** recordatorios, eventos del calendario, alarmas, temporizadores, notas, abrir una herramienta e iniciar, detener o reiniciar un servicio. Pídaselo con sus palabras («recuérdame llamar a Ana mañana a las 5», «pon un temporizador de 10 minutos», «apunta comprar café»). Zen-Pas lo prepara en una tarjeta con la fecha y los datos, y **solo se hace cuando usted pulsa el botón**. Al terminar, la tarjeta dice dónde quedó y **Ver** le lleva allí. Las peticiones claras en español o en inglés no necesitan ningún modelo de IA.
- **Qué no hace:** nada más por su cuenta. También puede sugerir un botón «Ir a…» a una pantalla, que solo navega si usted lo pulsa. Nunca ofrece túneles públicos, administrador, hosts, instalar ni borrar, y con imágenes o documentos adjuntos no propone acciones.
- **Dónde se procesa:** por omisión, en su equipo con **Ollama** (necesita un modelo instalado en **IA → Modelos locales**). Si elige un proveedor de la **Nube**, el panel avisa de que la pregunta, unos fragmentos del manual y un resumen del estado **sin nombres de proyectos** salen de su equipo, y no deja preguntar hasta que acepte el aviso. Si Ollama no tiene modelo, no se pasa a la nube por su cuenta. La aceptación del aviso vale solo para esa sesión y ese proveedor: al cambiar de proveedor hay que aceptarla otra vez. Un Ollama que escuche en `127.0.0.1` (o `[::1]`) con otro puerto cuenta como local; `localhost` y cualquier otra dirección cuentan como nube.
- **Qué rechaza:** una pregunta que parezca contener una clave o un secreto (no se envía a ningún modelo) y cualquier orden escondida en el manual o en la pregunta: el manual y el estado se tratan como datos, y lo que responde el modelo pasa por filtros (sin claves, sin enlaces, sin HTML).
- **Límites:** hasta 800 caracteres por pregunta, respuesta corta (600 tokens como máximo), 30 s de plazo y un botón **Cancelar**.
- **Capturas e imágenes:** con un modelo con **visión** (etiqueta «visión»: en Ollama sale de la ficha del modelo; en la nube, de su nombre) puede adjuntar hasta 4 imágenes PNG, JPEG, WebP o GIF de hasta 10 MB con el botón de imagen, pegándolas o arrastrándolas a la caja; por ejemplo, la captura de un error de la app. El tipo se comprueba por los bytes del archivo, no por su extensión; las imágenes grandes se reducen a 2048 px, una de más de 40 megapíxeles se rechaza sin abrirla y todas se vuelven a codificar antes de enviarse, así que no salen sus metadatos (EXIF, ubicación GPS, cámara); un GIF se envía como su primer cuadro. Si el modelo elegido no tiene visión, el botón lo explica y no se envía nada. Lo que se vea en la imagen se trata como datos, igual que el manual. Con una imagen adjunta no se aplica el filtro previo que rechaza las preguntas ajenas a la app (decide el modelo, con sus mismas reglas), y la guardia de secretos **no puede ver lo que hay dentro de una captura**: si en pantalla se ve una clave, un token o un `.env`, tápelo o recorte la captura antes de enviarla. Zen-Pas no guarda historial: las miniaturas viven solo en el panel mientras está abierta la app.

### 9. Chat libre (`IA → Chat`)

El **Chat** sirve para conversar de cualquier tema con un modelo, como en una aplicación de chat. Es lo contrario de Zen-Pas en un punto: **no ve WolfCore Dev, ni sus proyectos, ni sus archivos**. Solo recibe una instrucción neutra y corta, la conversación y lo que usted escriba, pegue o adjunte.

- **Modelo:** elija en el selector un modelo local (Ollama o LM Studio, con sus etiquetas de «Recomendado», «Liviano»… y capacidades), un proveedor de la **Nube** o un **combo** (con su estrategia y sus respaldos). Si un combo cambia de proveedor, lo avisa; solo cambia antes de empezar a responder, nunca a mitad de una respuesta.
- **Aviso de la nube:** con un proveedor en la nube (o un combo que lo incluya), la primera vez se le explica que **lo que escriba y las imágenes salen de su equipo** y que el uso puede tener un coste. Se acepta una vez por proveedor y se puede **revocar** desde el propio Chat. Si la dirección del proveedor cambia, se vuelve a pedir. Un Ollama en `127.0.0.1` (o `[::1]`) es local; `localhost` y cualquier otra dirección cuentan como nube.
- **Claves y secretos:** si el mensaje trae algo con forma de clave, token o contraseña (o un bloque de clave privada), se detiene antes de enviar y le deja **quitarlo y enviar**, **enviar así** a sabiendas o **cancelar**. Puede ser un falso positivo (por ejemplo, un identificador largo). Aunque lo envíe, el historial **nunca guarda claves**: se tapan al guardar. La clave de su proveedor jamás llega a la ventana ni al historial.
- **Respuestas:** llegan **por partes** (si el proveedor lo permite) y puede pulsar **Detener**: lo recibido queda guardado como incompleto. **Reintentar** pide otra respuesta a la última pregunta; **Copiar** copia el texto. Se dibujan con Markdown (listas, tablas, enlaces, bloques de código con su botón **Copiar**) **sin HTML**: lo que el modelo escriba como etiqueta se ve como texto, las imágenes remotas no se cargan nunca y solo los enlaces `http` y `https` se abren (en el navegador del sistema, al pulsarlos).
- **Imágenes:** el botón de adjuntar (o pegar o arrastrar una imagen) solo está activo con un modelo con **visión** (etiqueta «visión»); si no, explica por qué. Se admiten hasta 4 imágenes PNG, JPEG, WebP o GIF de hasta 10 MB; el tipo se comprueba por los bytes, una de más de 40 megapíxeles se rechaza, las grandes se reducen a 2048 px (y a 5 MB) y todas se vuelven a codificar, sin sus metadatos (EXIF, GPS), antes de enviarse. Se envían en el formato de cada proveedor y **no se guardan** en el historial (solo cuántas había).
- **Historial:** las conversaciones se guardan en este equipo, en la carpeta de datos de WolfCore Dev (`etc/chat.json`, escritura atómica, con tope de conversaciones, mensajes y tamaño; lo más antiguo se descarta primero). El título sale de la primera pregunta; puede **cambiar el nombre**, **borrar** una conversación (con confirmación), **Borrar todo** y **Exportar a .md** (diálogo de «Guardar como»). El historial no entra en los perfiles ni en las copias del entorno.
- **Archivos:** si pide una página, un programa o una tabla, cada archivo sale con su nombre. **Guardar los N archivos** los escribe juntos en la carpeta que elija, sin sobrescribir nada. **Guardar como…** guarda la respuesta en Word, PDF, Excel (sus tablas), página web o Markdown.
- **Recordatorios, eventos, alarmas, temporizadores y notas:** pídalos con sus palabras. Se preparan en una tarjeta y solo se crean cuando usted pulsa el botón. Si ya existe algo igual, se lo dice y le deja verlo.
- **Cómo está hecho WolfCore Dev:** ni el Chat ni Zen-Pas dan código ni detalles internos del programa, por respeto a la integridad del proyecto. Sí explican cómo usarlo.
- **Desde Zen-Pas:** cuando Zen-Pas rechaza una pregunta por no ser de WolfCore Dev, ofrece **Abrir en el Chat**: la pregunta queda escrita en la caja del Chat (sin contexto del programa y sin enviarse sola). Las reglas de Zen-Pas no cambian.
- **Límites:** hasta 20 000 caracteres por mensaje, 3 respuestas a la vez y, de la conversación anterior, se reenvía lo más reciente (unos 120 000 caracteres).

### 10. Voz: dictado y lectura en voz alta (`IA → Voz`)

Zen-Pas y el Chat tienen un botón de **micrófono** junto a la caja de texto, y cada respuesta un botón **Leer en voz alta**. Todo se configura en **IA → Voz**.

- **Dictar:** pulse el micrófono, hable y vuelva a pulsarlo (o espere a los 2 minutos de tope). Mientras graba se ve un punto rojo con el tiempo y una **✕** para descartar. Nada se graba sin pulsar, el micrófono se suelta al terminar y el audio **nunca se guarda**: solo se convierte en texto, que queda escrito en la caja para que lo revise antes de enviarlo. La ventana solo puede usar el micrófono (nunca la cámara ni la pantalla) y solo desde la página de la propia app; si se suelta un archivo fuera de una zona de adjuntar, la ventana no lo abre. Si cierra el panel o la ventana se oculta mientras graba, la grabación se descarta sin transcribirse.
- **Vía de dictado:**
  - **En este equipo** (por omisión): whisper.cpp transcribe sin que el audio salga del equipo. El programa y los modelos son descargas opcionales con su huella SHA-256 oficial, que se instalan en **Herramientas → Voz a texto**; aquí se elige el modelo («Automático» usa el mejor instalado).
  - **Con un proveedor:** uno de **IA → Nube** que ofrezca transcripción de audio (tipo OpenAI o compatible, por ejemplo Groq, o un servidor de Whisper en `127.0.0.1`). Se sugiere el modelo publicado (`whisper-1` en OpenAI, `whisper-large-v3-turbo` en Groq). Si su dirección no es de este equipo, el audio sale de él (también el de las notas de voz que reciba el bot de Telegram): hay que marcar que lo entiende al guardar, y si la dirección cambia se vuelve a pedir.
  - **Desactivado.**
- **Idioma:** el de la app (por omisión), detectarlo o uno fijo.
- **Si no se puede dictar,** el micrófono no graba: explica qué falta (programa, modelo, proveedor, clave o aviso) y lleva a **IA → Voz**. La API de voz del navegador no se usa: en la app necesitaría una clave de Google y enviaría el audio fuera sin control.
- **Leer en voz alta:** usa las voces de Windows, sin conexión. Se puede **pausar**, **seguir** y **parar**; los bloques de código no se leen (se dice «Bloque de código»). En **IA → Voz** puede activar **Leer las respuestas automáticamente** y elegir la voz entre las del idioma de la app (**Probar la voz**). Si Windows no tiene voces de ese idioma, se usa la predeterminada; se añaden en Configuración → Hora e idioma → Voz.
- **Coste:** si el proveedor cobra la transcripción, cada dictado aparece en **IA → Uso** como «sin precio»: la tabla de la app no tiene precios por minuto de audio y no se inventan.

### 11. Uso de la IA (`IA → Uso`)

Historial local de las solicitudes a modelos (solo cifras: nunca el texto de las preguntas ni de las respuestas). La gráfica muestra tokens o coste estimado por día y proveedor. Al pasar el ratón, una línea vertical sigue al puntero y un globo dice, para ese día, los **tokens**, las **solicitudes** y el **coste estimado**, con el reparto por proveedor; con el teclado se recorre día a día. Si su sistema pide reducir el movimiento, la línea y el globo no se animan.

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
