#!/usr/bin/env python3
"""Sunny marimba bed and block sounds for the Block Fable style. Pure python (standard library only). Same input, same file.

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav

cues.json is a list, one entry per picture event (the scene writes it from the same bake it draws with):
  {"type": "chime", "t": 2.1}                 a keyword turns gold: a quick high glockenspiel twinkle
  {"type": "thud",  "t": 2.6, "size": 1}      a gold block lands: a low thump, a metal clink and a spray of coin tinkles (size scales the weight)
  {"type": "boom",  "t": 28.1}               the giant cube lands: a deep boom, a rumble and a dust wash
  {"type": "coin",  "t": 0.4}                a coin clinks
  {"type": "rumble","t": 8.3, "dur": 3}      a vehicle: low engine hum (bus, trucks)
  {"type": "hiss",  "t": 10.7}               brakes
  {"type": "fire",  "t": 16, "dur": 6}       an oven: soft crackle
  {"type": "water", "t": 13, "dur": 2}       a pour: bubbling
Optional "gain" (default 1). The bed: a plucked marimba and a soft bass on a C, G, Am, F loop at 100 bpm, a shaker, a thin pad, a few birds.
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


def marimba(f, dur=0.9):
    n = int(dur * SR)
    w = 2 * math.pi * f / SR
    return [(math.sin(w * i) * math.exp(-i / SR / 0.22) + 0.35 * math.sin(4 * w * i) * math.exp(-i / SR / 0.06) + 0.1 * math.sin(9.2 * w * i) * math.exp(-i / SR / 0.025)) * min(1, i / 40) for i in range(n)]


def bass(f, dur=0.7):
    n = int(dur * SR)
    w = 2 * math.pi * f / SR
    return [(math.sin(w * i) + 0.3 * math.sin(2 * w * i)) * math.exp(-i / SR / 0.3) * min(1, i / 60) for i in range(n)]


def glock(f, dur=1.4):
    n = int(dur * SR)
    w = 2 * math.pi * f / SR
    return [(math.sin(w * i) + 0.5 * math.sin(2.76 * w * i) * math.exp(-i / SR / 0.2) + 0.2 * math.sin(5.4 * w * i) * math.exp(-i / SR / 0.1)) * math.exp(-i / SR / 0.45) * min(1, i / 30) for i in range(n)]


def shaker(rnd):
    n = int(0.09 * SR)
    z = highpass(noise(n, rnd), 5000)
    return [z[i] * math.exp(-i / SR / 0.025) for i in range(n)]


def chirp(rnd):
    n = int(0.16 * SR)
    f0 = rnd.uniform(2600, 4200)
    out = []
    ph = 0.0
    for i in range(n):
        u = i / n
        ph += 2 * math.pi * (f0 * (1 + 0.35 * math.sin(u * 9) * (1 - u))) / SR
        out.append(math.sin(ph) * math.sin(math.pi * u) ** 1.5)
    return out


def thud(size, rnd):
    n = int(1.4 * SR)
    out = [0.0] * n
    ph = 0.0
    base = 120 / (0.6 + size * 0.4)
    for i in range(int(0.45 * SR)):
        t = i / SR
        ph += 2 * math.pi * (base * math.exp(-t * 10) + 40) / SR
        out[i] += math.sin(ph) * math.exp(-t * 9) * min(1, i / 40)
    z = band(noise(int(0.25 * SR), rnd), 300, 2800)
    for i, v in enumerate(z):
        out[i] += v * math.exp(-i / SR / 0.05) * 0.8
    for f, g, d in ((1180, 0.5, 0.35), (1180 * 2.76, 0.28, 0.22), (1180 * 5.4, 0.12, 0.12), (760, 0.3, 0.3)):                                  # the metal clink
        w = 2 * math.pi * f / SR
        for i in range(int(0.5 * SR)):
            out[i] += math.sin(w * i) * math.exp(-i / SR / d) * g * 0.5
    for k in range(7):                                                                                                                         # coin tinkles
        t0 = int((0.08 + 0.09 * k + rnd.uniform(0, 0.05)) * SR)
        f = rnd.uniform(2800, 5600)
        w = 2 * math.pi * f / SR
        for i in range(int(0.12 * SR)):
            if t0 + i < n:
                out[t0 + i] += math.sin(w * i) * math.exp(-i / SR / 0.03) * 0.18
    return out


def boom(rnd):
    n = int(3.2 * SR)
    out = [0.0] * n
    ph = 0.0
    for i in range(int(1.8 * SR)):
        t = i / SR
        ph += 2 * math.pi * (70 * math.exp(-t * 2.2) + 26) / SR
        out[i] += math.sin(ph) * math.exp(-t * 1.5) * min(1, i / 120) * 1.1
    z = band(noise(n, rnd), 60, 500)
    for i, v in enumerate(z):
        out[i] += v * math.exp(-i / SR / 0.55) * 1.6
    w = band(noise(n, rnd), 900, 6000)
    for i, v in enumerate(w):
        out[i] += v * math.exp(-i / SR / 0.8) * 0.35 * min(1, i / 4000)
    for f, g, d in ((520, 0.3, 1.0), (520 * 2.76, 0.18, 0.5), (240, 0.3, 1.2)):
        wv = 2 * math.pi * f / SR
        for i in range(n):
            out[i] += math.sin(wv * i) * math.exp(-i / SR / d) * g * 0.4
    return out


def rumble(dur, rnd):
    n = int(dur * SR)
    z = band(noise(n, rnd), 40, 220)
    return [z[i] * (0.8 + 0.2 * math.sin(i / SR * 38)) * min(1, i / 8000) * min(1, (n - i) / 8000) * 3.0 for i in range(n)]


def hiss(rnd):
    n = int(0.7 * SR)
    z = band(noise(n, rnd), 2500, 9000)
    return [z[i] * math.sin(math.pi * i / n) ** 0.8 * 0.9 for i in range(n)]


def fire(dur, rnd):
    n = int(dur * SR)
    out = [0.0] * n
    base = band(noise(n, rnd), 150, 900)
    for i in range(n):
        out[i] = base[i] * 0.35
    k = 0
    while k < n:
        k += int(rnd.uniform(0.008, 0.09) * SR)
        for j in range(int(0.012 * SR)):
            if k + j < n:
                out[k + j] += rnd.uniform(-1, 1) * math.exp(-j / SR / 0.003) * rnd.uniform(0.3, 1.0)
    return [out[i] * min(1, i / 4000) * min(1, (n - i) / 4000) for i in range(n)]


def water(dur, rnd):
    n = int(dur * SR)
    z = band(noise(n, rnd), 700, 3200)
    out = []
    for i in range(n):
        out.append(z[i] * (0.6 + 0.4 * math.sin(i / SR * 31) * math.sin(i / SR * 17)) * min(1, i / 6000) * min(1, (n - i) / 6000) * 1.6)
    return out


def bed(mix, total, rnd):
    chords = [(48, 55, 64, 67), (43, 50, 62, 67), (45, 52, 60, 64), (41, 48, 60, 65)]   # C, G, Am, F voicings (bass, fifth, two tones)
    beat = 0.6
    t, bar = 0.0, 0
    mel = [76, 79, 81, 79, 76, 74, 72, 74]
    while t < total:
        ch = chords[bar % 4]
        mix.add(t, bass(hz(ch[0])), 0.17, -0.1)
        mix.add(t + 2 * beat, bass(hz(ch[1] - 12 if ch[1] > 55 else ch[1])), 0.12, -0.1)
        for k in range(8):
            tt = t + k * beat / 2
            mix.add(tt, shaker(rnd), 0.035 if k % 2 == 0 else 0.022, 0.4)
        for k, off in enumerate((0, 1, 2, 3)):
            note = ch[2 + (k % 2)] + (12 if k == 3 else 0)
            mix.add(t + off * beat + 0.5 * beat * (k % 2) * 0, marimba(hz(note)), 0.075, 0.2 if k % 2 else -0.2)
        if bar % 2 == 1 or bar % 4 == 2:
            for k in range(3):
                mix.add(t + (1 + k) * beat * 0.75 + 0.1, marimba(hz(mel[(bar * 3 + k) % len(mel)])), 0.09, 0.3)
        t += 4 * beat
        bar += 1
    for tt in [1.2, 5.0, 9.8, 17.6, 23.4, 30.1, 35.6]:                                                                                    # birds
        mix.add(tt, chirp(rnd), 0.05, rnd.uniform(-0.6, 0.6))
        mix.add(tt + 0.22, chirp(rnd), 0.04, rnd.uniform(-0.6, 0.6))


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.037, 0.2), (0.061, 0.15), (0.097, 0.1)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.5


def accent(mix, c, rnd):
    kind, gain, t = c["type"], float(c.get("gain", 1)), float(c["t"])
    pan = rnd.uniform(-0.3, 0.3)
    if kind == "chime":
        for k, m in enumerate((84, 88, 91, 96)):
            mix.add(t + k * 0.055, glock(hz(m)), 0.07 * gain, pan + k * 0.1 - 0.15)
    elif kind == "thud":
        mix.add(t, thud(float(c.get("size", 1)), rnd), 0.36 * gain, pan)
    elif kind == "boom":
        mix.add(t, boom(rnd), 0.5 * gain, 0.0)
    elif kind == "coin":
        mix.add(t, glock(hz(96), 0.5), 0.06 * gain, pan)
    elif kind == "rumble":
        mix.add(t, rumble(float(c.get("dur", 2)), rnd), 0.09 * gain, pan)
    elif kind == "hiss":
        mix.add(t, hiss(rnd), 0.09 * gain, pan)
    elif kind == "fire":
        mix.add(t, fire(float(c.get("dur", 3)), rnd), 0.09 * gain, -0.3)
    elif kind == "water":
        mix.add(t, water(float(c.get("dur", 2)), rnd), 0.06 * gain, -0.2)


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
    bed(mix, total, rnd)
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
