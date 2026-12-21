#!/usr/bin/env python3
"""Glass-pad bed and foil, card and sparkle sounds for the Foil Pull style. Pure python (standard library only). Same input, same file.

  python3 make-bed.py --cues scenes/<idea>/cues.json --duration 39 --out music/<idea>-bed.wav
  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav

cues.json is a list, one entry per picture event (make-cues.js writes it from the same schedule the scene draws):
  rip      the foil tears: crackling noise (dur)             crinkle  a crumpled-foil flutter
  slide    a card slides out of the pack                      whoosh   a card or strip moves through air (dur)
  tap      a card settles on another                          drop     a card lands flat on the mat
  tick     one stat pip lights ("note" raises the pitch)      blip     a stat row appears
  bar      a stat bar fills (dur), a rising glass sweep       pop      a compare chip or a prop appears
  glint    a single bright sparkle                            holo     the foil lights up: shimmer, rising sweep, sparkles (dur)
Optional "gain" (default 1). Under it, a glass pad on a slow four-chord loop (Am9 Fmaj7 Cmaj7 Em7) and a sparse bell.
"""
import argparse, json, math, random, struct, wave

SR = 32000


def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)


class Mix:
    def __init__(self, seconds):
        self.n = int(seconds * SR) + SR * 3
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


def bell(f, dur, rnd, bright=1.0):
    n = int(dur * SR)
    w = 2 * math.pi * f / SR
    return [math.exp(-i / SR * (3.0 / max(dur, 0.2) * 2.2)) * min(1, i / 40) * (math.sin(w * i) + 0.42 * math.sin(2.76 * w * i + 1) * bright + 0.18 * math.sin(5.4 * w * i + 2) * bright) for i in range(n)]


def rip(dur, rnd):
    n = int(dur * SR)
    z = band(noise(n, rnd), 700, 7500)
    cr = [0.0] * n
    for i in range(n):                                   # foil crackle: random clicks, denser in the middle
        if rnd.random() < (260 + 400 * math.sin(math.pi * i / n)) / SR:
            f, a = rnd.uniform(2500, 9000), rnd.uniform(0.4, 1.0)
            for k in range(int(0.003 * SR)):
                if i + k < n:
                    cr[i + k] += a * math.sin(2 * math.pi * f * k / SR) * math.exp(-k / SR / 0.0008)
    out = []
    jit = 0.0
    for i in range(n):
        if i % 220 == 0:
            jit = rnd.uniform(0.35, 1.0)
        u = i / n
        out.append((z[i] * 1.6 * jit + cr[i] * 0.9) * min(1, u / 0.05) * min(1, (1 - u) / 0.1))
    return out


def crinkle(rnd):
    n = int(0.7 * SR)
    out = [0.0] * n
    for c in range(9):
        t0 = int((c * 0.06 + rnd.uniform(0, 0.03)) * SR)
        z = band(noise(int(0.08 * SR), rnd), 2200, 8500)
        for i, v in enumerate(z):
            if t0 + i < n:
                out[t0 + i] += v * math.exp(-i / SR / 0.02) * (1.6 - c * 0.12)
    return out


def whoosh(dur, rnd, f0=700, f1=3200):
    n = int(dur * SR)
    z = noise(n, rnd)
    out = []
    y1 = y2 = 0.0
    for i in range(n):
        u = i / n
        fc = f0 + (f1 - f0) * math.sin(math.pi * u * 0.9)
        a = 1 - math.exp(-2 * math.pi * fc / SR)
        y1 += a * (z[i] - y1)
        y2 += a * (y1 - y2)
        out.append((y1 - y2) * 7.0 * math.sin(math.pi * u) ** 1.7)
    return out


def slide(rnd):
    return whoosh(0.34, rnd, 1200, 4200)


def tap(rnd):
    n = int(0.12 * SR)
    out = [math.sin(2 * math.pi * 170 * i / SR) * math.exp(-i / SR / 0.025) * 0.8 for i in range(n)]
    z = band(noise(n, rnd), 1500, 5000)
    return [o + z[i] * math.exp(-i / SR / 0.012) * 0.9 for i, o in enumerate(out)]


def drop(rnd):
    n = int(0.5 * SR)
    out = [0.0] * n
    ph = 0.0
    for i in range(int(0.2 * SR)):
        t = i / SR
        ph += 2 * math.pi * (110 * math.exp(-t * 14) + 55) / SR
        out[i] += math.sin(ph) * math.exp(-t * 16) * 0.9
    z = band(noise(int(0.12 * SR), rnd), 1200, 5500)
    for i, v in enumerate(z):
        out[i] += v * math.exp(-i / SR / 0.02) * 1.1
    return out


def tick(note, rnd):
    f = 880 * 2 ** (note / 12.0 * 0.55)
    return [math.sin(2 * math.pi * f * i / SR) * math.exp(-i / SR / 0.035) * min(1, i / 20) + 0.3 * math.sin(2 * math.pi * f * 2.0 * i / SR) * math.exp(-i / SR / 0.02) for i in range(int(0.14 * SR))]


def blip(rnd):
    return [math.sin(2 * math.pi * (520 + 700 * min(1, i / (0.05 * SR))) * i / SR) * math.exp(-i / SR / 0.05) for i in range(int(0.2 * SR))]


def bar(dur, rnd):
    n = int(dur * SR)
    out = []
    ph = 0.0
    for i in range(n):
        u = i / n
        ph += 2 * math.pi * (420 + 1500 * u * u) / SR
        out.append(math.sin(ph) * 0.5 * math.sin(math.pi * u) ** 1.2 + 0.2 * math.sin(2 * ph) * math.sin(math.pi * u))
    return out


def pop(rnd):
    n = int(0.25 * SR)
    return [math.sin(2 * math.pi * (300 + 600 * math.exp(-i / SR * 30)) * i / SR) * math.exp(-i / SR / 0.06) * 0.9 for i in range(n)]


def glint(rnd):
    return bell(hz(96), 1.4, rnd, 1.4)


def holo(dur, rnd):
    n = int(dur * SR)
    out = [0.0] * n
    for k, base in enumerate((74, 79, 83, 86, 91)):         # a glass chord that blooms
        f = hz(base)
        w = 2 * math.pi * f / SR
        d = 0.18 + 0.12 * k
        for i in range(int((dur - d) * SR)):
            u = i / SR
            out[i + int(d * SR)] += (math.sin(w * i) + 0.4 * math.sin(2.01 * w * i + 1.0)) * min(1, u / 0.12) * math.exp(-u / (dur * 0.5)) * 0.25
    ph = 0.0
    for i in range(n):                                        # the rising sweep
        u = i / n
        ph += 2 * math.pi * (300 + 2600 * u * u) / SR
        out[i] += math.sin(ph) * 0.22 * math.sin(math.pi * min(1.0, u * 1.2)) * (1 - u) ** 0.7
    for s in range(26):                                       # sparkles
        t0 = int(rnd.uniform(0.15, dur * 0.8) * SR)
        b = bell(hz(rnd.choice([88, 91, 93, 96, 98, 100])), 0.7, rnd, 1.3)
        g = 0.12 * rnd.uniform(0.5, 1.0)
        for i, v in enumerate(b):
            if t0 + i < n:
                out[t0 + i] += v * g
    return out


def pad(mix, total, rnd):
    chords = [(45, 52, 59, 64, 67), (41, 48, 57, 60, 64), (48, 55, 59, 64, 67), (40, 47, 55, 59, 62)]   # Am9, Fmaj7, Cmaj7, Em7
    step = 6.4
    t, k = 0.0, 0
    while t < total:
        for j, midi in enumerate(chords[k % 4]):
            f = hz(midi)
            n = int((step + 2.5) * SR)
            for pan in (-0.45, 0.45):
                w = 2 * math.pi * f * (1 + 0.0018 * pan) / SR
                ph = rnd.random() * 6.28
                out = []
                for i in range(n):
                    u = i / SR
                    env = min(1, u / 1.8) * min(1, (step + 2.5 - u) / 2.5)
                    out.append(env * (math.sin(w * i + ph) + 0.3 * math.sin(2 * w * i) + 0.12 * math.sin(3 * w * i)) * (0.7 if j else 1.1))
                mix.add(t, out, 0.016, pan)
        t += step
        k += 1


def arp(mix, total, rnd):
    notes = [76, 79, 81, 83, 84, 88]
    t = 2.0
    while t < total - 2:
        mix.add(t, bell(hz(rnd.choice(notes)), 1.6, rnd, 0.8), 0.03, rnd.uniform(-0.6, 0.6))
        t += rnd.choice([1.6, 2.4, 3.2])


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.037, 0.2), (0.061, 0.16), (0.097, 0.12)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.5


def accent(mix, c, rnd):
    kind, gain, t = c["type"], float(c.get("gain", 1)), float(c["t"])
    pan = rnd.uniform(-0.25, 0.25)
    if kind == "rip":
        mix.add(t, rip(float(c.get("dur", 0.86)), rnd), 0.17 * gain, pan)
    elif kind == "crinkle":
        mix.add(t, crinkle(rnd), 0.12 * gain, pan)
    elif kind == "slide":
        mix.add(t, slide(rnd), 0.12 * gain, pan)
    elif kind == "whoosh":
        mix.add(t, whoosh(float(c.get("dur", 0.7)), rnd), 0.11 * gain, pan)
    elif kind == "tap":
        mix.add(t, tap(rnd), 0.2 * gain, pan)
    elif kind == "drop":
        mix.add(t, drop(rnd), 0.34 * gain, pan)
    elif kind == "tick":
        mix.add(t, tick(int(c.get("note", 0)), rnd), 0.12 * gain, pan)
    elif kind == "blip":
        mix.add(t, blip(rnd), 0.09 * gain, pan)
    elif kind == "bar":
        mix.add(t, bar(float(c.get("dur", 0.9)), rnd), 0.09 * gain, pan)
    elif kind == "pop":
        mix.add(t, pop(rnd), 0.2 * gain, pan)
    elif kind == "glint":
        mix.add(t, glint(rnd), 0.10 * gain, pan)
    elif kind == "holo":
        mix.add(t, holo(float(c.get("dur", 2.4)), rnd), 0.16 * gain, 0.0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing")
    ap.add_argument("--cues")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    timing = json.load(open(a.timing)) if a.timing else {}
    total = a.duration or (float(timing.get("durationSec", 39)) + 0.5)
    rnd = random.Random(11)
    mix = Mix(total)
    pad(mix, total, rnd)
    arp(mix, total, rnd)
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
