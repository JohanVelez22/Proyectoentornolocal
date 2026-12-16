import './presentacion.css';
import { construirLogoSvg, revisarSvg } from './logo';

/**
 * Página de la ventana de presentación: sin Vue, sin tienda, sin red y sin puente con Node. Dibuja el
 * logo (SVG construido a partir de datos propios y revisado contra la lista permitida) y, si el
 * usuario hace clic o pulsa Esc, avisa al proceso principal cambiando el título de la página
 * (`TITULO_SALTAR`): no hay preload ni IPC en esta ventana.
 */
const TITULO_SALTAR = 'wolfcore-presentacion-saltar';

const raiz = document.getElementById('logo');
const svg = construirLogoSvg();
if (raiz && revisarSvg(svg).ok) {
  const doc = new DOMParser().parseFromString(
    svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '),
    'image/svg+xml',
  );
  const nodo = document.importNode(doc.documentElement, true);
  // Los retardos por trazo y por nodo se ponen por CSSOM (no hay atributos `style` en el SVG).
  for (const e of nodo.querySelectorAll<SVGElement>('[data-k]')) {
    e.style.setProperty('--k', e.getAttribute('data-k') ?? '0');
  }
  for (const e of nodo.querySelectorAll<SVGElement>('[data-n]')) {
    e.style.setProperty('--n', e.getAttribute('data-n') ?? '0');
  }
  raiz.appendChild(nodo);
}

const consulta = new URLSearchParams(window.location.search);
if (consulta.has('reducida')) document.documentElement.classList.add('reducida');
// Pedido en Ajustes: animar completa aunque Windows tenga apagados los efectos de animación.
if (consulta.has('forzada')) document.documentElement.classList.add('forzada');

const saltar = (): void => {
  document.documentElement.classList.add('saltada');
  document.title = TITULO_SALTAR;
};
window.addEventListener('pointerdown', saltar, { once: true });
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') saltar();
});
