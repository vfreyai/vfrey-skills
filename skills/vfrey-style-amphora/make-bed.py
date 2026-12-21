#!/usr/bin/env python3
"""Sound bed for the black-figure amphora style: low strings, a plucked lyre, museum reverb. Standard library only.

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --out music/bed.wav [--cues cues.json]

Without --cues it adds a low gong at every script line after the first (the vase turns to the next scene) and a lyre
phrase that follows the line. cues.json is a list: {"type": "gong"|"thump"|"pluck"|"shimmer"|"wind", "t": seconds,
"gain": 1, "midi": 62}. Every random source is seeded, so the same arguments make the same file.
"""
import argparse, json, math, random, struct, wave

RATE = 44100


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12.0)


class Mix:
    def __init__(self, dur):
        self.n = int(dur * RATE)
        self.l = [0.0] * self.n
        self.r = [0.0] * self.n

    def add(self, t, samples, gain=1.0, pan=0.0):
        i0 = int(t * RATE)
        gl, gr = gain * math.cos((pan + 1) * math.pi / 4), gain * math.sin((pan + 1) * math.pi / 4)
        for k, s in enumerate(samples):
            i = i0 + k
            if i >= self.n:
                break
            if i < 0:
                continue
            self.l[i] += s * gl
            self.r[i] += s * gr


def pluck(m, dur=2.6, seed=1, bright=0.5):
    """Karplus-Strong string with a soft pick: a lyre."""
    rnd = random.Random(seed)
    f = hz(m)
    n = max(2, int(RATE / f))
    buf = [(rnd.random() * 2 - 1) * 0.8 for _ in range(n)]
    for i in range(1, n):                      # take the edge off the noise burst
        buf[i] = buf[i] * 0.55 + buf[i - 1] * 0.45
    out = []
    total = int(dur * RATE)
    prev = 0.0
    damp = 0.996 - (1 - bright) * 0.004
    for i in range(total):
        j = i % n
        cur = buf[j]
        new = damp * 0.5 * (cur + buf[(j + 1) % n])
        buf[j] = new
        env = min(1.0, i / 120.0) * (1 - i / total) ** 1.5
        out.append(cur * env * 0.5)
    return out


def gong(m=38, dur=4.2, seed=2):
    rnd = random.Random(seed)
    parts = [(1.0, 1.0, 1.4), (1.51, 0.5, 1.8), (2.0, 0.42, 2.3), (2.76, 0.25, 3.0), (4.1, 0.12, 4.0)]
    f = hz(m)
    out = []
    for i in range(int(dur * RATE)):
        t = i / RATE
        s = sum(a * math.sin(2 * math.pi * f * p * t + 0.5 * math.sin(2 * math.pi * 0.37 * t)) * math.exp(-t / d) for p, a, d in parts)
        out.append(s * 0.32 * min(1.0, t / 0.01))
    return out


def thump(m=33, dur=0.7):
    f = hz(m)
    out = []
    for i in range(int(dur * RATE)):
        t = i / RATE
        fr = f * (1 + 2.2 * math.exp(-t / 0.05))
        out.append(math.sin(2 * math.pi * fr * t) * math.exp(-t / 0.16) * 0.9)
    return out


def shimmer(dur=2.4, seed=3):
    rnd = random.Random(seed)
    out = []
    lp = 0.0
    for i in range(int(dur * RATE)):
        t = i / RATE
        lp += (rnd.random() * 2 - 1 - lp) * 0.07
        env = math.sin(math.pi * min(1.0, t / dur)) ** 2
        out.append(lp * env * 0.9 * (0.5 + 0.5 * math.sin(2 * math.pi * 7 * t)))
    return out


def wind(dur=2.2, seed=4):
    rnd = random.Random(seed)
    out = []
    a = b = 0.0
    for i in range(int(dur * RATE)):
        t = i / RATE
        a += (rnd.random() * 2 - 1 - a) * 0.025
        b += (a - b) * 0.05
        env = math.sin(math.pi * min(1.0, t / dur)) ** 1.5
        out.append(b * env * 3.2)
    return out


def strings(mix, dur):
    """Low strings: D and A, each a bundle of slightly detuned voices with a few harmonics and a slow swell."""
    voices = [(38, 1.0), (45, 0.8), (50, 0.5), (57, 0.45), (62, 0.2)]
    for k, (m, a) in enumerate(voices):
        f0 = hz(m)
        for det in (-0.07, 0.0, 0.08):
            f = f0 * (1 + det * 0.01)
            ph = random.Random(k * 7 + int((det + 1) * 10)).random() * 6.28
            for i in range(mix.n):
                t = i / RATE
                sw = 0.55 + 0.45 * math.sin(2 * math.pi * (0.05 + 0.011 * k) * t + k)
                s = (math.sin(2 * math.pi * f * t + ph) + 0.5 * math.sin(2 * math.pi * 2 * f * t + ph) + 0.28 * math.sin(2 * math.pi * 3 * f * t + 1.3 * ph)) * 0.022 * a * sw
                mix.l[i] += s * (1.0 - 0.15 * k / 5)
                mix.r[i] += s * (0.85 + 0.15 * k / 5)


def reverb(mix):
    """A small stone-room reverb: four feedback combs per channel, mixed back at 22 percent."""
    for ch, delays in ((mix.l, (1557, 1617, 1491, 1422)), (mix.r, (1580, 1640, 1514, 1445))):
        wet = [0.0] * mix.n
        for d in delays:
            buf = [0.0] * d
            idx = 0
            lp = 0.0
            for i in range(mix.n):
                x = ch[i]
                y = buf[idx]
                lp += (y - lp) * 0.45
                buf[idx] = x + lp * 0.82
                idx = (idx + 1) % d
                wet[i] += y * 0.25
        for i in range(mix.n):
            ch[i] = ch[i] * 0.8 + wet[i] * 0.5


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--cues")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    timing = json.load(open(a.timing)) if a.timing else None
    dur = float(timing["durationSec"]) if timing else float(a.duration or 30)
    mix = Mix(dur)
    strings(mix, dur)
    cues = json.load(open(a.cues)) if a.cues else []
    if not cues and timing:
        lines = timing.get("lines", [])
        for i, ln in enumerate(lines[1:], 1):
            cues.append({"type": "gong", "t": ln.get("start", 0) - 0.05, "gain": 0.8})
    seed = 10
    # a sparse lyre line in D Dorian, in time with the words: one note near every 1.1 to 1.7 s
    scale = [50, 53, 55, 57, 60, 62, 65, 67]
    rnd = random.Random(5)
    t = 0.4
    pos = 3
    while t < dur - 1.5:
        pos = max(0, min(len(scale) - 1, pos + rnd.choice([-2, -1, -1, 1, 1, 2])))
        mix.add(t, pluck(scale[pos], 2.2, seed, 0.55), 0.55, rnd.uniform(-0.5, 0.5))
        seed += 1
        t += rnd.choice([1.1, 1.3, 1.5, 1.7, 0.9])
    for c in cues:
        ty, tt, g = c["type"], float(c["t"]), float(c.get("gain", 1.0))
        if ty == "gong":
            mix.add(tt, gong(c.get("midi", 38)), 0.9 * g)
        elif ty == "thump":
            mix.add(tt, thump(c.get("midi", 33)), 0.8 * g)
        elif ty == "pluck":
            mix.add(tt, pluck(c.get("midi", 62), 2.8, seed, 0.7), 0.9 * g, c.get("pan", 0.0))
            seed += 1
        elif ty == "shimmer":
            mix.add(tt, shimmer(c.get("dur", 2.4), seed), 0.9 * g)
            seed += 1
        elif ty == "wind":
            mix.add(tt, wind(c.get("dur", 2.2), seed), 0.8 * g)
            seed += 1
    reverb(mix)
    peak = max(max(map(abs, mix.l)), max(map(abs, mix.r)), 1e-6)
    sc = 0.89 / peak
    fade = int(1.5 * RATE)
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(RATE)
        frames = bytearray()
        for i in range(mix.n):
            f = min(1.0, (mix.n - i) / fade) * min(1.0, i / (0.4 * RATE))
            frames += struct.pack("<hh", int(max(-1, min(1, mix.l[i] * sc * f)) * 32767), int(max(-1, min(1, mix.r[i] * sc * f)) * 32767))
        w.writeframes(bytes(frames))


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
