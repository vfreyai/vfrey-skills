#!/usr/bin/env python3
"""Storm bed plus case-file accents for the Cold Case style.

Pure python (standard library only, no downloads). Same input, same file.

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav
  python3 make-bed.py --duration 36 --out music/bed.wav          # bed only, before the first render

The bed is rain (a band of noise with slow density swells), a low wind with a thin whistle that wanders, the swell of the sea (very low noise that
breathes once every 3.1 s, the same period the ship bobs), and a dark D minor drone. cues.json is a list of accents, one per picture event:
  {"type": "key",     "t": 0.2, "v": 0}        a typewriter key (v 0 to 2 picks one of three pitches)
  {"type": "pen",     "t": 8.1}                a clue circle is drawn: a quick scribble of noise
  {"type": "tick",    "t": 8.4}                the leader line lands
  {"type": "whoosh",  "t": 6.6}                a cut
  {"type": "paper",   "t": 6.9}                a card is pinned up: a soft thud and a rustle
  {"type": "pin",     "t": 7.4}                a map pin: a small high bell
  {"type": "tap",     "t": 12.0}               a roster icon: a dry knock
  {"type": "creak",   "t": 9.0, "f": 150}      a timber creak: a gliding, wobbling tone
  {"type": "thunder", "t": 36.1}               lightning: a crack and a long rumble
  {"type": "stamp",   "t": 36.9}               the red stamp: a sub hit and a slap
  {"type": "bloom",   "t": 37.0}               a last dark chord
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


def noise(n, rnd):
    return [rnd.uniform(-1, 1) for _ in range(n)]


def key(v):
    f = (1900, 2400, 2100)[v % 3]
    n = int(0.03 * SR)
    rnd = random.Random(100 + v)
    nz = highpass(noise(n, rnd), 1500)
    w = 2 * math.pi * f / SR
    th = 2 * math.pi * 150 / SR
    return [(nz[i] * 0.8 + math.sin(w * i) * 0.35) * math.exp(-i / SR / 0.004) + math.sin(th * i) * 0.5 * math.exp(-i / SR / 0.012) for i in range(n)]


def pen(dur=0.32):
    n = int(dur * SR)
    rnd = random.Random(21)
    raw = noise(n, rnd)
    band = highpass(lowpass(raw, 5200), 1800)
    out = []
    for i in range(n):
        u = i / n
        env = (0.55 + 0.45 * math.sin(2 * math.pi * 7 * u)) * math.sin(math.pi * u) ** 0.6
        out.append(band[i] * env * 1.4)
    return out


def tick():
    n = int(0.02 * SR)
    rnd = random.Random(8)
    nz = highpass(noise(n, rnd), 2500)
    return [nz[i] * math.exp(-i / SR / 0.003) * 1.2 + math.sin(2 * math.pi * 3200 * i / SR) * math.exp(-i / SR / 0.004) * 0.4 for i in range(n)]


def whoosh(dur=0.42):
    n = int(dur * SR)
    rnd = random.Random(5)
    raw = noise(n, rnd)
    out, y = [], 0.0
    for i in range(n):
        u = i / n
        a = 1 - math.exp(-2 * math.pi * (300 + 2200 * math.sin(math.pi * u) ** 2) / SR)
        y += a * (raw[i] - y)
        out.append(y * math.sin(math.pi * u) ** 1.6 * 0.9)
    return out


def paper():
    n = int(0.55 * SR)
    rnd = random.Random(33)
    nz = lowpass(highpass(noise(n, rnd), 900), 4200)
    th = 2 * math.pi * 78 / SR
    return [nz[i] * math.exp(-i / SR / 0.09) * 0.9 + math.sin(th * i) * math.exp(-i / SR / 0.11) * 1.1 for i in range(n)]


def pin():
    n = int(0.9 * SR)
    f = hz(88)
    w = 2 * math.pi * f / SR
    return [math.exp(-i / SR * 5.0) * (math.sin(w * i) + 0.3 * math.sin(2.76 * w * i)) * 0.5 for i in range(n)]


def tap():
    n = int(0.08 * SR)
    w = 2 * math.pi * 520 / SR
    rnd = random.Random(66)
    nz = lowpass(noise(n, rnd), 1800)
    return [(math.sin(w * i) * 0.8 + nz[i] * 0.4) * math.exp(-i / SR / 0.016) for i in range(n)]


def creak(f0, dur=0.8):
    n = int(dur * SR)
    rnd = random.Random(int(f0))
    ph, out = 0.0, []
    for i in range(n):
        u = i / n
        f = f0 * (1 + 0.35 * u) * (1 + 0.04 * math.sin(2 * math.pi * 31 * i / SR) + 0.03 * math.sin(2 * math.pi * 47 * i / SR))
        ph += 2 * math.pi * f / SR
        s = math.sin(ph) + 0.55 * math.sin(2 * ph) + 0.4 * math.sin(3 * ph + 1.0) + 0.25 * math.sin(5 * ph)
        out.append(s * math.sin(math.pi * u) ** 1.4 * (0.6 + 0.4 * math.sin(2 * math.pi * 19 * i / SR)) * 0.3)
    return highpass(out, 90)


def thunder(dur=5.5):
    n = int(dur * SR)
    rnd = random.Random(77)
    raw = noise(n, rnd)
    crack = highpass(raw, 700)
    rumble = lowpass(lowpass(raw, 220), 220)
    out = []
    for i in range(n):
        t = i / SR
        c = crack[i] * math.exp(-t * 10) * 2.0
        r = rumble[i] * 6.0 * (math.exp(-t * 0.7) * min(1, t / 0.08)) * (0.7 + 0.3 * math.sin(2 * math.pi * 2.1 * t))
        out.append(c + r)
    return out


def stamp():
    n = int(1.4 * SR)
    ph, out = 0.0, []
    rnd = random.Random(12)
    slap = highpass(noise(int(0.09 * SR), rnd), 1200)
    for i in range(n):
        t = i / SR
        f = 48 + 70 * math.exp(-t * 18)
        ph += 2 * math.pi * f / SR
        v = math.sin(ph) * math.exp(-t * 3.2) * min(1, i / 60) * 1.2
        if i < len(slap):
            v += slap[i] * math.exp(-i / SR / 0.02) * 1.3
        out.append(v)
    return out


def chord(mix, t, gain, rnd):
    for midi, g in ((38, 1.0), (45, 0.8), (53, 0.55), (60, 0.4), (65, 0.25)):
        f = hz(midi)
        n = int(5.0 * SR)
        out = [math.sin(2 * math.pi * f * i / SR) * math.exp(-i / SR * 0.55) * min(1, i / 3000) * 0.2 * g for i in range(n)]
        mix.add(t, out, gain, rnd.uniform(-0.4, 0.4))


def rain(mix, total, rnd):
    n = int(total * SR)
    for pan in (-0.6, 0.6):
        raw = noise(n, rnd)
        band = lowpass(highpass(raw, 1600), 7800)
        out = [v * (0.75 + 0.25 * math.sin(2 * math.pi * i / SR / 6.3 + pan) + 0.1 * math.sin(2 * math.pi * i / SR / 1.7)) for i, v in enumerate(band)]
        mix.add(0, out, 0.2, pan)


def wind(mix, total, rnd):
    n = int(total * SR)
    raw = noise(n, rnd)
    a = lowpass(raw, 620)
    b = lowpass(raw, 180)
    out = [(a[i] - b[i]) * 5.5 * (0.45 + 0.55 * math.sin(2 * math.pi * i / SR / 8.7) ** 2) for i in range(n)]
    mix.add(0, out, 0.12, -0.15)
    ph, w2 = 0.0, []
    for i in range(n):
        t = i / SR
        f = 520 + 160 * math.sin(2 * math.pi * t / 7.3) + 60 * math.sin(2 * math.pi * t / 2.9)
        ph += 2 * math.pi * f / SR
        w2.append(math.sin(ph) * (0.2 + 0.8 * max(0.0, math.sin(2 * math.pi * t / 11.0 + 1.0))) * 0.5 * min(1, t / 3) * min(1, (total - t) / 3))
    mix.add(0, w2, 0.022, 0.3)


def swell(mix, total, rnd):
    n = int(total * SR)
    raw = noise(n, rnd)
    lo = lowpass(lowpass(raw, 110), 110)
    out = [lo[i] * 14.0 * (0.25 + 0.75 * (0.5 + 0.5 * math.sin(2 * math.pi * i / SR / 3.1 + 0.6)) ** 2) for i in range(n)]
    mix.add(0, out, 0.3, 0.0)


def drone(mix, total, rnd):
    notes = [(26, 0.6), (33, 0.5), (38, 0.36), (41, 0.22), (45, 0.14)]
    n = int(total * SR)
    for midi, g in notes:
        for pan in (-0.35, 0.35):
            det = 1 + 0.0016 * (1 if pan > 0 else -1)
            ph, out = rnd.random() * 6.28, []
            for i in range(n):
                t = i / SR
                f = hz(midi) * det * (1 - 0.01 * (t / total))
                swell_ = 0.65 + 0.35 * math.sin(2 * math.pi * t / 10.0 + midi * 0.4)
                ph += 2 * math.pi * f / SR
                out.append(g * swell_ * (math.sin(ph) + 0.3 * math.sin(2 * ph) + 0.12 * math.sin(3 * ph)) * min(1, t / 2.5) * min(1, (total - t) / 2.5))
            mix.add(0, out, 0.05, pan)


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.071, 0.26), (0.113, 0.22), (0.181, 0.17), (0.263, 0.12), (0.39, 0.08)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.5


def accent(mix, c, t, rnd):
    kind, gain = c["type"], float(c.get("gain", 1))
    if kind == "key":
        mix.add(t, key(int(c.get("v", 0))), 0.17 * gain, rnd.uniform(-0.25, 0.25))
    elif kind == "pen":
        mix.add(t, pen(), 0.22 * gain, rnd.uniform(-0.2, 0.2))
    elif kind == "tick":
        mix.add(t, tick(), 0.18 * gain, 0.15)
    elif kind == "whoosh":
        mix.add(max(0, t - 0.08), whoosh(), 0.17 * gain, rnd.uniform(-0.3, 0.3))
    elif kind == "paper":
        mix.add(t, paper(), 0.3 * gain, 0.0)
    elif kind == "pin":
        mix.add(t, pin(), 0.13 * gain, rnd.uniform(-0.3, 0.3))
    elif kind == "tap":
        mix.add(t, tap(), 0.2 * gain, rnd.uniform(-0.4, 0.4))
    elif kind == "creak":
        mix.add(t, creak(float(c.get("f", 150))), 0.11 * gain, rnd.uniform(-0.6, 0.6))
    elif kind == "thunder":
        mix.add(t, thunder(), 0.55 * gain, 0.0)
    elif kind == "stamp":
        mix.add(t, stamp(), 0.45 * gain, 0.0)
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
    rain(mix, total, rnd)
    wind(mix, total, rnd)
    swell(mix, total, rnd)
    drone(mix, total, rnd)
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
