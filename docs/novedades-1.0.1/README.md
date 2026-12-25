# Novedades de WolfCore Dev — de la 1.0.0 a la 1.0.1

Esta es la lista de mejoras que trae la versión 1.0.1 frente a la 1.0.0, explicadas en lenguaje
sencillo y con una captura de cada una, en tema **claro** y **oscuro**.

> Todas las capturas se generan con datos **ficticios** (proyectos `.test`, carpetas
> `C:\Proyectos\demo`, claves y cuentas que no existen): no sale nada de ningún equipo real. Las
> imágenes están en [`capturas/`](capturas/). Las pantallas con mucho texto se comprobaron también en
> inglés, portugués y alemán, sin que nada se recorte.

---

## Revisar proyecto: ahora con pestañas

«Revisar proyecto» pasa a ser un **paraguas con tres pestañas**, para tener en un solo sitio todo lo
que ayuda a dejar un proyecto a punto antes de publicar:

- **Funcionamiento** — recorre el sitio como un visitante y avisa de páginas rotas, enlaces caídos y
  problemas al cargar, con la opción de iniciar sesión antes de revisar y de guardar capturas de
  evidencia. No envía formularios ni borra nada.
- **Seguridad** — busca fallos de seguridad conocidos (ver la sección siguiente).
- **Recorridos** — pruebas que recorren el sitio como lo haría una persona (más abajo).

| Tema oscuro | Tema claro |
| --- | --- |
| ![Revisar proyecto, pestañas, oscuro](capturas/revisar-proyecto-oscuro.png) | ![Revisar proyecto, pestañas, claro](capturas/revisar-proyecto-claro.png) |

---

## Seguridad: auditorías propias del proyecto en `.md`

Además de las comprobaciones que ya trae el programa (inyección SQL, cabeceras que faltan, etc.), ahora
**cada proyecto puede definir sus propias auditorías** en archivos `.md` dentro de
`.wolfcore/auditorias/`. Son extensibles por la persona sin tocar el programa: cada archivo describe,
en un formato sencillo y cerrado, una comprobación sobre el sitio local (pedir una ruta y mirar la
respuesta). Se ejecutan con los mismos límites que las del programa: solo el **propio** sitio local,
solo lectura, nunca otro equipo ni otro puerto.

Los hallazgos propios aparecen en su propio bloque, **«Auditorías propias del proyecto»**, cada uno con
su nivel, qué se encontró y **cómo arreglarlo**.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Auditorías .md, oscuro](capturas/revisar-seguridad-oscuro.png) | ![Auditorías .md, claro](capturas/revisar-seguridad-claro.png) |

---

## Recorridos

Los **Recorridos** son pruebas que recorren el sitio local como lo haría una persona: ir a una página,
escribir en un campo, pulsar un botón, comprobar que aparece un texto… Cada paso deja una captura y, si
algo falla, el recorrido dice en qué paso y cómo arreglarlo. Se pueden **correr** de uno en uno o
todos, crear **nuevos** a mano o **generarlos con IA** a partir de una descripción.

Las **credenciales de prueba** del proyecto se guardan cifradas aparte, nunca dentro del archivo del
recorrido, y los recorridos solo se ejecutan contra el sitio local.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Recorridos, oscuro](capturas/recorridos-oscuro.png) | ![Recorridos, claro](capturas/recorridos-claro.png) |

---

## Probar con IA

Dentro de Recorridos, **«Probar con IA»** deja describir en lenguaje natural lo que quiere probar («ir
a /acceder, escribir el correo y la clave, pulsar Entrar y comprobar que aparece Panel») y la IA
**conduce el navegador paso a paso**. Usa el modelo local que tenga configurado, con un tope de tiempo
y confirmación, y las credenciales de prueba como referencia.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Probar con IA, oscuro](capturas/probar-ia-oscuro.png) | ![Probar con IA, claro](capturas/probar-ia-claro.png) |

---

## Crear imágenes

Una herramienta nueva para **generar imágenes con IA** sin salir de WolfCore Dev. Se escribe una
descripción, se eligen tamaño y estilo, y la imagen se guarda en el proyecto, con galería e historial;
se puede copiar, descargar o enviar a la papelera. Admite varios proveedores:

- **Gemini (Nano Banana)** y **OpenAI**, con la clave guardada en el almacén de secretos (solo se usa
  en el proceso principal; nunca viaja al navegador de la aplicación).
- **Stable Diffusion WebUI** y **ComfyUI** en el propio equipo (127.0.0.1), sin clave.
- **Ollama**, si el modelo instalado sabe trabajar con imágenes.

También se puede **subir una imagen** para que el modelo la modifique. Si falta la clave o no hay
modelo, saldo o servidor local en marcha, el error lo explica con claridad. Además, el **Chat** entiende
cuando se le pide una imagen («créame una imagen de…») en los 16 idiomas y la genera ahí mismo; la
primera vez que se usa un proveedor de nube en un proyecto, pide confirmar el aviso de la nube.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Crear imágenes, oscuro](capturas/crear-imagenes-oscuro.png) | ![Crear imágenes, claro](capturas/crear-imagenes-claro.png) |

---

## Traducir y explicar

En el **editor de código**, los **registros**, los **errores** y los **terminales** aparece el botón
**«Traducir y explicar»**: pide a la IA una explicación en lenguaje llano de lo que está mirando (un
error, una línea de registro, un trozo de código) en su idioma. Si el modelo elegido sale a la nube y no
está aceptado, no envía nada.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Traducir y explicar, oscuro](capturas/traducir-explicar-oscuro.png) | ![Traducir y explicar, claro](capturas/traducir-explicar-claro.png) |

---

## Editar con IA: revisión cambio a cambio

«Editar con IA» ahora deja **revisar los cambios uno a uno**: se ve el antes (rojo) y el después
(verde) de cada bloque, con **Aceptar este / Rechazar este**, ir al **anterior** o al **siguiente**,
**deshacer** y **rehacer**, y aceptar o rechazar un archivo entero. Con el **modo aprender** encendido,
cada cambio explica en lenguaje llano qué hace y por qué.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Editar con IA, revisión, oscuro](capturas/editar-ia-revision-oscuro.png) | ![Editar con IA, revisión, claro](capturas/editar-ia-revision-claro.png) |

---

## Explorador de datos y «Herramientas para ver sus datos»

En **Bases de datos**, un bloque nuevo, **«Herramientas para ver sus datos»**, reúne las formas de ver y
consultar sus bases: el **Explorador de datos** integrado (sin instalar nada), **phpMyAdmin**,
**Adminer** y **DBeaver**, cada uno con su acceso según el motor.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Herramientas para ver sus datos, oscuro](capturas/herramientas-datos-oscuro.png) | ![Herramientas para ver sus datos, claro](capturas/herramientas-datos-claro.png) |

El **Explorador de datos** abre una ventana para mirar las tablas y consultar los datos: lista de
tablas, filas con paginación, filtros y una pestaña de **Consulta SQL**. La lectura va en solo lectura;
una escritura pide confirmación.

| Tema oscuro | Tema claro |
| --- | --- |
| ![Explorador de datos, oscuro](capturas/explorador-datos-oscuro.png) | ![Explorador de datos, claro](capturas/explorador-datos-claro.png) |

---

## Otras mejoras y correcciones

Sin captura propia, pero parte de la 1.0.1:

- **Explorador de datos (seguridad):** el rol de solo lectura de MySQL/MariaDB ya no aplica el permiso
  sobre todas las bases del servidor, solo donde debe.
- **pgAdmin:** «Restablecer pgAdmin» exige la clave perdida y una confirmación nativa antes de actuar.
- **FTP:** se reintenta el puerto pasivo en la carrera en vez de dejar colgado al cliente.
- **Catálogo en línea:** se reintenta ante fallos transitorios al leer un índice y se descarta una
  respuesta inválida o demasiado grande, siguiendo con el catálogo que ya tiene la aplicación.
- **Robustez general:** más pruebas y endurecimiento de los recorridos y de «Probar con IA» (peligro por
  elemento real, tope de tiempo duro, credenciales de prueba como referencia).
