/**
 * Archivos de la plantilla interna de Go (G2e): un servidor HTTP mínimo que escucha en 127.0.0.1 y
 * lee el puerto de `PORT` (el que le asigna WolfCore Dev al proceso).
 */
export function archivosGo(o: { nombre: string }): Record<string, string> {
  const titulo = o.nombre.replace(/[^a-z0-9-]/g, '');
  return {
    'main.go': [
      'package main',
      '',
      'import (',
      '\t"fmt"',
      '\t"log"',
      '\t"net/http"',
      '\t"os"',
      ')',
      '',
      'func main() {',
      '\tpuerto := os.Getenv("PORT")',
      '\tif puerto == "" {',
      '\t\tpuerto = "8080"',
      '\t}',
      '\thttp.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {',
      '\t\tw.Header().Set("Content-Type", "text/html; charset=utf-8")',
      `\t\tfmt.Fprint(w, "<h1>${titulo}</h1><p>Servidor Go creado con WolfCore Dev.</p>")`,
      '\t})',
      '\tlog.Fatal(http.ListenAndServe("127.0.0.1:"+puerto, nil))',
      '}',
      '',
    ].join('\n'),
  };
}
