#!/usr/bin/env python3
"""Write cues.json for make-bed.py from the spoken line times, so every sound lands on a picture event of the painted band.
  python3 make-cues.py scenes/<idea>/vfrey/timing.json > cues.json
The scene runs its beats on nominal seconds stretched to each spoken line (NOM below); the same stretch is used here."""
import json, sys

timing = json.load(open(sys.argv[1]))
END = timing["durationSec"]
ST = {}
for w in timing["words"]:
    ST.setdefault(w["line"], w["start"])
n = len(ST)
st = [ST[i] for i in range(n)] + [END]
NOM = [4, 4, 4, 4, 4, 5, 4.2]
real = lambda k, q: st[k] + q * (st[k + 1] - st[k]) / NOM[k]
cues = []
add = lambda ty, t, **kw: cues.append(dict(type=ty, t=round(t, 3), **kw))
add("thump", 0.05, gain=0.7)
add("pluck", 0.1, midi=62, gain=0.8)
for k in range(1, n):
    add("wind", st[k] - 1.0, dur=1.1, gain=0.5)          # the vase turns to the next scene
    add("gong", st[k] - 0.04, gain=0.75)                  # and the cut lands
add("thump", real(1, 0.4), midi=31, gain=0.6)             # the Minotaur paces
add("pluck", real(2, 2.0), midi=65, gain=0.7)             # Theseus steps forward
add("pluck", real(3, 1.9), midi=69, gain=0.9)             # the ball passes
add("shimmer", real(3, 1.6), dur=1.8, gain=0.5)
add("pluck", real(4, 1.9), midi=62, gain=0.8)             # the knot
add("thump", real(4, 3.2), midi=36, gain=0.7)             # he steps through the door
for q in (1.125, 1.725, 2.325):                           # the three punches
    add("thump", real(5, q), midi=40, gain=1.0)
add("wind", real(5, 2.45), dur=1.1, gain=0.8)             # the fall
add("thump", real(5, 3.45), midi=29, gain=1.0)
add("pluck", real(5, 3.9), midi=67, gain=0.8)
add("pluck", real(6, 1.0), midi=62, gain=0.8)
add("shimmer", END - 3.0, dur=2.6, gain=0.7)
add("gong", END - 2.8, midi=38, gain=1.0)
cues.sort(key=lambda c: c["t"])
print(json.dumps(cues, indent=1))
