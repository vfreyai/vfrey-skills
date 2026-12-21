#!/usr/bin/env python3
"""Airy bed with a gentle shimmer for the Prism Scales style. Pure python (standard library only). Same input, same file.

  python3 make-bed.py --cues cues.json --duration 34 --out music/<idea>-bed.wav
  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues cues.json --out music/<idea>-bed.wav

Under everything: a slow lydian pad (four voices, each three detuned sines, low-passed), a breath of band-passed air that
swells and falls, and sparse glass-bell shimmer pings drawn from the same scale. cues.json (make-cues.js writes it from the
same schedule the scene draws) adds one sound per picture event:
  sweep {t, dur, dir}  the light sweeping: a band of air gliding up (dir 1) or down (-1) with a soft rising shimmer
  snap  {t}            the focus landing: a soft low swell, an airy click, a bell
  drop  {t}            a dewdrop: a tiny water plink
  ink   {t, dur}       the marker front: a dry soft rub of noise
  ping  {t, pitch}     a number lands: a clean glass chime
  bloom {t}            the payoff: the chord opens and a shimmer rises
Optional "gain" (default 1).
"""
import argparse, json, math, random, struct, wave

SR = 32000
TAU = 2 * math.pi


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
    a = 1 - math.exp(-TAU * fc / SR)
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


def bell(dur, f0, rnd, decay=0.9):
    """glass bell: a few inharmonic partials, each decaying; the high ones fastest"""
    n = int(dur * SR)
    out = [0.0] * n
    for r, a, d in ((1, 1.0, 1.0), (2.76, 0.42, 0.6), (5.4, 0.22, 0.4), (8.93, 0.1, 0.25)):
        f = f0 * r
        if f > 12000:
            continue
        w = TAU * f / SR
        ph = rnd.uniform(0, 6.28)
        for i in range(n):
            out[i] += a * math.sin(w * i + ph) * math.exp(-(i / SR) / (decay * d)) * min(1, i / 40)
    return out


# D lydian: D E F# G# A B C#
CHORDS = [(0.0, [50, 57, 64, 66, 69]),    # Dmaj9 (no 7th): D3 A3 E4 F#4 A4
          (9.0, [47, 54, 59, 62, 66]),    # Bm7
          (18.0, [43, 50, 55, 59, 66]),   # Gmaj7(add9) feel
          (27.0, [50, 57, 62, 66, 73])]   # Dmaj7 high
SCALE = [74, 76, 78, 80, 81, 83, 85, 86, 88, 90, 92]


def pad(mix, dur, rnd):
    n = int(dur * SR)
    voices = []
    nv = max(len(c[1]) for c in CHORDS)
    for v in range(nv):
        sig = [0.0] * n
        for ci, (t0, notes) in enumerate(CHORDS):
            note = notes[min(v, len(notes) - 1)]
            t1 = CHORDS[ci + 1][0] if ci + 1 < len(CHORDS) else dur + 6
            xf = 3.0
            fs = [hz(note) * 2 ** (c / 1200) for c in (-6, 0, 7)]
            ph = [rnd.uniform(0, 6.28) for _ in fs]
            i0, i1 = int(max(0, (t0 - xf)) * SR), min(n, int((t1 + xf) * SR))
            for i in range(i0, i1):
                t = i / SR
                env = min(1.0, max(0.0, (t - (t0 - xf)) / (2 * xf))) * min(1.0, max(0.0, ((t1 + xf) - t) / (2 * xf))) if ci else min(1.0, (t1 + xf - t) / (2 * xf), t / 2.5)
                s = 0.0
                for f, p in zip(fs, ph):
                    s += math.sin(TAU * f * t + p) + 0.18 * math.sin(TAU * 2 * f * t + p * 1.7)
                sig[i] += s * env
        lfo_f = 0.05 + 0.03 * v
        lfo_p = rnd.uniform(0, 6.28)
        sig = [s * (0.78 + 0.22 * math.sin(TAU * lfo_f * (i / SR) + lfo_p)) for i, s in enumerate(sig)]
        voices.append(lowpass(sig, 1500 + 250 * v))
    for v, sig in enumerate(voices):
        mix.add(0, sig, 0.032, pan=(v - (nv - 1) / 2) * 0.3)


def air(mix, dur, rnd):
    n = int(dur * SR)
    x = band(noise(n, rnd), 800, 5200)
    x = [s * (0.55 + 0.45 * math.sin(TAU * 0.07 * (i / SR) + 1.0)) * (0.7 + 0.3 * math.sin(TAU * 0.19 * (i / SR))) for i, s in enumerate(x)]
    ramp = [min(1.0, i / (2.0 * SR)) * min(1.0, (n - i) / (1.5 * SR)) for i in range(n)]
    mix.add(0, [s * r for s, r in zip(x, ramp)], 0.09)


def shimmer(mix, dur, rnd, sweeps):
    t = 0.6
    while t < dur - 1.0:
        near = any(a - 0.3 <= t <= a + d + 0.5 for a, d in sweeps)
        f0 = hz(rnd.choice(SCALE))
        mix.add(t, bell(1.6, f0, rnd, 0.7), 0.030 if near else 0.020, pan=rnd.uniform(-0.8, 0.8))
        t += rnd.uniform(0.35, 0.9) if near else rnd.uniform(0.9, 2.3)


def sweep(mix, c, rnd):
    t, d, dr = c["t"], c.get("dur", 2.5), c.get("dir", 1)
    g = c.get("gain", 1.0)
    n = int(d * SR)
    x = noise(n, rnd)
    # a band of air gliding in pitch: step through filtered blocks
    out = [0.0] * n
    blocks = 12
    for b in range(blocks):
        a, e = b * n // blocks, (b + 1) * n // blocks
        u = (b + 0.5) / blocks
        fc = 700 * (7 ** (u if dr > 0 else 1 - u))
        seg = band(x[a:e], fc * 0.8, fc * 1.35)
        for i, s in enumerate(seg):
            out[a + i] = s
    env = [math.sin(math.pi * i / n) ** 1.5 for i in range(n)]
    mix.add(t, [s * e * 2.0 for s, e in zip(out, env)], 0.07 * g, pan=0.0)
    # rising or falling shimmer notes
    for k in range(5):
        u = k / 4.0
        note = SCALE[int((u if dr > 0 else 1 - u) * 6) + 2]
        mix.add(t + d * 0.15 + k * d * 0.15, bell(1.4, hz(note), rnd, 0.6), 0.04 * g, pan=-0.5 + u)


def snap(mix, c, rnd):
    t, g = c["t"], c.get("gain", 1.0)
    n = int(1.1 * SR)
    sw = [math.sin(TAU * (48 + 40 * math.exp(-(i / SR) / 0.16)) * (i / SR)) * math.exp(-(i / SR) / 0.35) * min(1, i / 60) for i in range(n)]
    mix.add(t, sw, 0.16 * g)
    click = band(noise(int(0.12 * SR), rnd), 2500, 9000)
    mix.add(t, [s * math.exp(-(i / SR) / 0.02) for i, s in enumerate(click)], 0.06 * g)
    mix.add(t + 0.02, bell(2.2, hz(78), rnd, 1.1), 0.07 * g, pan=0.15)


def drop(mix, c, rnd):
    t, g = c["t"], c.get("gain", 1.0)
    n = int(0.22 * SR)
    s = [math.sin(TAU * (1500 + 900 * math.exp(-(i / SR) / 0.05)) * (i / SR)) * math.exp(-(i / SR) / 0.06) for i in range(n)]
    mix.add(t, s, 0.07 * g, pan=rnd.uniform(-0.4, 0.4))


def ink(mix, c, rnd):
    t, d, g = c["t"], c.get("dur", 1.5), c.get("gain", 1.0)
    n = int(d * SR)
    x = band(noise(n, rnd), 1800, 7500)
    env = [min(1.0, i / (0.12 * SR)) * min(1.0, (n - i) / (0.2 * SR)) * (0.7 + 0.3 * math.sin(TAU * 11 * i / SR)) for i in range(n)]
    mix.add(t, [s * e for s, e in zip(x, env)], 0.07 * g)


def ping(mix, c, rnd):
    t, g, p = c["t"], c.get("gain", 1.0), c.get("pitch", 1.0)
    mix.add(t, bell(1.8, hz(83) * p, rnd, 0.9), 0.10 * g, pan=0.0)


def bloom(mix, c, rnd):
    t, g = c["t"], c.get("gain", 1.0)
    for k, note in enumerate((62, 66, 69, 73, 78)):
        mix.add(t + k * 0.12, bell(3.2, hz(note), rnd, 1.6), 0.06 * g, pan=-0.6 + 0.3 * k)
    n = int(2.6 * SR)
    x = band(noise(n, rnd), 3000, 9500)
    mix.add(t, [s * math.sin(math.pi * i / n) ** 2 for i, s in enumerate(x)], 0.05 * g)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--cues")
    ap.add_argument("--duration", type=float, default=34.0)
    ap.add_argument("--timing")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    dur = a.duration
    if a.timing:
        dur = json.load(open(a.timing))["durationSec"]
    cues = json.load(open(a.cues)) if a.cues else []
    rnd = random.Random(7311)
    mix = Mix(dur)
    pad(mix, dur, rnd)
    air(mix, dur, rnd)
    sweeps = [(c["t"], c.get("dur", 2.5)) for c in cues if c["type"] == "sweep"]
    shimmer(mix, dur, rnd, sweeps)
    fn = dict(sweep=sweep, snap=snap, drop=drop, ink=ink, ping=ping, bloom=bloom)
    for c in cues:
        if c["type"] in fn and 0 <= c["t"] < dur:
            fn[c["type"]](mix, c, rnd)
    peak = max(max(abs(v) for v in mix.L), max(abs(v) for v in mix.R), 1e-9)
    k = 0.7 / peak
    n = int(dur * SR) + SR
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        buf = bytearray()
        for i in range(n):
            buf += struct.pack("<hh", int(max(-1, min(1, mix.L[i] * k)) * 32767), int(max(-1, min(1, mix.R[i] * k)) * 32767))
        w.writeframes(bytes(buf))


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
