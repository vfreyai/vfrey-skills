#!/usr/bin/env python3
"""Sound bed for the torch-lit cave wall style: a low drone, cave air, water drips, torch crackle, a rockfall, a headlamp click.
Standard library only; every random source is seeded, so the same arguments make the same file.

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --out music/bed.wav [--lines 6] [--fall-line 5] [--lamp-line 6]

Cues come from the script lines: the torch dies in line --fall-line (0-based, default 5), the headlamp clicks on in
--lamp-line (default 6). The gallop thumps run in line 3 (--run-line).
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


def drone(dur, seed=1):
    n = int(dur * RATE)
    out = [0.0] * n
    r = random.Random(seed)
    for m, g in ((38, 0.5), (45, 0.32), (50, 0.18), (57, 0.1)):
        f = hz(m)
        ph, ph2 = r.random() * 6.28, r.random() * 6.28
        det = 1.0 + 0.0021 * (m % 5 + 1)
        for i in range(n):
            t = i / RATE
            sw = 0.75 + 0.25 * math.sin(t * 0.21 + m)
            out[i] += g * sw * (math.sin(6.2832 * f * t + ph) + 0.7 * math.sin(6.2832 * f * det * t + ph2))
    return out


def air(dur, seed=2):
    n = int(dur * RATE)
    x = lp(noise(n, seed), 0.02)
    x = lp(x, 0.03)
    return [s * (0.6 + 0.4 * math.sin(i / RATE * 0.37 + 1.0)) * 6.0 for i, s in enumerate(x)]


def drip(seed, f=1700.0, dur=0.9):
    r = random.Random(seed)
    f *= 0.8 + 0.5 * r.random()
    out = []
    for i in range(int(dur * RATE)):
        t = i / RATE
        env = math.exp(-t * 9.0) * min(1.0, t * 800)
        out.append(math.sin(6.2832 * (f + 500 * math.exp(-t * 30)) * t) * env + 0.3 * math.sin(6.2832 * f * 2.7 * t) * math.exp(-t * 16))
    return out


def crackle(dur, seed=3, density=14.0):
    n = int(dur * RATE)
    out = [0.0] * n
    r = random.Random(seed)
    t = r.random() / density
    while t < dur:
        i0 = int(t * RATE)
        ln = int((0.001 + 0.004 * r.random()) * RATE)
        amp = (0.1 + 0.9 * r.random() ** 2)
        for k in range(ln):
            if i0 + k < n:
                out[i0 + k] += (r.random() * 2 - 1) * amp * (1 - k / ln)
        t += r.expovariate(density)
    return hp(out, 0.2)


def whoosh(dur, seed=4):
    n = int(dur * RATE)
    x = lp(noise(n, seed), 0.08)
    return [s * (0.55 + 0.45 * math.sin(i / RATE * 5.3 + math.sin(i / RATE * 1.1) * 2)) * 3.0 for i, s in enumerate(x)]


def boom(dur=2.4, f=42.0, seed=5):
    r = random.Random(seed)
    out = []
    nz = lp(noise(int(dur * RATE), seed), 0.05)
    for i in range(int(dur * RATE)):
        t = i / RATE
        env = math.exp(-t * 2.2) * min(1.0, t * 400)
        out.append((math.sin(6.2832 * (f + 30 * math.exp(-t * 5)) * t) * 1.0 + nz[i] * 5.0 * math.exp(-t * 3.0)) * env)
    return out


def gravel(dur=1.6, seed=6):
    n = int(dur * RATE)
    r = random.Random(seed)
    out = [0.0] * n
    for _ in range(int(dur * 120)):
        i0 = int(r.random() ** 1.6 * n * 0.9)
        ln = int((0.002 + 0.01 * r.random()) * RATE)
        a = r.random()
        for k in range(ln):
            if i0 + k < n:
                out[i0 + k] += (r.random() * 2 - 1) * a * (1 - k / ln) * math.exp(-i0 / RATE * 1.6)
    return lp(out, 0.5)


def thump(f=70.0, dur=0.28):
    return [math.sin(6.2832 * f * (1 - 0.3 * (i / RATE)) * i / RATE) * math.exp(-i / RATE * 16) * min(1.0, i / 90.0) for i in range(int(dur * RATE))]


def click(dur=0.05):
    return [(math.sin(6.2832 * 2600 * i / RATE) * 0.6 + (random.Random(i).random() - 0.5) * 0.4) * math.exp(-i / RATE * 90) for i in range(int(dur * RATE))]


def pad(dur, midis, seed=7):
    n = int(dur * RATE)
    out = [0.0] * n
    r = random.Random(seed)
    for m in midis:
        f = hz(m)
        for det in (0.997, 1.0, 1.003):
            ph = r.random() * 6.28
            for i in range(0, n):
                t = i / RATE
                out[i] += math.sin(6.2832 * f * det * t + ph) * (0.7 + 0.3 * math.sin(t * 0.4 + m)) * 0.12
    return [s * min(1.0, i / (RATE * 1.5)) * min(1.0, (n - i) / (RATE * 1.5)) for i, s in enumerate(out)]


def reverb(l, r_, wet=0.28):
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


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing", help="the scene vfrey/timing.json")
    ap.add_argument("--duration", type=float, help="length in seconds when there is no timing file")
    ap.add_argument("--out", required=True)
    ap.add_argument("--fall-line", type=int, default=5)
    ap.add_argument("--lamp-line", type=int, default=6)
    ap.add_argument("--run-line", type=int, default=3)
    a = ap.parse_args()
    tm = json.load(open(a.timing)) if a.timing else {"durationSec": a.duration or 30.0, "words": [{"line": i, "start": i * (a.duration or 30.0) / 8, "end": (i + 1) * (a.duration or 30.0) / 8, "text": ""} for i in range(8)]}
    dur = tm["durationSec"]
    starts = {}
    ends = {}
    for w in tm["words"]:
        starts.setdefault(w["line"], w["start"])
        ends[w["line"]] = w["end"]
    nl = len(starts)
    t_fall = min(starts[a.fall_line] + 0.5, dur - 1.5)
    t_out = min(starts[a.fall_line] + 3.0, dur - 0.8)
    t_lamp = min(starts[a.lamp_line] + 0.15, dur - 0.5)
    mix = Mix(dur + 1.0)
    n = mix.n
    d = drone(dur + 1.0)
    pk = [min(1.0, i / (RATE * 2.0)) * min(1.0, (n - i) / (RATE * 2.0)) for i in range(n)]
    # the drone darkens as the torch dies and thins when the lamp comes on
    for i in range(n):
        t = i / RATE
        g = 0.05 * (1 + 0.5 * (1 if t > t_out else 0) * 0.0)
        mix.l[i] += d[i] * g * pk[i]
        mix.r[i] += d[i] * g * pk[i] * 0.97
    ai = air(dur + 1.0)
    for i in range(n):
        mix.l[i] += ai[i] * 0.05
        mix.r[i] += ai[(i + 4000) % n] * 0.05
    # torch: crackle and whoosh from the start until it dies
    t_end = t_out + 0.4
    cr = crackle(t_end, density=16)
    wh = whoosh(t_end)
    for i in range(len(cr)):
        t = i / RATE
        env = min(1.0, t / 0.3) * (1 - min(1.0, max(0.0, (t - t_fall) / (t_out - t_fall))))
        mix.l[i] += (cr[i] * 0.55 + wh[i] * 0.025) * env
        mix.r[i] += (cr[(i + 700) % len(cr)] * 0.55 + wh[(i + 300) % len(wh)] * 0.025) * env
    # drips in the quiet
    r = random.Random(11)
    t = 1.3
    while t < dur - 1:
        if not (t_fall - 0.2 < t < t_lamp - 0.2):
            mix.add(t, drip(int(t * 100)), 0.09 * (0.5 + r.random()), pan=r.uniform(-0.8, 0.8))
        t += 1.4 + r.random() * 2.6
    # the bison runs: a soft gallop of thumps in the line the torch moves
    s3, e3 = starts[a.run_line], ends[a.run_line]
    t = s3 + 0.4
    k = 0
    while t < e3 - 0.2:
        for off in (0.0, 0.17, 0.34):
            mix.add(t + off, thump(64 + 10 * (off > 0.1)), 0.075 * (1.0 if off == 0 else 0.7), pan=-0.1)
        t += 0.78
        k += 1
    # rockfall
    for j, dt in enumerate((0.18, 0.46, 0.72, 0.98, 1.32)):
        mix.add(t_fall + dt, boom(1.8 if j != 3 else 2.8, 38 + 6 * j, 30 + j), 0.45 if j != 3 else 0.8, pan=random.Random(j).uniform(-0.5, 0.5))
        mix.add(t_fall + dt, gravel(1.4, 40 + j), 0.5, pan=random.Random(j + 9).uniform(-0.8, 0.8))
    mix.add(t_fall - 0.05, gravel(2.4, 77), 0.3)
    # the lamp clicks on, then a thin pad
    mix.add(t_lamp, click(), 0.7)
    pd = pad(dur - t_lamp + 0.5, (50, 57, 62, 65))
    mix.add(t_lamp + 0.2, pd, 0.5)
    mix.l, mix.r = reverb(mix.l, mix.r)
    # normalise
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
    print("wrote", a.out, round(dur, 1), "s; torch dies", round(t_fall, 1), "lamp", round(t_lamp, 1))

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
