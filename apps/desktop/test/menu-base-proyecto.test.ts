import { describe, expect, it } from 'vitest';
import { basesAdminerProyecto } from '../src/renderer/util/menuBaseProyecto';

/**
 * Punto 1.0.3: un proyecto CodeIgniter 4 con dos grupos de conexión de motores distintos
 * (MySQL + PostgreSQL) declara dos bases. El menú ofrecía «Abrir «<base>» en Adminer» para las
 * dos, pero `nucleo.abrirBaseProyecto` solo acepta las del mismo motor que la conexión principal
 * (usa sus credenciales): la base del otro motor respondía «Esa base no es una de las que declara
 * el proyecto», que es falso y confunde. El núcleo no se afloja (abriría con credenciales de otro
 * grupo); en su lugar el menú ofrece en Adminer solo las del motor principal, y la de PostgreSQL
 * queda cubierta por «Abrir en pgAdmin».
 */
describe('bases que el menú del proyecto ofrece abrir en Adminer', () => {
  // Lo que declara un .env CI4 de dos grupos con motores distintos.
  const bases = [
    { motor: 'mysql' as const, base: 'tienda_db', usuario: 'app' },
    { motor: 'postgresql' as const, base: 'api_db', usuario: 'app' },
  ];

  it('con la conexión principal en MySQL, solo ofrece las bases MySQL', () => {
    expect(basesAdminerProyecto(bases, 'mysql').map((b) => b.base)).toEqual(['tienda_db']);
  });

  it('con la conexión principal en PostgreSQL, solo ofrece las PostgreSQL', () => {
    expect(basesAdminerProyecto(bases, 'postgresql').map((b) => b.base)).toEqual(['api_db']);
  });

  it('filtra por motor exacto, igual que el guard del núcleo (no por familia)', () => {
    // `nucleo.abrirBaseProyecto` exige `x.motor === b.motor` (igualdad exacta). El menú debe
    // coincidir: si la principal es mariadb, una base declarada como mysql no se ofrece en Adminer.
    const mixtas = [
      { motor: 'mariadb' as const, base: 'panel_db', usuario: 'app' },
      { motor: 'mysql' as const, base: 'tienda_db', usuario: 'app' },
    ];
    expect(basesAdminerProyecto(mixtas, 'mariadb').map((b) => b.base)).toEqual(['panel_db']);
    expect(basesAdminerProyecto(mixtas, 'mysql').map((b) => b.base)).toEqual(['tienda_db']);
  });

  it('sin motor principal conocido, no filtra (deja el comportamiento de siempre)', () => {
    expect(basesAdminerProyecto(bases, null)).toHaveLength(2);
  });
});
