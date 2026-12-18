# Erzeugt einen ruhigen Beat als WAV: python3 beat.py <bpm> <sekunden> <ausgabe.wav>
# Kick auf jedem Schlag, leises Hi-Hat auf den Zwischenschlägen, tiefer Ton. Nur numpy/wave, keine Fremdquellen.
import sys, wave, numpy as np
bpm, dur, out = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
sr = 44100; n = int(sr*dur); y = np.zeros(n); beat = 60/bpm
rng = np.random.default_rng(7)
def add(t, s):
    i = int(t*sr); y[i:i+len(s)] += s[:max(0, n-i)]
k = np.arange(int(.35*sr))/sr
kick = np.sin(2*np.pi*(55*k + 38*(1-np.exp(-k*28))/28*1))*np.exp(-k*11)*1.0
hat = rng.standard_normal(int(.05*sr))*np.exp(-np.arange(int(.05*sr))/sr*90)*.12
clap = rng.standard_normal(int(.14*sr))*np.exp(-np.arange(int(.14*sr))/sr*28)*.22
t = 0; b = 0
while t < dur:
    add(t, kick*(1.0 if b % 4 == 0 else .75))
    add(t+beat/2, hat)
    if b % 4 in (1, 3): add(t, clap)
    t += beat; b += 1
tt = np.arange(n)/sr
y += .07*np.sin(2*np.pi*55*tt)*(0.6+0.4*np.sin(2*np.pi*tt/(beat*8)))
y *= np.minimum(1, (dur-tt)/.4)          # kurzes Ausblenden am Ende
y = np.tanh(y*1.2)*0.85
w = wave.open(out, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
