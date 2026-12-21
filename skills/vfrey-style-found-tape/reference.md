# Found Tape: reference

Idea credit: LumReels style 022 (MIT). Ideas only (faceless analog horror, VHS artefacts, a bulletin card); no code or text is copied.

## Stock objects
Farmhouse with gable, siding, porch, attic arch window; porch lamp; rocking chair; mailbox; fence and barbed wire; bare tree; pole with a crow; moon; hall door with frosted glass, coat, switch, paper note, scratched tally; lantern close-up with moths; the faceless figure; the blue bulletin card with colour bars.

## Tape numbers
- Ghosts: 2 px right warm, 2 px left cool, `ctx.filter` tint, done on a 2D canvas copy of the scene.
- Tears: the frame is cut into 18 horizontal bands, each pushed sideways by the tear amount (0 to 1) with a wash toward cyan at the torn edge; a rolling noise band crawls up; head-switch strip in the bottom 2%.
- Grain: 4 pre-made tiles, swapped every 2 frames; scanlines 3 logical px pitch; vignette pre-made.
- Digital zoom: steps at 0.5 s spacing, 1-frame blur on each step, handheld shake under 2 px.
- Flicker: about 2 Hz, dips to 0.55 at most (more fails `frames.flashing`).
- Clock: h:mm, colon blinks each second; seconds as a 10-cell ruler; the last 1.3 s of the film swaps digits for junk glyphs.

## Shot types
```
FIELD            PORCH ZOOM        HALL             BULB             ATTIC ZOOM
+----------+     +----------+     +----------+     +----------+     +----------+
|PLAY  SP  |     |PLAY  SP  |     |PLAY  SP  |     |PLAY  SP  |     |PLAY  SP  |
| moon /\  |     |D.ZOOM x3 |     | door [note]    |   [lamp]   |     |  /\      |
| house(*) |     |  [lamp]  |     | coat |||| tally|  dies, moths    | [window] |
|road+fence|     |  door    |     |          |     |          |     |  glow+fig|
|[caption] |     |[caption] |     |[caption] |     |[caption] |     |[caption] |
+----------+     +----------+     +----------+     +----------+     +----------+
BULLETIN         DOORWAY          KNOCK TAIL
+----------+     +----------+     +----------+
|  (!) icon|     |REC  SP   |     |REC  SP   |
|LOCAL BULL|     | lit door |     | shut door|
| STAY     |     |  figure  |     | attic lit|
| INSIDE.  |     |          |     | noise up |
|bars bars |     |[caption] |     |[KNOCKING]|
+----------+     +----------+     +----------+
```

## Sound recipe
Hiss (noise high-passed at 3.5 kHz), a 60 Hz mains hum with its 120 and 180 Hz harmonics, wind (noise low-passed at 260 Hz with a slow swell), drones A1 (55 Hz) and a flat E2 with tape wow and flutter. Cues (python, see `make-bed.py`): tick, zoom chirp, lamp buzz that stops on the pop, tear crackle, attic hum, three rising chimes 587/740/880 Hz (invented), thud, knocks, and a 0.7 s hole where everything but the hiss drops out after the bulletin.

## Shot plan template
Eight lines, 7 to 13 words each, 35 s: rule, ritual, count, failure, first wrong thing, bulletin, return, silence. See SKILL.md section 10.
