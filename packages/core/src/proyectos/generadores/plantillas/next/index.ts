import { tituloDe, VERSIONES_PLANTILLAS as V } from '../versiones';

/**
 * Plantilla interna «Next.js»: App Router mínimo en JavaScript con Next, React y React DOM en
 * versiones EXACTAS (sin `^` ni `~`) y `save-exact` en `.npmrc`. Los scripts escuchan solo en
 * 127.0.0.1 (`-H`); el puerto sale de `PORT` o de `-p` (WolfCore Dev le pasa uno libre) y, sin
 * ninguno, Next usa el 3000 o el siguiente libre. `allowedDevOrigins` deja que el dominio `.test`
 * del proyecto use el servidor de desarrollo a través del proxy. Solo escribe archivos.
 */
export function archivosNext(o: { nombre: string }): Record<string, string> {
  const titulo = tituloDe(o.nombre);
  return {
    'package.json':
      JSON.stringify(
        {
          name: titulo,
          version: '0.1.0',
          private: true,
          scripts: {
            dev: 'next dev -H 127.0.0.1',
            build: 'next build',
            start: 'next start -H 127.0.0.1',
          },
          dependencies: { next: V.next, react: V.react, 'react-dom': V.reactDom },
        },
        null,
        2,
      ) + '\n',
    '.npmrc': 'save-exact=true\n',
    'next.config.mjs': [
      "/** @type {import('next').NextConfig} */",
      'const nextConfig = {',
      '  // El dominio local del proyecto (WolfCore Dev lo sirve por su proxy).',
      `  allowedDevOrigins: ['${titulo}.test'],`,
      '};',
      '',
      'export default nextConfig;',
      '',
    ].join('\n'),
    'app/layout.js': [
      'export const metadata = {',
      `  title: '${titulo}',`,
      '};',
      '',
      'export default function RootLayout({ children }) {',
      '  return (',
      '    <html lang="es">',
      '      <body>{children}</body>',
      '    </html>',
      '  );',
      '}',
      '',
    ].join('\n'),
    'app/page.js': [
      'export default function Inicio() {',
      '  return (',
      '    <main>',
      `      <h1>${titulo}</h1>`,
      '      <p>Proyecto Next.js creado con WolfCore Dev. Edite app/page.js para empezar.</p>',
      '    </main>',
      '  );',
      '}',
      '',
    ].join('\n'),
    '.gitignore': ['node_modules/', '.next/', 'out/', '.env', '.env.*', '!.env.example', ''].join(
      '\n',
    ),
    'README.md': [
      `# ${titulo}`,
      '',
      'Proyecto mínimo con [Next.js](https://nextjs.org) (App Router), creado con WolfCore Dev.',
      '',
      '## Arrancar',
      '',
      '```',
      'npm install',
      'npm run dev',
      '```',
      '',
      'Escucha solo en `127.0.0.1`. El puerto sale de la variable `PORT` (o de `-p`); sin ninguno,',
      'Next usa el 3000 o el siguiente libre. WolfCore Dev instala las dependencias, arranca el',
      'servidor con un puerto libre y lo publica en su dominio `.test`.',
      '',
      `Dependencias fijadas en \`package.json\`: next ${V.next}, react ${V.react} y react-dom ${V.reactDom}.`,
      '',
    ].join('\n'),
  };
}
