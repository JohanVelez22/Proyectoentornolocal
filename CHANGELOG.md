# Notas de versión

WolfCore Dev sigue [SemVer](https://semver.org/lang/es/): `MAYOR.MENOR.PARCHE`. Mientras la versión mayor sea 0, un cambio de `MENOR` puede traer novedades grandes y uno de `PARCHE` solo correcciones. Cada versión publicada lleva aquí su sección `## [x.y.z] - AAAA-MM-DD`; esa sección es la que se muestra en **Ajustes › Acerca de** y la que va como notas de la release (ver `scripts/publicar-release.mjs`).

Para preparar una versión nueva: suba el número en los tres `package.json` (raíz, `apps/desktop` y `packages/core`), agregue su sección arriba de esta lista y corra las pruebas (`versionado.test.ts` exige que coincidan).

## [0.1.0] - 2026-11-30

### Novedades

- Entorno local completo en Windows: Nginx, varias versiones de PHP, sitios `.test` con HTTPS propio, túneles de Cloudflare y archivo hosts con bloque propio.
- Bases de datos (MySQL, MariaDB, PostgreSQL con pgvector, Redis y MongoDB), respaldos, restauración y Adminer.
- Proyectos con receta de preparación, procesos y tareas, Git, variables `.env` y plantillas.
- Herramientas locales: conversor de documentos, editor de código, diferencias de carpetas, búsqueda, captura de pantalla, imagen a texto (OCR) y voz a texto con motores opcionales, cliente HTTP, Oh My Posh guiado y más.
- IA local con Ollama y proveedores en la nube con claves guardadas cifradas; asistente que nunca ejecuta nada reservado sin su confirmación.
- Doctor de problemas, salud de discos, medidor de red y avisos.
- 16 idiomas completos.
- Ayuda con el manual dentro de la app, y esta pantalla de **Acerca de** con créditos y licencias de terceros.

### Seguridad

- Todo lo que se descarga (servicios, motores opcionales, fuentes) se verifica con una huella SHA-256 oficial; si no hay huella oficial, no se descarga.
- Las actualizaciones de la app se firman con Ed25519: sin clave de publicación el actualizador está desactivado, y una firma alterada o una descarga cortada se rechazan.
- Ningún secreto va en los registros ni en lo que ve el asistente.
