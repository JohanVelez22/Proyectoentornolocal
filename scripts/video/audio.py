"""Voz y música del video de WolfCore Dev.

  python audio.py voces            -> voces/<voz>/<escena>.wav y duraciones.json / datos.js
  python audio.py mezcla <voz>     -> mezcla-<voz>.wav (voz + música compuesta aquí, sin derechos de terceros)

La música no sale de ningún banco: se sintetiza nota a nota (colchón de acordes, arpegio y graves).
"""
import json, math, re, sys, wave, urllib.request, urllib.error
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


import os
MODELOS = os.environ.get('ELEVEN_MODELOS', 'eleven_multilingual_v2,eleven_v3,eleven_turbo_v2_5').split(',')
AJUSTES = {'stability': 0.5, 'similarity_boost': 0.8, 'style': 0.15, 'use_speaker_boost': True, 'speed': 0.95}


def hablado(e):
    return e.get('voz') or e['texto']


def decir(vid, modelo, guion, i):
    """Pide una frase; si el modelo no admite algún ajuste, vuelve a pedirla con menos."""
    e = guion[i]
    completo = {'text': hablado(e), 'model_id': modelo, 'language_code': 'es', 'voice_settings': AJUSTES,
                'previous_text': hablado(guion[i - 1]) if i else None,
                'next_text': hablado(guion[i + 1]) if i + 1 < len(guion) else None}
    intentos = [completo, {k: completo[k] for k in ('text', 'model_id', 'language_code')},
                {k: completo[k] for k in ('text', 'model_id')}]
    for n, cuerpo in enumerate(intentos):
        try:
            return eleven(f'/text-to-speech/{vid}?output_format=mp3_44100_128', 'POST', cuerpo)
        except urllib.error.HTTPError as err:
            if err.code not in (400, 422) or n == len(intentos) - 1:
                raise


def normaliza(t):
    import unicodedata
    t = unicodedata.normalize('NFD', t.lower())
    t = ''.join(c for c in t if unicodedata.category(c) != 'Mn')
    return re.findall(r'[a-z0-9]+', t)


def distancia(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        prev, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            prev, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, prev + (x != y))
    return d[len(b)]


def candidatas():
    """Voces a probar: ELEVEN_VOCES='Nombre:id,Nombre:id' o, si no hay, la que elija voz_eleven()."""
    import os
    lista = [x.split(':') for x in os.environ.get('ELEVEN_VOCES', '').split(',') if ':' in x]
    return lista or [('cuenta', voz_eleven())]


def espanol(audio16):
    """Probabilidad de que el transcriptor oiga español nativo (baja si suena a acento inglés)."""
    _, info = OIDO.transcribe(audio16, beam_size=1)
    probs = dict(info.all_language_probs or [(info.language, info.language_probability)])
    return probs.get('es', 0.0)


OIDO = None


def voces_eleven(guion):
    import subprocess, shutil
    from faster_whisper import WhisperModel
    global OIDO
    OIDO = WhisperModel('small', device='cpu', compute_type='int8')
    (AQUI / 'voces').mkdir(exist_ok=True)
    mejores = None
    for nombre, vid in candidatas():
        elige_marca(guion, OIDO, AQUI / 'voces', lambda texto, mp3: mp3.write_bytes(
            eleven(f'/text-to-speech/{vid}?output_format=mp3_44100_128', 'POST',
                   {'text': texto, 'model_id': MODELOS[0], 'language_code': 'es', 'voice_settings': AJUSTES})))
        for modelo in MODELOS:
            clave = f'{nombre}-{modelo}'
            carpeta = AQUI / 'voces' / clave
            carpeta.mkdir(parents=True, exist_ok=True)
            largos, fallos, total, es = {}, 0, 0, []
            try:
                for i, e in enumerate(guion):
                    mp3 = carpeta / (e['id'] + '.mp3')
                    mp3.write_bytes(decir(vid, modelo, guion, i))
                    tmp = carpeta / (e['id'] + '-orig.wav')
                    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(mp3), '-ac', '1', '-ar', str(SR), str(tmp)], check=True)
                    largos[e['id']] = recorta(tmp, carpeta / (e['id'] + '.wav'))
                    a16 = resample_poly(leer(tmp)[0], 1, SR // 16000).astype(np.float32)
                    oye = ' '.join(x.text for x in OIDO.transcribe(a16, language='es', beam_size=5)[0]).strip()
                    ref = normaliza(hablado(e))
                    f = distancia(ref, normaliza(oye))
                    fallos += f; total += len(ref)
                    es.append(espanol(a16))
                    print(f'  [{clave}] {e["id"]}: {f} distintas, español {es[-1]:.2f} | oye: {oye}')
            except urllib.error.HTTPError as err:
                print('voz', clave, 'no disponible:', err.code)
                continue
            wer = fallos / max(1, total)
            nativo = sum(es) / len(es)
            nota = wer + (1 - nativo)
            print(f'VOZ {clave}: {fallos}/{total} palabras distintas ({wer:.0%}), español {nativo:.2f}, nota {nota:.3f}, {sum(largos.values()):.1f} s')
            if mejores is None or nota < mejores[0]:
                mejores = (nota, clave, largos)
    if mejores is None:
        raise SystemExit('ElevenLabs no generó ninguna voz')
    print('VOZ ELEGIDA:', mejores[1])
    destino = AQUI / 'voces' / 'voz'
    destino.mkdir(parents=True, exist_ok=True)
    for e in guion:
        shutil.copy(AQUI / 'voces' / mejores[1] / (e['id'] + '.wav'), destino / (e['id'] + '.wav'))
    return mejores[2]


MARCAS = ['Wolf Core Dev.', 'Wolf Cor Dev.', 'Uolf Cor Dev.', 'Wolfcor Dev.', 'Wolf Cor, Dev.', 'Guolf Cor Dev.', 'Wolf-Cor Dév.', 'Uólf Cór Dév.']


def elige_marca(guion, oido, carpeta, sintetiza, opciones=MARCAS):
    """Prueba varias escrituras de la marca y deja en el guion la que el transcriptor oye más parecida a «WolfCore Dev»."""
    import subprocess
    meta = list('wolfcoredev')
    mejor = None
    for n, op in enumerate(opciones):
        mp3 = carpeta / f'marca-{n}.mp3'
        sintetiza(op, mp3)
        wav = carpeta / f'marca-{n}.wav'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(mp3), '-ac', '1', '-ar', '16000', str(wav)], check=True)
        x = leer(wav)[0].astype(np.float32)
        oidos = [' '.join(t.text for t in oido.transcribe(x, language=l, beam_size=5)[0]) for l in ('es', 'en')]
        d = min(distancia(meta, list(''.join(normaliza(o)))) for o in oidos)
        print(f'  marca «{op}» -> {oidos} (distancia {d})')
        if mejor is None or d < mejor[0]:
            mejor = (d, op)
    print('MARCA ELEGIDA:', mejor[1])
    for e in guion:
        if e.get('voz', '').startswith('Uolf Cor Dev.'):
            e['voz'] = mejor[1] + e['voz'][len('Uolf Cor Dev.'):]


DESCRIPCION = ('Hombre latinoamericano de unos 35 años, acento colombiano neutro y natural. Voz cálida, cercana y segura, '
               'de locutor de anuncios de tecnología. Dicción clara, ritmo ágil, entonación expresiva, grabación de estudio.')
MUESTRA = ('Bienvenido a WolfCore Dev. Su entorno de desarrollo local, listo para trabajar. Cree proyectos con su propio '
           'dominio, encienda servicios con un clic y deje que el asistente le guíe paso a paso.')


def disena_voz():
    """Crea con Voice Design una voz propia en español (permitida en el plan gratuito). Devuelve su id o None."""
    import base64, subprocess
    try:
        r = json.loads(eleven('/text-to-voice/design', 'POST', {
            'voice_description': DESCRIPCION, 'text': MUESTRA, 'model_id': 'eleven_multilingual_ttv_v2'}))
    except urllib.error.HTTPError as e:
        print('Voice Design no disponible:', e.code)
        return None
    from faster_whisper import WhisperModel
    oido = WhisperModel('small', device='cpu', compute_type='int8')
    carpeta = AQUI / 'voces' / 'diseno'
    carpeta.mkdir(parents=True, exist_ok=True)
    mejor = None
    for n, p in enumerate(r.get('previews', [])):
        mp3 = carpeta / f'{n}.mp3'
        mp3.write_bytes(base64.b64decode(p['audio_base_64']))
        wav = carpeta / f'{n}.wav'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(mp3), '-ac', '1', '-ar', '16000', str(wav)], check=True)
        x = leer(wav)[0].astype(np.float32)
        oye = ' '.join(t.text for t in oido.transcribe(x, language='es', beam_size=5)[0])
        _, info = oido.transcribe(x, beam_size=1)
        es = dict(info.all_language_probs or []).get('es', 0)
        # Prosodia: una voz natural sube y baja; una de máquina es plana. Se mide la variación de la energía por sílabas.
        e = np.array([np.sqrt(np.mean(x[i:i + 3200] ** 2)) for i in range(0, len(x) - 3200, 1600)])
        vivo = float(np.std(e[e > 0.01]) / (np.mean(e[e > 0.01]) + 1e-9)) if (e > 0.01).sum() > 4 else 0
        f = distancia(normaliza(MUESTRA), normaliza(oye)) / len(normaliza(MUESTRA))
        nota = f + (1 - es) - 0.3 * vivo
        print(f'  muestra {n}: español {es:.2f}, errores {f:.0%}, variación {vivo:.2f}, nota {nota:.3f} | {oye[:90]}')
        if mejor is None or nota < mejor[0]:
            mejor = (nota, p['generated_voice_id'])
    if mejor is None:
        return None
    try:
        v = json.loads(eleven('/text-to-voice', 'POST', {
            'voice_name': 'WolfCore narrador', 'voice_description': DESCRIPCION, 'generated_voice_id': mejor[1]}))
    except urllib.error.HTTPError as e:
        print('No se pudo guardar la voz diseñada:', e.code)
        return None
    print('VOZ DISEÑADA GUARDADA:', v['voice_id'])
    return v['voice_id']


MYSQL = ['Mai es kiu el']  # como lo dicen los desarrolladores latinos
MUESTRAS_MYSQL = {'A': 'Mai es kiu el', 'B': 'Mai ese cu ele', 'C': 'Mai es cu el', 'D': 'Mai sí cuel', 'E': 'Mai sícuel'}


def elige_palabra(guion, oido, carpeta, sintetiza, escena, marcador, opciones, meta, plantilla):
    """Prueba escrituras de una palabra dentro de su frase y deja la que el transcriptor oye más parecida a meta."""
    import subprocess
    mejor = None
    for n, op in enumerate(opciones):
        mp3 = carpeta / f'pal-{escena}-{n}.mp3'
        sintetiza(plantilla.format(op), mp3)
        wav = carpeta / f'pal-{escena}-{n}.wav'
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(mp3), '-ac', '1', '-ar', '16000', str(wav)], check=True)
        x = leer(wav)[0].astype(np.float32)
        oidos = [' '.join(s.text for s in oido.transcribe(x, language=l, beam_size=5)[0]) for l in ('es', 'en')]
        d = 99
        for o in oidos:
            letras = ''.join(normaliza(o))
            for i in range(len(letras)):
                for L in range(len(meta) - 2, len(meta) + 3):
                    d = min(d, distancia(list(meta), list(letras[i:i + L])))
        print(f'  {escena} «{op}» -> {oidos} (distancia {d})')
        if mejor is None or d < mejor[0]:
            mejor = (d, op)
    print(f'ELEGIDA {escena}:', mejor[1])
    for e in guion:
        if e['id'] == escena and marcador in e.get('voz', ''):
            e['voz'] = e['voz'].replace(marcador, mejor[1])


def di_con_marcas(texto, voz, mp3):
    """Sintetiza con edge-tts y devuelve [(segundo, palabra)] del momento en que dice cada palabra."""
    import asyncio, edge_tts
    async def run():
        marcas = []
        try:
            c = edge_tts.Communicate(texto, voz, boundary='WordBoundary')
        except TypeError:
            c = edge_tts.Communicate(texto, voz)
        with open(mp3, 'wb') as f:
            async for ch in c.stream():
                if ch['type'] == 'audio': f.write(ch['data'])
                elif ch['type'] == 'WordBoundary': marcas.append((ch['offset'] / 1e7, ch['text']))
        return marcas
    return asyncio.run(run())


def voces_edge(guion, voces_lista):
    """Voces neuronales nativas en español (Microsoft): prueba varias y se queda con la más clara y expresiva."""
    import asyncio, copy, shutil, subprocess, edge_tts
    from faster_whisper import WhisperModel
    oido = WhisperModel('small', device='cpu', compute_type='int8')
    resultados = []
    for voz in voces_lista:
        carpeta = AQUI / 'voces' / ('edge-' + voz)
        carpeta.mkdir(parents=True, exist_ok=True)
        g = copy.deepcopy(guion)
        di = lambda texto, mp3, voz=voz: asyncio.run(edge_tts.Communicate(texto, voz).save(str(mp3)))
        try:
            elige_marca(g, oido, carpeta, di)
            elige_palabra(g, oido, carpeta, di, 'servicios', 'Mai ese cu ele', MYSQL, 'mysql', 'PHP, {}, y Postgres.')
        except Exception as err:
            print('  voz no disponible', voz, err)
            continue
        largos = {}; errores = 0; palabras = 0; viveza = []
        for e in g:
            mp3 = carpeta / (e['id'] + '.mp3')
            palabras_t = di_con_marcas(hablado(e), voz, mp3)
            tmp = carpeta / (e['id'] + '-orig.wav')
            subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(mp3), '-ac', '1', '-ar', str(SR), str(tmp)], check=True)
            largos[e['id']] = recorta(tmp, carpeta / (e['id'] + '.wav'))
            x = leer(tmp)[0]
            if e['id'] == 'sistemas':
                # Momento exacto (dentro de la escena) en que la voz dice cada sistema, para que el texto vaya a la par.
                corte = max(0, np.where(np.abs(x) > 0.01)[0][0] - 400) / SR
                marcas = []
                for clave in ('windows', 'linux', 'mac'):
                    t0 = next((o for o, w in palabras_t if w.lower().startswith(clave)), None)
                    if t0 is not None: marcas.append(round(LEAD + t0 - corte, 3))
                if len(marcas) == 3:
                    e['marcas'] = marcas
                print('  marcas sistemas:', marcas, palabras_t)
            a16 = resample_poly(x, 1, SR // 16000).astype(np.float32)
            oye = ' '.join(s.text for s in oido.transcribe(a16, language='es', beam_size=5)[0]).strip()
            meta = normaliza(e['texto'])
            errores += distancia(meta, normaliza(oye)); palabras += len(meta)
            # Viveza: cuánto varía la energía entre sílabas (una voz plana varía poco).
            ventana = SR // 20
            ener = np.sqrt(np.convolve(x.astype(np.float64) ** 2, np.ones(ventana) / ventana, mode='valid')[::ventana])
            ener = ener[ener > ener.max() * 0.05]
            if len(ener) > 3: viveza.append(float(ener.std() / (ener.mean() + 1e-9)))
            print(f'  [{voz}] {e["id"]}: {largos[e["id"]]:.1f} s | oye: {oye}')
        tasa = errores / max(1, palabras); viv = float(np.mean(viveza)) if viveza else 0
        nota_v = tasa - 0.15 * viv
        print(f'VOZ {voz}: errores {tasa:.0%} viveza {viv:.2f} nota {nota_v:.3f}')
        resultados.append((nota_v, voz, carpeta, g, largos))
    if not resultados:
        raise SystemExit('ninguna voz de Microsoft disponible')
    nota_v, voz, carpeta, g, largos = min(resultados, key=lambda r: r[0])
    destino = AQUI / 'voces' / 'voz'
    destino.mkdir(parents=True, exist_ok=True)
    for e in g:
        shutil.copy(carpeta / (e['id'] + '.wav'), destino / (e['id'] + '.wav'))
    print('VOZ ELEGIDA:', voz)
    guion[:] = g
    muestras = AQUI / 'salida' / 'muestras-mysql'
    muestras.mkdir(parents=True, exist_ok=True)
    for k, v in MUESTRAS_MYSQL.items():
        asyncio.run(edge_tts.Communicate(f'PHP, {v}, Postgres y Redis.', voz).save(str(muestras / f'MySQL-opcion-{k}.mp3')))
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
    if os.environ.get('ELEVENLABS_API_KEY') and os.environ.get('ELEVEN_DISENO'):
        vid = os.environ.get('ELEVENLABS_VOICE') or disena_voz()
        if vid:
            os.environ['ELEVEN_VOCES'] = f'disenada:{vid}'
            try:
                guardar_duraciones(guion, voces_eleven(guion))
                return
            except SystemExit as e:
                print('ElevenLabs falló:', e)
    if os.environ.get('EDGE_VOZ'):
        guardar_duraciones(guion, voces_edge(guion, os.environ['EDGE_VOZ'].split(',')))
        return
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
                v.synthesize_wav(hablado(e), w, syn_config=cfg)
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
    for k, c in enumerate(cortes):
        # Cada transición suena distinta: largo, brillo, volumen y dirección varían; una de cada tres es solo un destello.
        L = int(rng.uniform(0.45, 0.85) * SR); i = int((c - L / SR * 0.6) * SR)
        if i < 0 or i + L >= n: continue
        tt = np.arange(L) / SR
        if k % 3 == 2:
            f0 = nota(rng.choice([74, 76, 78, 81]))
            y = sum(np.sin(2 * np.pi * f0 * m * tt) / m for m in (1, 2, 3)) * np.exp(-tt / 0.25) * (1 - np.exp(-tt / 0.01)) * 0.05
        else:
            ancho = int(rng.integers(10, 60))
            ruido = np.convolve(rng.standard_normal(L), np.ones(ancho) / ancho, mode='same')
            ruido -= np.convolve(ruido, np.ones(400) / 400, mode='same')  # quita el retumbo grave
            env = np.sin(np.pi * np.clip(tt / (L / SR), 0, 1)) ** rng.uniform(1.5, 3.5)
            y = ruido * env * rng.uniform(0.12, 0.22)
        izq = np.linspace(0.25, 0.75, L) if k % 2 else np.linspace(0.75, 0.25, L)
        out[i:i + L, 0] += y * izq; out[i:i + L, 1] += y * (1 - izq)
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
