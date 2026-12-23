<h1 align="center">WolfCore Dev</h1>

<p align="center"><strong>Su entorno de desarrollo local para Windows, todo en una sola aplicación.</strong><br />
Servidor web, PHP, bases de datos, HTTPS, túneles, correo de prueba e IA, sin consolas ni configuración a mano.</p>

<p align="center">
  <a href="../../releases/latest"><img src="https://img.shields.io/github/v/release/lacuevadezenpas/WolfCore-Dev?label=versi%C3%B3n&color=5b5bd6" alt="Última versión publicada" /></a>
  <img src="https://img.shields.io/badge/Windows-10%20y%2011-0078d4" alt="Windows 10 y 11" />
  <img src="https://img.shields.io/badge/idiomas-16-2da44e" alt="16 idiomas" />
</p>

<p align="center">
  <a href="../../releases/latest"><strong>Descargar la última versión</strong></a> ·
  <a href="../../releases">Novedades de cada versión</a> ·
  <a href="../../issues/new/choose">Reportar un problema</a>
</p>

![Pantalla de Inicio: servicios encendidos, proyectos, rendimiento del equipo y procesos](docs/capturas/inicio.png)

WolfCore Dev instala, enciende y vigila lo que hace falta para programar sitios y aplicaciones web en su
propio equipo. Sirve para Laravel, WordPress, CodeIgniter, Symfony, FastAPI, Node o un sitio estático, y
está pensado para que alguien que empieza pueda usarlo sin pelear con archivos de configuración.

> Este repositorio contiene **los instaladores** y el espacio para reportar errores y pedir funciones.

## Qué hace

- **Proyectos:** cree uno nuevo, clónelo de GitHub o use una carpeta que ya tenga. WolfCore Dev reconoce
  qué es, instala lo que le falta y le da su dirección `.test` con HTTPS. Si algo impide arrancarlo,
  «Reparar todo» lo arregla en un clic, y desde el mismo proyecto cambia la versión de PHP, Node o Python.
- **Revisar mi proyecto:** lo recorre como un visitante, dice en palabras sencillas qué falla y arregla con
  un clic lo que tiene una causa conocida. «Comprobar si abre» explica los errores 404, 500 y 502.
- **Editar con IA:** pida un cambio con sus palabras y vea en rojo lo que se quita y en verde lo que se pone,
  con el proyecto funcionando al lado. Usted acepta o rechaza; nada se escribe antes. Con la IA de su equipo,
  sus claves de la nube o su suscripción.
- **GitHub en cada proyecto:** guardar cambios, subirlos, traerlos, deshacerlos y seguir la actividad sin
  consolas. La IA (local, de la nube o de su suscripción) le sugiere el mensaje de cada cambio.
- **Servicios:** Nginx, varias versiones de PHP a la vez, MySQL, MariaDB, PostgreSQL, Redis, MongoDB, Node,
  Python y más, descargados de sus fuentes oficiales y comprobados antes de usarlos.
- **Bases de datos:** crear, respaldar, restaurar e importar, y ver a qué proyecto pertenece cada una.
- **Compartir:** túneles para enseñar su sitio por internet, o la red local con un código QR para el móvil.
- **IA:** modelos en su propio equipo con Ollama o LM Studio, o en la nube con sus cuentas. **Zen-Pas**, el
  asistente, responde dudas y ayuda cuando algo falla.
- **Más de 50 herramientas:** editor de código, cliente HTTP, editor de PDF, conversor de documentos, texto a voz,
  captura y grabación de pantalla, uso del disco, agenda y más.
- **Doctor:** busca problemas del equipo y de sus proyectos (puertos ocupados, procesos huérfanos,
  certificados, antivirus…) y los corrige él mismo. Nada se cambia sin su confirmación.
- **Control remoto:** maneje su equipo desde Telegram o WhatsApp, con lo delicado protegido por un PIN.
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

| Crear un tema propio              | Tema claro                                       |
| --------------------------------- | ------------------------------------------------ |
| ![Temas](docs/capturas/temas.png) | ![Tema claro](docs/capturas/proyectos-claro.png) |

Las capturas muestran datos inventados: esos sitios, bases y cuentas no existen.

## Descarga

1. Entre en **[la última versión](../../releases/latest)**.
2. Descargue el instalador `WolfCore-Dev-Setup-<versión>.exe`.
3. Ábralo y siga los pasos. Puede elegir la carpeta, y no necesita permisos de administrador.

La primera vez, un asistente le pregunta cuánto quiere ver en pantalla y prepara el entorno con usted.

Si ya tiene WolfCore Dev instalado, **no hace falta volver aquí**: la aplicación avisa cuando hay una
versión nueva (Ajustes › Actualizaciones) y nunca instala nada sin que usted lo confirme.

## Requisitos

- Windows 10 u 11 de 64 bits.
- Unos 600 MB libres para la aplicación, más lo que ocupen sus proyectos, bases de datos y modelos de IA.
- Internet para descargar los componentes y las actualizaciones. Lo ya instalado funciona sin conexión.

## Aviso de Windows al instalar

El instalador todavía **no está firmado con un certificado de código**, así que Windows puede mostrar
«Windows protegió su PC» (SmartScreen). El aviso no dice que tenga un virus: dice que Windows no lo conoce.
Compruebe que lo descargó de esta página y pulse **Más información › Ejecutar de todas formas**.

## Cómo comprobar la descarga

**Huella SHA-256.** Cada versión publica la huella del instalador en sus notas. En PowerShell:

```powershell
Get-FileHash .\WolfCore-Dev-Setup-<versión>.exe -Algorithm SHA256
```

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

- **Reportar un error:** díganos la versión, su Windows y los pasos para repetirlo.
- **Pedir una función:** cuéntenos qué necesita y para qué.

También puede hacerlo desde la aplicación: Ajustes › Actualizaciones › **Reportar un problema o pedir una
función**.

No publique contraseñas, claves ni datos de sus proyectos. Si encuentra una vulnerabilidad, **no la abra
como incidencia**: lea [SECURITY.md](SECURITY.md).

## Licencia de uso

Los términos de uso del instalador y la aplicación se publicarán en este repositorio próximamente.
