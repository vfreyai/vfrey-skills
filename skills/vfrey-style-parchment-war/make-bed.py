#!/usr/bin/env python3
"""Light epic war bed for the Parchment War style: low taiko drums, a slow minor string pad, a horn, wax thuds, a sword clang, fire crackle.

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



def hp(x, fc): return highpass(x, fc)


def taiko(dur=0.9, f0=70, f1=44, gain=1.0):
    n = int(dur * SR); ph, out = 0.0, []
    rnd = random.Random(int(f0))
    for i in range(n):
        t = i / SR
        ph += 2 * math.pi * (f1 + (f0 - f1) * math.exp(-t * 18)) / SR
        out.append((math.sin(ph) * math.exp(-t * 4.6) + (rnd.uniform(-1, 1) * math.exp(-t * 60)) * 0.35) * min(1, i / 30) * gain)
    return out


def waxthud():
    n = int(0.7 * SR); ph, out = 0.0, []
    rnd = random.Random(3)
    for i in range(n):
        t = i / SR
        ph += 2 * math.pi * (46 + 90 * math.exp(-t * 20)) / SR
        out.append((math.sin(ph) * math.exp(-t * 6.0) + rnd.uniform(-1, 1) * math.exp(-t * 90) * 0.5) * min(1, i / 20) * 0.95)
    return out


def rustle(dur=0.35):
    n = int(dur * SR); rnd = random.Random(21)
    raw = [rnd.uniform(-1, 1) for _ in range(n)]
    f = highpass(lowpass(raw, 5200), 1500)
    return [v * (0.5 + 0.5 * math.sin(i / SR * 70)) * math.sin(math.pi * i / n) ** 0.8 * 0.7 for i, v in enumerate(f)]


def clang(freq=1180, dur=1.6):
    n = int(dur * SR); w = 2 * math.pi * freq / SR; rnd = random.Random(8)
    return [math.exp(-i / SR * 3.2) * (math.sin(w * i) * 0.5 + 0.4 * math.sin(2.43 * w * i + 0.4) + 0.3 * math.sin(3.97 * w * i + 1.1) + 0.25 * math.sin(5.8 * w * i) + rnd.uniform(-1, 1) * math.exp(-i / SR * 40) * 0.8) * min(1, i / 12) * 0.55 for i in range(n)]


def horn(midi, dur=2.2):
    n = int(dur * SR); f = hz(midi); ph = 0.0; out = []
    lp = 0.0
    for i in range(n):
        t = i / SR
        vib = 1 + 0.004 * math.sin(2 * math.pi * 5.1 * t) * min(1, t / 0.6)
        ph += 2 * math.pi * f * vib / SR
        s = (math.sin(ph) + 0.5 * math.sin(2 * ph) + 0.33 * math.sin(3 * ph) + 0.22 * math.sin(4 * ph) + 0.12 * math.sin(5 * ph))
        bright = 0.35 + 0.65 * min(1, t / 0.35)
        a = 1 - math.exp(-2 * math.pi * (500 + 1800 * bright) / SR)
        lp += a * (s - lp)
        env = min(1, t / 0.12) * math.exp(-max(0, t - 0.5) * 1.25)
        out.append(lp * env * 0.5)
    return out


def whoosh2(dur=0.9):
    n = int(dur * SR); rnd = random.Random(15); y = 0.0; out = []
    for i in range(n):
        u = i / n
        a = 1 - math.exp(-2 * math.pi * (200 + 2400 * math.sin(math.pi * u) ** 1.5) / SR)
        y += a * (rnd.uniform(-1, 1) - y)
        out.append(y * math.sin(math.pi * u) ** 1.2 * 1.0)
    return out


def crackle(mix, t0, dur, rnd, gain=1.0):
    n = int(dur * SR); out = [0.0] * n
    k = 0
    while k < n:
        k += int(rnd.uniform(0.01, 0.07) * SR)
        ln = int(rnd.uniform(0.002, 0.012) * SR); a = rnd.uniform(0.3, 1.0)
        for j in range(ln):
            if k + j < n: out[k + j] += rnd.uniform(-1, 1) * a * (1 - j / ln)
    f = highpass(out, 900)
    env = [math.sin(math.pi * min(1, i / (0.4 * SR))) if i < 0.4 * SR else (1 if i < n - 0.5 * SR else max(0, (n - i) / (0.5 * SR))) for i in range(n)]
    mix.add(t0, [v * e * 0.9 for v, e in zip(f, env)], 0.11 * gain, 0.0)


def sting(freq=520, dur=0.5):
    n = int(dur * SR); ph = 0.0; out = []
    for i in range(n):
        u = i / n
        ph += 2 * math.pi * (freq * (1 + 0.9 * u)) / SR
        out.append((math.sin(ph) + 0.4 * math.sin(2 * ph)) * (1 - u) ** 1.4 * min(1, i / 200) * 0.5)
    return out


def strings(mix, total, rnd):
    # a slow D minor pad (D2 A2 D3 F3 A3), bowed saws gently filtered, a swell every 6 s, a lift to Bb for the middle third
    chords = [(38, 45, 50, 53, 57), (34, 41, 46, 50, 53), (36, 43, 48, 52, 55), (38, 45, 50, 53, 57)]
    n = int(total * SR)
    for vi in range(5):
        for pan in (-0.4, 0.4):
            det = 1 + 0.0021 * (1 if pan > 0 else -1)
            ph, lp, out = rnd.random() * 6.28, 0.0, []
            for i in range(n):
                t = i / SR
                seg = min(3, int(4 * t / total))
                midi = chords[seg][vi]
                f = hz(midi) * det
                ph += 2 * math.pi * f / SR
                s = (ph / (2 * math.pi)) % 1.0 * 2 - 1
                a = 1 - math.exp(-2 * math.pi * (420 + 380 * (0.5 + 0.5 * math.sin(2 * math.pi * t / 6.0 + vi))) / SR)
                lp += a * (s - lp)
                swell = 0.6 + 0.4 * math.sin(2 * math.pi * t / 6.0 + vi * 0.5)
                out.append(lp * swell * min(1, t / 2.0) * min(1, (total - t) / 2.0))
            mix.add(0, out, 0.07 * (1.0 if vi < 3 else 0.7), pan)


def drums(mix, total, rnd, hot):
    # a slow taiko heartbeat (one stroke every 1.4 s), double strokes and a roll in the loud stretch
    t, k = 1.0, 0
    while t < total - 2:
        loud = any(a <= t <= b for a, b in hot)
        mix.add(t, taiko(0.9, 66, 42), 0.22 if loud else 0.12, -0.05)
        if loud:
            mix.add(t + 0.35, taiko(0.6, 80, 50), 0.12, 0.05)
            mix.add(t + 0.7, taiko(0.6, 72, 46), 0.15, -0.05)
        t += 1.4
        k += 1


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.083, 0.30), (0.127, 0.26), (0.199, 0.2), (0.293, 0.15), (0.43, 0.1)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.5



def accent(mix, c, t, rnd):
    kind, gain = c["type"], float(c.get("gain", 1))
    if kind == "wax":
        mix.add(t, waxthud(), 0.62 * gain, 0.0)
    elif kind == "rustle":
        mix.add(t, rustle(), 0.16 * gain, rnd.uniform(-0.4, 0.4))
    elif kind == "clang":
        mix.add(t, clang(), 0.2 * gain, 0.0); mix.add(t, taiko(0.8, 90, 50), 0.3 * gain, 0.0)
    elif kind == "horn":
        mix.add(t, horn(int(c.get("midi", 50)), 2.4), 0.2 * gain, -0.1); mix.add(t, horn(int(c.get("midi", 50)) + 7, 2.4), 0.12 * gain, 0.1)
    elif kind == "whoosh":
        mix.add(t, whoosh2(float(c.get("dur", 0.9))), 0.16 * gain, rnd.uniform(-0.3, 0.3))
    elif kind == "sting":
        mix.add(t, sting(float(c.get("freq", 520))), 0.14 * gain, 0.2)
    elif kind == "roll":
        for j in range(int(c.get("n", 9))):
            mix.add(t + j * 0.07, taiko(0.4, 76, 52), (0.1 + 0.015 * j) * gain, 0.0)
    elif kind == "crackle":
        crackle(mix, t, float(c.get("dur", 3)), rnd, gain)
    elif kind == "chord":
        for midi, g in ((38, 1.0), (45, 0.8), (50, 0.7), (53, 0.5), (57, 0.45), (62, 0.3)):
            n = int(5.0 * SR); f = hz(midi)
            mix.add(t, [math.sin(2 * math.pi * f * i / SR) * math.exp(-i / SR * 0.7) * min(1, i / 1500) * 0.2 * g for i in range(n)], gain, rnd.uniform(-0.3, 0.3))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing")
    ap.add_argument("--cues")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    timing = json.load(open(a.timing)) if a.timing else {}
    total = a.duration or (float(timing.get("durationSec", 40)) + 0.5)
    rnd = random.Random(7)
    mix = Mix(total)
    cues = json.load(open(a.cues)) if a.cues else []
    hot = [(c["t"], c["t"] + float(c.get("dur", 4))) for c in cues if c["type"] == "hot"]
    strings(mix, total, rnd)
    drums(mix, total, rnd, hot)
    for c in cues:
        if c["type"] != "hot":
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
