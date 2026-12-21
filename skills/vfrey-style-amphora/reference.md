# Amphora: reference

Idea credit: LumReels style 023 (MIT)

The idea taken from it is only the premise: a faceless mythology short told on a storytelling Greek vase that turns in a dark museum under a spotlight while the painted figures act the story out. Everything else (the hand-lathed 3D vase, the canvas texture redrawn each frame from time alone, the black-figure puppets with two-bone IK, the glaze and clay materials, the light rig, the museum plate typography, the sound bed, all code) is original to vfrey.

Showcase film: `amphora.mp4` (31.2 s, "The thread and the Minotaur"). Myth source: Apollodorus, Library 3.15.8 and Epitome 1.7 to 1.10, Frazer's Loeb translation (1921). The film follows that version: fourteen young Athenians sent to Crete, King Minos keeps the Minotaur in the labyrinth built by Daedalus, Ariadne gives Theseus a thread on Daedalus's advice, he fastens it at the door, he kills the Minotaur with his fists in the last part, and follows the thread out with the others. The film stops there and does not say what happened to Ariadne afterwards.

How it was made: `vfrey tick` with the free local voice `kokoro:bm_george` (speed 0.92, lineGap 0.7), engine `vfrey-render`, three.js 0.187 bundled to an IIFE, one WebGL canvas per frame at 1080x1920 encoded to 720x1280. Sound from `make-cues.py` then `make-bed.py`: -14.0 LUFS, true peak -1.4 dBTP. Motion report: grade maxxed.

Honest limits: the beast is drawn as a bull-headed man (it also stands in for the bull in the proof clip about Heracles); puppets have no faces beyond the profile eye; the frieze is stylised black-figure, not a copy of a real vase; Theseus and Ariadne overlap for a moment on the hand-over; the end title briefly sits behind the vase lip while the camera pulls out.
