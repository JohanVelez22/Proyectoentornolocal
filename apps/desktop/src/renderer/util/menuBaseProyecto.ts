/**
 * Ayuda del menú de base de la tarjeta de un proyecto (1.0.3).
 *
 * Un proyecto puede declarar varias bases en su `.env` (CodeIgniter 4 con varios grupos de
 * conexión). El menú ofrece «Abrir «<base>» en Adminer» por cada una, pero Adminer abre con las
 * credenciales de la conexión principal del proyecto: `nucleo.abrirBaseProyecto` solo acepta las
 * bases del mismo motor que la principal (`x.motor === b.motor`, igualdad exacta). Ofrecer una de
 * otro motor daría el error «Esa base no es una de las que declara el proyecto», que es falso.
 *
 * Por eso el menú lista en Adminer solo las bases del motor principal; las de PostgreSQL de un
 * proyecto MySQL quedan cubiertas por «Abrir en pgAdmin». El núcleo no se afloja: usaría las
 * credenciales de otro grupo o motor.
 */
export function basesAdminerProyecto<T extends { motor: string }>(
  bases: readonly T[],
  motorPrincipal: string | null,
): T[] {
  if (!motorPrincipal) return [...bases];
  return bases.filter((b) => b.motor === motorPrincipal);
}
