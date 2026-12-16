"""Natural ambience for the Bassam oasis film, synthesized in code (no music, no samples).
Desert breeze throughout, palm rustle, afternoon birds (0-15s), crickets at dusk (17-22s).
Writes public/ambience.wav (48 kHz stereo, 22 s)."""
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR, DUR = 48000, 22.0
N = int(SR * DUR)
t = np.arange(N) / SR
rng = np.random.default_rng(7)


def env(a, b, fade=1.0):
    """0 before a, 1 between, with fades of `fade` seconds at both ends."""
    up = np.clip((t - a) / fade, 0, 1)
    down = np.clip((b - t) / fade, 0, 1)
    return np.minimum(up, down)


def band(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x)


def pan(x, p):  # p in [-1, 1]
    return np.stack([x * np.sqrt((1 - p) / 2), x * np.sqrt((1 + p) / 2)], axis=1)


out = np.zeros((N, 2))

# 1) soft wind: band-passed brown-ish noise with slow gusts, a touch stronger while the duas rise
for ch, seed in ((0, 1), (1, 2)):
    n = np.cumsum(np.random.default_rng(seed).standard_normal(N))
    n = sosfilt(butter(1, 20, btype='high', fs=SR, output='sos'), n)
    w = band(n, 150, 900)
    w /= np.abs(w).max()
    gust = 0.55 + 0.25 * np.sin(2 * np.pi * 0.11 * t + seed) + 0.2 * np.sin(2 * np.pi * 0.23 * t + 2 * seed)
    lift = 1 + 0.4 * env(4, 8, 1.5)
    out[:, ch] += w * gust * lift * 0.09

# 2) crickets: 4.4-4.9 kHz pulse trains, a few individuals, fading out at dawn
def cricket(freq, period, offset, p, gain):
    s = np.zeros(N)
    start = offset
    while start < DUR:
        for k in range(3):  # 3 pulses per chirp
            a = int((start + k * 0.035) * SR)
            L = int(0.022 * SR)
            if a + L >= N:
                break
            tt = np.arange(L) / SR
            s[a:a + L] += np.sin(2 * np.pi * freq * tt) * np.sin(np.pi * tt / (L / SR)) ** 2
        start += period * (0.92 + 0.16 * rng.random())
    return pan(s * gain, p)

crk = cricket(4500, 0.82, 0.3, -0.6, 0.035) + cricket(4800, 1.07, 0.7, 0.55, 0.028) + cricket(4300, 1.4, 0.1, 0.1, 0.018)
out += crk * 0.8 * env(17.3, 23, 1.8)[:, None]

# 3) leaf rustle as the tree grows: high band noise in short swells
r = band(rng.standard_normal(N), 2000, 5000, order=4)
r /= np.abs(r).max()
swell = 0.35 + 0.35 * np.clip(np.sin(2 * np.pi * 0.37 * t) + 0.6 * np.sin(2 * np.pi * 1.1 * t + 1), 0, None)
out += pan(r * swell * 0.03 * env(0, 23, 1.0), 0.15) + pan(r * swell * 0.03 * env(13.5, 17.5, 0.8), 0.6)

# 4) dawn birds: short warbles (frequency-modulated sweeps), sparse
def bird(at, f0, f1, notes, p, gain):
    s = np.zeros(N)
    cur = at
    for i in range(notes):
        L = 0.06 + 0.05 * rng.random()
        a, n = int(cur * SR), int(L * SR)
        if a + n >= N:
            break
        tt = np.arange(n) / SR
        f = np.linspace(f0, f1, n) * (1 + 0.04 * np.sin(2 * np.pi * 38 * tt))
        ph = 2 * np.pi * np.cumsum(f) / SR
        s[a:a + n] += np.sin(ph) * np.sin(np.pi * tt / L) ** 1.5
        cur += L + 0.03 + 0.05 * rng.random()
        f0, f1 = f0 * (0.96 + 0.08 * rng.random()), f1 * (0.96 + 0.08 * rng.random())
    return pan(s * gain, p)

for at, f0, f1, notes, p, g in [
    (1.2, 3200, 4300, 3, -0.5, 0.04), (3.4, 4200, 3100, 4, 0.6, 0.035), (6.1, 2800, 3600, 2, -0.2, 0.03),
    (9.0, 3600, 4800, 4, 0.4, 0.035), (11.8, 3000, 4000, 3, -0.6, 0.035), (14.0, 4400, 3300, 3, 0.7, 0.045),
    (14.6, 3900, 3000, 2, 0.5, 0.04), (15.3, 4100, 3400, 3, 0.2, 0.04), (16.0, 3500, 4200, 2, -0.1, 0.035),
]:
    out += bird(at, f0, f1, notes, p, g)

# master: gentle fades, normalize to about -16 dBFS peak (a light bed)
out *= np.minimum(np.clip(t / 0.6, 0, 1), np.clip((DUR - t) / 1.2, 0, 1))[:, None]
out *= 10 ** (-12 / 20) / np.abs(out).max()
wavfile.write('public/ambience.wav', SR, (out * 32767).astype(np.int16))
print('peak dBFS', 20 * np.log10(np.abs(out).max()), 'rms dBFS', 20 * np.log10(np.sqrt((out ** 2).mean())))
