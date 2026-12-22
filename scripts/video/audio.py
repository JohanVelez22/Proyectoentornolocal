"""Voz y música del video de WolfCore Dev.

  python audio.py voces            -> voces/<voz>/<escena>.wav y duraciones.json / datos.js
  python audio.py mezcla <voz>     -> mezcla-<voz>.wav (voz + música compuesta aquí, sin derechos de terceros)

La música no sale de ningún banco: se sintetiza nota a nota (colchón de acordes, arpegio y graves).
"""
import json, math, sys, wave, urllib.request
from pathlib import Path
import numpy as np
from scipy.signal import resample_poly, fftconvolve

AQUI = Path(__file__).parent
SR = 48000
VOCES = {
    # Voces abiertas de Piper (rhasspy/piper-voices, licencia en su ficha).
    'mx': 'es/es_MX/claude/high/es_MX-claude-high',
    'ar': 'es/es_AR/daniela/high/es_AR-daniela-high',
}
BASE = 'https://huggingface.co/rhasspy/piper-voices/resolve/main/'
LEAD = 0.3   # la voz empieza un poco después de que entra la escena
COLA = 0.45  # y deja respirar antes de la siguiente
BPM = 100
PULSO = 60 / BPM
ELEVEN = 'https://api.elevenlabs.io/v1'


def leer(p):
    with wave.open(str(p)) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
        return x, w.getframerate()


def escribir(p, x):
    x = np.clip(x, -1, 1)
    with wave.open(str(p), 'wb') as w:
        w.setnchannels(2 if x.ndim == 2 else 1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def eleven(ruta, metodo='GET', cuerpo=None):
    import os
    req = urllib.request.Request(ELEVEN + ruta, method=metodo, data=None if cuerpo is None else json.dumps(cuerpo).encode(),
                                 headers={'xi-api-key': os.environ['ELEVENLABS_API_KEY'].strip(), 'Accept': '*/*'})
    if cuerpo is not None:
        req.add_header('Content-Type', 'application/json')
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        print('ElevenLabs respondio', e.code, 'en', ruta.split('?')[0], ':', e.read()[:400].decode('utf8', 'replace'))
        raise


def voz_eleven():
    """Elige la voz: la de la variable ELEVENLABS_VOICE o la primera que el usuario añadió a su cuenta."""
    import os
    if os.environ.get('ELEVENLABS_VOICE'):
        return os.environ['ELEVENLABS_VOICE']
    try:
        voces = json.loads(eleven('/voices'))['voices']
    except urllib.error.HTTPError as e:
        if e.code not in (401, 403):
            raise
        print('la clave no puede listar voces; uso la voz de narrador Brian')
        return 'nPczCjzI2devNBz1zQrb'
    propias = [v for v in voces if v.get('category') != 'premade'] or voces
    for v in voces:
        print('voz disponible:', v['name'], v['voice_id'], v.get('category'))
    print('voz elegida:', propias[0]['name'])
    return propias[0]['voice_id']


def voces_eleven(guion):
    import subprocess
    vid = voz_eleven()
    carpeta = AQUI / 'voces' / 'voz'
    carpeta.mkdir(parents=True, exist_ok=True)
    largos = {}
    for i, e in enumerate(guion):
        mp3 = eleven(f'/text-to-speech/{vid}?output_format=mp3_44100_128', 'POST', {
            'text': e['texto'], 'model_id': 'eleven_multilingual_v2', 'language_code': 'es',
            'previous_text': guion[i - 1]['texto'] if i else None,
            'next_text': guion[i + 1]['texto'] if i + 1 < len(guion) else None,
            'voice_settings': {'stability': 0.45, 'similarity_boost': 0.8, 'style': 0.25, 'use_speaker_boost': True},
        })
        (carpeta / (e['id'] + '.mp3')).write_bytes(mp3)
        tmp = carpeta / (e['id'] + '-orig.wav')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(carpeta / (e['id'] + '.mp3')), '-ac', '1', '-ar', str(SR), str(tmp)], check=True)
        largos[e['id']] = recorta(tmp, carpeta / (e['id'] + '.wav'))
    return largos


def recorta(origen, destino):
    x, sr = leer(origen)
    g = math.gcd(SR, sr)
    if sr != SR:
        x = resample_poly(x, SR // g, sr // g)
    on = np.where(np.abs(x) > 0.01)[0]
    x = x[max(0, on[0] - 400): on[-1] + 2400]
    f = np.ones_like(x); n = 480
    f[:n] = np.linspace(0, 1, n); f[-n:] = np.linspace(1, 0, n)
    escribir(destino, x * f)
    return len(x) / SR


def voces():
    import os
    guion = json.loads((AQUI / 'guion.json').read_text('utf8'))
    if os.environ.get('ELEVENLABS_API_KEY'):
        largos = voces_eleven(guion)
        guardar_duraciones(guion, largos)
        return
    voces_piper(guion)


def guardar_duraciones(guion, largos):
    # Cada escena dura lo que necesita su voz, redondeado al pulso de la música para que los cortes caigan a tiempo.
    dur = {}
    for e in guion:
        d = max(e['min'], LEAD + largos[e['id']] + COLA)
        dur[e['id']] = round(math.ceil(d / PULSO - 0.15) * PULSO, 3)
    (AQUI / 'duraciones.json').write_text(json.dumps(dur, indent=1))
    (AQUI / 'datos.js').write_text(
        f"window.GUION={json.dumps(guion, ensure_ascii=False)};window.DURACIONES={json.dumps(dur)};", 'utf8')
    print('duración total', round(sum(dur.values()), 2))


def voces_piper(guion):
    from piper import PiperVoice, SynthesisConfig
    largos = {}
    for voz, ruta in list(VOCES.items())[:1]:
        modelo = AQUI / 'modelos' / (Path(ruta).name + '.onnx')
        modelo.parent.mkdir(exist_ok=True)
        for ext in ('.onnx', '.onnx.json'):
            destino = modelo.with_name(Path(ruta).name + ext)
            if not destino.exists():
                urllib.request.urlretrieve(BASE + ruta + ext, destino)
        v = PiperVoice.load(str(modelo))
        cfg = SynthesisConfig(length_scale=0.95, noise_scale=0.55, noise_w_scale=0.7)
        carpeta = AQUI / 'voces' / 'voz'
        carpeta.mkdir(parents=True, exist_ok=True)
        for e in guion:
            tmp = carpeta / (e['id'] + '-orig.wav')
            with wave.open(str(tmp), 'wb') as w:
                v.synthesize_wav(e['texto'], w, syn_config=cfg)
            largos[e['id']] = recorta(tmp, carpeta / (e['id'] + '.wav'))
    guardar_duraciones(guion, largos)


def nota(m):
    return 440 * 2 ** ((m - 69) / 12)


def musica(total, cortes=()):
    n = int(total * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2), np.float32)
    negra = PULSO; compas = 4 * negra
    # Re mayor luminoso: Dmaj9 – Bm11 – Gmaj9 – Asus4, dos compases cada uno.
    acordes = [[50, 57, 62, 66, 69, 76], [47, 54, 62, 64, 66, 73], [43, 50, 59, 62, 66, 69], [45, 52, 59, 62, 64, 71]]
    rng = np.random.default_rng(7)

    def pad(f, a, b, vol):
        i, j = int(a * SR), min(n, int(b * SR))
        if j <= i: return
        tt = t[i:j] - a
        dur = b - a
        env = np.minimum(1, tt / 1.6) * np.minimum(1, (dur - tt) / 1.4).clip(0)
        s = sum(np.sin(2 * np.pi * f * d * tt + rng.uniform(0, 6)) for d in (0.997, 1.0, 1.003)) / 3
        s += 0.18 * np.sin(2 * np.pi * f * 2 * tt)
        trem = 1 + 0.08 * np.sin(2 * np.pi * 0.23 * tt + f)
        pan = rng.uniform(0.3, 0.7)
        y = s * env * trem * vol
        out[i:j, 0] += y * (1 - pan); out[i:j, 1] += y * pan

    def pulsado(f, a, vol, pan):
        i = int(a * SR)
        if i >= n: return
        L = min(n - i, int(2.2 * SR)); tt = np.arange(L) / SR
        env = (1 - np.exp(-tt / 0.004)) * np.exp(-tt / 0.55)
        y = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt / 0.2)
             + 0.12 * np.sin(2 * np.pi * 3 * f * tt) * np.exp(-tt / 0.1)) * env * vol
        out[i:i + L, 0] += y * (1 - pan); out[i:i + L, 1] += y * pan

    k = 0; a = 0.0
    fin = total - 6.5  # el último acorde se queda sonando
    while a < fin:
        ac = acordes[k % 4]; b = min(a + 2 * compas, fin)
        for m in ac[:4]:
            pad(nota(m), a, b + 1.2, 0.055)
        pad(nota(ac[0] - 12), a, b + 1.2, 0.09)  # grave
        if a >= compas:  # el arpegio entra después del primer compás
            pasos = int((b - a) / (negra / 2))
            for s in range(pasos):
                m = ac[[2, 3, 4, 5, 4, 3, 2, 4][s % 8]] + 12
                pulsado(nota(m), a + s * negra / 2, 0.05 + 0.02 * (s % 4 == 0), 0.35 + 0.3 * ((s % 3) / 2))
        a = b; k += 1
    # Pulso suave (bombo) desde el segundo compás, y un soplo de aire en cada cambio de escena.
    def bombo(a, vol):
        i = int(a * SR)
        if i >= n: return
        L = min(n - i, int(0.45 * SR)); tt = np.arange(L) / SR
        f = 42 + 70 * np.exp(-tt / 0.03)
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.16) * vol
        out[i:i + L] += y[:, None]
    b = compas
    while b < fin:
        bombo(b, 0.32 if round((b / negra)) % 4 == 0 else 0.2)
        b += negra
    for c in cortes:
        L = int(0.7 * SR); i = int((c - 0.45) * SR)
        if i < 0 or i + L >= n: continue
        tt = np.arange(L) / SR
        ruido = np.convolve(rng.standard_normal(L), np.ones(24) / 24, mode='same')
        env = np.sin(np.pi * np.clip(tt / 0.7, 0, 1)) ** 2
        y = ruido * env * 0.5
        out[i:i + L, 0] += y * np.linspace(0.3, 0.7, L); out[i:i + L, 1] += y * np.linspace(0.7, 0.3, L)
    final = [50, 57, 62, 66, 69, 74, 78]
    for m in final:
        pad(nota(m), fin, total, 0.06)
    pulsado(nota(74), fin, 0.09, 0.5); pulsado(nota(78), fin + 0.12, 0.07, 0.6)
    # Reverberación: ruido que decae, distinto en cada canal.
    L = int(3.2 * SR); tt = np.arange(L) / SR
    for c in range(2):
        ir = rng.standard_normal(L) * np.exp(-tt / 0.9)
        ir[0] = 6
        out[:, c] = fftconvolve(out[:, c], ir / np.abs(ir).sum() * 9, mode='full')[:n]
    out /= np.abs(out).max() + 1e-9
    f = np.minimum(1, t / 1.5) * np.minimum(1, (total - t) / 3).clip(0)
    return out * f[:, None] * 0.8


def mezcla(voz):
    dur = json.loads((AQUI / 'duraciones.json').read_text())
    guion = json.loads((AQUI / 'guion.json').read_text('utf8'))
    total = sum(dur.values()) + 0.4
    cortes = list(np.cumsum([dur[e['id']] for e in guion])[:-1])
    n = int(total * SR)
    v = np.zeros(n, np.float32); ini = 0.0
    for e in guion:
        x, _ = leer(AQUI / 'voces' / voz / (e['id'] + '.wav'))
        i = int((ini + LEAD + (0.4 if e['id'] == 'intro' else 0)) * SR)
        v[i:i + len(x)] += x[: n - i]
        ini += dur[e['id']]
    v /= np.abs(v).max() + 1e-9
    m = musica(total, cortes)
    # La música baja mientras habla la voz (como un locutor).
    env = np.convolve(np.abs(v), np.ones(4800) / 4800, mode='same')
    duck = 1 - 0.62 * np.clip(env / 0.05, 0, 1)
    duck = np.convolve(duck, np.ones(9600) / 9600, mode='same')
    mezcla = m * (0.55 * duck)[:, None] + (v * 0.92)[:, None]
    mezcla /= np.abs(mezcla).max() / 0.89
    escribir(AQUI / f'mezcla-{voz}.wav', mezcla.astype(np.float32))
    escribir(AQUI / 'musica.wav', (m * 0.6).astype(np.float32))
    print('mezcla', voz, round(total, 2), 's')


if __name__ == '__main__':
    if sys.argv[1] == 'voces': voces()
    elif sys.argv[1] == 'mezcla': mezcla(sys.argv[2])
