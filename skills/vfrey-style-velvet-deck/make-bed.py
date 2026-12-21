#!/usr/bin/env python3
"""Candle-lit sound bed for the Velvet Deck style: a warm low drone, a sparse lute, candle crackle, soft card flips.
Pure python (standard library only). Same input, same file.

  python3 make-bed.py --cues scenes/<idea>/cues.json --duration 38 --out music/<idea>-bed.wav
  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav

cues.json is a list, one entry per picture event (make-cues.mjs writes it from the same plan the scene draws):
  {"type": "flip",   "t": 1.2}              a card leaves the velvet and turns over: paper flutter, a faint whoosh, a snap
  {"type": "settle", "t": 2.2}              the card hangs still: a tiny paper sigh
  {"type": "lay",    "t": 5.0}              the card lands on velvet: a soft muffled pat
  {"type": "slide",  "t": 34.9, "dur": 0.9} a paper tag slides over the velvet
  {"type": "tap",    "t": 35.8}             the tag comes to rest
  {"type": "flare",  "t": 9.6}              the flame ducks in a draught: a crackle burst and a breath
Optional "gain" (default 1). Under them: a low D minor drone (voices of a bowed viola), a sparse plucked lute,
and the steady small pops of a burning wick.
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


def sweep_band(n, rnd, f0, f1, q=0.6):
    """noise through a one-pole band whose centre glides from f0 to f1"""
    out, lp1, lp2 = [], 0.0, 0.0
    for i in range(n):
        f = f0 + (f1 - f0) * i / max(1, n - 1)
        a2 = 1 - math.exp(-2 * math.pi * f * 1.5 / SR)
        a1 = 1 - math.exp(-2 * math.pi * f * 0.45 / SR)
        v = rnd.uniform(-1, 1)
        lp1 += a2 * (v - lp1)
        lp2 += a1 * (lp1 - lp2)
        out.append(lp1 - lp2)
    return out


# ---------------------------------------------------------------- sounds
def flip(rnd):
    """flutter of stiff paper, a breath of air, then the snap as it turns over"""
    n = int(0.62 * SR)
    fl = sweep_band(n, rnd, 2600, 4200)
    out = []
    for i in range(n):
        t = i / SR
        flutter = 0.32 + 0.68 * abs(math.sin(2 * math.pi * 23 * t + 0.6))
        env = min(1, t / 0.012) * math.exp(-t / 0.2) * flutter
        out.append(fl[i] * env * 1.5)
    air = lowpass(noise(n, rnd), 700)
    for i in range(n):
        t = i / SR
        out[i] += air[i] * 1.6 * min(1, t / 0.05) * math.exp(-t / 0.24)
    s0 = int(0.43 * SR)
    snap = band(noise(int(0.05 * SR), rnd), 1800, 7000)
    for k, v in enumerate(snap):
        if s0 + k < n:
            out[s0 + k] += v * math.exp(-k / SR / 0.007) * 1.5
    return out


def settle(rnd):
    n = int(0.35 * SR)
    b = band(noise(n, rnd), 1200, 3200)
    return [b[i] * min(1, i / 600) * math.exp(-i / SR / 0.11) * 0.8 for i in range(n)]


def lay(rnd):
    """a card laid on velvet: muffled, with almost no top end"""
    n = int(0.3 * SR)
    b = lowpass(noise(n, rnd), 1100)
    out = []
    for i in range(n):
        t = i / SR
        out.append(b[i] * math.exp(-t / 0.028) * 2.2 + math.sin(2 * math.pi * 96 * t) * math.exp(-t / 0.07) * 0.9)
    return out


def slide(dur, rnd):
    n = int(dur * SR)
    b = sweep_band(n, rnd, 3200, 1400)
    return [b[i] * math.sin(math.pi * min(1, i / n)) ** 1.5 * 1.6 for i in range(n)]


def pop(rnd, a=1.0):
    """one crack of a burning wick: a very short broadband tick, a little ring"""
    n = int(0.03 * SR)
    f = rnd.uniform(2200, 6500)
    w = 2 * math.pi * f / SR
    return [a * (rnd.uniform(-1, 1) * 0.5 + math.sin(w * i) * 0.8) * math.exp(-i / SR / rnd.uniform(0.0016, 0.004)) for i in range(n)]


def flare(rnd):
    n = int(0.55 * SR)
    out = [0.0] * n
    for _ in range(14):
        s = int(rnd.uniform(0, 0.32) * SR)
        for k, v in enumerate(pop(rnd, rnd.uniform(0.5, 1.2))):
            if s + k < n:
                out[s + k] += v
    br = lowpass(noise(n, rnd), 2600)
    for i in range(n):
        t = i / SR
        out[i] += br[i] * 0.55 * math.sin(math.pi * min(1, t / 0.5)) ** 2
    return out


# ---------------------------------------------------------------- the bed
def drone(mix, total, rnd):
    chords = [(38, 45, 50, 53, 57), (34, 41, 46, 50, 53), (41, 48, 53, 57, 60), (36, 43, 48, 52, 55)]   # Dm, Bb, F, C : a slow turn
    step = 8.0
    t, k = 0.0, 0
    while t < total:
        for j, midi in enumerate(chords[k % 4]):
            f = hz(midi)
            n = int((step + 3.5) * SR)
            for pan in (-0.35, 0.35):
                w = 2 * math.pi * f * (1 + 0.0014 * pan) / SR
                ph = rnd.random() * 6.28
                trem = 2 * math.pi * rnd.uniform(0.18, 0.3) / SR
                out = []
                for i in range(n):
                    u = i / SR
                    env = min(1, u / 2.8) * min(1, (step + 3.5 - u) / 3.2)
                    out.append(env * (math.sin(w * i + ph) + 0.4 * math.sin(2 * w * i + 0.4) + 0.18 * math.sin(3 * w * i) + 0.07 * math.sin(4 * w * i)) * (0.75 + 0.25 * math.sin(trem * i)) * (1.3 if j == 0 else 0.7))
                mix.add(t, out, 0.034, pan)
        t += step
        k += 1


def lute(mix, total, rnd):
    scale = [62, 65, 67, 69, 72, 74, 77]      # D minor, a warm middle register
    t = 1.8
    while t < total - 2:
        f = hz(rnd.choice(scale))
        n = int(2.6 * SR)
        w = 2 * math.pi * f / SR
        out = [math.exp(-i / SR * 2.1) * min(1, i / 40) * (math.sin(w * i) + 0.45 * math.sin(2 * w * i) + 0.22 * math.sin(3 * w * i) * math.exp(-i / SR * 3) + 0.1 * math.sin(4.02 * w * i)) for i in range(n)]
        mix.add(t, out, 0.03, rnd.uniform(-0.5, 0.5))
        t += rnd.choice([2.6, 3.4, 4.2, 5.0])


def wick(mix, total, rnd):
    """the small steady pops of the wick, and a faint breath of flame"""
    t = 0.2
    while t < total:
        mix.add(t, pop(rnd, rnd.uniform(0.15, 0.6)), 0.07, rnd.uniform(-0.8, -0.2))
        t += rnd.expovariate(3.2)
    t = 1.0
    while t < total:
        mix.add(t, pop(rnd, rnd.uniform(0.8, 1.4)), 0.07, rnd.uniform(-0.8, -0.2))
        t += rnd.expovariate(0.55)
    n = int(total * SR)
    air = band(noise(n, rnd), 900, 3600)
    mix.add(0, [air[i] * (0.5 + 0.5 * math.sin(i / SR * 0.9)) for i in range(n)], 0.0048, -0.4)


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.037, 0.2), (0.061, 0.16), (0.097, 0.12), (0.149, 0.08)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.5


def accent(mix, c, rnd):
    kind, gain, t = c["type"], float(c.get("gain", 1)), float(c["t"])
    pan = rnd.uniform(-0.3, 0.3)
    if kind == "flip":
        mix.add(t, flip(rnd), 0.2 * gain, pan)
    elif kind == "settle":
        mix.add(t, settle(rnd), 0.12 * gain, pan)
    elif kind == "lay":
        mix.add(t, lay(rnd), 0.34 * gain, pan)
    elif kind == "slide":
        mix.add(t, slide(float(c.get("dur", 0.9)), rnd), 0.16 * gain, 0.2)
    elif kind == "tap":
        mix.add(t, lay(rnd), 0.28 * gain, 0.0)
    elif kind == "flare":
        mix.add(t, flare(rnd), 0.2 * gain, -0.4)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing")
    ap.add_argument("--cues")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    timing = json.load(open(a.timing)) if a.timing else {}
    total = a.duration or (float(timing.get("durationSec", 38)) + 0.5)
    rnd = random.Random(11)
    mix = Mix(total)
    drone(mix, total, rnd)
    lute(mix, total, rnd)
    wick(mix, total, rnd)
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
