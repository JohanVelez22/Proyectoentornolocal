import { tituloDe, VERSIONES_PLANTILLAS as V } from '../versiones';

/**
 * Plantilla interna «Go (net/http)»: un servidor HTTP mínimo que solo usa la biblioteca estándar.
 * Escucha solo en 127.0.0.1; el puerto sale de `PORT` (el que asigna WolfCore Dev al proceso) y,
 * sin él, el sistema elige uno libre y se escribe en la consola. `go.mod` lleva una directiva `go`
 * exacta y baja (la mínima que pide el código): un Go instalado igual o más nuevo lo ejecuta sin
 * descargar otra toolchain. Solo escribe archivos: no ejecuta `go mod init`.
 */
export function archivosGo(o: { nombre: string }): Record<string, string> {
  const titulo = tituloDe(o.nombre);
  return {
    'go.mod': [`module ${titulo}`, '', `go ${V.go}`, ''].join('\n'),
    'main.go': [
      'package main',
      '',
      'import (',
      '\t"fmt"',
      '\t"log"',
      '\t"net"',
      '\t"net/http"',
      '\t"os"',
      ')',
      '',
      'func main() {',
      '\t// PORT lo pone WolfCore Dev; sin él ("0"), el sistema elige un puerto libre.',
      '\tpuerto := os.Getenv("PORT")',
      '\tif puerto == "" {',
      '\t\tpuerto = "0"',
      '\t}',
      '\t// Solo este equipo: nunca todas las interfaces.',
      '\tescucha, err := net.Listen("tcp", net.JoinHostPort("127.0.0.1", puerto))',
      '\tif err != nil {',
      '\t\tlog.Fatal(err)',
      '\t}',
      '\tmux := http.NewServeMux()',
      '\tmux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {',
      '\t\tw.Header().Set("Content-Type", "text/html; charset=utf-8")',
      `\t\tfmt.Fprint(w, "<h1>${titulo}</h1><p>Servidor Go creado con WolfCore Dev.</p>")`,
      '\t})',
      '\tfmt.Printf("Escuchando en http://%s\\n", escucha.Addr())',
      '\tlog.Fatal(http.Serve(escucha, mux))',
      '}',
      '',
    ].join('\n'),
    // `go build -o bin/` deja ahí el ejecutable.
    '.gitignore': ['/bin/', '.env', ''].join('\n'),
    'README.md': [
      `# ${titulo}`,
      '',
      'Servidor HTTP mínimo con `net/http` (biblioteca estándar de Go), creado con WolfCore Dev.',
      '',
      '## Arrancar',
      '',
      '```',
      'go run .',
      '```',
      '',
      'Escucha solo en `127.0.0.1`. El puerto sale de la variable `PORT`; sin ella, el sistema',
      'elige uno libre y la consola muestra la dirección. WolfCore Dev arranca el servidor solo',
      'y lo publica en su dominio `.test`.',
      '',
      `Sin dependencias externas; \`go.mod\` pide Go ${V.go} o más nuevo.`,
      '',
    ].join('\n'),
  };
}
