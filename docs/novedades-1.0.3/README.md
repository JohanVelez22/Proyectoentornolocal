# Novedades de WolfCore Dev 1.0.3

Lo que cambia de la versión 1.0.2 a la 1.0.3, en lenguaje sencillo: primero lo nuevo, después lo que se corrigió.

> Todas las capturas usan datos **ficticios**: proyectos `.test`, bases y cuentas que no existen.

Para actualizar, abra **Ajustes → Actualizaciones** o acepte el aviso de versión nueva. Sus proyectos y datos se conservan.

## Índice

- [Menú «⋯» en las versiones](#menú--en-las-versiones)
- [Abrir la carpeta de datos del servidor](#abrir-la-carpeta-de-datos-del-servidor)
- [Varias bases de un proyecto](#varias-bases-de-un-proyecto)
- [F10 para el asistente Zen-Pas](#f10-para-el-asistente-zen-pas)
- [Correcciones](#correcciones)

## Menú «⋯» en las versiones

En la pestaña **Versiones**, la fila de una versión instalada separa sus acciones para no abrumar. En línea quedan lo de cada día: el **puerto** (en instancias), **Actualizar**, el interruptor de encender, la estrella de **predeterminar** y **Desinstalar**. Lo que casi nunca hace falta pasa a un menú **⋯**:

- **Resolver** un bloqueo.
- **Usar esta versión** para la instancia de su serie.
- Confirmar el **cambio de puerto**.

El **⋯** solo aparece cuando alguna de esas acciones tiene sentido; si no, la fila va más limpia. Cada opción del menú dice su verbo, y el botón **⋯** es un icono neutro, como los demás accesos.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Menú «⋯» de una versión bloqueada con «Resolver», oscuro](capturas/versiones-menu-mas-oscuro.png) | ![Menú «⋯» de una versión bloqueada con «Resolver», claro](capturas/versiones-menu-mas-claro.png) |

## Abrir la carpeta de datos del servidor

En **Bases de datos**, el menú **…** de cada base añade **«Abrir carpeta de datos del servidor…»**: la carpeta donde el motor (MySQL, MariaDB, PostgreSQL…) guarda sus archivos internos.

- Antes de abrirla, **avisa** de que son archivos internos del motor: no se editan ni se mueven, o el servidor podría dejar de arrancar. Para copiar una base está **«Respaldar»**.
- La opción **solo aparece si esa carpeta existe** en su equipo.
- La ruta la resuelve el núcleo a partir de la instalación del motor; **nunca una ruta que venga de la interfaz**.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Menú de una base con «Abrir carpeta de datos del servidor…», oscuro](capturas/bd-carpeta-datos-oscuro.png) | ![Menú de una base con «Abrir carpeta de datos del servidor…», claro](capturas/bd-carpeta-datos-claro.png) |

## Varias bases de un proyecto

Cuando un proyecto declara **más de una base** en su `.env` —por ejemplo, **CodeIgniter 4** con varios grupos de conexión—, el menú de base de su tarjeta lo refleja:

- Una entrada **«Abrir «<base>» en Adminer»** por cada base **del mismo motor que la conexión principal**. Adminer abre con las credenciales de ese proyecto, así que una base de otro motor no se ofrece ahí (daría un error engañoso).
- Si alguna base es de **PostgreSQL**, **«Abrir en pgAdmin»**, que la cubre.

El menú ahora lleva **iconos**, como el de Bases de datos. Con una sola base, el menú es **exactamente el de siempre** (Adminer o phpMyAdmin, «Ver en Bases de datos» y Redis). Elegir una base solo cambia **cuál se preselecciona** en el gestor; las credenciales del proyecto no cambian.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Menú de base con una entrada de Adminer por base y «Abrir en pgAdmin», oscuro](capturas/proyecto-multibase-oscuro.png) | ![Menú de base con una entrada de Adminer por base y «Abrir en pgAdmin», claro](capturas/proyecto-multibase-claro.png) |

## F10 para el asistente Zen-Pas

La tecla **F10** trae el asistente **Zen-Pas** si estaba oculto o cerrado, y lo cierra si está abierto. Un atajo para pedir ayuda sin buscar el botón.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Asistente Zen-Pas abierto con F10, oscuro](capturas/bot-f10-oscuro.png) | ![Asistente Zen-Pas abierto con F10, claro](capturas/bot-f10-claro.png) |

<!--
  Editor de código (pendiente de la decisión del usuario): si elige la opción A o la B, el editor
  se suma a esta misma 1.0.3. Ampliar aquí con su sección y capturas cuando se decida.
-->

## Correcciones

### Túnel «Rápido» recién encendido

El túnel **«Rápido»** (sin cuenta) ya no entrega su dirección `trycloudflare.com` hasta que cloudflared **confirma la conexión** con el borde. Así se evita que, al abrirlo recién creado, el navegador diera `DNS_PROBE_POSSIBLE` porque el subdominio aleatorio aún no resolvía. Vale igual para **Compartir**, que usa el mismo proveedor.

### Más correcciones

- **pgAdmin:** el botón para abrirlo avisa **«Abriendo pgAdmin…»** con su indicador mientras se prepara, en todos los idiomas.
- **Pestaña Versiones:** un plan de parche de PHP vacío ya no rompe la pantalla.
- **«Mostrar versiones antiguas»:** el interruptor refleja la preferencia guardada aunque llegue con retraso, sin recargar de más al abrir.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Interruptor «Mostrar versiones antiguas» reflejando la preferencia, oscuro](capturas/versiones-antiguas-interruptor-oscuro.png) | ![Interruptor «Mostrar versiones antiguas» reflejando la preferencia, claro](capturas/versiones-antiguas-interruptor-claro.png) |

- **Optimizar Windows:** la tarjeta vuelve a mostrar su icono.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Tarjeta «Optimizar Windows» con su icono, oscuro](capturas/optimizar-windows-icono-oscuro.png) | ![Tarjeta «Optimizar Windows» con su icono, claro](capturas/optimizar-windows-icono-claro.png) |

- **Correo (SMTP):** el ejemplo de usuario se ajusta al proveedor elegido, el texto de ayuda respira mejor y **«Crear contraseña de aplicación»** de la guía de Gmail va en su propia línea.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Guía de Gmail con el botón en su propia línea, oscuro](capturas/smtp-gmail-boton-oscuro.png) | ![Guía de Gmail con el botón en su propia línea, claro](capturas/smtp-gmail-boton-claro.png) |

- **Dominios:** el acceso **«Dominios»** de Túneles ya trae su descripción como los demás, y una línea aclara que **«Configurar el túnel»** abre el proyecto en la pantalla de Proyectos.

| Tema oscuro | Tema claro |
| --- | --- |
| ![«Dominios» en Túneles con su descripción, oscuro](capturas/tuneles-dominios-descripcion-oscuro.png) | ![«Dominios» en Túneles con su descripción, claro](capturas/tuneles-dominios-descripcion-claro.png) |

- **Foco del dominio:** el anillo de foco del dominio de un proyecto usa el color de acento del tema.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Foco del dominio con el color de acento, oscuro](capturas/proyecto-dominio-foco-oscuro.png) | ![Foco del dominio con el color de acento, claro](capturas/proyecto-dominio-foco-claro.png) |

- **Inicio:** el mosaico **«hosts»** lleva al Doctor a revisar el archivo hosts.
- **Telegram:** el marcador del argumento de cada orden se traduce.
- **Diseño coherente:** los botones de navegar, mostrar o desplegar ya no salen en rojo; los desplegables usan el azul del tema al pasar el cursor y marcan más la selección; los colores de aviso y error salen de los tokens del tema; y se ajustó el espaciado a los tokens de la rejilla, con limpieza de estilos muertos.
- **Instalar en Linux y macOS:** si conda-forge acaba de publicar una versión y su índice aún no la ofrece, se instala la anterior verificada y se avisa cuál quedó. Al actualizar un servidor, si no hay nada nuevo disponible, no se detiene ni se toca, y se avisa.
- **Traducciones:** se completaron en los 16 idiomas las cadenas nuevas de esta versión.
