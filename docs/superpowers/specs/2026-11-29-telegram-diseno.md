# Telegram: avisos y control remoto (diseño, idea 20)

Fecha: 2026-11-29. Estado: **solo diseño, nada implementado.** Falta un paso del usuario: crear un bot y darnos su token en la app (ver §9). Este documento acompaña a la idea 20 de `docs/superpowers/plans/2026-11-28-etapa-f-borrador.md` (seguridad **alta**, revisión opus obligatoria antes de implementar, restricciones R1 a R6 de ese borrador).

## 1. Qué es y qué no es

Un bot de Telegram que la persona crea con @BotFather y que WolfCore Dev usa para:

- **Avisos** (de la app hacia Telegram): un servicio cayó, un respaldo terminó, un proceso de proyecto falló, hay un problema crítico del Doctor.
- **Control** (de Telegram hacia la app): ver el estado y encender o detener servicios y procesos de proyecto.

No es un túnel ni un servidor: la app **no abre ningún puerto**. Usa solo conexiones de **salida** a `https://api.telegram.org` (sondeo largo con `getUpdates`, sin webhooks). Sin administrador, sin cortafuegos (R5). Todo desactivado por omisión.

## 2. Lista obligatoria de chats permitidos

- La función **no arranca** si la lista de chats permitidos está vacía. No existe un modo «cualquiera puede escribirle al bot».
- Cada entrada es un `chat_id` numérico de Telegram (entero) con una etiqueta que escribe la persona. Se añade así: la persona escribe `/start` al bot desde su cuenta; la app muestra el `chat_id` de ese mensaje y pide **confirmar en la ventana de WolfCore Dev** que ese chat se añade (nunca se añade solo por haber escrito).
- Solo chats privados (`chat.type === 'private'`) y solo el `from.id` igual al `chat.id`. Los grupos y canales no se admiten en la primera versión.
- Todo mensaje (u otra actualización) de un chat que no esté en la lista **se ignora sin responder** (responder confirmaría que el bot existe y funciona). Solo se cuenta en un contador local, sin guardar su contenido.
- Tope: 5 chats. Quitar un chat es inmediato.

## 3. Avisos (de la app a Telegram)

- Se reutiliza el sistema de avisos existente (`packages/core/src/avisos/`, `apps/desktop/src/main/notificaciones.ts`): Telegram es **otro canal de salida**, no otra fuente. Cada tipo de aviso se activa por separado (servicio caído, respaldo terminado, proceso de proyecto fallido, problema crítico).
- El texto de un aviso sale de plantillas fijas con el **nombre del servicio o del proyecto** y un código de motivo. **Nunca** lleva rutas del equipo, contenido de `.env`, salidas de procesos, registros ni nada que `patronesSecretos.ts` marque como secreto; antes de enviar se pasa por ese filtro y, si algo coincide, se envía el texto genérico sin el dato.
- Límite de tasa: como mucho 1 aviso del mismo tipo y origen por minuto y 20 mensajes por hora en total; lo que sobre se agrupa en un resumen («3 avisos más»). Evita inundar el chat y respeta los límites de Telegram.
- Sin la app abierta no hay avisos (no hay servicio en segundo plano nuevo).

## 4. Control remoto (de Telegram a la app)

Órdenes en una **lista cerrada**, cada una con su permiso en Ajustes (todas desactivadas por omisión salvo el estado):

| Orden | Efecto | Tipo | Confirmación |
| --- | --- | --- | --- |
| `/estado` | Resumen de servicios y procesos (sin rutas ni puertos de datos) | Lectura | No |
| `/servicios` | Lista de servicios con su estado | Lectura | No |
| `/iniciar <servicio>` | Enciende un servicio instalado | Escritura | Opcional (ajuste) |
| `/detener <servicio>` | Detiene un servicio | Destructiva | **Sí, segundo mensaje** |
| `/reiniciar <servicio>` | Detiene y vuelve a encender | Destructiva | **Sí, segundo mensaje** |
| `/detenertodo` | Detiene todos los servicios | Destructiva | **Sí, segundo mensaje** |

- Los nombres de servicio se resuelven contra la lista real de servicios de la app: lo que no coincide exactamente se rechaza. Nada de texto libre que acabe en una orden de sistema, nada de ejecutar comandos, abrir archivos ni leer registros. No se puede apagar el equipo, ni tocar procesos ajenos a la app (por PID propio, nunca por nombre).
- **Confirmación en un segundo mensaje:** una orden destructiva no actúa. El bot contesta con un **código de un solo uso de 6 dígitos**, válido 60 segundos, ligado a ese chat y a esa orden exacta («para confirmar `detener mysql`, responda `confirmar 483920`»). Solo `confirmar <código>` desde el mismo chat ejecuta la acción; cualquier otro mensaje o el vencimiento la cancelan. Un código usado o vencido no sirve, y tras 3 códigos erróneos el chat queda en pausa 10 minutos.
- La confirmación se comprueba en el **núcleo** (`confirmado === true` real), igual que el resto de acciones destructivas: la capa de Telegram solo la gestiona.
- Cada orden recibida y su resultado se registran (§7) y se envía una respuesta con el resultado.

## 5. Token del bot y almacén de secretos

- El token se pega **una vez** en Ajustes, en un campo de contraseña, y se guarda solo en el almacén de secretos (`apps/desktop/src/main/secretos.ts`, `AlmacenCredenciales`, con `safeStorage`). Nunca en `config.json`, en el repositorio, en respaldos o perfiles exportados, en variables de entorno, en archivos de terceros ni en capturas.
- El renderer nunca recibe el token de vuelta: solo ve «guardado» o «no guardado», y la acción «borrar». La verificación al guardarlo (`getMe`) la hace el proceso principal.
- **La API de Telegram lleva el token en la propia ruta de la URL** (`https://api.telegram.org/bot<TOKEN>/método`). Por eso: la URL completa **no se registra nunca** (ni en registros, ni en errores, ni en trazas, ni en el historial de red de la app); si hay que escribir algo, se escribe solo el **nombre del método** (`getUpdates`, `sendMessage`). Los errores de red se reconstruyen con un mensaje propio sin la URL, y el objeto de error original (que la contiene) se descarta. Una prueba comprobará que ningún texto registrado en un fallo contiene el token ni la forma `bot<dígitos>:`.
- Si el token se filtra, la persona lo revoca con @BotFather (`/revoke`) y pega el nuevo; la app no lo recuerda.

## 6. Red y arquitectura

- Módulo nuevo `packages/core/src/telegram/` con dependencias inyectadas (cliente HTTP, reloj, almacén de secretos, núcleo de servicios), probado con dobles: **ninguna prueba toca `api.telegram.org`**.
- Cliente HTTP mínimo con `fetch` (sin librería de bots: la superficie es de tres métodos: `getMe`, `getUpdates` con sondeo largo y `sendMessage`), con plazo, tope de tamaño de respuesta, solo `https` y solo el host `api.telegram.org`; sin seguir redirecciones; mensajes de hasta 4096 caracteres.
- Una sola instancia de sondeo; se detiene al cerrar la app, al quitar el token o al vaciar la lista de chats. Si Telegram no responde, reintentos con espera creciente; no afecta al resto de la app.
- Solo proceso principal; el renderer habla por IPC con claves cerradas (activar, lista de chats, permisos por orden, probar con un mensaje).

## 7. Qué se registra

Se registra, en el registro local de la app (con la rotación habitual), **solo**:

- activar y desactivar la función, añadir y quitar un chat (con el `chat_id`);
- el **nombre de la orden** y el **id del chat**, la hora y el resultado (`ok`, `rechazada`, `sin confirmar`, `vencida`, `error`);
- el nombre del **método** de la API usado y el código de estado HTTP;
- el contador de mensajes ignorados de chats no permitidos.

**No se registra:** el token, la URL completa, el texto de los mensajes recibidos de chats no permitidos, el texto de los avisos, nombres de usuario de Telegram ni contenido de proyectos.

## 8. Qué tendría que probar el usuario (cuando se implemente)

1. Crear un bot de prueba con @BotFather y pegar su token; ver que Ajustes solo muestra «guardado» y que `config.json` no lo contiene.
2. Arrancar sin chats en la lista: no debe arrancar. Añadir solo su chat tras `/start` y confirmar en la ventana.
3. Provocar un aviso (detener un servicio por fuera) y recibirlo.
4. `/estado` desde su chat; `/detener mysql` debe pedir el código y no hacer nada hasta `confirmar <código>`; probar un código equivocado y uno vencido.
5. Escribir al bot desde **otra cuenta**: no debe responder nada.
6. Revisar los registros: ni el token ni la URL de la API.

## 9. Pendiente del usuario

- Decidir si se hace (idea 20 es «muy útil» pero de riesgo **alto**).
- Crear el bot en Telegram con @BotFather y guardar su token cuando exista la pantalla (no antes: nada lo necesita hoy).
- Decidir si quiere solo avisos (más simple y seguro) o también control remoto.
- La implementación pasa por revisión opus (red hacia fuera, secretos, órdenes que llegan desde fuera) antes de fusionar.
