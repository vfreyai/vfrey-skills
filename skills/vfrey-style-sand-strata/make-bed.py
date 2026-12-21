#!/usr/bin/env python3
"""Soft sand bed and cut sounds for the Sand Strata style. Pure python (standard library only). Same input, same file.

  python3 make-bed.py --cues scenes/<idea>/cues.json --duration 38 --out music/<idea>-bed.wav
  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav

cues.json is a list, one entry per picture event (make-cues.js writes it from the same schedule the scene draws):
  {"type": "scrape", "t": 1.2, "dur": 1.1}   the blade through the sand: a steady hiss with grain crackle (steady, not rising)
  {"type": "tk",     "t": 2.3}               the edge meets the board: a tiny dry tick
  {"type": "rub",    "t": 2.3, "dur": 0.3}   the push that tips the slice: a low soft rub
  {"type": "thud",   "t": 3.1}               the slice lands: a soft thump, a crunch and a patter of grains
  {"type": "slump",  "t": 5.0}               the slice crumbles softly: a quiet hiss with a few grains
  {"type": "lift",   "t": 3.3, "dur": 0.7}   the blade slides out
  {"type": "press",  "t": 5.2}               a number is pressed into the sand: a muffled thump and a breath of dust
Optional "gain" (default 1). The bed under it is a warm pad on a slow four-chord loop with a sparse music-box note.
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


def grains(n, density, rnd, lo=900, hi=5200, decay=0.0016):
    """a crackle of tiny grain hits: Poisson impulses, each a short decaying click"""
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


def scrape(dur, rnd):
    n = int(dur * SR)
    hiss = band([rnd.uniform(-1, 1) for _ in range(n)], 1300, 5200)
    cr = grains(n, 260, rnd, 1200, 6500)
    out = []
    for i in range(n):
        u = i / n
        env = min(1, u / 0.06) * min(1, (1 - u) / 0.1)              # steady: only a short fade at each end
        out.append(env * (hiss[i] * 1.5 + cr[i] * 0.35))
    return out


def rub(dur, rnd):
    n = int(dur * SR)
    z = band([rnd.uniform(-1, 1) for _ in range(n)], 250, 1500)
    return [z[i] * math.sin(math.pi * i / n) ** 1.5 * 2.4 for i in range(n)]


def tk():
    n = int(0.05 * SR)
    return [math.sin(2 * math.pi * 1300 * i / SR) * math.exp(-i / SR / 0.007) * 0.7 for i in range(n)]


def thud(rnd):
    n = int(1.3 * SR)
    out = [0.0] * n
    ph = 0.0
    for i in range(int(0.3 * SR)):                                  # the soft thump: a falling sine
        t = i / SR
        ph += 2 * math.pi * (90 * math.exp(-t * 9) + 42) / SR
        out[i] += math.sin(ph) * math.exp(-t * 14) * min(1, i / 40) * 0.9
    burst = band([rnd.uniform(-1, 1) for _ in range(int(0.35 * SR))], 350, 3600)   # the crunch of the slice
    for i, v in enumerate(burst):
        out[i] += v * math.exp(-i / SR / 0.07) * 2.2
    for c in range(6):                                              # crumb clusters
        t0 = int((0.02 + 0.07 * c + rnd.uniform(0, 0.03)) * SR)
        g = grains(int(0.09 * SR), 900, rnd, 700, 3800, 0.0022)
        for i, v in enumerate(g):
            if t0 + i < n:
                out[t0 + i] += v * 0.9 * math.exp(-c * 0.35)
    pat = grains(int(1.1 * SR), 150, rnd, 1500, 6800)               # the patter of spilled grains
    for i, v in enumerate(pat):
        d = 0.18 + 0.82 * max(0.0, 1 - i / (1.1 * SR))
        out[int(0.12 * SR) + i if int(0.12 * SR) + i < n else n - 1] += v * 0.5 * d * math.exp(-i / SR / 0.5)
    return out


def slump(rnd):
    n = int(1.0 * SR)
    z = band([rnd.uniform(-1, 1) for _ in range(n)], 700, 3600)
    g = grains(n, 120, rnd, 1000, 5000)
    return [(z[i] * 0.9 + g[i] * 0.6) * math.sin(math.pi * i / n) ** 1.4 for i in range(n)]


def press(rnd):
    n = int(0.45 * SR)
    out = [0.0] * n
    for i in range(int(0.18 * SR)):
        t = i / SR
        out[i] += math.sin(2 * math.pi * (150 - 70 * t / 0.18) * t) * math.exp(-t * 22) * min(1, i / 30) * 0.8
    z = band([rnd.uniform(-1, 1) for _ in range(n)], 1400, 4800)
    for i in range(n):
        out[i] += z[i] * math.exp(-i / SR / 0.09) * 0.9
    return out


def pad(mix, total, rnd):
    chords = [(48, 55, 59, 64, 67), (45, 52, 57, 60, 64), (41, 48, 53, 57, 60), (43, 50, 55, 59, 62)]   # Cmaj9, Am9, Fmaj7, G6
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
                mix.add(t, out, 0.018, pan)
        t += step
        k += 1


def plinks(mix, total, rnd):
    scale = [72, 74, 76, 79, 81, 84]      # C major pentatonic, high
    t = 3.0
    while t < total - 2:
        f = hz(rnd.choice(scale))
        n = int(2.2 * SR)
        w = 2 * math.pi * f / SR
        out = [math.exp(-i / SR * 2.6) * min(1, i / 50) * (math.sin(w * i) + 0.3 * math.sin(2.76 * w * i) + 0.1 * math.sin(5.4 * w * i)) for i in range(n)]
        mix.add(t, out, 0.028, rnd.uniform(-0.6, 0.6))
        t += rnd.choice([2.4, 3.2, 4.0, 4.8])


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.043, 0.2), (0.071, 0.16), (0.113, 0.12)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.5


def accent(mix, c, rnd):
    kind, gain, t = c["type"], float(c.get("gain", 1)), float(c["t"])
    pan = rnd.uniform(-0.25, 0.25)
    if kind == "scrape":
        mix.add(t, scrape(float(c.get("dur", 1.1)), rnd), 0.2 * gain, pan)
    elif kind == "tk":
        mix.add(t, tk(), 0.22 * gain, pan)
    elif kind == "rub":
        mix.add(t, rub(float(c.get("dur", 0.3)), rnd), 0.16 * gain, pan)
    elif kind == "thud":
        mix.add(t, thud(rnd), 0.45 * gain, pan)
    elif kind == "slump":
        mix.add(t, slump(rnd), 0.13 * gain, pan)
    elif kind == "lift":
        mix.add(t, scrape(float(c.get("dur", 0.7)), rnd), 0.09 * gain, pan)
    elif kind == "press":
        mix.add(t, press(rnd), 0.3 * gain, 0.0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing")
    ap.add_argument("--cues")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    timing = json.load(open(a.timing)) if a.timing else {}
    total = a.duration or (float(timing.get("durationSec", 38)) + 0.5)
    rnd = random.Random(7)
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
