"""Crea vertical.html (1080×1920, para celular) a partir de escenas.html: mismo guion, mismas
transiciones y mismo revelado, con textos grandes y ventanas a pantalla completa que se recorren."""
from pathlib import Path

AQUI = Path(__file__).parent
t = (AQUI / 'escenas.html').read_text('utf8')


def R(a, b):
    global t
    assert t.count(a) == 1, a[:70]
    t = t.replace(a, b)


R('html, body { width: 1920px; height: 1080px;', 'html, body { width: 1080px; height: 1920px;')
R('</style>', '''  /* ---- Formato vertical ---- */
  .titulo, .titulo.izq, .titulo.der { left: 70px; right: 70px; top: 250px; width: auto; text-align: center; }
  .titulo.abajo { top: auto; bottom: 230px; left: 70px; right: 70px; text-align: center; }
  .ceja { font-size: 36px; margin-bottom: 20px; }
  h1 { font-size: 104px; line-height: 1.02; }
  .ventana { left: 0; top: 640px; width: 1600px; height: 1000px; margin-left: 0; border-radius: 34px; }
  .ventana.chica { width: 940px; height: 588px; left: 70px; }
  .ventana.total { left: 0; top: 0; width: 3072px; height: 1920px; border-radius: 0; }
  .grande { font-size: 116px; }
  .sub { font-size: 40px; padding: 0 60px; }
  .nombre { font-size: 116px; }
  .url { font-size: 32px; }
  .icono { width: 340px; height: 340px; border-radius: 78px; }
  #sistemas .fila { flex-direction: column; gap: 10px; }
  #sistemas .so { font-size: 150px; }
  #so-solo { font-size: 210px; }
  .pastilla { font-size: 42px; padding: 22px 42px; }
  #l1 { width: 1000px; height: 1000px; } #l2 { width: 900px; height: 900px; } #l3 { width: 800px; height: 800px; }
</style>''')
R('<div class="ventana chica" style="left:90px;top:190px">', '<div class="ventana">')

EXTRA = r'''
/* ---- Formato vertical: las ventanas son más anchas que la pantalla y se recorren despacio ---- */
const ANCHO = 1080;
function recorre(el, l, d, desde = 0, hasta = 1, ancho = 1600) {
  const z = tramo(l, 0.5, d + TT / 2, io);
  const x = desde + (hasta - desde) * z;
  pon(el, { left: `${-(ancho - ANCHO) * x}px` });
}
const H = ESCENA;
const orig = { ...H };
fondo = function (t) {
  pon($('#l1'), { transform: `translate(${-300 + Math.sin(t * 0.31) * 200}px, ${-200 + Math.cos(t * 0.23) * 300}px)` });
  pon($('#l2'), { transform: `translate(${300 + Math.cos(t * 0.27) * 200}px, ${900 + Math.sin(t * 0.33) * 320}px)` });
  pon($('#l3'), { transform: `translate(${-100 + Math.sin(t * 0.19 + 2) * 260}px, ${1400 + Math.cos(t * 0.41) * 220}px)` });
};
H.proyectos = (l, d) => { orig.proyectos(l, d); recorre($('#proyectos .ventana'), l, d, 0.05, 0.75); };
H.servicios = (l, d) => {
  titulo('#servicios .titulo', l, 0.2);
  const z = deriva(l, d);
  levanta($('#serv-1'), l, 0, 1.5, `rotateY(${-8 + z * 6}deg)`);
  pon($('#serv-1'), { top: '760px' });
  const p = tramo(l, 0.35, 1.3);
  pon($('#serv-2'), { top: `${1440 - p * 40}px`, opacity: String(p), filter: 'none',
    transform: `rotateY(${8 - z * 6}deg) scale(${0.92 + p * 0.08})` });
};
H.ia = (l, d) => {
  titulo('#ia .titulo', l, 0.3);
  const z = tramo(l, 0, d + TT, io);
  pon($('#ia .ventana'), { left: `${-(3072 - ANCHO) * (0.45 + z * 0.2)}px` });
  pon($('#ia .ventana img'), { transformOrigin: '60% 30%', transform: `scale(${1.02 + z * 0.12})` });
};
H.asistente = (l, d) => {
  titulo('#asistente .titulo', l, 0.3);
  levanta($('#asistente .ventana'), l, 0, 1.6);
  recorre($('#asistente .ventana'), l, d, 0.3, 1);
  pon($('#asistente .ventana img'), { transformOrigin: '86% 42%', transform: `scale(${1 + tramo(l, 0.8, d, io) * 0.25})` });
};
H.doctor = (l, d) => { orig.doctor(l, d); recorre($('#doctor .ventana'), l, d, 0.1, 0.6); };
H.remoto = (l, d) => {
  orig.remoto(l, d);
  recorre($('#remoto .ventana'), l, d, 0.15, 0.7);
  const a = tramo(l, 0.6, 1.3), b = tramo(l, 0.9, 1.6), z = deriva(l, d);
  pon($('#p-tg'), { left: '80px', top: `${1560 - a * 40 - z * 30}px` });
  pon($('#p-wa'), { right: '80px', left: 'auto', top: `${1700 - b * 40 - z * 40}px` });
};
H.herramientas = (l, d) => {
  titulo('#herramientas .titulo', l, 0.2);
  const z = tramo(l, 0, d + TT, quint);
  pon($('#herramientas .ventana'), { left: `${-(3072 - ANCHO) * (0.05 + z * 0.35)}px` });
  pon($('#herramientas .ventana img'), { transformOrigin: '30% 40%', transform: `scale(${1.25 - z * 0.2})` });
};
H.temas = (l, d) => { orig.temas(l, d); ['#tema-o', '#tema-c'].forEach((s) => recorre($(s), l, d, 0.1, 0.55)); };

'''
R('window.render = (t) => {', EXTRA + 'window.render = (t) => {')
R('function fondo(t) {', 'let fondo = function (t) {')
(AQUI / 'vertical.html').write_text(t, 'utf8', newline='\n')
print('vertical.html listo')
