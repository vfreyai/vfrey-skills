#!/usr/bin/env python3
"""Deep-water bed plus whale-song accents for the Sunlit Deep style.

Pure python (standard library only, no downloads). Same input, same file.

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav
  python3 make-bed.py --duration 36 --out music/bed.wav          # bed only, before the first render

The bed is a slow D suspended drone with a swell every 8 s, a low ocean hum (filtered noise), a few bell notes that ring out in a
long room, and a gentle tide. cues.json is a list of accents, one per song ring in the picture:
  {"type": "song",   "t": 1.3}      a low whale call: a slow glide up and back down with a soft vibrato (cool ring)
  {"type": "tune",   "t": 14.2}     the new tune: a higher glide with a faint shimmer an octave up (gold ring)
  {"type": "listen", "t": 30.1}     a call that swells in instead of dying away (a ring running inward)
  {"type": "bloom",  "t": 36.0}     the last ring: a long open chord under a low call
  {"type": "bubble", "t": 3.2}      a small rising blip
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


def call(f0, f1, dur, shimmer=0.0, swell=False, vib=5.0):
    """A whale call: a pitch glide f0 -> peak f1 -> f0 with vibrato, two partials, a soft attack."""
    n = int(dur * SR)
    ph, out = 0.0, []
    for i in range(n):
        u = i / n
        glide = math.sin(math.pi * min(1.0, u * 1.0)) ** 0.8
        f = f0 + (f1 - f0) * glide + 2.2 * math.sin(2 * math.pi * vib * i / SR) * min(1, u * 4)
        ph += 2 * math.pi * f / SR
        env = (u ** 2.2 if swell else math.sin(math.pi * u) ** 1.5 * (1 - 0.25 * u))
        env *= min(1.0, i / 900)
        v = math.sin(ph) + 0.42 * math.sin(2 * ph + 0.5) + 0.16 * math.sin(3 * ph + 1.1)
        if shimmer:
            v += shimmer * math.sin(4 * ph + 0.3) * (0.5 + 0.5 * math.sin(2 * math.pi * 6.5 * i / SR))
        out.append(env * v * 0.34)
    return out


def bell(freq, dur=3.4):
    n = int(dur * SR)
    w = 2 * math.pi * freq / SR
    return [math.exp(-i / SR * 1.5) * min(1, i / 120) * (math.sin(w * i) + 0.3 * math.sin(2.0 * w * i + 0.7) + 0.08 * math.sin(3.97 * w * i)) * 0.5 for i in range(n)]


def blip(dur=0.11, f0=420, f1=1100):
    n = int(dur * SR)
    ph, out = 0.0, []
    for i in range(n):
        u = i / n
        ph += 2 * math.pi * (f0 + (f1 - f0) * u * u) / SR
        out.append(math.sin(ph) * math.exp(-u * 5) * min(1, i / 40) * 0.5)
    return out


def drone(mix, total, rnd):
    notes = [(38, 0.5), (45, 0.4), (52, 0.28), (57, 0.16)]  # D2, A2, E3, A3
    for midi, g in notes:
        f = hz(midi)
        for pan in (-0.35, 0.35):
            det = 1 + 0.0016 * (1 if pan > 0 else -1)
            ph, out = rnd.random() * 6.28, []
            n = int(total * SR)
            for i in range(n):
                t = i / SR
                swell = 0.62 + 0.38 * math.sin(2 * math.pi * t / 8.0 + midi * 0.4)
                ph += 2 * math.pi * f * det / SR
                out.append(g * swell * (math.sin(ph) + 0.18 * math.sin(2 * ph)) * min(1, t / 2.5) * min(1, (total - t) / 2.5))
            mix.add(0, out, 0.09, pan)


def hum(mix, total, rnd):
    n = int(total * SR)
    raw = [rnd.uniform(-1, 1) for _ in range(n)]
    a = lowpass(lowpass(raw, 160), 160)
    out = [v * (1.0 + 0.5 * math.sin(2 * math.pi * i / SR / 9.0)) * 3.0 for i, v in enumerate(a)]
    mix.add(0, out, 0.22, -0.1)
    b = lowpass(raw[::-1], 520)
    out2 = [v * (0.4 + 0.4 * math.sin(2 * math.pi * i / SR / 12.0 + 1.0)) for i, v in enumerate(b)]  # a slow tide
    mix.add(0, out2, 0.05, 0.25)


def notes(mix, total, rnd):
    scale = [62, 64, 66, 69, 71, 74]  # D major pentatonic upward
    t, k = 3.5, 0
    while t < total - 4:
        f = hz(scale[(k * 3 + int(rnd.random() * 2)) % len(scale)])
        mix.add(t, bell(f), 0.07, rnd.uniform(-0.6, 0.6))
        t += rnd.choice([4.4, 5.6, 6.8])
        k += 1


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.071, 0.34), (0.103, 0.28), (0.167, 0.22), (0.251, 0.16), (0.37, 0.1)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.55


def accent(mix, kind, t, gain, rnd):
    if kind == "song":
        mix.add(t, call(92, 150, 2.6), 0.9 * gain, -0.25)
    elif kind == "tune":
        mix.add(t, call(118, 196, 2.2, shimmer=0.18, vib=6.0), 0.9 * gain, 0.2)
    elif kind == "listen":
        mix.add(t - 0.6, call(100, 164, 2.4, swell=True), 0.7 * gain, 0.0)
    elif kind == "bloom":
        mix.add(t, call(88, 132, 4.2, shimmer=0.1), 1.0 * gain, 0.0)
        for midi in (50, 57, 62, 66, 69):
            mix.add(t + 0.1, bell(hz(midi), 5.5), 0.1 * gain, rnd.uniform(-0.5, 0.5))
    elif kind == "bubble":
        mix.add(t, blip(f0=rnd.uniform(380, 520), f1=rnd.uniform(900, 1300)), 0.18 * gain, rnd.uniform(-0.5, 0.5))


def cue_time(c, timing):
    if "t" in c:
        return float(c["t"])
    lines = timing.get("lines", [])
    i = int(c["line"])
    base = lines[i]["end"] if c.get("end") else lines[i]["start"]
    return base + float(c.get("offset", 0))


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
    hum(mix, total, rnd)
    notes(mix, total, rnd)
    for c in (json.load(open(a.cues)) if a.cues else []):
        accent(mix, c["type"], cue_time(c, timing), float(c.get("gain", 1)), rnd)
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
