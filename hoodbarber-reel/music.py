"""Musik und Geräusche für das Hood-Barber-32-Reel (Memphis Diorama).
Liest die Ereignisse aus events.json (aus main.js exportiert) und schreibt out/mix.wav (48 kHz, Stereo).
Aufruf aus dem Library-Ordner: .venv/bin/python <projekt>/music.py
"""
import json, os, sys
import numpy as np, soundfile as sf

LIB = os.environ.get('LIB', os.getcwd())
sys.path.insert(0, LIB)
from core.audio import sampler as S          # noqa: E402
from core.audio import sfx as X              # noqa: E402
from core.audio.sfx import SR, add            # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
ev = json.load(open(os.path.join(HERE, 'events.json')))
DUR = ev['dur']
EV = ev['ev']
S.seed(32)

BEAT = 0.625                       # 96 BPM
BAR = 4 * BEAT                     # 2.5 s
HUSH0, HUSH1 = 12.5, 13.1          # Stille vor der Wende
CHORDS = [                         # ein Stück: Fmaj7 – Dm9 – Bbmaj7 – C6
    ('F2', ['F3', 'A3', 'C4', 'E4']),
    ('D2', ['D3', 'F3', 'A3', 'E4']),
    ('Bb1', ['Bb2', 'D3', 'F3', 'A3']),
    ('C2', ['C3', 'E3', 'G3', 'A3']),
]
TOP = [['C6', 'E6', 'A5'], ['A5', 'D6', 'F6'], ['F6', 'D6', 'A5'], ['G5', 'C6', 'E6']]

score = []
def n(t, inst, p, d, v, pan=0.0, g=1.0):
    if HUSH0 <= t < HUSH1:
        return
    score.append((t, inst, p, d, v, pan, g))

for b in range(8):
    t0 = b * BAR
    root, ch = CHORDS[b % 4]
    late = t0 >= HUSH1 - 0.01 or b >= 6
    # Pad (gestrichenes Vibraphon), immer, leise
    for k, p in enumerate(ch[1:]):
        n(t0 + 0.02 * k, 'vibraphone_bowed', S.name(S.midi(p) + 12), BAR * 0.98, .32, -.3 + .3 * k, .55)
    # Glockenspiel-Motiv: Takt 1 und die Nacht
    if b == 0 or late:
        for k, p in enumerate(TOP[b % 4]):
            n(t0 + BEAT * (1 + k), 'glockenspiel', p, .6, .38 if b else .45, .25, .7)
    # Marimba-Arpeggio in Achteln, Takte 2–5
    if 1 <= b <= 4:
        pat = [0, 1, 2, 3, 2, 1, 2, 3]
        for k in range(8):
            p = S.name(S.midi(ch[pat[k]]) + 12)
            n(t0 + k * BEAT / 2, 'marimba', p, .4, .5 + .12 * (k % 2 == 0), -.35, .8)
        n(t0, 'jazz_bass', root, BEAT * 1.6, .7, 0, .9)
        n(t0 + 2 * BEAT, 'jazz_bass', S.name(S.midi(root) + 7), BEAT * 1.4, .6, 0, .85)
    # Klavierakkorde auf 2 und 4, Takte 3–5
    if 2 <= b <= 4:
        for beat in (1, 3):
            for k, p in enumerate(ch):
                n(t0 + beat * BEAT + .012 * k, 'upright', S.name(S.midi(p) + 12), BEAT * .9, .42, .2, .75)
        for k in range(8):
            n(t0 + k * BEAT / 2, 'shaker', 'down' if k % 2 == 0 else 'up', None, .35 if k % 2 else .5, .4, .5)
    # Nacht: Klavier allein, langsames Arpeggio
    if late or b == 5 and t0 + BAR > HUSH1:
        for k, p in enumerate(ch):
            n(max(t0, HUSH1) + k * BEAT, 'upright', S.name(S.midi(p) + 12), BEAT * 2.5, .38, -.1 + .1 * k, .8)
        n(max(t0, HUSH1), 'jazz_bass', root, BAR * .9, .45, 0, .7)

music = S.render(score, dur=DUR + 1.5, master=False)
music = S.room(music, size=.5, mix=.22)
N = len(music)
# Ausblenden mit dem Rahmen (18–20 s), Stille-Loch sauber
tt = np.arange(N) / SR
fade = np.clip((19.8 - tt) / 1.8, 0, 1)
fade *= np.where((tt >= HUSH0) & (tt < HUSH1), 0.0, 1.0)
fade = np.convolve(fade, np.ones(480) / 480, mode='same')
music *= fade[:, None]

# ---------- Geräusche ----------
fx = np.zeros((N, 2), np.float32)
room = X.lp(X.brown(DUR + 1.5), 900) * 0.018                                       # Raumton, immer da
fx[:len(room)] += np.stack([room, np.roll(room, 2400)], 1)[:N]

def chirp(f0, f1, d=.09, v=.12):
    t = X.t_(d); f = np.linspace(f0, f1, len(t)); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.sin(np.pi * t / d) ** 2 * v).astype(np.float32)
rng = np.random.default_rng(3)
for t in np.arange(0.4, 7.0, 0.55):                                                  # Vögel am Morgen
    if rng.random() < .6:
        for k in range(rng.integers(2, 4)):
            add(fx, chirp(3200 + rng.random() * 900, 4300 + rng.random() * 900, v=.05), t + k * .11, 1, rng.uniform(-.7, .7))

ting = S.note('glockenspiel', 'F6', 1.2, vel=.7)                                     # dasselbe Ereignis = derselbe Klang
for e in EV:
    t, k = e['t'], e['type']
    if k == 'ting':
        add(fx, ting, t, .55, .1); add(fx, X.ding(.5), t, .25, .1)
        add(fx, X.thump(.6, 90), t, .35)
    elif k == 'flip':
        add(fx, X.click(1.2, .8), t + .15, .35, .2); add(fx, X.click(.8, .6), t + .45, .25, .2)
    elif k in ('lift', 'slide'):
        add(fx, X.whoosh(.7, .5), t, .35, -.2)
    elif k == 'light':
        p = ['C6', 'E6', 'A6'][e.get('i', 0)]
        add(fx, S.note('glockenspiel', p, .8, vel=.55), t, .45, -.3 + .3 * e.get('i', 0))
        add(fx, X.click(2.0, .5), t, .2)
    elif k == 'pop':
        add(fx, X.pop(.7), t, .35, .15 * (e.get('i', 0) - 1))
    elif k == 'clack':
        add(fx, X.clack(1.3, .8), t, .4, .25); add(fx, X.clack(1.6, .4), t + .9, .18, .3)
    elif k == 'train':
        r = X.lp(X.rumble(5.6, .8), 300) * .25
        add(fx, r.astype(np.float32), t, .5, 0)
    elif k == 'thump':
        add(fx, X.thump(.7, 70), t, .45)

mix = music * 0.85 + fx
mix = X.limit(mix, .9)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix[: int((DUR + 0.2) * SR)], SR)
print('mix ok', mix.shape)
print('\n'.join(S.credits(['vibraphone_bowed', 'glockenspiel', 'marimba', 'jazz_bass', 'upright', 'shaker'])))
