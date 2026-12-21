#!/usr/bin/env python3
"""Sleepy lo-fi bed plus every picture sound for the Late Hours style. Pure python (standard library only). Same input, same file.

  python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav
  python3 make-bed.py --duration 36 --out music/bed.wav            (bed only)

The cues follow the spoken line starts in timing.json: a clock chime and a whoosh at each time jump (line 2 on), a quiet
tock every second, a can clink for each can (edit CANS), autoplay blip, bubble pop, birds, an alarm of beeps, a boing and a
thud for the leap, patter for the run. The bed is a Cmaj7 / Am7 / Fmaj7 / G6 electric-piano pad over a soft kick and brush
that turns brisk when the alarm rings. Edit ALARM_LINE and CANS for another script.
"""
import argparse, json, math, random, struct, wave
SR = 32000
ALARM_LINE = 7          # index of the line where the alarm rings (0 based)
FACT_LINE = 4
def hz(n): return 440.0 * 2 ** ((n - 69) / 12)
class Mix:
    def __init__(s, sec): s.n = int(sec * SR) + SR * 3; s.L = [0.0] * s.n; s.R = [0.0] * s.n
    def add(s, t, x, g=1.0, pan=0.0):
        i0 = int(t * SR); gl = g * math.cos((pan + 1) * math.pi / 4); gr = g * math.sin((pan + 1) * math.pi / 4)
        for k, v in enumerate(x):
            i = i0 + k
            if 0 <= i < s.n: s.L[i] += v * gl; s.R[i] += v * gr
def lp(x, fc):
    a = 1 - math.exp(-2 * math.pi * fc / SR); y = 0.0; o = []
    for v in x: y += a * (v - y); o.append(y)
    return o
def hp(x, fc): return [v - l for v, l in zip(x, lp(x, fc))]
def env(n, a, d):
    return [min(1, i / (a * SR + 1)) * math.exp(-i / (d * SR)) for i in range(n)]
def tone(f, dur, a=0.005, d=0.2, harm=(1.0,), vib=0.0):
    n = int(dur * SR); e = env(n, a, d); o = []
    for i in range(n):
        t = i / SR; ph = 2 * math.pi * f * t + vib * math.sin(2 * math.pi * 5 * t)
        o.append(e[i] * sum(h * math.sin(ph * (k + 1)) for k, h in enumerate(harm)))
    return o
def noiseb(n, rnd): return [rnd.uniform(-1, 1) for _ in range(n)]
def sweep(f0, f1, dur, g=1.0, d=0.3):
    n = int(dur * SR); o = []; ph = 0.0
    for i in range(n):
        u = i / n; f = f0 * (f1 / f0) ** u; ph += 2 * math.pi * f / SR
        o.append(math.sin(ph) * math.sin(min(1, u * 8) * math.pi / 2) * (1 - u) ** 1.2 * g)
    return o
def piano(f, dur): return tone(f, dur, 0.004, 0.5, (1.0, 0.35, 0.12), 0.0)
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--timing"); ap.add_argument("--duration", type=float, default=36); ap.add_argument("--out", required=True)
    a = ap.parse_args(); rnd = random.Random(5)
    LS = None; words = []
    if a.timing:
        T = json.load(open(a.timing)); dur = T["durationSec"]; LS = [l["start"] for l in T["lines"]]; words = T.get("words", [])
    else: dur = a.duration
    M = Mix(dur)
    alarm_t = LS[ALARM_LINE] if LS else dur * 0.8
    # bed: chords, 4 s each
    chords = [[48, 55, 59, 64], [45, 52, 57, 60], [41, 48, 52, 57], [43, 50, 55, 64]]
    t = 0.0; k = 0
    while t < dur:
        ch = chords[k % 4]
        for j, nn in enumerate(ch): M.add(t + 0.03 * j, tone(hz(nn + 12), 4.2, 0.4, 1.8, (1.0, 0.25)), 0.05, -0.3 + 0.2 * j)
        for j, nn in enumerate(ch[1:]):
            tt = t + 0.5 + j * 0.5 + (0.25 if k % 2 else 0)
            if tt < dur: M.add(tt, piano(hz(nn + 24), 1.4), 0.05, 0.2 * (j - 1))
        t += 4.0; k += 1
    beat = 0.5 if True else 0.5; tb = 0.0
    while tb < dur:
        busy = tb >= alarm_t - 0.1
        step = 0.4 if busy else 0.8
        M.add(tb, lp(tone(60, 0.25, 0.002, 0.07, (1.0, 0.4)), 140), 0.2 if busy else 0.12, 0)
        M.add(tb + step / 2, hp(lp([v * e for v, e in zip(noiseb(int(0.08 * SR), rnd), env(int(0.08 * SR), 0.001, 0.025))], 9000), 5000), 0.035, 0.3)
        tb += step
    # cues
    def tock(t0, g=0.12): M.add(t0, hp(lp(tone(900, 0.05, 0.001, 0.012, (1.0, 0.5)), 3000), 400), g, 0.4)
    if LS:
        s = 0.0
        while s < alarm_t: tock(s); s += 1.0
        for i in range(1, 9):
            if i == 8: break
            M.add(LS[i] - 0.05, sweep(300, 1400, 0.7, 0.08), 1.0, 0.0)
            M.add(LS[i] - 0.1, hp(lp([v * e for v, e in zip(noiseb(int(0.3 * SR), rnd), env(int(0.3 * SR), 0.02, 0.08))], 6000), 1500), 0.08, -0.3)
        CT = [1.9, 3.5, LS[2] + 0.2, LS[2] + 0.62, LS[2] + 1.0]
        w6 = next((w["start"] for w in words if w.get("line") == 2 and "6" in str(w["text"])), LS[2] + 1.3); CT.append(w6 - 0.05)
        for c in CT:
            M.add(c + 0.3, hp(tone(2100 + rnd.uniform(-200, 200), 0.18, 0.001, 0.05, (1.0, 0.6, 0.3)), 800), 0.16, rnd.uniform(-0.4, 0.4))
            M.add(c + 0.3, lp(tone(180, 0.1, 0.001, 0.03), 400), 0.1)
        M.add(LS[1] + 0.2, sweep(500, 900, 1.5, 0.05))
        M.add(LS[1] + 1.9, tone(784, 0.3, 0.003, 0.15, (1.0, 0.3)), 0.1)
        M.add(LS[FACT_LINE] - 0.05, sweep(300, 700, 0.25, 0.1), 1.0)
        M.add(LS[5] + 1.05 - 0.2, hp(lp([v * e for v, e in zip(noiseb(int(0.25 * SR), rnd), env(int(0.25 * SR), 0.001, 0.07))], 8000), 1200), 0.18)
        for i in range(5): M.add(LS[6] + 0.6 + 0.37 * i, sweep(2400 + 300 * (i % 2), 3300, 0.09, 0.07), 1.0, 0.5 - 0.2 * i)
        tj = LS[ALARM_LINE] + 1.55
        t0 = LS[ALARM_LINE] - 0.05
        while t0 < tj:
            for q in (0, 0.12): M.add(t0 + q, tone(2400, 0.08, 0.002, 0.2, (1.0, 0.5)), 0.12, 0.0)
            t0 += 0.4
        M.add(tj, sweep(180, 520, 0.35, 0.3)); M.add(tj + 0.05, hp(lp([v * e for v, e in zip(noiseb(int(0.5 * SR), rnd), env(int(0.5 * SR), 0.02, 0.2))], 5000), 500), 0.1)
        M.add(tj + 0.95, lp(tone(70, 0.3, 0.002, 0.1, (1.0, 0.5)), 200), 0.5)
        tr = tj + 1.55
        for i in range(8): M.add(tr + 0.09 * i, lp(tone(160, 0.05, 0.001, 0.015), 600), 0.2, 0.7 * (1 if i % 2 else -1) * (i / 8))
    # normalise to about -14 LUFS equivalent peak safe: scale to peak 0.7
    pk = max(max(abs(v) for v in M.L), max(abs(v) for v in M.R)) or 1.0; sc = 0.7 / pk
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); n = int((dur + 0.3) * SR)
        w.writeframes(b"".join(struct.pack("<hh", int(max(-1, min(1, M.L[i] * sc)) * 32767), int(max(-1, min(1, M.R[i] * sc)) * 32767)) for i in range(n)))
    print("wrote", a.out, round(dur + 0.3, 1), "s")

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
