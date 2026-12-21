#!/usr/bin/env python3
"""Warm rising pad plus glockenspiel accents for the Scale Ladder style.

Pure python (standard library only, no downloads). Same input, same file.

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav
  python3 make-bed.py --duration 36 --out music/bed.wav          # bed only, before the first render

The bed is a warm D major add9 pad whose root climbs a whole tone over the film (the pull-back rising), a soft breath of wind and a sparse glassy
shimmer. cues.json is a list of accents, one per picture event:
  {"type": "pop",   "t": 0.12}                the YOU pin lands: a soft pluck
  {"type": "sweep", "t": 2.7, "dur": 2.1}     a transfer between two scales: filtered noise rising over its length
  {"type": "note",  "t": 4.8, "midi": 79}     a level is reached: a glockenspiel note
  {"type": "ding",  "t": 7.0, "midi": 91}     a dimension label is raised: a high bell
  {"type": "thud",  "t": 35.4}                the cut back to the hill: a soft low hit
  {"type": "bloom", "t": 35.5}                an open chord
Optional "gain" (default 1). Times are seconds on the film clock; `make-cues.js` writes the file from the line times.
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
    lp = lowpass(x, fc)
    return [v - l for v, l in zip(x, lp)]


def click(freq, dur, body):
    n = int(dur * SR)
    w = 2 * math.pi * freq / SR
    rnd = random.Random(int(freq))
    noise = highpass([rnd.uniform(-1, 1) for _ in range(n)], 1400)
    return [(math.sin(w * i) * body + noise[i] * 0.45) * math.exp(-i / SR * (1 / (dur * 0.22))) * min(1, i / 8) for i in range(n)]


def bell(freq, dur=3.2):
    n = int(dur * SR)
    w = 2 * math.pi * freq / SR
    return [math.exp(-i / SR * 1.7) * min(1, i / 60) * (math.sin(w * i) + 0.34 * math.sin(2.76 * w * i + 0.7) + 0.12 * math.sin(5.4 * w * i)) * 0.5 for i in range(n)]


def whoosh(dur=0.42):
    n = int(dur * SR)
    rnd = random.Random(5)
    raw = [rnd.uniform(-1, 1) for _ in range(n)]
    out = []
    y = 0.0
    for i in range(n):
        u = i / n
        a = 1 - math.exp(-2 * math.pi * (300 + 2600 * math.sin(math.pi * u) ** 2) / SR)
        y += a * (raw[i] - y)
        out.append(y * math.sin(math.pi * u) ** 1.6 * 0.9)
    return out


def gong(dur=6.0):
    n = int(dur * SR)
    f = 55.0
    out = []
    for i in range(n):
        t = i / SR
        env = math.exp(-t * 0.7) * min(1, i / 400)
        v = math.sin(2 * math.pi * f * t) + 0.6 * math.sin(2 * math.pi * f * 2.01 * t) + 0.35 * math.sin(2 * math.pi * f * 2.76 * t + 1.0) + 0.2 * math.sin(2 * math.pi * f * 4.1 * t)
        out.append(env * v * 0.42)
    return out


def boom(dur=3.2):
    n = int(dur * SR)
    ph, out = 0.0, []
    for i in range(n):
        t = i / SR
        f = 40 + 90 * math.exp(-t * 6)
        ph += 2 * math.pi * f / SR
        out.append(math.sin(ph) * math.exp(-t * 1.4) * min(1, i / 120) * 0.9)
    return out


def riser(dur):
    n = int(dur * SR)
    rnd = random.Random(9)
    ph, y, out = 0.0, 0.0, []
    for i in range(n):
        u = i / n
        f = 220 * (1 + 7 * u * u)
        ph += 2 * math.pi * f / SR
        a = 1 - math.exp(-2 * math.pi * (400 + 4500 * u * u) / SR)
        y += a * (rnd.uniform(-1, 1) - y)
        out.append((math.sin(ph) * 0.35 + y * 0.9) * (u ** 2.2) * 0.55)
    return out


def drop(dur=3.2):
    n = int(dur * SR)
    ph, out = 0.0, []
    for i in range(n):
        u = i / n
        f = 520 * math.exp(-3.4 * u) + 60
        ph += 2 * math.pi * f / SR
        out.append((math.sin(ph) + 0.3 * math.sin(2 * ph)) * (1 - u) ** 1.5 * min(1, i / 300) * 0.5)
    return out


def chord(mix, t, gain, rnd):
    for midi, g in ((50, 1.0), (57, 0.8), (62, 0.6), (66, 0.5), (69, 0.4), (76, 0.3)):
        f = hz(midi)
        n = int(6.0 * SR)
        out = [math.sin(2 * math.pi * f * i / SR) * math.exp(-i / SR * 0.6) * min(1, i / 2000) * 0.22 * g for i in range(n)]
        mix.add(t, out, gain, rnd.uniform(-0.4, 0.4))


def drone(mix, total, rnd):
    # a warm pad: D2 root rising a whole tone over the film, with fifth, ninth and an octave; a slow swell every 8 s
    notes = [(38, 0.5, -2.0), (45, 0.4, -1.5), (50, 0.3, -1.0), (57, 0.2, 0.0), (64, 0.14, 0.0)]
    n = int(total * SR)
    for midi, g, rise in notes:
        for pan in (-0.35, 0.35):
            det = 1 + 0.0016 * (1 if pan > 0 else -1)
            ph, out = rnd.random() * 6.28, []
            for i in range(n):
                t = i / SR
                f = hz(midi - rise * (t / total) ** 1.2) * det
                swell = 0.65 + 0.35 * math.sin(2 * math.pi * t / 8.0 + midi * 0.4)
                ph += 2 * math.pi * f / SR
                out.append(g * swell * (math.sin(ph) + 0.18 * math.sin(2 * ph) + 0.06 * math.sin(3 * ph)) * min(1, t / 2.5) * min(1, (total - t) / 2.5))
            mix.add(0, out, 0.05, pan)


def wind(mix, total, rnd):
    n = int(total * SR)
    raw = [rnd.uniform(-1, 1) for _ in range(n)]
    a = lowpass(lowpass(raw, 240), 240)
    out = [v * (1.0 + 0.6 * math.sin(2 * math.pi * i / SR / 11.0)) * 2.6 for i, v in enumerate(a)]
    mix.add(0, out, 0.11, -0.1)
    b = lowpass(highpass(raw[::-1], 1200), 3200)
    out2 = [v * (0.25 + 0.25 * math.sin(2 * math.pi * i / SR / 7.0 + 1.0)) for i, v in enumerate(b)]
    mix.add(0, out2, 0.05, 0.25)


def shimmer(mix, total, rnd):
    scale = [86, 88, 90, 93, 95]  # high D major pentatonic, glassy
    t, k = 2.6, 0
    while t < total - 4:
        f = hz(scale[(k * 2 + int(rnd.random() * 2)) % len(scale)])
        n = int(4.0 * SR)
        w = 2 * math.pi * f / SR
        out = [math.sin(w * i) * math.sin(math.pi * i / n) ** 2.2 * (0.8 + 0.2 * math.sin(2 * math.pi * 5.2 * i / SR)) * 0.5 for i in range(n)]
        mix.add(t, out, 0.045, rnd.uniform(-0.7, 0.7))
        t += rnd.choice([3.6, 4.8, 6.2])
        k += 1


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.083, 0.30), (0.127, 0.26), (0.199, 0.2), (0.293, 0.15), (0.43, 0.1)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.5


def pluck(freq, dur=0.5):
    n = int(dur * SR)
    w = 2 * math.pi * freq / SR
    return [math.exp(-i / SR * 7.0) * min(1, i / 40) * (math.sin(w * i) + 0.4 * math.sin(2 * w * i)) * 0.6 for i in range(n)]


def sweep(dur):
    n = int(dur * SR)
    rnd = random.Random(11)
    y, out = 0.0, []
    for i in range(n):
        u = i / n
        a = 1 - math.exp(-2 * math.pi * (250 + 3800 * u ** 1.6) / SR)
        y += a * (rnd.uniform(-1, 1) - y)
        out.append(y * math.sin(math.pi * u) ** 1.4 * 0.9)
    return out


def thud():
    n = int(0.6 * SR)
    ph, out = 0.0, []
    for i in range(n):
        t = i / SR
        ph += 2 * math.pi * (50 + 70 * math.exp(-t * 14)) / SR
        out.append(math.sin(ph) * math.exp(-t * 7) * 0.9)
    return out


def accent(mix, c, t, rnd):
    kind, gain = c["type"], float(c.get("gain", 1))
    if kind == "pop":
        mix.add(t, pluck(hz(86), 0.4), 0.2 * gain, 0.0)
    elif kind == "sweep":
        mix.add(t, sweep(float(c["dur"])), 0.17 * gain, rnd.uniform(-0.2, 0.2))
    elif kind == "note":
        mix.add(t, bell(hz(int(c.get("midi", 79))), 2.6), 0.16 * gain, rnd.uniform(-0.4, 0.4))
    elif kind == "ding":
        mix.add(t, bell(hz(int(c.get("midi", 91))), 1.8), 0.1 * gain, 0.2)
    elif kind == "thud":
        mix.add(t, thud(), 0.5 * gain, 0.0)
    elif kind == "bloom":
        chord(mix, t, 0.9 * gain, rnd)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing")
    ap.add_argument("--cues")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    timing = json.load(open(a.timing)) if a.timing else {}
    total = a.duration or (float(timing.get("durationSec", 36)) + 0.5)
    rnd = random.Random(7)
    mix = Mix(total)
    drone(mix, total, rnd)
    wind(mix, total, rnd)
    shimmer(mix, total, rnd)
    for c in (json.load(open(a.cues)) if a.cues else []):
        accent(mix, c, float(c["t"]), rnd)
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
            l = max(-1, min(1, mix.L[i] * k * e))
            r = max(-1, min(1, mix.R[i] * k * e))
            frames += struct.pack("<hh", int(l * 32767), int(r * 32767))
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
