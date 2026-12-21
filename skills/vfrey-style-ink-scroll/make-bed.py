#!/usr/bin/env python3
"""Sound bed for the ink-wash scroll style: a soft guqin-like plucked bed (pentatonic, sparse, long decays, a few
harmonics), a breathing open-string drone, brush sweeps and paper rustle tied to the strokes, a tier-by-tier counting
phrase, and a seal thump with a final open chord. Standard library only; every random source is seeded, so the same
arguments make the same file.

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --out music/bed.wav

Cues come from the script lines: shot k starts at the first word of line k (minus 0.08 s). The offsets below are
seconds after the shot start and match the strokes the scene draws (see CUES). Change CUES with the scene.
"""
import argparse, json, math, random, struct, wave

RATE = 44100
TAU = 2 * math.pi
# D pentatonic (guqin open strings C D F G A c d, moved up an octave or two so phones can play them)
PENT = [146.83, 164.81, 196.0, 220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33]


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
            if 0 <= i < self.n:
                self.l[i] += s * gl
                self.r[i] += s * gr


def lp(x, a):
    y, out = 0.0, []
    for s in x:
        y += a * (s - y)
        out.append(y)
    return out


def hp(x, a):
    y, out = 0.0, []
    for s in x:
        y += a * (s - y)
        out.append(s - y)
    return out


def noise(n, seed):
    r = random.Random(seed)
    return [r.random() * 2 - 1 for _ in range(n)]


def pluck(f, dur=3.2, seed=1, bend=0.0, bright=1.0):
    """A guqin-like string: modal partials with fast-decaying upper ones, a short nail click, an optional slow slide."""
    r = random.Random(seed)
    n = int(dur * RATE)
    out = [0.0] * n
    parts = [(1, 1.0), (2, 0.55), (3, 0.34), (4, 0.2), (5, 0.12), (6, 0.07), (7, 0.04)]
    for k, a in parts:
        det = 1.0 + 0.0008 * k * k * (r.random() - 0.3)  # slight stiffness
        tau = dur * 0.42 / (1 + 0.75 * (k - 1))
        ph = r.random() * TAU
        amp = a * (bright if k > 1 else 1.0)
        for i in range(n):
            t = i / RATE
            slide = 1.0 + bend * (math.exp(-t * 1.6) - 1.0) * 0.0 - bend * min(1.0, t / 0.9) * 0.02
            att = 1.0 - math.exp(-t * 600)
            out[i] += amp * att * math.exp(-t / tau) * math.sin(TAU * f * k * det * slide * t + ph)
    # nail click
    nz = noise(int(0.012 * RATE), seed + 7)
    for i, s in enumerate(nz):
        out[i] += s * 0.22 * math.exp(-i / (RATE * 0.003))
    return out


def harmonic(f, dur=3.6, seed=1):
    """A harmonic (bell-like, pure): fast attack, long glassy decay."""
    r = random.Random(seed)
    n = int(dur * RATE)
    out = [0.0] * n
    for k, a, tau in ((1, 1.0, 1.4), (2, 0.18, 0.7), (3, 0.06, 0.4)):
        ph = r.random() * TAU
        for i in range(n):
            t = i / RATE
            out[i] += a * (1 - math.exp(-t * 900)) * math.exp(-t / tau) * math.sin(TAU * f * k * t + ph)
    return out


def drone(dur, seed=3):
    n = int(dur * RATE)
    out = [0.0] * n
    r = random.Random(seed)
    for f, g in ((73.42, 0.5), (110.0, 0.32), (146.83, 0.16), (220.0, 0.06)):
        ph = r.random() * TAU
        ph2 = r.random() * TAU
        for i in range(n):
            t = i / RATE
            br = 0.7 + 0.3 * math.sin(t * 0.33 + f)
            out[i] += g * br * (math.sin(TAU * f * t + ph) + 0.6 * math.sin(TAU * f * 1.0028 * t + ph2))
    return out


def brush(dur, seed=5, gain=1.0, dry=0.4):
    """A brush on paper: band-limited noise, a soft rise and fall, grain that thins as the brush dries."""
    n = int(dur * RATE)
    x = noise(n, seed)
    a = lp(x, 0.34)
    a = hp(a, 0.05)
    out = []
    for i, s in enumerate(a):
        t = i / n
        env = math.sin(math.pi * min(1.0, t * 1.1)) ** 0.8
        grain = 1.0 - dry * t * (0.5 + 0.5 * math.sin(i / RATE * 90 + seed))
        out.append(s * env * grain * 2.4 * gain)
    return out


def dab(seed=9, gain=1.0):
    """A short dab of the tip: a tiny soft tick."""
    n = int(0.07 * RATE)
    x = lp(noise(n, seed), 0.28)
    return [s * math.exp(-i / (RATE * 0.02)) * min(1.0, i / 60.0) * 3.2 * gain for i, s in enumerate(x)]


def rustle(dur, seed=11, gain=1.0):
    n = int(dur * RATE)
    x = hp(lp(noise(n, seed), 0.5), 0.12)
    r = random.Random(seed)
    env = [0.0] * n
    t = 0.0
    while t < dur:
        i0 = int(t * RATE)
        ln = int((0.01 + 0.03 * r.random()) * RATE)
        a = 0.3 + 0.7 * r.random()
        for k in range(ln):
            if i0 + k < n:
                env[i0 + k] += a * (1 - k / ln)
        t += 0.02 + 0.06 * r.random()
    return [s * e * gain * 1.6 for s, e in zip(x, env)]


def thump(f=96.0, dur=1.6):
    """The seal pressed down: a soft wooden knock with a low body."""
    out = []
    nz = lp(noise(int(dur * RATE), 21), 0.18)
    for i in range(int(dur * RATE)):
        t = i / RATE
        env = math.exp(-t * 4.2) * min(1.0, t * 900)
        out.append((math.sin(TAU * (f + 30 * math.exp(-t * 18)) * t) * 1.0 + 0.4 * math.sin(TAU * f * 2.0 * t) * math.exp(-t * 6) + nz[i] * 1.2 * math.exp(-t * 30)) * env)
    return out


def reverb(l, r_, wet=0.34):
    combs = [(1687, 0.80), (1931, 0.78), (2213, 0.76), (2477, 0.75), (3109, 0.73), (3511, 0.71)]
    outL, outR = [0.0] * len(l), [0.0] * len(r_)
    for src, dst, off in ((l, outL, 0), (r_, outR, 37)):
        for d, g in combs:
            d += off
            buf = [0.0] * d
            idx = 0
            for i, s in enumerate(src):
                y = buf[idx]
                buf[idx] = s + y * g
                dst[i] += y * 0.16
                idx = (idx + 1) % d
    return [a * (1 - wet) + b * wet for a, b in zip(l, outL)], [a * (1 - wet) + b * wet for a, b in zip(r_, outR)]


# seconds after each shot starts: ("brush", t, dur, gain, dry) | ("dabs", t0, t1, count) | ("rustle", t, dur) | ("tier", t) | ("seal", t) | ("hp", t, midi index)
CUES = {
    0: [("brush", 0.0, 1.0, 1.0, 0.7), ("brush", 0.9, 0.7, 0.8, 0.7), ("brush", 0.7, 2.3, 0.35, 0.8), ("dabs", 1.0, 4.4, 16), ("brush", 1.6, 1.0, 0.5, 0.5), ("brush", 2.0, 1.0, 0.5, 0.5), ("rustle", 2.2, 1.8)],
    1: [("brush", 0.15, 1.2, 0.7, 0.3), ("brush", 0.9, 0.8, 0.5, 0.3), ("brush", 1.0, 1.1, 0.7, 0.5), ("brush", 1.15, 1.1, 0.4, 0.2), ("brush", 1.35, 0.9, 0.55, 0.5), ("brush", 2.15, 0.9, 0.55, 0.5), ("brush", 2.95, 0.9, 0.55, 0.5), ("brush", 3.75, 0.9, 0.55, 0.5), ("dabs", 2.2, 5.0, 8)],
    2: [("brush", 0.1, 1.3, 1.0, 0.6), ("dabs", 1.0, 3.9, 20), ("rustle", 2.55, 0.9), ("brush", 4.45, 0.7, 0.8, 0.3), ("brush", 4.8, 0.5, 0.7, 0.3), ("brush", 5.0, 0.5, 0.7, 0.3)],
    3: [("tier", 0.25 + 0.3 * i) for i in range(9)] + [("brush", 0.05, 0.6, 0.5, 0.3), ("dabs", 1.8, 3.9, 8)],
    4: [("brush", 0.2, 3.4, 0.55, 0.8), ("dabs", 1.0, 4.2, 14), ("rustle", 0.3, 4.0)],
    5: [("brush", 0.2, 0.7, 0.8, 0.2), ("brush", 0.9, 1.1, 0.9, 0.3), ("brush", 3.65, 1.5, 0.9, 0.5), ("brush", 3.9, 1.0, 0.45, 0.2), ("brush", 4.9, 0.9, 0.45, 0.2), ("brush", 5.9, 0.45, 0.8, 0.3), ("dabs", 1.0, 3.0, 8)],
    6: [("brush", 0.15, 1.4, 0.9, 0.5), ("brush", 1.0, 1.4, 0.9, 0.5), ("brush", 0.9, 1.2, 0.4, 0.2), ("brush", 1.4, 1.2, 0.4, 0.2), ("brush", 1.9, 1.1, 0.4, 0.2), ("dabs", 0.3, 2.2, 10), ("seal", 2.3)],
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing", help="the scene vfrey/timing.json")
    ap.add_argument("--duration", type=float, help="length in seconds when there is no timing file")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    tm = json.load(open(a.timing)) if a.timing else {"durationSec": a.duration or 30.0, "words": [{"line": i, "start": i * (a.duration or 30.0) / 8, "end": (i + 1) * (a.duration or 30.0) / 8, "text": ""} for i in range(8)]}
    dur = tm["durationSec"]
    starts = {}
    for w in tm["words"]:
        starts.setdefault(w["line"], w["start"])
    shot0 = [0.0] + [max(1.0, starts[k] - 0.08) for k in sorted(starts) if k > 0]
    mix = Mix(dur + 2.0)
    n = mix.n
    rnd = random.Random(17)
    # drone: breathes under everything
    d = drone(dur + 2.0)
    for i in range(n):
        t = i / RATE
        env = min(1.0, t / 2.5) * min(1.0, (n - i) / (RATE * 2.5))
        mix.l[i] += d[i] * 0.13 * env
        mix.r[i] += d[(i + 900) % n] * 0.13 * env
    # sparse pentatonic plucks, one phrase per shot, walking up and down the scale
    pat = [4, 6, 5, 3, 4, 7, 5, 2, 4, 6, 8, 5, 3, 4]
    pi = 0
    for k, t0 in enumerate(shot0):
        t1 = shot0[k + 1] if k + 1 < len(shot0) else dur
        t = t0 + 0.25 + rnd.random() * 0.25
        while t < t1 - 0.6:
            f = PENT[pat[pi % len(pat)]]
            pi += 1
            mix.add(t, pluck(f, 3.4, seed=int(t * 100), bend=rnd.random()), 0.5 * (0.7 + 0.4 * rnd.random()), pan=rnd.uniform(-0.45, 0.45))
            t += 0.9 + rnd.random() * 0.6
        # a harmonic at the head of each shot: a bell of the new picture
        mix.add(t0 + 0.04, harmonic(PENT[(k * 2 + 5) % len(PENT)] * 2, 3.6, seed=k), 0.2, pan=0.3 * (1 if k % 2 else -1))
    # picture cues
    for k, cues in CUES.items():
        if k >= len(shot0):
            continue
        t0 = shot0[k]
        for c in cues:
            kind = c[0]
            if kind == "brush":
                _, t, dd, g, dry = c
                mix.add(t0 + t, brush(dd, seed=int(t * 977 + k), gain=g, dry=dry), 0.11, pan=rnd.uniform(-0.5, 0.5))
            elif kind == "dabs":
                _, ta, tb, cnt = c
                r2 = random.Random(int(ta * 31 + k * 7))
                for j in range(cnt):
                    mix.add(t0 + ta + r2.random() * (tb - ta), dab(seed=j + k * 50, gain=0.55 + 0.6 * r2.random()), 0.09, pan=r2.uniform(-0.7, 0.7))
            elif kind == "rustle":
                _, t, dd = c
                mix.add(t0 + t, rustle(dd, seed=int(t * 211 + k)), 0.05, pan=rnd.uniform(-0.4, 0.4))
            elif kind == "tier":
                _, t = c
                i = int(round((t - 0.25) / 0.3))
                mix.add(t0 + t, pluck(PENT[min(len(PENT) - 1, i + 1)], 2.8, seed=300 + i), 0.34, pan=-0.3 + 0.07 * i)
                mix.add(t0 + t, dab(seed=700 + i, gain=1.2), 0.12, pan=0.0)
            elif kind == "seal":
                _, t = c
                mix.add(t0 + t, thump(), 0.55, pan=0.0)
                # the final open chord rings out under the stamp
                for j, f in enumerate((PENT[0], PENT[2], PENT[4], PENT[7])):
                    mix.add(t0 + t + 0.06 + j * 0.07, pluck(f, 3.6, seed=900 + j), 0.19, pan=-0.3 + 0.2 * j)
    mix.l, mix.r = reverb(mix.l, mix.r)
    mix.l = [math.tanh(1.7 * x) for x in mix.l]; mix.r = [math.tanh(1.7 * x) for x in mix.r]
    pk = max(max(abs(x) for x in mix.l), max(abs(x) for x in mix.r)) or 1.0
    sc = 0.8 / pk
    with wave.open(a.out, "w") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(RATE)
        buf = bytearray()
        for i in range(int((dur + 0.5) * RATE)):
            buf += struct.pack("<hh", int(max(-1, min(1, mix.l[i] * sc)) * 32000), int(max(-1, min(1, mix.r[i] * sc)) * 32000))
        w.writeframes(bytes(buf))
    print("wrote", a.out, round(dur, 1), "s; shots at", [round(x, 2) for x in shot0])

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
