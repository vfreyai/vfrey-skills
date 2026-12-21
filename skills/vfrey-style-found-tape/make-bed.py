#!/usr/bin/env python3
"""Found Tape bed: the sound of a worn VHS tape in a cold house. Pure python (standard library only, no downloads). Same input, same file.

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav
  python3 make-bed.py --duration 36 --out music/bed.wav          # bed only, before the first render

The bed: tape hiss (high band noise), a 60 Hz mains hum with its 120 and 180 Hz harmonics, a low wind that breathes, and two sine
drones (A1 and a flat E2) whose pitch wobbles like a stretched tape (wow and flutter). It stays quiet under the voice. cues.json is a
list of accents, one per picture event (times are seconds on the film clock; make-cues.js writes it from the line times):
  {"type": "tick",  "t": 3.0}                      the OSD clock second: a tiny dry click, once a second
  {"type": "zoom",  "t": 5.2}                      a digital zoom step: a camcorder motor chirp and click
  {"type": "buzz",  "t": 0.0, "dur": 14}           the porch lamp's electric buzz, 120 Hz, for as long as it is lit
  {"type": "pop",   "t": 16.4}                     the bulb dies: a dry pop, the buzz drops out
  {"type": "tear",  "t": 18.2, "dur": 0.45}        tracking glitch: a band of noise sweeping, a tape-spool whine
  {"type": "attic", "t": 19.9}                     the window lights: a hum rising, a click
  {"type": "chime", "t": 21.5}                     the bulletin: three soft rising chimes (invented, not a real alert tone)
  {"type": "thud",  "t": 25.9}                     the cut back: a low hit
  {"type": "gap",   "t": 26.3, "dur": 0.7}         everything but the hiss drops out for a beat (the figure in the door)
  {"type": "knock", "t": 33.4}                     one knock on a wooden door: low, close, dry
Optional "gain" (default 1).
"""
import argparse, json, math, random, struct, wave

SR = 32000
TAU = 2 * math.pi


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


def noise(n, rnd):
    return [rnd.uniform(-1, 1) for _ in range(n)]


def env_ad(n, a, d_pow=3.0):
    na = max(1, int(a * SR))
    return [(i / na if i < na else (1 - (i - na) / max(1, n - na)) ** d_pow) for i in range(n)]


# ------------------------------------------------------------------ the bed
def bed(mix, total, rnd):
    n = int(total * SR)
    # hiss: noise, high passed; a slow level drift
    hiss = highpass(noise(n, rnd), 3500)
    wind = lowpass(noise(n, rnd), 260)
    ph1 = ph2 = ph3 = 0.0
    wow = 0.0
    for i in range(n):
        t = i / SR
        # tape wow and flutter: a slow wobble in pitch
        wow = 1 + 0.004 * math.sin(TAU * 0.35 * t) + 0.0015 * math.sin(TAU * 5.3 * t + 1.0)
        ph1 += TAU * 55.0 * wow / SR
        ph2 += TAU * 80.5 * wow / SR
        ph3 += TAU * 60.0 / SR
        drone = 0.5 * math.sin(ph1) + 0.35 * math.sin(ph2) + 0.1 * math.sin(ph1 * 2.003)
        swell = 0.55 + 0.45 * math.sin(TAU * 0.045 * t - 1.0)
        hum = math.sin(ph3) * 0.5 + math.sin(ph3 * 2) * 0.22 + math.sin(ph3 * 3) * 0.12
        breath = 0.5 + 0.5 * math.sin(TAU * 0.09 * t + 2.0)
        v = hiss[i] * 0.045 + wind[i] * (0.5 + 0.9 * breath) * 0.9 * 0.22 + drone * swell * 0.16 + hum * 0.05
        mix.L[i] += v * (1 + 0.1 * math.sin(t * 0.3))
        mix.R[i] += v * (1 - 0.1 * math.sin(t * 0.3))


def tick():
    n = int(0.03 * SR)
    r = random.Random(3)
    x = highpass(noise(n, r), 1800)
    return [v * (1 - i / n) ** 4 * 0.7 for i, v in enumerate(x)]


def zoomchirp():
    n = int(0.16 * SR)
    out = []
    ph = 0.0
    for i in range(n):
        f = 900 + 1500 * (i / n)
        ph += TAU * f / SR
        out.append(math.sin(ph) * 0.08 * (1 - i / n) ** 1.5 * min(1, i / 120))
    r = random.Random(5)
    click = [r.uniform(-1, 1) * (1 - i / 140) ** 3 * 0.6 if i < 140 else 0 for i in range(n)]
    return [a + b for a, b in zip(out, click)]


def pop():
    n = int(0.5 * SR)
    r = random.Random(8)
    x = lowpass(noise(n, r), 2600)
    out = []
    ph = 0.0
    for i in range(n):
        ph += TAU * (160 - 100 * i / n) / SR
        out.append(x[i] * (1 - i / n) ** 6 * 1.0 + math.sin(ph) * 0.5 * (1 - i / n) ** 4)
    return out


def tear(dur):
    n = int(dur * SR)
    r = random.Random(11)
    x = noise(n, r)
    out = []
    ph = 0.0
    y = 0.0
    for i in range(n):
        p = i / n
        fc = 600 + 5000 * math.sin(math.pi * p)
        a = 1 - math.exp(-TAU * fc / SR)
        y += a * (x[i] - y)
        gate = 1.0 if (int(p * 28) % 3) else 0.35
        ph += TAU * (260 + 500 * p) / SR
        out.append((y * 0.9 + math.sin(ph) * 0.12) * gate * min(1, i / 300) * min(1, (n - i) / 600))
    return out


def attic():
    n = int(1.1 * SR)
    out = []
    ph = 0.0
    r = random.Random(12)
    for i in range(n):
        p = i / n
        ph += TAU * (110 + 70 * p) / SR
        buzz = math.sin(ph) * 0.4 + math.sin(ph * 2) * 0.2 + math.sin(ph * 3) * 0.12
        click = r.uniform(-1, 1) * (1 - i / 160) ** 3 if i < 160 else 0
        out.append((buzz * min(1, i / 8000) * (1 - p) ** 0.6 + click * 0.8) * 0.5)
    return out


def chime(f=740.0):
    n = int(0.55 * SR)
    out = []
    for i in range(n):
        t = i / SR
        out.append((math.sin(TAU * f * t) * 0.6 + math.sin(TAU * f * 2.01 * t) * 0.18 + math.sin(TAU * f * 3.97 * t) * 0.06) * math.exp(-t * 7) * min(1, i / 60))
    return out


def thud():
    n = int(0.5 * SR)
    out = []
    ph = 0.0
    for i in range(n):
        f = 70 - 34 * min(1, i / (0.3 * SR))
        ph += TAU * f / SR
        out.append(math.sin(ph) * (1 - i / n) ** 3 * 0.9)
    return out


def knock():
    n = int(0.42 * SR)
    r = random.Random(13)
    x = lowpass(noise(n, r), 900)
    out = []
    ph = 0.0
    for i in range(n):
        t = i / SR
        ph += TAU * (118 - 40 * min(1, t / 0.1)) / SR
        body = math.sin(ph) * math.exp(-t * 16) * 0.9 + math.sin(ph * 2.31) * math.exp(-t * 24) * 0.35
        click = x[i] * math.exp(-t * 90) * 1.3
        out.append(body + click)
    return out


def accent(mix, c, t, rnd, total):
    ty = c["type"]
    g = float(c.get("gain", 1))
    if ty == "tick":
        mix.add(t, tick(), 0.10 * g, pan=-0.2)
    elif ty == "zoom":
        mix.add(t, zoomchirp(), 0.55 * g, pan=0.15)
    elif ty == "pop":
        mix.add(t, pop(), 0.9 * g)
    elif ty == "tear":
        mix.add(t, tear(float(c.get("dur", 0.45))), 0.55 * g)
    elif ty == "attic":
        mix.add(t, attic(), 0.7 * g)
    elif ty == "chime":
        for k, f in enumerate((587.3, 740.0, 880.0)):
            mix.add(t + k * 0.22, chime(f), 0.5 * g)
    elif ty == "thud":
        mix.add(t, thud(), 0.7 * g)
    elif ty == "knock":
        mix.add(t, knock(), 1.0 * g, pan=0.0)


def buzz(mix, t0, dur, rnd):
    n = int(dur * SR)
    ph = 0.0
    out = []
    for i in range(n):
        ph += TAU * 120.0 / SR
        wob = 1 + 0.06 * math.sin(TAU * 7.0 * i / SR)
        v = (math.sin(ph) * 0.6 + math.sin(ph * 2) * 0.25 + math.sin(ph * 3.01) * 0.12) * wob
        out.append(v * 0.035 * min(1, i / 4000) * min(1, (n - i) / 2000))
    mix.add(t0, out, 1.0)


def gaps(mix, cues):
    # a beat when everything but the hiss drops out: scale the whole mix (so far) down over the span
    for c in cues:
        if c["type"] != "gap":
            continue
        t0, d = float(c["t"]), float(c.get("dur", 0.7))
        a, b = int(t0 * SR), int((t0 + d) * SR)
        for i in range(a, min(b, mix.n)):
            p = (i - a) / max(1, b - a)
            k = 0.15 + 0.85 * min(1, abs(p - 0.5) * 2.4)
            mix.L[i] *= k
            mix.R[i] *= k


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
    cues = json.load(open(a.cues)) if a.cues else []
    bed(mix, total, rnd)
    for c in cues:
        if c["type"] == "buzz":
            buzz(mix, float(c["t"]), float(c.get("dur", 4)), rnd)
        elif c["type"] != "gap":
            accent(mix, c, float(c["t"]), rnd, total)
    gaps(mix, cues)
    peak = max(max(map(abs, mix.L)), max(map(abs, mix.R)), 1e-9)
    k = 0.7 / peak
    n = int(total * SR)
    fade = int(0.6 * SR)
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
