<h1 align="center">WolfCore Dev</h1>

<p align="center"><strong>Su entorno de desarrollo local para Windows, Linux y macOS, todo en una sola aplicación.</strong><br />
Servidor web, PHP, bases de datos, HTTPS, túneles, correo de prueba e IA, sin consolas ni configuración a mano.</p>

<p align="center">
  <a href="../../releases/latest"><img src="https://img.shields.io/github/v/release/lacuevadezenpas/WolfCore-Dev?filter=v*&label=versi%C3%B3n&color=5b5bd6" alt="Última versión publicada" /></a>
  <img src="https://img.shields.io/badge/Windows-10%20y%2011-0078d4" alt="Windows 10 y 11" />
  <img src="https://img.shields.io/badge/Linux-x64%20y%20ARM-e95420" alt="Linux x64 y ARM" />
  <img src="https://img.shields.io/badge/macOS-13%20o%20posterior-555555" alt="macOS 13 o posterior" />
  <img src="https://img.shields.io/badge/idiomas-16-2da44e" alt="16 idiomas" />
</p>

<p align="center">
  <a href="../../releases/latest"><strong>Descargar la última versión</strong></a> ·
  <a href="../../releases">Novedades de cada versión</a> ·
  <a href="../../issues/new/choose">Reportar un problema</a>
</p>

https://github.com/user-attachments/assets/72983150-3767-4d53-b321-76c1f4478ca6

<p align="center">
  Video de presentación (49 segundos) · Voz: Microsoft Azure (Alonso)
</p>

![Pantalla de Inicio: servicios encendidos, proyectos, rendimiento del equipo y procesos](docs/capturas/inicio.png)

WolfCore Dev instala, enciende y vigila lo que hace falta para programar sitios y aplicaciones web en su
propio equipo. Sirve para Laravel, WordPress, CodeIgniter, Symfony, FastAPI, Node o un sitio estático, y
está pensado para que alguien que empieza pueda usarlo sin pelear con archivos de configuración.

> Este repositorio contiene **los instaladores** y el espacio para reportar errores y pedir funciones.

## Qué hace

- **Proyectos:** cree uno nuevo, clónelo de GitHub o use una carpeta que ya tenga. WolfCore Dev reconoce
  qué es, instala lo que le falta y le da su dirección `.test` con HTTPS. Si algo impide arrancarlo,
  «Reparar todo» lo arregla en un clic y le explica qué falló y qué hizo; desde el mismo proyecto cambia
  la versión de PHP, Node o Python.

- **Revisar proyecto:** un paraguas con tres pestañas. **Funcionamiento** lo recorre como un visitante y avisa
  de páginas rotas y enlaces caídos (puede iniciar sesión antes y guardar capturas; no envía formularios ni
  borra nada). **Seguridad** reúne los fallos conocidos y las **auditorías propias** que cada proyecto define en
  archivos `.md`. **Recorridos** son pruebas que recorren el sitio como una persona (ir a una página, escribir,
  pulsar, comprobar un texto), creadas a mano o **generadas con IA**; con **Probar con IA** describe en lenguaje
  natural lo que quiere probar y la IA conduce el navegador paso a paso. «Comprobar si abre» explica los errores
  404, 500 y 502.

- **Auditar seguridad:** busca fallos de seguridad conocidos en el proyecto y le da un informe ordenado por
  gravedad, con dónde está cada cosa y cómo arreglarla. Solo lee: revisa el código (inyección de SQL, secretos
  escritos en el código, `.env` versionado, depuración activa, CORS abierto…) y, si lo deja, hace sondas de solo
  lectura al sitio local (archivos expuestos, listados de carpetas, cabeceras y cookies de seguridad). Nunca
  ejecuta nada, nunca toca su base de datos y nunca sale de su equipo. Guarda capturas como evidencia, que puede
  borrar, y copia el informe.

- **Editar con IA:** pida un cambio con sus palabras y vea en rojo lo que se quita y en verde lo que se pone,
  con el proyecto funcionando al lado. Revise cambio a cambio (Anterior, Siguiente, Ctrl+Z y Ctrl+Y) y acepte
  o rechace cada uno; nada se escribe antes. Deje un **comentario** en cualquier cambio («usa una constante
  aquí») y la IA lo corrige con su siguiente mensaje, como en Antigravity. Con el **Modo aprender**, cada cambio
  explica qué hace y por qué. Con la IA de su equipo, sus claves de la nube o su suscripción.

- **GitHub en cada proyecto:** avisa si hay cambios por traer; guardar, subir, traer, deshacer cambios y seguir
  la actividad sin consolas. La IA (local, de la nube o de su suscripción) le sugiere el mensaje de cada cambio.

- **Pruebas:** busca las que trae el proyecto (PHP, Node.js, Python, Go, Rust, .NET, Java, Rails…), las ejecuta
  sin tocar su base de datos real y dice por su nombre las que fallaron.

- **Diagrama de servicios:** todo lo que usa cada proyecto, con su estado real, y un botón para encender lo que falta.

- **Servicios:** Nginx, varias versiones de PHP a la vez, MySQL, MariaDB, PostgreSQL, Redis, MongoDB, Node,
  Python y más, descargados de sus fuentes oficiales y comprobados antes de usarlos.

- **Bases de datos:** crear, respaldar, restaurar e importar, y ver a qué proyecto pertenece cada una.

- **Explorador de datos:** vea las tablas de MySQL, MariaDB y PostgreSQL y recorra las filas con filtros, sin salir
  de WolfCore Dev. En **solo lectura** por defecto (el servidor rechaza cualquier escritura); con el interruptor de
  escritura, una sentencia que cambie datos pide confirmación en una ventana del sistema que dice cuántas filas
  afecta. Un bloque **«Herramientas para ver sus datos»** reúne el Explorador, **pgAdmin** (viene dentro de
  PostgreSQL), **DBeaver**, phpMyAdmin y Adminer, cada uno con Instalar, Abrir o Reparar.

- **Copias de seguridad:** de sus proyectos, bases y ajustes, cifradas si quiere, en una carpeta, directamente
  en Google Drive, OneDrive, Dropbox, MEGA, pCloud o Box con su cuenta, o en un almacenamiento S3.

- **Compartir:** túneles para enseñar su sitio por internet, o la red local con un código QR para el móvil.

- **Dominios y certificados:** cada sitio tiene su `.test` con HTTPS de una autoridad local, y **subdominios
  comodín** `*.sitio.test`. Para un dominio de internet propio, pida un certificado **comodín real de Let’s
  Encrypt** por el camino manual (un registro DNS que usted crea), sin dar las claves de su proveedor de DNS;
  los certificados guardados avisan de su vencimiento.

- **Conexión remota:** entre a sus servidores con su IP, usuario y contraseña. En Linux o un VPS, una terminal
  **SSH** en pestañas y, al lado, sus archivos en dos paneles para subir, bajar, renombrar y borrar; en Windows,
  el **Escritorio remoto** con todo ya escrito. El panel de su equipo abre además **carpetas de red**
  `\\servidor\recurso`: el acceso lo concede Windows y la aplicación **nunca ve ni guarda su contraseña**.

- **Túnel VPN con WireGuard:** cree o importe un túnel y actívelo como servicio de Windows, para entrar a una
  red privada o unir equipos sin exponer nada a internet. La clave privada se genera en el equipo y nunca sale
  de él; si WireGuard no está, se instala de forma verificada.

- **Desde el teléfono:** avisos y órdenes por Telegram o WhatsApp, también con notas de voz: ver el estado,
  recibir una captura, abrir el enlace público de un proyecto o consultar sus cambios de Git. Solo responde a
  usted, y lo delicado pide un PIN.
  WhatsApp por código QR (WAHA) no es una vía oficial de Meta y WhatsApp podría suspender el número;
  la app baja ese riesgo respondiendo solo a usted y a ritmo de persona. La vía oficial de Meta no tiene ese riesgo.

- **IA:** modelos en su propio equipo con Ollama o LM Studio, o en la nube con sus cuentas. **Zen-Pas**, el
  asistente, responde dudas y ayuda cuando algo falla. Habilidades (`SKILL.md`), reglas por proyecto y contexto
  compartido para que responda con método.

- **Crear imágenes:** genere imágenes con IA desde la herramienta o pidiéndoselas al Chat: Gemini (Nano Banana) y
  OpenAI con su clave, Stable Diffusion WebUI y ComfyUI en su propio equipo, o un modelo de Ollama que sepa de
  imágenes. Con galería, historial y la clave guardada cifrada; la primera vez que usa un proveedor de nube pide
  confirmar el aviso.

- **Traducir y explicar:** en el editor de código, los registros, los errores y los terminales, un botón pide a la
  IA una explicación en lenguaje llano y en su idioma de lo que está mirando.

- **Revisar archivo:** arrastre un archivo y sepa si está limpio, es sospechoso o es malicioso, con el
  antivirus de su equipo, VirusTotal (con su clave gratuita de uso personal; solo se envía la huella) y señales de
  engaño como «factura.pdf.exe».
  Le explica qué tipo de amenaza es y le propone mandarlo a la papelera o comprobar si es un falso positivo.

- **Crear scripts:** .ps1, .bat y .cmd para Windows, .sh para Linux y .command para macOS, desde plantillas
  (copia diaria de una base, datos de prueba, auditoría estilo Red Hat…), desde sus propias plantillas
  (que puede importar y exportar) o escritos por la IA. Una consola de prueba simulada muestra lo que haría el
  script sin ejecutar nada. En Windows los convierte en un .exe con su icono.

- **60 herramientas:** editor de código, cliente HTTP, editor de PDF, conversor de documentos, texto a voz,
  portapapeles con historial cifrado (también imágenes), grabador de voz con ecualizador, grabador de terminal con enlaces de asciinema, captura y grabación de
  pantalla, uso del disco, agenda y más.

- **Doctor:** busca problemas del equipo y de sus proyectos (puertos ocupados, procesos huérfanos,
  certificados, antivirus…) y los corrige él mismo. Nada se cambia sin su confirmación.

- **Optimizar Windows:** ajustes reversibles de privacidad, apariencia, servicios y energía, cada uno explicado.
  Antes de tocar nada crea un punto de restauración, nada se aplica sin confirmar y «Deshacer» lo revierte. Nunca
  toca la seguridad del sistema (Defender, Firewall, UAC, Windows Update, BitLocker…).

- **A su gusto:** temas claros y oscuros, temas creados por usted, perfiles de uso (Novato, Intermedio,
  Experto o Personalizado) y 16 idiomas.

## Capturas

| Un proyecto y los servicios que usa      | Servicios                                 |
| ---------------------------------------- | ----------------------------------------- |
| ![Proyecto](docs/capturas/proyectos.png) | ![Servicios](docs/capturas/servicios.png) |

| Bases de datos                                      | Zen-Pas, el asistente                 |
| --------------------------------------------------- | ------------------------------------- |
| ![Bases de datos](docs/capturas/bases-de-datos.png) | ![Zen-Pas](docs/capturas/zen-pas.png) |

| Herramientas                                    | Doctor                              |
| ----------------------------------------------- | ----------------------------------- |
| ![Herramientas](docs/capturas/herramientas.png) | ![Doctor](docs/capturas/doctor.png) |

| Editar con IA: aceptar o rechazar cada cambio |
| --------------------------------------------- |
| ![Editar con IA](docs/capturas/editar-ia.png) |

| Revisar archivo: ¿es seguro abrirlo?                  | Crear scripts con plantillas o con IA             |
| ----------------------------------------------------- | ------------------------------------------------- |
| ![Revisar archivo](docs/capturas/revisar-archivo.png) | ![Crear scripts](docs/capturas/crear-scripts.png) |

| Auditar seguridad: informe por gravedad                  |
| -------------------------------------------------------- |
| ![Auditar seguridad](docs/capturas/auditar-proyecto.png) |

| Revisar proyecto: Funcionamiento, Seguridad y Recorridos | Recorridos: pruebas que recorren el sitio   |
| -------------------------------------------------------- | ------------------------------------------- |
| ![Revisar proyecto](docs/capturas/revisar-proyecto.png)  | ![Recorridos](docs/capturas/recorridos.png) |

| Explorador de datos: ver y consultar en solo lectura       | Crear imágenes con IA                               |
| ---------------------------------------------------------- | --------------------------------------------------- |
| ![Explorador de datos](docs/capturas/explorador-datos.png) | ![Crear imágenes](docs/capturas/crear-imagenes.png) |

| Traducir y explicar en el editor, los registros y las terminales |
| ---------------------------------------------------------------- |
| ![Traducir y explicar](docs/capturas/traducir-explicar.png)      |

| Crear un tema propio              | Tema claro                                       |
| --------------------------------- | ------------------------------------------------ |
| ![Temas](docs/capturas/temas.png) | ![Tema claro](docs/capturas/proyectos-claro.png) |

Las capturas muestran datos inventados: esos sitios, bases y cuentas no existen.

## Descarga

1. Entre en **[la última versión](../../releases/latest)**.
2. Descargue el archivo de su sistema:

| Sistema                       | Archivo                                                  |
| ----------------------------- | -------------------------------------------------------- |
| Windows 10 u 11 de 64 bits    | `WolfCore-Dev-Setup-<versión>.exe`                       |
| Debian, Ubuntu y derivadas    | `…-amd64.deb` (procesador ARM: `…-arm64.deb`)            |
| Fedora y openSUSE             | `…-x86_64.rpm` (procesador ARM: `…-aarch64.rpm`)         |
| Otras distribuciones de Linux | `…-x86_64.AppImage` (procesador ARM: `…-arm64.AppImage`) |
| Mac con chip de Apple         | `…-mac-arm64.dmg`                                        |
| Mac con Intel                 | `…-mac-x64.dmg`                                          |

3. Ábralo y siga los pasos. Al `.AppImage` hay que darle antes permiso de ejecución; en macOS, arrastre
   la aplicación a Aplicaciones.

La primera vez, un asistente le pregunta cuánto quiere ver en pantalla y prepara el entorno con usted.

Si ya tiene WolfCore Dev instalado, **no hace falta volver aquí**: la aplicación avisa cuando hay una
versión nueva (Ajustes › Actualizaciones) y nunca instala nada sin que usted lo confirme.

## Requisitos

- Windows 10 u 11 de 64 bits, un Linux de 64 bits con escritorio (Ubuntu 22.04, Debian 12, Fedora 40 o posteriores) o macOS 13 o posterior.
- Unos 600 MB libres para la aplicación, más lo que ocupen sus proyectos, bases de datos y modelos de IA.
- Internet para descargar los componentes y las actualizaciones. Lo ya instalado funciona sin conexión.

## Aviso de Windows al instalar

El instalador todavía **no está firmado con un certificado de código**, así que Windows puede mostrar
«Windows protegió su PC» (SmartScreen). El aviso no dice que tenga un virus: dice que Windows no lo conoce.
Compruebe que lo descargó de esta página y pulse **Más información › Ejecutar de todas formas**.

## Aviso de macOS al abrir

La aplicación tampoco está firmada por Apple. La primera vez, macOS la detiene: vaya a **Ajustes del
Sistema › Privacidad y seguridad** y pulse **Abrir igualmente**. En macOS las versiones nuevas se avisan,
pero se instalan a mano desde esta página.

## Cómo comprobar la descarga

**Huella SHA-256.** Cada versión publica la huella del instalador en sus notas. En PowerShell:

```powershell
Get-FileHash .\WolfCore-Dev-Setup-<versión>.exe -Algorithm SHA256
```

En Linux, `sha256sum <archivo>`; en macOS, `shasum -a 256 <archivo>`.

El resultado tiene que ser idéntico al de las notas de esa versión.

**Firma de las actualizaciones.** Cada versión incluye `latest.yml`, con la huella del instalador, y
`latest.yml.sig`, su firma Ed25519. La aplicación comprueba esa firma con una clave pública que lleva
dentro y **rechaza cualquier actualización que no esté firmada**. Clave pública (base64):

```
KMcfD/95xAjGDI/Wb2vi6lxeeumYZ7ghclAzu1Kxec4=
```

## Privacidad

- Los servicios escuchan solo en su equipo, y sus proyectos no se mueven de donde están.
- Publicar un sitio, compartir una carpeta o usar un modelo en la nube siempre lo decide usted.
- Las claves de IA, de GitHub y de Telegram se guardan cifradas en su equipo.

## Reportar un problema o pedir una función

Use **[Issues](../../issues/new/choose)** y elija una plantilla:

- **Reportar un error:** díganos la versión, su sistema y los pasos para repetirlo.
- **Pedir una función:** cuéntenos qué necesita y para qué.

También puede hacerlo desde la aplicación: Ajustes › Actualizaciones › **Reportar un problema o pedir una
función**.

No publique contraseñas, claves ni datos de sus proyectos. Si encuentra una vulnerabilidad, **no la abra
como incidencia**: lea [SECURITY.md](SECURITY.md).

## Licencia de uso

Los términos de uso del instalador y la aplicación se publicarán en este repositorio próximamente.
