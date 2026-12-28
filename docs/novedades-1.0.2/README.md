# Novedades de WolfCore Dev 1.0.2

Lo que cambia de la versión 1.0.1 a la 1.0.2, en lenguaje sencillo: primero lo nuevo, después lo que se corrigió.

> Todas las capturas usan datos **ficticios**: proyectos `.test`, servidores y cuentas que no existen.

Para actualizar, abra **Ajustes → Actualizaciones** o acepte el aviso de versión nueva. Sus proyectos y datos se conservan.

## Índice

- [Conexión remota](#conexión-remota)
- [Editor de código con IA](#editor-de-código-con-ia)
- [Túnel VPN con WireGuard](#túnel-vpn-con-wireguard)
- [Optimizar Windows](#optimizar-windows)
- [Dominios y subdominios](#dominios-y-subdominios)
- [Certificados Let's Encrypt](#certificados-lets-encrypt)
- [Arreglar problemas](#arreglar-problemas)
- [Diseño y velocidad](#diseño-y-velocidad)
- [Correcciones](#correcciones)

## Conexión remota

Un solo sitio para entrar a sus servidores con la IP, el usuario y la contraseña, al estilo de Escritorio remoto y Remmina. Está en **Herramientas → Red → Conexión remota**.

- **Linux o VPS:** abre una terminal SSH en pestañas.
- **Windows:** abre el Escritorio remoto con todo ya escrito, en pantalla completa, en todos los monitores o en ventana.
- Los servidores se guardan por **grupos**, con buscador, y la contraseña queda **cifrada**.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Conexión remota con los servidores guardados, oscuro](capturas/conexion-remota-oscuro.png) | ![Conexión remota con los servidores guardados, claro](capturas/conexion-remota-claro.png) |

Con una conexión SSH abierta, el botón **Archivos** deja subir, bajar, renombrar y borrar archivos del servidor. Si ya existe uno con ese nombre, pregunta antes de reemplazarlo.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Archivos del servidor junto a la terminal, oscuro](capturas/conexion-remota-archivos-oscuro.png) | ![Archivos del servidor junto a la terminal, claro](capturas/conexion-remota-archivos-claro.png) |

El escritorio de Windows se ve en la ventana del propio sistema, no dentro de WolfCore Dev. No incluye VNC.

Además, el panel local de **Archivos** abre carpetas de red por su ruta `\\servidor\recurso`. WolfCore Dev **nunca ve ni guarda su contraseña**: quien da el acceso es Windows, que pide las credenciales en su propia ventana la primera vez. Solo se usan las rutas que usted añade a mano y confirma.

Con una sesión abierta, el botón **Archivos** tiene un modo de **dos paneles** (estilo WinSCP): su equipo a un lado, el servidor al otro, y **Copiar al servidor** / **Copiar aquí** entre ambos. El panel de su equipo puede abrir una carpeta de red por su ruta `\\servidor\recurso`.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Dos paneles: carpeta de red y servidor, oscuro](capturas/smb-oscuro.png) | ![Dos paneles: carpeta de red y servidor, claro](capturas/smb-claro.png) |

Para añadir una carpeta de red se escribe su ruta `\\servidor\recurso`; **el sistema pide el usuario** (no se activa SMB1) y la contraseña queda en Windows, nunca en WolfCore Dev. Las rutas añadidas se recuerdan para reabrirlas.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Añadir un recurso de red por su ruta, oscuro](capturas/smb-red-oscuro.png) | ![Añadir un recurso de red por su ruta, claro](capturas/smb-red-claro.png) |

## Editor de código con IA

El editor y la IA quedan **juntos**, como en Cursor o Antigravity: el botón **IA** abre un panel al lado del código. **Editar con IA** sigue como acceso directo para quien solo quiere pedir un cambio.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Editor de código con el panel de IA, oscuro](capturas/editor-con-ia-oscuro.png) | ![Editor de código con el panel de IA, claro](capturas/editor-con-ia-claro.png) |

Los cambios se revisan en su propia pestaña, en rojo y verde, y nada se escribe hasta que usted lo acepta. Para preguntar por unas líneas, selecciónelas y pulse **Ctrl+L**.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Cambios propuestos por la IA dentro del editor, oscuro](capturas/editor-con-ia-cambios-oscuro.png) | ![Cambios propuestos por la IA dentro del editor, claro](capturas/editor-con-ia-cambios-claro.png) |

**Con modelos pequeños** acierta mejor los archivos y, si no lo consigue, dice por qué y qué hacer.

## Túnel VPN con WireGuard

Desde **Herramientas → Red → WireGuard** se ven sus túneles VPN, con su estado, sus direcciones y sus pares. Sirve para entrar a una red privada o unir equipos sin exponer nada a internet.

- La **clave privada nunca sale del equipo** ni se muestra: se guarda cifrada y en pantalla aparece enmascarada.
- Cada túnel se enciende o apaga con un interruptor, y se ve si está activo, inactivo o ausente.
- Si WireGuard no está instalado, WolfCore Dev lo dice y explica cómo ponerlo.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Túneles de WireGuard con su estado, oscuro](capturas/wireguard-oscuro.png) | ![Túneles de WireGuard con su estado, claro](capturas/wireguard-claro.png) |

## Optimizar Windows

**Herramientas → Sistema → Optimizar Windows** reúne ajustes de privacidad, apariencia, servicios y energía en una sola lista, cada uno explicado. Todo es **reversible** y **nada se aplica sin que usted lo confirme**.

- Antes de tocar nada, crea un **punto de restauración** en su propia ventana de permiso; si no se puede, dice por qué y le deja decidir.
- Los cambios se aplican en otra ventana de permiso, aparte de la del punto de restauración.
- «Alto rendimiento» solo viene marcado de antemano si el portátil está enchufado.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Lista de optimizaciones reversibles, oscuro](capturas/optimizar-oscuro.png) | ![Lista de optimizaciones reversibles, claro](capturas/optimizar-claro.png) |

## Dominios y subdominios

En el detalle de un proyecto, el apartado **Dominios** reúne el dominio local, los subdominios comodín y los accesos a certificados y túneles.

- El dominio local (por ejemplo `tienda-demo.test`) resuelve en `127.0.0.1` en su equipo, con HTTPS de la autoridad local; no sale del equipo.
- Los **subdominios comodín** `*.dominio` se configuran ahí mismo, para APIs, paneles o versiones.
- Desde ahí se salta a **Certificados HTTPS** o a **Compartir en internet** con un túnel.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Dominio local y subdominios del proyecto, oscuro](capturas/dominios-oscuro.png) | ![Dominio local y subdominios del proyecto, claro](capturas/dominios-claro.png) |

## Certificados Let's Encrypt

En **Certificados** puede pedir un certificado real de Let's Encrypt para un dominio de internet propio, por el camino manual, **sin dar las claves de su proveedor de DNS**. La clave privada se guarda en su equipo y nunca sale de él.

- Un **entorno de pruebas** para ensayar sin límites antes del certificado definitivo.
- Los certificados guardados avisan de su vencimiento con claridad: **«vence pronto»** en rojo cuando quedan pocos días, **«conviene renovar»** en ámbar, y los días restantes en verde cuando van sobrados.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Certificados Let's Encrypt con el aviso de vencimiento, oscuro](capturas/lets-encrypt-oscuro.png) | ![Certificados Let's Encrypt con el aviso de vencimiento, claro](capturas/lets-encrypt-claro.png) |

## Arreglar problemas

### Permisos explicados

Cuando algo necesita permiso de administrador, WolfCore Dev lo pregunta primero en su propia ventana: para qué es y qué verá después. La ventana de seguridad de Windows sigue apareciendo, porque es del sistema y ningún programa puede quitarla, pero ya no aparece por sorpresa.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Ventana propia que explica el permiso, oscuro](capturas/permiso-doctor-oscuro.png) | ![Ventana propia que explica el permiso, claro](capturas/permiso-doctor-claro.png) |

### Doctor y Solucionar

- **Volver a comprobar** en una tarjeta de Doctor revisa solo esa, no todas.
- **Solucionar** lleva cada problema de **Revisar proyecto** a la IA con los archivos exactos y después comprueba si quedó resuelto.
- Doctor ya no avisa del puerto 443 si usted no usa HTTPS, reconoce un servicio propio que quedó suelto y lo cierra, y comprueba que Nginx arranque al cambiarle el puerto.

## Diseño y velocidad

- Los botones de detener vuelven a un **rojo vivo**.
- Cada botón lleva el color de lo que hace. El naranja queda solo para cancelar, cerrar y volver.
- En la barra superior, notificaciones y tema tienen el mismo borde que memoria y disco.
- Las capacidades de un modelo de IA llevan siempre el mismo emoji; las acciones, siempre icono.
- Los apartados que tardaban entre 3 y 8 segundos muestran al momento lo último que se supo y se actualizan por detrás.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Servicios con los botones en su color, oscuro](capturas/servicios-colores-oscuro.png) | ![Servicios con los botones en su color, claro](capturas/servicios-colores-claro.png) |

La consola de prueba de **Crear scripts** es negra, sin el azul ni los tres puntos de ventana.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Consola de prueba de Crear scripts, oscuro](capturas/crear-scripts-consola-oscuro.png) | ![Consola de prueba de Crear scripts, claro](capturas/crear-scripts-consola-claro.png) |

## Correcciones

- **pgAdmin y DBeaver** se abren con sus bases ya configuradas, y «Reparar» arregla de verdad pgAdmin sin tocar sus bases.
- **Iniciar todo** ya no dice que falló cuando Nginx ya estaba encendido.
- **Revisar archivo:** el resultado de un archivo ya no puede aparecer sobre otro elegido después.
- **Chat:** al volver a una conversación, la imagen pedida se muestra de nuevo en vez de crearse, y cobrarse, otra vez.
- **Restaurar una copia** hecha con otra contraseña: ahora la pide.
- **Contenedores:** al cambiar entre Docker y Podman se vuelve a leer la lista.
- **Agenda y Google:** corregidos el envío y la copia de eventos.
- **Mejorar imagen** ya no ofrece instalar un programa que no se podía instalar.
- **Git de proyectos (Subir, Bajar, Historial):** guardar un commit que empieza por «#» (como «#12 arregla el login») ya no vacía el mensaje; **Subir** funciona aunque el remoto no se llame «origin»; avisa con claridad al intentar subir sin ningún commit (y el botón deshabilitado dice por qué); se aceptan ramas con tildes o ñ (como «corrección»); se puede **cambiar a una rama que solo está en el remoto** (ahora aparece en la lista y crea la copia local que la sigue); y los errores de **Traer** salen explicados y en su idioma, sin texto técnico ni claves a la vista.
