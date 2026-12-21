#!/usr/bin/env python3
"""Warm late-night bed for the Text Story style: a soft electric piano, a slow breathing pad, a round bass, a brushed tick and a little vinyl dust,
with small sounds for the phone (message pops, sends, key taps, delete ticks, typing dots, a buzz, a desk-clock tick) and a sparkle for the hearts.

Pure python (standard library only, no downloads). Same input, same file.

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav
  python3 make-bed.py --duration 36 --out music/bed.wav          # bed only, before the first render

Tempo 72 bpm, key C major. One chord per two bars: Fmaj7, Em7, Dm9, G7sus (the unsure middle, sparser), Fmaj7 (dawn), Cmaj9 (the hearts).
cues.json is a list of accents {"type", "t", ...} (`make-cues.js` writes it from the line times):
  pop (who g|l), send, dots, key, del, tap, buzz, tick, cut, hearts. Optional "gain" (default 1).
"""
import argparse, json, math, random, struct, wave

SR = 32000
BPM = 72.0
BEAT = 60.0 / BPM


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


def epiano(midi, dur=2.2, vel=0.7):
    f = hz(midi)
    n = int(dur * SR)
    out = []
    for i in range(n):
        t = i / SR
        trem = 1 + 0.07 * math.sin(2 * math.pi * 4.6 * t)
        body = math.sin(2 * math.pi * f * t) + 0.42 * math.sin(2 * math.pi * 2 * f * t) * math.exp(-t * 5) + 0.2 * math.sin(2 * math.pi * 3.01 * f * t) * math.exp(-t * 8)
        tine = 0.16 * math.sin(2 * math.pi * 7.07 * f * t) * math.exp(-t * 26)
        env = min(1, t / 0.004) * math.exp(-t * (1.7 + midi / 60.0))
        out.append((body + tine) * env * trem * vel * 0.5)
    return out


def pad(midis, dur):
    n = int(dur * SR)
    out = [0.0] * n
    for m in midis:
        for det in (-0.0035, 0.0035):
            f = hz(m) * (1 + det)
            ph = 0.0
            for i in range(n):
                ph += f / SR
                out[i] += ((ph % 1.0) * 2 - 1) * 0.16
    out = lowpass(out, 620)
    att, rel = int(1.3 * SR), int(1.5 * SR)
    return [v * min(1, i / att) * min(1, (n - i) / rel) for i, v in enumerate(out)]


def bass(midi, dur=1.6):
    f = hz(midi)
    n = int(dur * SR)
    return [(math.sin(2 * math.pi * f * i / SR) + 0.18 * math.sin(4 * math.pi * f * i / SR)) * min(1, i / 240) * math.exp(-i / SR * 1.6) * 0.5 for i in range(n)]


def brush(dur=0.09, gain=1.0, seed=1):
    n = int(dur * SR)
    rnd = random.Random(seed)
    raw = [rnd.uniform(-1, 1) for _ in range(n)]
    f = highpass(raw, 5200)
    return [v * math.exp(-i / SR * 55) * gain * 0.5 for i, v in enumerate(f)]


def dust(mix, total, rnd, gain=1.0):
    t = 0.0
    while t < total:
        t += rnd.uniform(0.05, 0.4)
        ln = int(rnd.uniform(0.001, 0.004) * SR)
        a = rnd.uniform(0.2, 1.0)
        mix.add(t, [rnd.uniform(-1, 1) * a * (1 - j / ln) for j in range(ln)], 0.012 * gain, rnd.uniform(-0.6, 0.6))


# progression: (bass, chord tones, e-piano arpeggio notes)
CH = [
    (41, [53, 57, 60, 64], [60, 64, 69, 72, 76, 72, 69, 64]),      # Fmaj7
    (40, [55, 59, 62, 64], [59, 62, 67, 71, 74, 71, 67, 62]),      # Em7
    (38, [53, 57, 60, 64], [57, 60, 64, 65, 69, 65, 64, 60]),      # Dm9
    (43, [53, 55, 60, 62], [55, 60, 62, 67, 69, 67, 62, 60]),      # G7sus
    (41, [53, 57, 60, 64], [60, 64, 69, 72, 76, 72, 69, 64]),      # Fmaj7 (dawn)
    (36, [55, 59, 62, 64], [64, 67, 71, 74, 76, 74, 71, 67]),      # Cmaj9
]


def music(mix, total, rnd):
    seg = 2 * 4 * BEAT
    k = 0
    t0 = 0.0
    while t0 < total:
        b, ch, arp = CH[min(k, len(CH) - 1)]
        sparse = k == 2 or k == 3
        mix.add(t0, pad(ch, seg + 1.5), 0.3 if not sparse else 0.22, 0.0)
        for bar in range(2):
            mix.add(t0 + bar * 4 * BEAT, bass(b, 3.0), 0.34, 0.0)
            if not sparse:
                mix.add(t0 + bar * 4 * BEAT + 2 * BEAT, bass(b + 7 if k < 5 else b + 12, 1.2), 0.2, 0.0)
        step = 0
        t = t0
        while t < t0 + seg - 0.01:
            beat8 = step % 8
            hit = (beat8 in (0, 2, 3, 5, 7)) if not sparse else (beat8 in (0, 4))
            if hit:
                note = arp[beat8]
                mix.add(t, epiano(note, 2.0, 0.55 + 0.25 * ((step * 7) % 5) / 4.0), 0.26, -0.3 + 0.6 * (beat8 / 7.0))
            if beat8 % 2 == 1 and not sparse:
                mix.add(t, brush(0.07, 0.6, step), 0.1, 0.2)
            t += BEAT / 2
            step += 1
        t0 += seg
        k += 1


# ---- accents
def pop(freq=700, gain=1.0):
    n = int(0.34 * SR)
    return [(math.sin(2 * math.pi * freq * i / SR) + 0.35 * math.sin(2 * math.pi * 3 * freq * i / SR) * math.exp(-i / SR * 40)) * math.exp(-i / SR * 14) * min(1, i / 60) * 0.5 * gain for i in range(n)]


def swish(dur=0.22):
    n = int(dur * SR)
    rnd = random.Random(5)
    y = 0.0
    out = []
    for i in range(n):
        u = i / n
        a = 1 - math.exp(-2 * math.pi * (500 + 4200 * u) / SR)
        y += a * (rnd.uniform(-1, 1) - y)
        out.append(y * math.sin(math.pi * u) ** 1.3 * 0.9)
    return out


def tick(freq=2400, dur=0.035, gain=1.0):
    n = int(dur * SR)
    rnd = random.Random(int(freq))
    return [(math.sin(2 * math.pi * freq * i / SR) * 0.5 + rnd.uniform(-1, 1) * 0.5) * math.exp(-i / SR * 120) * gain * 0.7 for i in range(n)]


def thump(f0=130, dur=0.14, gain=1.0):
    n = int(dur * SR)
    ph = 0.0
    out = []
    for i in range(n):
        t = i / SR
        ph += 2 * math.pi * (f0 * (0.5 + 0.5 * math.exp(-t * 30))) / SR
        out.append(math.sin(ph) * math.exp(-t * 28) * gain * 0.7)
    return out


def buzz(dur=0.55):
    n = int(dur * SR)
    return [math.sin(2 * math.pi * 168 * i / SR) * (0.5 + 0.5 * math.sin(2 * math.pi * 24 * i / SR)) * min(1, i / 300) * min(1, (n - i) / 600) * 0.55 for i in range(n)]


def sparkle(rnd):
    notes = [76, 79, 83, 88, 91, 95, 100, 103]
    return notes


def accent(mix, c, t, rnd):
    kind, gain = c["type"], float(c.get("gain", 1))
    if kind == "pop":
        mix.add(t, pop(660 if c.get("who") == "g" else 880), 0.34 * gain, -0.15)
        mix.add(t + 0.07, pop(990 if c.get("who") == "g" else 1320, 0.6), 0.16 * gain, 0.1)
    elif kind == "send":
        mix.add(t, swish(0.2), 0.12 * gain, 0.2)
        mix.add(t + 0.1, pop(1180, 0.7), 0.2 * gain, 0.2)
    elif kind == "dots":
        for j in range(3):
            mix.add(t + j * 0.11, pop(520 + 60 * j, 0.5), 0.12 * gain, 0.0)
    elif kind == "key":
        mix.add(t, tick(2300 + 140 * (int(c.get("n", 1)) % 4), 0.03), 0.16 * gain, rnd.uniform(-0.3, 0.3))
        mix.add(t, thump(180, 0.05, 0.5), 0.1 * gain, 0.0)
    elif kind == "del":
        mix.add(t, tick(1500, 0.03), 0.12 * gain, rnd.uniform(-0.3, 0.3))
    elif kind == "tap":
        mix.add(t, thump(150, 0.12), 0.3 * gain, 0.2)
        mix.add(t, tick(1900, 0.03), 0.1 * gain, 0.2)
    elif kind == "buzz":
        mix.add(t, buzz(), 0.3 * gain, 0.0)
    elif kind == "tick":
        mix.add(t, tick(3200, 0.02, 0.7), 0.12 * gain, 0.5)
    elif kind == "cut":
        mix.add(t, swish(0.16), 0.07 * gain, rnd.uniform(-0.4, 0.4))
    elif kind == "hearts":
        for j, m in enumerate([76, 79, 83, 88, 91, 95, 100]):
            mix.add(t + 0.09 * j, epiano(m, 2.6, 0.5), 0.2 * gain, -0.6 + 0.2 * j)
        mix.add(t, pop(1320), 0.16 * gain, 0.0)


def room(mix):
    for ch in (mix.L, mix.R):
        n = len(ch)
        for d, g in ((0.061, 0.24), (0.097, 0.2), (0.151, 0.16), (0.233, 0.12), (0.37, 0.08)):
            dl = int(d * SR)
            for i in range(dl, n):
                ch[i] += ch[i - dl] * g * 0.5


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--timing")
    ap.add_argument("--cues")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    timing = json.load(open(a.timing)) if a.timing else {}
    total = a.duration or (float(timing.get("durationSec", 38)) + 0.5)
    rnd = random.Random(7)
    mix = Mix(total)
    cues = json.load(open(a.cues)) if a.cues else []
    music(mix, total, rnd)
    dust(mix, total, rnd)
    for c in cues:
        accent(mix, c, float(c["t"]), rnd)
    room(mix)
    peak = max(max(map(abs, mix.L)), max(map(abs, mix.R)), 1e-9)
    k = 0.7 / peak
    n = int(total * SR)
    fade = int(1.5 * SR)
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        frames = bytearray()
        for i in range(n):
            e = min(1.0, (n - i) / fade) * min(1.0, i / 800)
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
