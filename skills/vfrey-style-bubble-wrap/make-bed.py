#!/usr/bin/env python3
"""Pops and a light arcade bed for the Molecular Bubble Wrap style. Pure python (standard library only). Same input, same file.

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues cues.json --out music/<idea>-bed.wav

cues.json is a list, one entry per picture event (make-cues.js writes it from the same schedule the scene draws):
  pop     {t, pitch}  a pocket popping: bright click + low thump + falling bloop + a crinkle of crumpling film (pitch varies per pop)
  ting    {t, pitch}  the combo counter going up: a bright two-partial chime
  split   {t}         a bacterium dividing: a soft wet pluck
  tick    {t, pitch}  one hour: a short woodblock tick
  eat     {t, pitch}  a crumb eaten: a tiny blip
  down    {t}         the food gone: a falling tone
  jingle  {t}         level clear: a rising major arpeggio with a sparkle
  coin    {t, pitch}  a coin sound
  whoosh  {t}         a hard cut: a short filtered-noise swish
Optional "gain" (default 1). Under it a light arcade bed at 130 BPM: a square-wave arpeggio in C major pentatonic, a triangle bass, a soft hat.
"""
import argparse, json, math, random, struct, wave

SR = 32000


class Mix:
    def __init__(self, seconds):
        self.n = int(seconds * SR) + SR * 2
        self.L = [0.0] * self.n
        self.R = [0.0] * self.n

    def add(self, t, samples, gain=1.0, pan=0.0):
        i0 = int(t * SR)
        gl, gr = gain * math.cos((pan + 1) * math.pi / 4), gain * math.sin((pan + 1) * math.pi / 4)
        for k, s in enumerate(samples):
            i = i0 + k
            if 0 <= i < self.n:
                self.L[i] += s * gl
                self.R[i] += s * gr


def lowpass(x, fc):
    a = 1 - math.exp(-2 * math.pi * fc / SR); y = 0.0; out = []
    for v in x:
        y += a * (v - y); out.append(y)
    return out


def highpass(x, fc):
    return [v - l for v, l in zip(x, lowpass(x, fc))]


def band(x, lo, hi):
    return lowpass(highpass(x, lo), hi)


def noise(n, rnd):
    return [rnd.uniform(-1, 1) for _ in range(n)]


def pop(pitch, rnd):
    n = int(0.28 * SR); out = [0.0] * n
    c = band(noise(int(0.03 * SR), rnd), 2500 * pitch, 11000)                       # the click
    for i, v in enumerate(c):
        out[i] += v * math.exp(-i / SR / 0.005) * 2.4
    ph = 0.0
    for i in range(int(0.12 * SR)):                                                  # thump: a sine falling fast
        t = i / SR; ph += 2 * math.pi * (230 * pitch * math.exp(-t * 28) + 70) / SR
        out[i] += math.sin(ph) * math.exp(-t / 0.028) * 1.5 * min(1, i / 20)
    ph = 0.0
    for i in range(int(0.1 * SR)):                                                   # bloop: the air escaping, a bright falling sine
        t = i / SR; ph += 2 * math.pi * (1500 * pitch * math.exp(-t * 22) + 420 * pitch) / SR
        out[i] += math.sin(ph) * math.exp(-t / 0.02) * 0.9 * min(1, i / 10)
    g = band(noise(int(0.14 * SR), rnd), 3000, 9000)                                 # the crinkle: a few short crackles
    for _ in range(6):
        t0 = int(rnd.uniform(0.008, 0.1) * SR)
        for i in range(int(0.006 * SR)):
            if t0 + i < n and i < len(g):
                out[t0 + i] += g[i + t0 % 50] * math.exp(-i / SR / 0.002) * 1.1
    return out


def chime(f0, rnd, dur=0.7):
    n = int(dur * SR)
    return [(math.sin(2 * math.pi * f0 * i / SR) + 0.45 * math.sin(2 * math.pi * f0 * 2.76 * i / SR) * math.exp(-i / SR / 0.1)) * math.exp(-i / SR / 0.2) * min(1, i / 30) for i in range(n)]


def split(rnd):
    n = int(0.35 * SR); out = []; ph = 0.0
    for i in range(n):
        t = i / SR; ph += 2 * math.pi * (180 + 520 * math.exp(-t * 14)) / SR
        out.append((math.sin(ph) + 0.3 * math.sin(2 * ph)) * math.exp(-t / 0.08) * min(1, i / 25))
    return out


def tick(pitch, rnd):
    n = int(0.12 * SR); out = []; w = 2 * math.pi * 1250 * pitch / SR
    for i in range(n):
        t = i / SR
        out.append((math.sin(w * i) + 0.5 * math.sin(2.3 * w * i)) * math.exp(-t / 0.018) * min(1, i / 15))
    return out


def eat(pitch, rnd):
    n = int(0.1 * SR); w = 2 * math.pi * 1900 * pitch / SR
    return [math.sin(w * i * (1 + 0.5 * i / n)) * math.exp(-i / SR / 0.025) for i in range(n)]


def down(rnd):
    n = int(0.9 * SR); out = []; ph = 0.0
    for i in range(n):
        t = i / SR; ph += 2 * math.pi * (520 * math.exp(-t * 2.2) + 90) / SR
        out.append((1 if math.sin(ph) > 0 else -1) * 0.5 * math.exp(-t / 0.4) * min(1, i / 60))
    return out


def jingle(rnd):
    n = int(2.2 * SR); out = [0.0] * n
    for k, m in enumerate((60, 64, 67, 72, 76, 79)):
        f = 440 * 2 ** ((m - 69) / 12); st = int(k * 0.085 * SR); w = 2 * math.pi * f / SR
        for i in range(n - st):
            t = i / SR
            out[st + i] += ((1 if math.sin(w * i) > 0 else -1) * 0.4 + math.sin(w * i) * 0.5) * math.exp(-t / (0.35 if k < 5 else 0.9)) * min(1, i / 40)
    sp = band(noise(int(0.8 * SR), rnd), 6000, 12500)
    for i, v in enumerate(sp):
        out[int(0.45 * SR) + i if int(0.45 * SR) + i < n else n - 1] += v * math.exp(-i / SR / 0.25) * 0.5
    return out


def coin(pitch, rnd):
    n = int(0.4 * SR); out = []
    for i in range(n):
        t = i / SR; f = (1318.5 if t < 0.07 else 1760.0) * pitch; out.append((1 if math.sin(2 * math.pi * f * t) > 0 else -1) * 0.45 * math.exp(-t / 0.15) * min(1, i / 20))
    return out


def whoosh(rnd):
    n = int(0.3 * SR); h = band(noise(n, rnd), 1500, 7000)
    return [h[i] * math.sin(math.pi * i / n) ** 1.5 * 0.8 for i in range(n)]


def bed(mix, total, rnd):
    bpm = 130; beat = 60 / bpm; step = beat / 2
    penta = [60, 62, 64, 67, 69, 72, 74, 76]
    prog = [(48, [60, 64, 67, 72]), (45, [57, 60, 64, 69]), (41, [60, 65, 69, 72]), (43, [59, 62, 67, 71])]
    t = 0.0; i = 0
    while t < total:
        bar = (i // 8) % 4; root, notes = prog[bar]
        m = notes[[0, 1, 2, 3, 2, 1, 3, 2][i % 8]] + (12 if (i // 16) % 2 else 0)
        f = 440 * 2 ** ((m - 69) / 12); n = int(step * 1.6 * SR); w = 2 * math.pi * f / SR
        mix.add(t, [(1 if math.sin(w * k) > 0 else -1) * math.exp(-k / SR / 0.11) * min(1, k / 30) for k in range(n)], 0.016, (i % 4 - 1.5) * 0.15)
        if i % 4 == 0:
            fb = 440 * 2 ** ((root - 69) / 12); nb = int(beat * 1.9 * SR); wb = 2 * math.pi * fb / SR
            mix.add(t, [(2 / math.pi) * math.asin(math.sin(wb * k)) * math.exp(-k / SR / 0.45) * min(1, k / 40) for k in range(nb)], 0.05, 0)
        if i % 2 == 1:
            nh = int(0.04 * SR); hh = band(noise(nh, rnd), 6500, 12000)
            mix.add(t, [hh[k] * math.exp(-k / SR / 0.009) for k in range(nh)], 0.008, 0.2)
        t += step; i += 1


def accent(mix, c, rnd):
    kind, gain, t, p = c["type"], float(c.get("gain", 1)), float(c["t"]), float(c.get("pitch", 1.0))
    pan = rnd.uniform(-0.45, 0.45)
    if kind == "pop":
        mix.add(t, pop(p, rnd), 0.34 * gain, pan)
        mix.add(t + 0.004, pop(p * 1.5, rnd), 0.1 * gain, -pan)                       # a second, higher layer
    elif kind == "ting":
        mix.add(t, chime(1568 * p, rnd), 0.1 * gain, 0.2)
    elif kind == "split":
        mix.add(t, split(rnd), 0.22 * gain, 0)
    elif kind == "tick":
        mix.add(t, tick(p, rnd), 0.14 * gain, pan)
    elif kind == "eat":
        mix.add(t, eat(p, rnd), 0.12 * gain, pan)
    elif kind == "down":
        mix.add(t, down(rnd), 0.12 * gain, 0)
    elif kind == "jingle":
        mix.add(t, jingle(rnd), 0.14 * gain, 0)
    elif kind == "coin":
        mix.add(t, coin(p, rnd), 0.1 * gain, pan)
    elif kind == "whoosh":
        mix.add(t, whoosh(rnd), 0.1 * gain, 0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing"); ap.add_argument("--cues"); ap.add_argument("--duration", type=float); ap.add_argument("--out", required=True)
    a = ap.parse_args()
    timing = json.load(open(a.timing)) if a.timing else {}
    total = a.duration or (float(timing.get("durationSec", 38)) + 0.5)
    rnd = random.Random(7)
    mix = Mix(total)
    bed(mix, total, rnd)
    for c in (json.load(open(a.cues)) if a.cues else []):
        accent(mix, c, rnd)
    peak = max(max(map(abs, mix.L)), max(map(abs, mix.R)), 1e-9); k = 0.7 / peak
    n = int(total * SR); fade = int(1.2 * SR)
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        fr = bytearray()
        for i in range(n):
            e = min(1.0, (n - i) / fade)
            fr += struct.pack("<hh", int(max(-1, min(1, mix.L[i] * k * e)) * 32767), int(max(-1, min(1, mix.R[i] * k * e)) * 32767))
        w.writeframes(bytes(fr))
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
