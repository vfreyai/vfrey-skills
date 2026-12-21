#!/usr/bin/env python3
"""Soft scanning sweep and a low airy bed for the Canopy Scan style. Pure python (standard library only). Same input, same file.

  python3 make-bed.py --cues scenes/<idea>/cues.json --duration 40 --out music/<idea>-bed.wav
  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav

cues.json is a list, one entry per picture event (make-cues.js writes it from the same schedule the scene draws):
  {"type": "sweep", "t": 0.0, "dur": 3.4, "f0": 700, "f1": 2200}   the scan line: a narrow band of noise gliding from f0 to f1 over exactly the time the line crosses the frame, with a thin tone and soft pulse ticks
  {"type": "ping",  "t": 7.2, "f": 1300}                            a label pins on: a short glass bell
  {"type": "ticks", "t": 19.5, "dur": 2.6}                          a counter counts: soft ticks that slow as it settles
  {"type": "hum",   "t": 4.7, "dur": 5.0}                           the survey plane: a low engine murmur
  {"type": "cut",   "t": 14.0}                                      a hard cut: a short airy breath
  {"type": "ring",  "t": 38.0}                                      the final city pulse: a low soft bell
Optional "gain" (default 1). The bed under it: a low open fifth drone with slow swells, and a breath of high air.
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


def sweep(dur, f0, f1, rnd):
    """the scan line: a resonant band of noise whose centre glides f0 -> f1, a thin tone on top, soft pulse ticks"""
    n = int(dur * SR)
    low = bnd = 0.0
    q = 0.16
    out = []
    ph = 0.0
    for i in range(n):
        u = i / n
        f = f0 * (f1 / f0) ** u
        F = 2 * math.sin(math.pi * min(f, 7000) / SR)
        x = rnd.uniform(-1, 1)
        low += F * bnd
        high = x - low - q * bnd
        bnd += F * high
        ph += 2 * math.pi * (f * 0.5) / SR
        env = min(1, u / 0.08) * min(1, (1 - u) / 0.16)
        out.append(env * (bnd * 0.5 + 0.05 * math.sin(ph) + 0.022 * math.sin(2.01 * ph)))
    tick = int(SR / 15)                                      # lidar pulses: soft, regular, quiet
    for i in range(0, n, tick):
        env = min(1, (i / n) / 0.08) * min(1, (1 - i / n) / 0.16)
        for k in range(int(0.004 * SR)):
            if i + k < n:
                out[i + k] += 0.05 * env * math.sin(2 * math.pi * 3100 * k / SR) * math.exp(-k / SR / 0.0013)
    return out


def ping(f):
    n = int(1.1 * SR)
    w = 2 * math.pi * f / SR
    return [math.exp(-i / SR * 5.5) * min(1, i / 40) * (math.sin(w * i) + 0.35 * math.sin(2.76 * w * i) + 0.12 * math.sin(5.4 * w * i)) for i in range(n)]


def ticks(dur, rnd):
    out = [0.0] * int((dur + 0.1) * SR)
    t = 0.0
    while t < dur:
        u = t / dur
        i0 = int(t * SR)
        for k in range(int(0.006 * SR)):
            if i0 + k < len(out):
                out[i0 + k] += 0.8 * math.sin(2 * math.pi * 2300 * k / SR) * math.exp(-k / SR / 0.0018)
        t += 0.045 + 0.09 * u * u                            # fast, then slowing as the count settles
    return out


def hum(dur, rnd):
    n = int(dur * SR)
    z = band([rnd.uniform(-1, 1) for _ in range(n)], 70, 260)
    out = []
    for i in range(n):
        t = i / SR
        env = min(1, t / 0.6) * min(1, (dur - t) / 0.8)
        out.append(env * (z[i] * 2.0 * (0.8 + 0.2 * math.sin(2 * math.pi * 23 * t)) + 0.35 * math.sin(2 * math.pi * 92 * t)))
    return out


def cut(rnd):
    n = int(0.4 * SR)
    z = band([rnd.uniform(-1, 1) for _ in range(n)], 900, 4200)
    return [z[i] * math.sin(math.pi * i / n) ** 2 * 1.2 for i in range(n)]


def ring():
    n = int(2.6 * SR)
    out = []
    for i in range(n):
        t = i / SR
        f = 196 * (1 + 0.05 * math.exp(-t * 6))
        out.append(math.exp(-t * 1.6) * min(1, i / 400) * (math.sin(2 * math.pi * f * t) + 0.4 * math.sin(2 * math.pi * f * 2.0 * t)) * 0.8)
    return out


def bed(mix, total, rnd):
    """a low open fifth (A1, E2, A2) with slow swells, plus a breath of air"""
    for j, (midi, g) in enumerate(((33, 1.0), (40, 0.8), (45, 0.55), (52, 0.28))):
        f = hz(midi)
        n = int((total + 1) * SR)
        for pan, det in ((-0.35, 0.9992), (0.35, 1.0008)):
            w = 2 * math.pi * f * det / SR
            ph = rnd.random() * 6.28
            lfo = 2 * math.pi * (0.045 + 0.02 * j) / SR
            out = []
            for i in range(n):
                sw = 0.62 + 0.38 * math.sin(lfo * i + j * 1.3)
                out.append(sw * (math.sin(w * i + ph) + 0.2 * math.sin(2 * w * i)))
            mix.add(0, out, 0.040 * g, pan)
    # air: slow-breathing high noise
    n = int((total + 1) * SR)
    z = band([rnd.uniform(-1, 1) for _ in range(n)], 1800, 7000)
    lfo = 2 * math.pi * 0.09 / SR
    mix.add(0, [z[i] * (0.35 + 0.65 * (0.5 + 0.5 * math.sin(lfo * i))) for i in range(n)], 0.05, 0.0)
    # a sparse, high, distant glass note
    t = 2.2
    scale = [81, 84, 88, 91]
    while t < total - 2:
        mix.add(t, ping(hz(rnd.choice(scale))), 0.012, rnd.uniform(-0.6, 0.6))
        t += rnd.choice([3.6, 4.4, 5.6])


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.061, 0.22), (0.097, 0.16), (0.151, 0.12)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.5


def accent(mix, c, rnd):
    kind, gain, t = c["type"], float(c.get("gain", 1)), float(c["t"])
    pan = rnd.uniform(-0.2, 0.2)
    if kind == "sweep":
        mix.add(t, sweep(float(c["dur"]), float(c.get("f0", 700)), float(c.get("f1", 2200)), rnd), 0.26 * gain, 0.0)
    elif kind == "ping":
        mix.add(t, ping(float(c.get("f", 1300))), 0.07 * gain, pan)
    elif kind == "ticks":
        mix.add(t, ticks(float(c["dur"]), rnd), 0.06 * gain, 0.0)
    elif kind == "hum":
        mix.add(t, hum(float(c["dur"]), rnd), 0.10 * gain, 0.0)
    elif kind == "cut":
        mix.add(t, cut(rnd), 0.10 * gain, pan)
    elif kind == "ring":
        mix.add(t, ring(), 0.12 * gain, 0.0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing")
    ap.add_argument("--cues")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    timing = json.load(open(a.timing)) if a.timing else {}
    total = a.duration or (float(timing.get("durationSec", 40)) + 0.5)
    rnd = random.Random(11)
    mix = Mix(total)
    bed(mix, total, rnd)
    for c in (json.load(open(a.cues)) if a.cues else []):
        accent(mix, c, rnd)
    room(mix)
    peak = max(max(map(abs, mix.L)), max(map(abs, mix.R)), 1e-9)
    k = 0.7 / peak
    n = int(total * SR)
    fade = int(1.4 * SR)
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
