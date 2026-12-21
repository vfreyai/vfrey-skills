#!/usr/bin/env python3
"""Sound bed for the Carved Tide style (a folk woodblock print): a Vietnamese-flavoured pentatonic bed, pure python (standard library only).

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav
  python3 make-bed.py --duration 36 --out music/bed.wav          # bed only, before the first render

Voices: a low drone (D and A) with a slow breathing filter, a dan tranh (plucked zither: Karplus-Strong strings, pentatonic runs), a dan bau
(a sine with long pitch glides and vibrato), a bamboo flute (sine with breath noise), a mo (wood knock) on each cut, deep drum hits,
gongs, thunder and rain for the storm, a swell of sea under everything. cues.json is a list of accents:
  {"type":"moku","t":3.8}  {"type":"run","t":0.2,"dir":1}  {"type":"gong","t":0.1}  {"type":"chime","t":11.2,"midi":86}
  {"type":"bau","t":16.4,"midi":62,"to":67,"dur":3.5}  {"type":"flute","t":9,"notes":[[74,0.5],[77,0.5]]}  {"type":"drum","t":20.6}
  {"type":"thunder","t":21,"dur":2.2}  {"type":"rain","t":20.5,"dur":6}  {"type":"seal","t":33.5}  {"type":"whoosh","t":3.8,"dur":0.8}
Optional "gain". Same input, same file.
"""
import argparse, json, math, random, struct, wave

SR = 32000
PENTA = [0, 2, 4, 7, 9]  # D E F# A B (major pentatonic from D)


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


def pluck(midi, dur=2.2, bright=0.5, seed=1):
    """Karplus-Strong string: a dan tranh note."""
    f = hz(midi)
    N = max(2, int(SR / f))
    rnd = random.Random(seed * 131 + midi)
    buf = [rnd.uniform(-1, 1) for _ in range(N)]
    # soften the initial burst so the pluck is round, not hissy
    buf = lowpass(buf + buf, 1500 + 6000 * bright)[N:]
    n = int(dur * SR)
    out = []
    k = 0
    damp = 0.4965 + 0.0025 * (1 - bright)
    for i in range(n):
        j = k % N
        nxt = buf[(k + 1) % N]
        v = buf[j]
        buf[j] = (v + nxt) * damp * 1.003
        out.append(v)
        k += 1
    env = [min(1.0, i / 40) * max(0.0, 1 - i / n) ** 0.6 for i in range(n)]
    return [o * e for o, e in zip(out, env)]


def bau(midi, to=None, dur=3.0, vib=5.2):
    """Dan bau: a sine with a slow glide, a deep wobble and a soft attack, plus a touch of second harmonic."""
    n = int(dur * SR)
    out, ph = [], 0.0
    to = midi if to is None else to
    for i in range(n):
        t = i / SR
        u = t / dur
        g = midi + (to - midi) * (0.5 - 0.5 * math.cos(math.pi * min(1, max(0, (u - 0.25) / 0.5))))
        f = hz(g) * (1 + 0.012 * math.sin(2 * math.pi * vib * t) * min(1, t / 0.7))
        ph += 2 * math.pi * f / SR
        s = math.sin(ph) + 0.28 * math.sin(2 * ph) + 0.08 * math.sin(3 * ph)
        env = min(1, t / 0.18) * min(1, (dur - t) / 0.9)
        out.append(s * env * 0.5)
    return out


def flute(notes, base_dur=0.5):
    """Bamboo flute phrase: [[midi, beats], ...]; breath noise on the attack, vibrato late in each note."""
    out = []
    rnd = random.Random(9)
    for midi, beats in notes:
        dur = beats * base_dur
        n = int(dur * SR)
        f = hz(midi)
        ph = 0.0
        seg = []
        for i in range(n):
            t = i / SR
            vib = 1 + 0.006 * math.sin(2 * math.pi * 5.4 * t) * min(1, t / 0.25)
            ph += 2 * math.pi * f * vib / SR
            tone = math.sin(ph) + 0.18 * math.sin(2 * ph) + 0.05 * math.sin(3 * ph)
            br = rnd.uniform(-1, 1) * (0.1 + 0.25 * math.exp(-t * 14))
            env = min(1, t / 0.05) * min(1, (dur - t) / 0.1)
            seg.append((tone * 0.6 + br * 0.5) * env)
        out += seg
    return highpass(lowpass(out, 5200), 200)


def moku(freq=620):
    """A wooden mo knock."""
    n = int(0.28 * SR)
    out = []
    rnd = random.Random(int(freq))
    for i in range(n):
        t = i / SR
        out.append((math.sin(2 * math.pi * freq * t) * 0.7 + math.sin(2 * math.pi * freq * 1.9 * t) * 0.3 + rnd.uniform(-1, 1) * math.exp(-t * 200) * 0.6) * math.exp(-t * 26) * min(1, i / 12))
    return out


def drum(dur=1.1, f0=88, f1=48, gain=1.0):
    n = int(dur * SR)
    ph, out = 0.0, []
    rnd = random.Random(int(f0))
    for i in range(n):
        t = i / SR
        ph += 2 * math.pi * (f1 + (f0 - f1) * math.exp(-t * 16)) / SR
        out.append((math.sin(ph) * math.exp(-t * 4.0) + rnd.uniform(-1, 1) * math.exp(-t * 55) * 0.4) * min(1, i / 30) * gain)
    return out


def gong(freq=196, dur=4.0):
    n = int(dur * SR)
    out = []
    parts = [(1.0, 1.0), (1.51, 0.5), (2.03, 0.45), (2.76, 0.3), (4.1, 0.15)]
    for i in range(n):
        t = i / SR
        s = 0.0
        for k, (m, a) in enumerate(parts):
            s += math.sin(2 * math.pi * freq * m * t + math.sin(2 * math.pi * 3.1 * t) * 0.4 * (k + 1) / 5) * a * math.exp(-t * (0.9 + 0.7 * k))
        out.append(s * min(1, i / 60) * 0.35)
    return out


def thunder(dur=2.4):
    n = int(dur * SR)
    rnd = random.Random(31)
    raw = [rnd.uniform(-1, 1) for _ in range(n)]
    f = lowpass(raw, 160)
    out = []
    for i, v in enumerate(f):
        t = i / SR
        env = (min(1, t / 0.08) * math.exp(-t * 1.3)) * (0.6 + 0.4 * abs(math.sin(2 * math.pi * 2.1 * t)))
        out.append(v * env * 5.0)
    return out


def rain(mix, t0, dur, rnd, gain=1.0):
    n = int(dur * SR)
    raw = [rnd.uniform(-1, 1) for _ in range(n)]
    f = highpass(lowpass(raw, 7000), 1800)
    env = [min(1, i / (0.6 * SR)) * min(1, (n - i) / (0.8 * SR)) for i in range(n)]
    mix.add(t0, [v * e for v, e in zip(f, env)], 0.16 * gain, 0.0)


def whoosh(dur=0.8):
    n = int(dur * SR)
    rnd = random.Random(15)
    y, out = 0.0, []
    for i in range(n):
        u = i / n
        a = 1 - math.exp(-2 * math.pi * (300 + 2600 * math.sin(math.pi * u) ** 1.5) / SR)
        y += a * (rnd.uniform(-1, 1) - y)
        out.append(y * math.sin(math.pi * u) ** 1.2)
    return out


def drone(mix, total, rnd):
    """A low D and A drone with a slowly breathing filter, plus a high airy fifth."""
    n = int(total * SR)
    for midi, g, pan in ((38, 1.0, -0.15), (45, 0.7, 0.15), (50, 0.35, 0.0), (57, 0.18, 0.3)):
        for det in (1.0, 1.0035):
            ph, lp, out = rnd.random() * 6.28, 0.0, []
            for i in range(n):
                t = i / SR
                ph += 2 * math.pi * hz(midi) * det / SR
                s = ((ph / (2 * math.pi)) % 1.0) * 2 - 1
                a = 1 - math.exp(-2 * math.pi * (260 + 220 * (0.5 + 0.5 * math.sin(2 * math.pi * t / 9.0 + midi))) / SR)
                lp += a * (s - lp)
                out.append(lp * (0.6 + 0.4 * math.sin(2 * math.pi * t / 7.0 + midi * 0.3)) * min(1, t / 2.5) * min(1, (total - t) / 2.5))
            mix.add(0, out, 0.075 * g, pan)


def sea(mix, total, rnd, loud):
    """Waves: filtered noise with a slow swell; louder in the storm stretch."""
    n = int(total * SR)
    raw = [rnd.uniform(-1, 1) for _ in range(n)]
    f = lowpass(raw, 700)
    f = [v - w * 0.5 for v, w in zip(f, lowpass(f, 90))]
    out = []
    for i, v in enumerate(f):
        t = i / SR
        sw = 0.5 + 0.5 * math.sin(2 * math.pi * t / 5.3 + 1.0)
        l = 1.0
        for a, b in loud:
            if a <= t <= b:
                l = 2.2
        out.append(v * (0.12 + 0.5 * sw) * l * min(1, t / 1.5) * min(1, (total - t) / 1.5))
    mix.add(0, out, 0.30, 0.0)


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.071, 0.30), (0.113, 0.24), (0.181, 0.18), (0.263, 0.13)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.5


def accent(mix, c, t, rnd):
    kind, gain = c["type"], float(c.get("gain", 1))
    if kind == "moku":
        mix.add(t, moku(float(c.get("freq", 620))), 0.5 * gain, rnd.uniform(-0.2, 0.2))
    elif kind == "run":
        d = int(c.get("dir", 1))
        base = int(c.get("midi", 62))
        steps = [base + 12 * (k // 5) + PENTA[k % 5] for k in range(8)]
        if d < 0:
            steps = steps[::-1]
        for j, m in enumerate(steps):
            mix.add(t + j * 0.085, pluck(m, 2.0, 0.55, j + 1), 0.30 * gain, -0.45 + j * 0.12)
    elif kind == "chime":
        mix.add(t, pluck(int(c.get("midi", 86)), 2.4, 0.9, 5), 0.22 * gain, rnd.uniform(-0.3, 0.3))
        mix.add(t + 0.11, pluck(int(c.get("midi", 86)) + 7, 2.0, 0.9, 6), 0.14 * gain, rnd.uniform(-0.3, 0.3))
    elif kind == "bau":
        mix.add(t, bau(int(c.get("midi", 62)), c.get("to"), float(c.get("dur", 3.0))), 0.34 * gain, 0.0)
    elif kind == "flute":
        mix.add(t, flute([tuple(x) for x in c["notes"]], float(c.get("beat", 0.5))), 0.26 * gain, 0.25)
    elif kind == "drum":
        mix.add(t, drum(1.1, float(c.get("f0", 88)), 48), 0.5 * gain, 0.0)
    elif kind == "seal":
        mix.add(t, drum(0.8, 120, 52), 0.55 * gain, 0.0)
        mix.add(t, moku(430), 0.35 * gain, 0.0)
    elif kind == "gong":
        mix.add(t, gong(float(c.get("freq", 196)), float(c.get("dur", 4.0))), 0.45 * gain, 0.0)
    elif kind == "thunder":
        mix.add(t, thunder(float(c.get("dur", 2.4))), 0.34 * gain, rnd.uniform(-0.3, 0.3))
    elif kind == "rain":
        rain(mix, t, float(c.get("dur", 5)), rnd, gain)
    elif kind == "whoosh":
        mix.add(t, whoosh(float(c.get("dur", 0.8))), 0.15 * gain, rnd.uniform(-0.3, 0.3))
    elif kind == "chord":
        for midi, g in ((50, 1.0), (57, 0.8), (62, 0.6), (66, 0.45), (69, 0.35)):
            mix.add(t, pluck(midi, 4.0, 0.6, midi), 0.2 * g * gain, rnd.uniform(-0.4, 0.4))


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
    cues = json.load(open(a.cues)) if a.cues else []
    loud = [(c["t"], c["t"] + float(c.get("dur", 4))) for c in cues if c["type"] == "rain"]
    drone(mix, total, rnd)
    sea(mix, total, rnd, loud)
    for c in cues:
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
