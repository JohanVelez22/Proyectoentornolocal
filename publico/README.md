# WolfCore Dev

**Tu entorno de desarrollo web local, en una sola aplicación para Windows.**

WolfCore Dev levanta y administra todo lo que necesitas para programar sitios y APIs en tu PC: Nginx,
PHP (varias versiones), bases de datos, dominios locales con HTTPS, correo de pruebas, túneles para
compartir tu sitio, terminal, herramientas de desarrollo y más, sin instalar nada a mano ni tocar
archivos de configuración.

> Este repositorio **solo contiene los instaladores** y el espacio para reportar errores y pedir
> funciones. El código fuente no es público.

![Panel principal de WolfCore Dev](docs/capturas/panel.png)

## Capturas

| Sitios locales con HTTPS            | Herramientas                                    |
| ----------------------------------- | ----------------------------------------------- |
| ![Sitios](docs/capturas/sitios.png) | ![Herramientas](docs/capturas/herramientas.png) |

| Bases de datos                                      | Ajustes                               |
| --------------------------------------------------- | ------------------------------------- |
| ![Bases de datos](docs/capturas/bases-de-datos.png) | ![Ajustes](docs/capturas/ajustes.png) |

## Descarga

1. Entra en la sección **[Releases](../../releases/latest)**.
2. Descarga el instalador `WolfCore-Dev-Setup-<versión>.exe` de la versión más reciente.
3. Ejecútalo y sigue el asistente (puedes elegir la carpeta de instalación; no necesita permisos de
   administrador para instalarse).

Si ya tienes WolfCore Dev instalado, **no hace falta volver aquí**: la aplicación te avisa sola cuando
hay una versión nueva (Ajustes > Actualizaciones) y nunca instala nada sin que lo confirmes.

## Requisitos

- Windows 10 u 11 de 64 bits.
- Unos 500 MB libres de disco para la aplicación, más el espacio que usen tus sitios y bases de datos.
- Conexión a internet solo para descargar componentes (PHP, Nginx, bases de datos) y buscar
  actualizaciones.

## Aviso de SmartScreen

Por ahora el instalador **no está firmado con un certificado de código de Windows**, así que al abrirlo
Windows puede mostrar «Windows protegió su PC». Es normal en aplicaciones nuevas. Para continuar:
**Más información > Ejecutar de todas formas**. Antes de hacerlo, comprueba que lo descargaste de este
repositorio y verifica la huella (siguiente sección).

## Cómo verificar la descarga

**Huella SHA-256.** Cada release publica la huella del instalador en sus notas. En PowerShell:

```powershell
Get-FileHash .\WolfCore-Dev-Setup-<versión>.exe -Algorithm SHA256
```

El resultado debe ser idéntico al de las notas de la release.

**Firma de las actualizaciones.** Cada release incluye `latest.yml` (que contiene la huella del
instalador) y `latest.yml.sig`, su firma Ed25519. La aplicación comprueba esa firma con una clave
pública que lleva dentro y **rechaza cualquier actualización que no esté firmada**. Clave pública de
publicación (base64):

```
CLAVE_PUBLICA_PEGAR_AQUI
```

## Reportar un problema o pedir una función

Usa la pestaña **[Issues](../../issues/new/choose)** y elige una plantilla:

- **Reportar un error**: dinos la versión, tu Windows y los pasos para reproducirlo.
- **Pedir una función**: cuéntanos qué necesitas y para qué.

También puedes abrirlo desde la aplicación: Ajustes > Actualizaciones > **Reportar un problema o pedir
una función**.

No publiques contraseñas, claves ni datos de tus proyectos en una incidencia. Si encuentras una
vulnerabilidad, **no la abras como incidencia**: lee [SECURITY.md](SECURITY.md).

## Licencia de uso

El instalador y la aplicación se distribuyen bajo los términos de [LICENSE-USO.md](LICENSE-USO.md). El
código fuente no se incluye ni se licencia en este repositorio.
