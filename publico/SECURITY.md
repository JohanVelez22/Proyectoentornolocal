# Política de seguridad

## Cómo reportar una vulnerabilidad

**No abra una incidencia pública** para una vulnerabilidad: cualquiera podría verla antes de que
exista una corrección.

Repórtela en privado desde este repositorio: pestaña **Security > Report a vulnerability**
(«Reportar una vulnerabilidad»). Solo la ven los responsables del proyecto.

Incluya, si puede:

- la versión de WolfCore Dev y de Windows;
- qué ha encontrado y qué impacto tiene;
- los pasos para reproducirlo;
- una prueba de concepto, si existe.

No incluya datos reales de terceros ni contraseñas o claves que no sean de prueba.

## Qué esperar

- Confirmaremos la recepción en un plazo razonable.
- Le diremos si lo consideramos una vulnerabilidad y, cuando haya una corrección, en qué versión sale.
- Le pedimos que no haga público el problema hasta que haya una versión corregida disponible.

## Versiones con soporte

Solo se corrige la **versión más reciente** publicada en la sección Releases. La aplicación avisa sola
de las versiones nuevas (Ajustes › Actualizaciones).

## Verificar que un instalador es auténtico

Compare la huella SHA-256 del instalador con la de las notas de la release (ver el README). Las
actualizaciones automáticas se verifican con una firma Ed25519 antes de descargarse; si una
actualización no está firmada, la aplicación la rechaza.
