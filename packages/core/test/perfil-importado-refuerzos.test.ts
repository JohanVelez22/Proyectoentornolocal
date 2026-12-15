import { describe, expect, it } from 'vitest';
import { nombreUpstream } from '../src/nginx/plantillas';
import { configImportada, fusionarConfig, sitioImportado } from '../src/perfiles/manifiesto';

// Lo que llega de un perfil ajeno no decide qué se escribe en la configuración del servidor web ni
// a dónde se copian los proyectos de este equipo.
describe('perfil importado: refuerzos', () => {
  const sitio = (php: unknown): unknown => ({
    id: 'x',
    nombre: 'X',
    dominio: 'x.test',
    carpeta: 'C:\\proyectos\\x',
    tipo: 'laravel',
    php,
  });

  it('la rama de PHP de un sitio importado solo puede ser un número de rama', () => {
    expect(sitioImportado(sitio('8.4')).sitio?.php).toBe('8.4');
    expect(sitioImportado(sitio(null)).sitio?.php).toBeNull();
    for (const mala of ['8.4; }', '$host', '8.4\n', 'php', '8', '8.4.1', ' 8.4', '']) {
      const r = sitioImportado(sitio(mala));
      expect(r.sitio, JSON.stringify(mala)).toBeNull();
      expect(r.motivos).toEqual(['sitio_invalido']);
    }
  });

  it('el nombre del upstream solo lleva dígitos, venga lo que venga', () => {
    expect(nombreUpstream('8.4')).toBe('php84');
    expect(nombreUpstream('8.4; } server { listen 81')).toBe('php8481');
    expect(nombreUpstream('$host')).toBe('php');
  });

  it('un perfil no trae destino ni programación de copias, carpeta de respaldo ni la CLI activa', () => {
    const bruta = {
      copias: {
        destino: { tipo: 'carpeta', servicio: 'otra', ruta: '\\\\equipo\\recurso\\copias' },
        frecuencia: 'diaria',
        cifrar: false,
      },
      respaldoNube: { carpeta: '\\\\equipo\\recurso\\nube', conservar: 1 },
      cli: { activo: true },
    };
    for (const c of [configImportada(bruta), fusionarConfig(bruta, null).config]) {
      expect(c.copias.destino).toBeNull();
      expect(c.copias.frecuencia).toBe('manual');
      expect(c.respaldoNube.carpeta).toBeNull();
      expect(c.cli.activo).toBe(false);
    }
  });
});
