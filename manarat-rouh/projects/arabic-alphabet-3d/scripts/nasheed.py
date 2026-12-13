"""A cappella nasheed: the TTS voice is re-pitched (WORLD vocoder) to sing each letter
on an original melody, with a sung harmony and an 'aah' choir pad made from the same voice.
Voice only: no instruments."""
import numpy as np, pyworld as pw, wave, json, sys
SR = 48000; FP = 5.0
def rd(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
x = rd(sys.argv[1])
f0, sp, ap = pw.wav2world(x, SR, frame_period=FP)
fr = lambda t: int(round(t * 1000 / FP))
segs = [(0,2.22),(2.69,3.07),(3.52,4.05),(4.48,4.9),(5.31,5.77),(6.12,6.69),(7.02,7.53),(7.86,8.37),(8.67,9.25),(9.59,10.17),(10.5,10.97),(11.3,11.85),(12.19,12.76),(13.06,13.65),(13.93,14.42),(14.78,15.37),(15.68,16.08),(16.35,16.86),(17.14,17.69),(17.94,18.47),(18.79,19.13),(19.57,19.93),(20.31,20.68),(21.07,21.65),(21.91,22.45),(22.67,23.21),(23.46,23.82),(24.12,24.63),(24.87,25.33),(25.65,26.27),(26.65,28.5)]

BPM = 100; BEAT = 60 / BPM; BAR = 4 * BEAT
INTRO = 2 * BAR; STEP = 2 * BEAT; N = 28
OUT = INTRO + STEP * N; TOTAL = OUT + 6.6
C3 = 130.81
DEG = {1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11}
def hz(semi): return C3 * 2 ** (semi / 12)
def deg(d):  # allow 0,-1.. below tonic
    o, r = divmod(d - 1, 7); return 12 * o + DEG[r + 1]
MEL = [3,5,5,3, 4,4,3,2, 3,5,6,5, 4,3,2,1, 5,5,6,5, 4,4,3,3, 2,3,2,1]
HARM = [m - 2 for m in MEL]
CH = {'C': [-12, -8, -5, 0], 'F': [-19, -15, -12, -7], 'G': [-17, -13, -10, -5]}
BARS = ['C','C','F','C','C','F','F','C','C','F','F','C','G','C']

mix = np.zeros(int(TOTAL * SR) + SR)
def put(sig, t, g=1.0):
    i = int(t * SR); n = min(len(sig), len(mix) - i); mix[i:i + n] += sig[:n] * g
def env(n, a=0.06, r=0.15):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na); e[-nr:] = np.linspace(1, 0, nr); return e

# steady vowel frames from 'baa' for the choir pad
a, b = fr(3.66), fr(3.86)
v_sp = sp[a:b].mean(0); v_ap = np.clip(ap[a:b].mean(0) * 1.4, 0, 1)
rng = np.random.default_rng(7)
def vowel(freq, dur, vib=0.007):
    n = int(dur * 1000 / FP); t = np.arange(n) * FP / 1000
    ff = freq * (1 + vib * np.sin(2 * np.pi * (5.2 + rng.random()) * t + rng.random() * 6))
    y = pw.synthesize(ff, np.tile(v_sp, (n, 1)), np.tile(v_ap, (n, 1)), SR, FP)
    return y * env(len(y), 0.12, 0.25)
def choir(semis, dur, t, g):
    for s in semis:
        for det in (-0.06, 0.06):
            put(vowel(hz(s + det), dur), t, g)

def sing(i, freq, dur):
    a, b = fr(segs[i][0] - 0.03), fr(segs[i][1] + 0.05)
    F, S, A = f0[a:b], sp[a:b], ap[a:b]
    voiced = F > 0
    w = np.where(voiced, 4.0, 1.0); cum = np.concatenate([[0], np.cumsum(w)]); cum /= cum[-1]
    n = int(dur * 1000 / FP); pos = np.linspace(0, 1, n, endpoint=False)
    idx = np.clip(np.searchsorted(cum, pos, side='right') - 1, 0, len(F) - 1)
    t = np.arange(n) * FP / 1000
    vib = 1 + 0.012 * np.sin(2 * np.pi * 5.5 * t) * np.clip(t / 0.25, 0, 1)
    glide = 2 ** (-0.25 * np.exp(-t / 0.05) / 12)   # tiny scoop into the note
    nf = np.where(voiced[idx], freq * vib * glide, 0.0)
    y = pw.synthesize(np.ascontiguousarray(nf), np.ascontiguousarray(S[idx]), np.ascontiguousarray(A[idx]), SR, FP)
    return y * env(len(y), 0.015, 0.08)

def pop(f0_=320, f1=980, dur=0.09):
    t = np.arange(int(dur * SR)) / SR; f = f0_ + (f1 - f0_) * (t / dur) ** 0.6
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 38)

# intro: choir hums the first phrase, spoken invitation on top
choir(CH['C'], BAR + 0.3, 0, 0.05); choir(CH['C'], BAR + 0.3, BAR, 0.05)
for k, d in enumerate([3, 5, 5, 3]):
    put(vowel(hz(deg(d)) * 2 ** 0, BEAT * 1.9, 0.01), k * 2 * BEAT, 0.16)
sp0 = pw.synthesize(f0[fr(0):fr(2.3)], sp[fr(0):fr(2.3)], ap[fr(0):fr(2.3)], SR, FP)
put(sp0 * env(len(sp0), 0.01, 0.1), 0.6 * BAR, 0.95)

# letters
for bi, ch in enumerate(BARS):
    choir(CH[ch], BAR + 0.25, INTRO + bi * BAR, 0.045)
for i in range(N):
    t = INTRO + STEP * i
    put(sing(i + 1, hz(deg(MEL[i])), STEP * 0.82), t, 1.0)
    put(sing(i + 1, hz(deg(HARM[i])), STEP * 0.82), t + 0.01, 0.33)
    put(pop(), t, 0.10)

# outro: sung 'ahsanta' (two notes) + spoken line + final chord
o = segs[29]; mid = (o[0] + o[1]) / 2
put(sing(29, hz(deg(5)), 0.9), OUT + 0.1, 1.0); put(sing(29, hz(deg(3)), 0.9), OUT + 0.11, 0.33)
line = pw.synthesize(f0[fr(26.6):fr(28.55)], sp[fr(26.6):fr(28.55)], ap[fr(26.6):fr(28.55)], SR, FP)
put(line * env(len(line), 0.01, 0.1), OUT + 1.6, 0.95)
choir(CH['C'], 5.6, OUT, 0.05)
put(vowel(hz(0), 4.0, 0.01), OUT + 2.2, 0.12); put(vowel(hz(4), 4.0, 0.01), OUT + 2.2, 0.1)

mix = mix[:int(TOTAL * SR)]
fade = int(1.2 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
mix = mix / np.abs(mix).max() * 0.89
w = wave.open(sys.argv[2], 'w'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close()
json.dump({"intro": INTRO, "step": STEP, "outro": OUT, "total": TOTAL, "bpm": BPM}, open('src/data/timing-balloons.json', 'w'))
print(INTRO, STEP, OUT, TOTAL)
