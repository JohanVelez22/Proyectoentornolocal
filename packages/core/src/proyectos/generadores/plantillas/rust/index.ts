import { tituloDe, VERSIONES_PLANTILLAS as V } from '../versiones';

/**
 * Palabras que Cargo no acepta como nombre de paquete (palabras clave de Rust y nombres que chocan
 * con la biblioteca estándar o con sus propios destinos).
 */
const RESERVADOS = new Set([
  'abstract', 'as', 'async', 'await', 'become', 'box', 'break', 'const', 'continue', 'crate',
  'do', 'dyn', 'else', 'enum', 'extern', 'false', 'final', 'fn', 'for', 'gen', 'if', 'impl', 'in',
  'let', 'loop', 'macro', 'match', 'mod', 'move', 'mut', 'override', 'priv', 'pub', 'ref',
  'return', 'self', 'static', 'struct', 'super', 'trait', 'true', 'try', 'type', 'typeof',
  'unsafe', 'unsized', 'use', 'virtual', 'where', 'while', 'yield', 'alloc', 'core', 'std',
  'test', 'proc-macro', 'proc_macro', 'build', 'deps', 'examples', 'incremental',
]); // prettier-ignore

/**
 * Nombre del paquete de Cargo a partir del del proyecto: Cargo no admite uno que empiece por
 * número ni una palabra reservada, así que entonces lleva delante `app-` (como Angular).
 */
export function nombrePaqueteRust(nombre: string): string {
  const t = tituloDe(nombre);
  return /^\d/.test(t) || RESERVADOS.has(t) ? `app-${t}` : t;
}

/**
 * Plantilla interna «Rust (Axum)»: un servidor HTTP mínimo con Axum y Tokio en versiones EXACTAS
 * (`=x.y.z`). Escucha solo en 127.0.0.1; el puerto sale de `PORT` (el que asigna WolfCore Dev al
 * proceso) y, sin él, el sistema elige uno libre y se escribe en la consola. Solo escribe archivos:
 * las dependencias las descarga `cargo run` cuando el usuario arranca el proyecto.
 */
export function archivosRust(o: { nombre: string }): Record<string, string> {
  const titulo = tituloDe(o.nombre);
  return {
    'Cargo.toml': [
      '[package]',
      `name = "${nombrePaqueteRust(o.nombre)}"`,
      'version = "0.1.0"',
      'edition = "2021"',
      'publish = false',
      '',
      '# Versiones exactas: un `cargo update` no las cambia sin que usted edite este archivo.',
      '[dependencies]',
      `axum = "=${V.axum}"`,
      `tokio = { version = "=${V.tokio}", features = ["macros", "rt-multi-thread", "net"] }`,
      '',
    ].join('\n'),
    'src/main.rs': [
      'use std::net::SocketAddr;',
      '',
      'use axum::{response::Html, routing::get, Router};',
      '',
      '#[tokio::main]',
      'async fn main() {',
      '    // PORT lo pone WolfCore Dev; sin él (0), el sistema elige un puerto libre.',
      '    let puerto: u16 = std::env::var("PORT")',
      '        .ok()',
      '        .and_then(|p| p.parse().ok())',
      '        .unwrap_or(0);',
      '    // Solo este equipo: nunca todas las interfaces.',
      '    let direccion = SocketAddr::from(([127, 0, 0, 1], puerto));',
      '    let escucha = tokio::net::TcpListener::bind(direccion)',
      '        .await',
      '        .expect("no se pudo abrir el puerto");',
      '    println!("Escuchando en http://{}", escucha.local_addr().expect("dirección local"));',
      '    let app = Router::new().route("/", get(inicio));',
      '    axum::serve(escucha, app).await.expect("el servidor se detuvo");',
      '}',
      '',
      "async fn inicio() -> Html<&'static str> {",
      `    Html("<h1>${titulo}</h1><p>Servidor Rust (Axum) creado con WolfCore Dev.</p>")`,
      '}',
      '',
    ].join('\n'),
    '.gitignore': ['/target', '.env', ''].join('\n'),
    'README.md': [
      `# ${titulo}`,
      '',
      'Servidor HTTP mínimo con [Axum](https://github.com/tokio-rs/axum), creado con WolfCore Dev.',
      '',
      '## Arrancar',
      '',
      '```',
      'cargo run',
      '```',
      '',
      'Escucha solo en `127.0.0.1`. El puerto sale de la variable `PORT`; sin ella, el sistema',
      'elige uno libre y la consola muestra la dirección. WolfCore Dev arranca el servidor solo',
      'y lo publica en su dominio `.test`.',
      '',
      `Dependencias fijadas en \`Cargo.toml\`: axum ${V.axum} y tokio ${V.tokio}.`,
      '',
    ].join('\n'),
  };
}
