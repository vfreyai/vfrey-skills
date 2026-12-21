#!/usr/bin/env python3
"""Glass crunch, clink and a soft bed for the Glass Fruit style. Pure python (standard library only). Same input, same file.

  python3 make-bed.py --cues cues.json --duration 34 --out music/<idea>-bed.wav
  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues cues.json --out music/<idea>-bed.wav

cues.json is a list, one entry per picture event (make-cues.js writes it from the same schedule the scene draws):
  slide  {t, dur}      the blade sliding down: a thin steel hiss, steady
  crunch {t, pitch}    the cut: a crisp glass crunch (noise burst + grain cluster) and a bright ringing clink
  clink  {t, pitch}    a shard or bead landing on the wood: a short high tick with a ring
  lift   {t, dur}      the blade leaving: a short soft hiss
  flip   {t}           a half turning onto its cut face: a dull glass knock and a clink
  ping   {t, pitch}    light entering or leaving glass: a soft sine chime
  pour   {t, dur}      sand running: a steady dry hiss with grain crackle
  glow   {t, dur}      heat: a low warm swell
  flare  {t, dur}      a caustic flaring: a rising shimmer of high partials
Optional "gain" (default 1). Under it: a quiet warm pad and a sparse celesta-like note.
"""
import argparse, json, math, random, struct, wave

SR = 32000


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


class Mix:
    def __init__(self, seconds):
        self.n = int(seconds * SR) + SR * 2
        self.L = [0.0] * self.n
        self.R = [0.0] * self.n

    def add(self, t, samples, gain=1.0, pan=0.0):
        i0 = int(t * SR)
        gl = gain * math.cos((pan + 1) * math.pi / 4)
        gr = gain * math.sin((pan + 1) * math.pi / 4)
        L, R, n = self.L, self.R, self.n
        for k, s in enumerate(samples):
            i = i0 + k
            if 0 <= i < n:
                L[i] += s * gl
                R[i] += s * gr


def lowpass(x, fc):
    a = 1 - math.exp(-2 * math.pi * fc / SR)
    y, out = 0.0, []
    for v in x:
        y += a * (v - y)
        out.append(y)
    return out


def highpass(x, fc):
    return [v - l for v, l in zip(x, lowpass(x, fc))]


def band(x, lo, hi):
    return lowpass(highpass(x, lo), hi)


def noise(n, rnd):
    return [rnd.uniform(-1, 1) for _ in range(n)]


def ring(dur, f0, rnd, partials=((1, 1.0, 1.0), (2.32, 0.6, 0.8), (4.25, 0.45, 0.55), (6.63, 0.3, 0.4), (9.38, 0.2, 0.3)), decay=0.28):
    """glass ring: inharmonic partials, each decaying; shorter for the higher ones"""
    n = int(dur * SR)
    out = [0.0] * n
    for r, a, d in partials:
        f = f0 * r * rnd.uniform(0.995, 1.005)
        if f > 14000:
            continue
        w = 2 * math.pi * f / SR
        ph = rnd.uniform(0, 6.28)
        for i in range(n):
            t = i / SR
            out[i] += a * math.sin(w * i + ph) * math.exp(-t / (decay * d)) * min(1, i / 24)
    return out


def grains(n, density, rnd, lo=2500, hi=9000, decay=0.0009):
    out = [0.0] * n
    p = density / SR
    for i in range(n):
        if rnd.random() < p:
            f = rnd.uniform(lo, hi)
            a = rnd.uniform(0.3, 1.0)
            w = 2 * math.pi * f / SR
            for k in range(int(decay * SR * 4)):
                if i + k >= n:
                    break
                out[i + k] += a * math.sin(w * k) * math.exp(-k / SR / decay)
    return out


def slide(dur, rnd):
    n = int(dur * SR)
    h = band(noise(n, rnd), 3200, 9500)
    out = []
    for i in range(n):
        u = i / n
        env = min(1, u / 0.08) * min(1, (1 - u) / 0.12) * (0.55 + 0.45 * u)
        out.append(env * h[i] * 1.4)
    return out


def crunch(pitch, rnd):
    n = int(1.1 * SR)
    out = [0.0] * n
    b = band(noise(int(0.12 * SR), rnd), 1800, 11000)                       # the snap
    for i, v in enumerate(b):
        out[i] += v * math.exp(-i / SR / 0.018) * 2.6
    low = band(noise(int(0.2 * SR), rnd), 300, 1800)                        # body of the crunch
    for i, v in enumerate(low):
        out[i] += v * math.exp(-i / SR / 0.05) * 1.2 * min(1, i / 60)
    for c in range(9):                                                      # the grains of glass breaking away
        t0 = int((0.01 + 0.025 * c + rnd.uniform(0, 0.02)) * SR)
        g = grains(int(0.05 * SR), 1600, rnd, 2600 * pitch, 9500, 0.0008)
        for i, v in enumerate(g):
            if t0 + i < n:
                out[t0 + i] += v * 0.8 * math.exp(-c * 0.18)
    rg = ring(0.9, 1750 * pitch, rnd)                                       # the clink
    for i, v in enumerate(rg):
        out[int(0.012 * SR) + i if int(0.012 * SR) + i < n else n - 1] += v * 0.5
    return out


def clink(pitch, rnd):
    n = int(0.5 * SR)
    out = ring(0.5, 2900 * pitch * rnd.uniform(0.9, 1.15), rnd, ((1, 1.0, 1.0), (2.76, 0.5, 0.6), (5.4, 0.3, 0.4)), 0.11)
    tk = band(noise(int(0.02 * SR), rnd), 3000, 12000)
    for i, v in enumerate(tk):
        out[i] += v * math.exp(-i / SR / 0.003) * 1.4
    return out


def lift(dur, rnd):
    n = int(dur * SR)
    h = band(noise(n, rnd), 4000, 10000)
    return [h[i] * math.sin(math.pi * i / n) ** 1.2 * 1.1 for i in range(n)]


def flip(rnd):
    n = int(0.9 * SR)
    out = [0.0] * n
    ph = 0.0
    for i in range(int(0.22 * SR)):
        t = i / SR
        ph += 2 * math.pi * (210 * math.exp(-t * 11) + 120) / SR
        out[i] += math.sin(ph) * math.exp(-t * 17) * min(1, i / 30) * 0.8
    rg = ring(0.7, 1350, rnd, ((1, 1.0, 1.0), (2.32, 0.55, 0.7), (4.25, 0.4, 0.5)), 0.26)
    for i, v in enumerate(rg):
        out[int(0.01 * SR) + i if int(0.01 * SR) + i < n else n - 1] += v * 0.55
    return out


def ping(pitch, rnd):
    n = int(1.2 * SR)
    f = 1318.5 * pitch
    w = 2 * math.pi * f / SR
    return [(math.sin(w * i) + 0.28 * math.sin(2.01 * w * i) + 0.08 * math.sin(3.02 * w * i)) * math.exp(-i / SR / 0.32) * min(1, i / 40) for i in range(n)]


def pour(dur, rnd):
    n = int(dur * SR)
    h = band(noise(n, rnd), 2200, 7200)
    g = grains(n, 700, rnd, 3000, 8500, 0.0007)
    return [(h[i] * 0.9 + g[i] * 0.4) * min(1, i / (0.3 * SR)) * min(1, (n - i) / (0.5 * SR)) for i in range(n)]


def glow(dur, rnd):
    n = int(dur * SR)
    out = []
    for i in range(n):
        u = i / n
        env = math.sin(math.pi * u) ** 1.6
        out.append(env * (math.sin(2 * math.pi * 196 * i / SR) + 0.5 * math.sin(2 * math.pi * 294 * i / SR) + 0.25 * math.sin(2 * math.pi * 392.5 * i / SR)))
    return out


def flare(dur, rnd):
    n = int(dur * SR)
    out = [0.0] * n
    for f, a in ((2093, 1.0), (3136, 0.8), (4186, 0.55), (5274, 0.4), (6272, 0.3)):
        w = 2 * math.pi * f * rnd.uniform(0.998, 1.002) / SR
        for i in range(n):
            t = i / SR
            env = min(1, t / 0.6) ** 2 * math.exp(-max(0, t - 0.6) / 0.9)
            out[i] += a * math.sin(w * i + 2 * math.sin(2 * math.pi * 5.2 * t) * 0.08) * env
    h = band(noise(n, rnd), 5000, 11000)
    for i in range(n):
        t = i / SR
        out[i] += h[i] * (min(1, t / 0.6) ** 2) * math.exp(-max(0, t - 0.6) / 0.9) * 0.6
    return out


def pad(mix, total, rnd):
    chords = [(48, 55, 59, 64, 67), (45, 52, 57, 60, 64), (41, 48, 53, 57, 60), (43, 50, 55, 59, 62)]
    step = 8.0
    t, k = 0.0, 0
    while t < total:
        for j, midi in enumerate(chords[k % 4]):
            f = hz(midi)
            n = int((step + 3.0) * SR)
            for pan in (-0.4, 0.4):
                w = 2 * math.pi * f * (1 + 0.0016 * pan) / SR
                ph = rnd.random() * 6.28
                out = []
                for i in range(n):
                    u = i / SR
                    env = min(1, u / 2.4) * min(1, (step + 3.0 - u) / 3.0)
                    out.append(env * (math.sin(w * i + ph) + 0.25 * math.sin(2 * w * i) + 0.08 * math.sin(3 * w * i)) * (0.8 if j else 1.1))
                mix.add(t, out, 0.02, pan)
        t += step
        k += 1


def plinks(mix, total, rnd):
    scale = [76, 79, 81, 84, 86, 88]
    t = 2.5
    while t < total - 2:
        f = hz(rnd.choice(scale))
        n = int(2.0 * SR)
        w = 2 * math.pi * f / SR
        out = [math.exp(-i / SR * 3.0) * min(1, i / 50) * (math.sin(w * i) + 0.3 * math.sin(2.76 * w * i) + 0.1 * math.sin(5.4 * w * i)) for i in range(n)]
        mix.add(t, out, 0.03, rnd.uniform(-0.6, 0.6))
        t += rnd.choice([2.4, 3.2, 4.0, 4.8])


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.037, 0.18), (0.061, 0.14), (0.097, 0.1)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.5


def accent(mix, c, rnd):
    kind, gain, t = c["type"], float(c.get("gain", 1)), float(c["t"])
    pan = rnd.uniform(-0.3, 0.3)
    p = float(c.get("pitch", 1.0))
    if kind == "slide":
        mix.add(t, slide(float(c.get("dur", 1.2)), rnd), 0.13 * gain, pan)
    elif kind == "crunch":
        mix.add(t, crunch(p, rnd), 0.42 * gain, pan)
    elif kind == "clink":
        mix.add(t, clink(p, rnd), 0.2 * gain, rnd.uniform(-0.7, 0.7))
    elif kind == "lift":
        mix.add(t, lift(float(c.get("dur", 0.5)), rnd), 0.09 * gain, pan)
    elif kind == "flip":
        mix.add(t, flip(rnd), 0.36 * gain, pan)
    elif kind == "ping":
        mix.add(t, ping(p, rnd), 0.12 * gain, rnd.uniform(-0.4, 0.4))
    elif kind == "pour":
        mix.add(t, pour(float(c.get("dur", 5)), rnd), 0.10 * gain, 0.0)
    elif kind == "glow":
        mix.add(t, glow(float(c.get("dur", 2.5)), rnd), 0.06 * gain, 0.0)
    elif kind == "flare":
        mix.add(t, flare(float(c.get("dur", 2.4)), rnd), 0.07 * gain, 0.0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing")
    ap.add_argument("--cues")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    timing = json.load(open(a.timing)) if a.timing else {}
    total = a.duration or (float(timing.get("durationSec", 34)) + 0.5)
    rnd = random.Random(11)
    mix = Mix(total)
    pad(mix, total, rnd)
    plinks(mix, total, rnd)
    for c in (json.load(open(a.cues)) if a.cues else []):
        accent(mix, c, rnd)
    room(mix)
    peak = max(max(map(abs, mix.L)), max(map(abs, mix.R)), 1e-9)
    k = 0.7 / peak
    n = int(total * SR)
    fade = int(1.2 * SR)
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        frames = bytearray()
        for i in range(n):
            e = min(1.0, (n - i) / fade)
            frames += struct.pack("<hh", int(max(-1, min(1, mix.L[i] * k * e)) * 32767), int(max(-1, min(1, mix.R[i] * k * e)) * 32767))
        w.writeframes(bytes(frames))
    print("wrote", a.out, round(total, 1), "s")

if __name__ == "__main__":
    # plain-errors: make the output folder, and say how to fix a bad path instead of a traceback
    import os as _os, sys as _sys
    if "--out" in _sys.argv[1:-1]:
        _os.makedirs(_os.path.dirname(_os.path.abspath(_sys.argv[_sys.argv.index("--out") + 1])), exist_ok=True)
    def _plain(kind, err, tb):
        print("make-bed: %s. Fix: check that the --timing and --cues files exist and that the --out folder can be written, then run the same command again." % err, file=_sys.stderr)
        raise SystemExit(1)
    _sys.excepthook = _plain
    main()
