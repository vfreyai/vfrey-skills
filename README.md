# vfrey skill

<img src="assets/logo.png" width="48" alt="vfrey">

Make short videos and research social media by asking your coding agent. This is the vfrey skill for Claude Code, Codex, Cursor, Gemini CLI and Grok. It tells the agent how to write the script, build the scenes, add captions, voice and music, and render the video on your own machine. It also runs vfrey search: creators, trends and competitors on TikTok, Instagram, YouTube and Reddit.

Version 1.0.0-beta.17. Generated from the vfrey release; do not edit by hand.

## Install

Three ways to get the same skills. Restart your agent after installing so it sees them.

| Way | Install | Remove |
| --- | --- | --- |
| The skills installer (any agent: Claude Code, Codex, Cursor, Gemini CLI, Grok; works before vfrey is installed) | `npx skills add vfreyai/vfrey-skills`. One style: add `--skill vfrey-style-pixel-art`. See the list: add `--list`. | `npx skills remove vfrey` |
| From vfrey itself | `npx vfrey init` writes a project's skills; `npx vfrey skill install --agent claude` installs the vfrey skill (also `codex`, `grok`, `cursor`, `gemini`, `all`). The Kit tab of the dashboard picks a style from the ones that came with the project. | `npx vfrey skill uninstall` |
| A zip, no npx | Download a zip from [Downloads](#downloads), unzip it into your agent's skills folder and restart the agent. | Delete the folder |

Plugins: `claude plugin marketplace add vfreyai/vfrey-skills` then `claude plugin install vfrey@vfrey` (Claude Code); `codex plugin marketplace add vfreyai/vfrey-skills` then `codex plugin add vfrey@vfrey` (Codex); `gemini extensions install https://github.com/vfreyai/vfrey-skills` (Gemini CLI). Cursor: `npx skills add vfreyai/vfrey-skills -a cursor`. Plugins install the whole repository, so you get every style together with vfrey.

## Styles

A style is a look for your videos: the colours, the drawing, the camera and the music. vfrey makes every video in one style, and each style is its own small skill (`vfrey-style-<name>`) that you can install on its own, without the rest of vfrey. If vfrey is not installed, your agent offers to install it first, so a style installed alone still works. Click a picture to play the full preview video. All 43 are also on https://vfrey.ai/render/showcase.

To see them all: `npx skills add vfreyai/vfrey-skills --list`.

<table>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-flat-2d/flat-2d.mp4"><img src="assets/gifs/flat-2d.gif" width="220" alt="2D flat"></a><br><b>2D flat</b><br>Friendly cartoon people, bold flat colours and charts that grow as the voice explains.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-flat-2d</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-flat-2d.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-storybook/storybook.mp4"><img src="assets/gifs/storybook.gif" width="220" alt="Storybook watercolour"></a><br><b>Storybook watercolour</b><br>A hand-painted picture book with soft watercolour pages that turn, a paper caption strip and a gentle lullaby.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-storybook</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-storybook.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-paper-cutout/paper-cutout.mp4"><img src="assets/gifs/paper-cutout.gif" width="220" alt="Paper cut-out"></a><br><b>Paper cut-out</b><br>Scenes made of layered cut and torn paper, with puppets that move like stop-motion and titles of cut-out letters.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-paper-cutout</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-paper-cutout.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-comic-halftone/comic-halftone.mp4"><img src="assets/gifs/comic-halftone.gif" width="220" alt="Comic halftone"></a><br><b>Comic halftone</b><br>A comic page that comes alive, with bold ink outlines, dotted shading, panels that smash in and loud sound-effect lettering.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-comic-halftone</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-comic-halftone.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-whiteboard-sketch/whiteboard-sketch.mp4"><img src="assets/gifs/whiteboard-sketch.gif" width="220" alt="Whiteboard sketch"></a><br><b>Whiteboard sketch</b><br>A marker draws everything live on a whiteboard, with hand lettering, doodles, arrows and eraser wipes.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-whiteboard-sketch</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-whiteboard-sketch.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-one-line/one-line.mp4"><img src="assets/gifs/one-line.gif" width="220" alt="One-line minimal"></a><br><b>One-line minimal</b><br>One unbroken ink line draws each idea in turn on warm paper, then flows on into the next. Calm and hypnotic.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-one-line</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-one-line.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-soft-gradient/soft-gradient.mp4"><img src="assets/gifs/soft-gradient.gif" width="220" alt="Soft gradient"></a><br><b>Soft gradient</b><br>Drifting pastel colour fields with frosted glass cards and glossy icons that float in gently.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-soft-gradient</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-soft-gradient.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-carved-tide/carved-tide.mp4"><img src="assets/gifs/carved-tide.gif" width="220" alt="Carved Tide"></a><br><b>Carved Tide</b><br>A folk woodblock print in vermilion, indigo and ochre, with waves rolling across handmade paper.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-carved-tide</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-carved-tide.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-foil-pull/foil-pull.mp4"><img src="assets/gifs/foil-pull.gif" width="220" alt="Foil Pull"></a><br><b>Foil Pull</b><br>A foil card pack is torn open and the rarest card shines with a holographic rainbow.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-foil-pull</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-foil-pull.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-ink-scroll/ink-scroll.mp4"><img src="assets/gifs/ink-scroll.gif" width="220" alt="Ink Scroll"></a><br><b>Ink Scroll</b><br>Ink-wash brush strokes bleed softly on cream paper, with mist bands and one red seal.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-ink-scroll</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-ink-scroll.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-late-hours/late-hours.mp4"><img src="assets/gifs/late-hours.gif" width="220" alt="Late Hours"></a><br><b>Late Hours</b><br>A flat cartoon hero stays in one room as the clock jumps from night to morning.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-late-hours</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-late-hours.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-parchment-war/parchment-war.mp4"><img src="assets/gifs/parchment-war.gif" width="220" alt="Parchment War"></a><br><b>Parchment War</b><br>Toy armies march a dashed red route across an old parchment map, sealed with wax each year.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-parchment-war</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-parchment-war.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-sunlit-deep/sunlit-deep.mp4"><img src="assets/gifs/sunlit-deep.gif" width="220" alt="Sunlit Deep"></a><br><b>Sunlit Deep</b><br>Sunbeams fall through turquoise water onto an illustrated whale, with song rings.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-sunlit-deep</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-sunlit-deep.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-text-story/text-story.mp4"><img src="assets/gifs/text-story.gif" width="220" alt="Text Story"></a><br><b>Text Story</b><br>A phone in two illustrated hands tells a story in messages, with typing dots and receipts.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-text-story</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-text-story.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-velvet-deck/velvet-deck.mp4"><img src="assets/gifs/velvet-deck.gif" width="220" alt="Velvet Deck"></a><br><b>Velvet Deck</b><br>Three lithograph cards on red velvet beside a candle each turn over to show a picture.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-velvet-deck</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-velvet-deck.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-real-3d/real-3d.mp4"><img src="assets/gifs/real-3d.gif" width="220" alt="Real 3D"></a><br><b>Real 3D</b><br>A real 3D camera flying between glowing, lit objects in deep space, like a science documentary.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-real-3d</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-real-3d.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-low-poly/low-poly.mp4"><img src="assets/gifs/low-poly.gif" width="220" alt="Low-poly 3D"></a><br><b>Low-poly 3D</b><br>A bright toy world made of flat coloured triangles, filmed by a camera that glides around a floating diorama.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-low-poly</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-low-poly.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-isometric/isometric.mp4"><img src="assets/gifs/isometric.gif" width="220" alt="Isometric miniature world"></a><br><b>Isometric miniature world</b><br>A tiny model world seen from above, with a glowing dot that travels through it as the voice explains.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-isometric</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-isometric.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-map-documentary/map-documentary.mp4"><img src="assets/gifs/map-documentary.gif" width="220" alt="Map documentary"></a><br><b>Map documentary</b><br>A hand-inked atlas the camera glides over, where a route draws itself and the flat map folds into a globe.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-map-documentary</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-map-documentary.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-parallax-25d/parallax-25d.mp4"><img src="assets/gifs/parallax-25d.gif" width="220" alt="2.5D Diorama"></a><br><b>2.5D Diorama</b><br>Pixel-art characters in a lit 3D miniature town, with long sun shadows, a tilt-shift blur and a slow camera move.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-parallax-25d</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-parallax-25d.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-amphora/amphora.mp4"><img src="assets/gifs/amphora.gif" width="220" alt="Amphora"></a><br><b>Amphora</b><br>A black-figure vase turns under one spotlight while its painted frieze acts out the myth.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-amphora</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-amphora.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-block-fable/block-fable.mp4"><img src="assets/gifs/block-fable.gif" width="220" alt="Block Fable"></a><br><b>Block Fable</b><br>A toy town of blocks where each key word falls as a gold 3D block and piles up.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-block-fable</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-block-fable.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-bubble-wrap/bubble-wrap.mp4"><img src="assets/gifs/bubble-wrap.gif" width="220" alt="Bubble Wrap"></a><br><b>Bubble Wrap</b><br>A sheet of air pockets pops in chain reactions that count out doubling numbers.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-bubble-wrap</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-bubble-wrap.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-cave-wall/cave-wall.mp4"><img src="assets/gifs/cave-wall.gif" width="220" alt="Cave Wall"></a><br><b>Cave Wall</b><br>One flickering torch lights charcoal and ochre paintings on a 3D cave wall.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-cave-wall</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-cave-wall.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-glass-fruit/glass-fruit.mp4"><img src="assets/gifs/glass-fruit.gif" width="220" alt="Glass Fruit"></a><br><b>Glass Fruit</b><br>Glass fruit on dark walnut is cut with a steel knife while light bends through it.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-glass-fruit</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-glass-fruit.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-gravity-well/gravity-well.mp4"><img src="assets/gifs/gravity-well.gif" width="220" alt="Gravity Well"></a><br><b>Gravity Well</b><br>A ray-traced black hole, a sticker astronaut and a brass dial whose hands drift apart.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-gravity-well</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-gravity-well.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-prism-scales/prism-scales.mp4"><img src="assets/gifs/prism-scales.gif" width="220" alt="Prism Scales"></a><br><b>Prism Scales</b><br>Macro iridescent wing scales shift from blue to violet to green as the focus racks.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-prism-scales</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-prism-scales.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-sand-strata/sand-strata.mp4"><img src="assets/gifs/sand-strata.gif" width="220" alt="Sand Strata"></a><br><b>Sand Strata</b><br>A steel scraper slices a block of canyon-coloured kinetic sand layer by layer.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-sand-strata</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-sand-strata.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-data-story/data-story.mp4"><img src="assets/gifs/data-story.gif" width="220" alt="Data story"></a><br><b>Data story</b><br>Animated maps and charts like a newspaper data desk, with counting numbers and dots that regroup into bars.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-data-story</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-data-story.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-screen-demo/screen-demo.mp4"><img src="assets/gifs/screen-demo.gif" width="220" alt="Screen demo"></a><br><b>Screen demo</b><br>A clean, light fake app on screen where a cursor clicks and zooms in on the exact detail the voice is explaining.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-screen-demo</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-screen-demo.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-blueprint/blueprint.mp4"><img src="assets/gifs/blueprint.gif" width="220" alt="Blueprint"></a><br><b>Blueprint</b><br>A drafted engineering sheet on blueprint blue, drawn line by line, with colour-coded arrows showing how it works.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-blueprint</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-blueprint.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-terminal/terminal.mp4"><img src="assets/gifs/terminal.gif" width="220" alt="Terminal / ASCII"></a><br><b>Terminal / ASCII</b><br>A glowing old-school computer screen where everything is typed and drawn from text characters.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-terminal</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-terminal.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-kinetic-type/kinetic-type.mp4"><img src="assets/gifs/kinetic-type.gif" width="220" alt="Kinetic type"></a><br><b>Kinetic type</b><br>Huge words that fill the screen and move with the voice, like the opening titles of a film.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-kinetic-type</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-kinetic-type.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-canopy-scan/canopy-scan.mp4"><img src="assets/gifs/canopy-scan.gif" width="220" alt="Canopy Scan"></a><br><b>Canopy Scan</b><br>A laser scan strips the jungle canopy into glowing points and exposes hidden ruins.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-canopy-scan</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-canopy-scan.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-scale-ladder/scale-ladder.mp4"><img src="assets/gifs/scale-ladder.gif" width="220" alt="Scale Ladder"></a><br><b>Scale Ladder</b><br>One continuous pull-back from a kid on a hill to the visible universe, with a scale bar.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-scale-ladder</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-scale-ladder.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-post-comments/post-comments.mp4"><img src="assets/gifs/post-comments.gif" width="220" alt="Post and comments"></a><br><b>Post and comments</b><br>A public Reddit or Threads post and its top comments as clean cards, read aloud with captions and credited on screen.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-post-comments</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-post-comments.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-footage-split/footage-split.mp4"><img src="assets/gifs/footage-split.gif" width="220" alt="Footage split"></a><br><b>Footage split</b><br>Your own footage in one half of a split screen (or behind everything), the key point and captions in the other.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-footage-split</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-footage-split.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-pixel-art/pixel-art.mp4"><img src="assets/gifs/pixel-art.gif" width="220" alt="Pixel art"></a><br><b>Pixel art</b><br>A retro video game look with chunky pixels, little animated characters and chiptune music.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-pixel-art</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-pixel-art.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-neon-synthwave/neon-synthwave.mp4"><img src="assets/gifs/neon-synthwave.gif" width="220" alt="Neon synthwave"></a><br><b>Neon synthwave</b><br>Glowing neon line drawings on a purple night sky with a striped sun, a drifting grid floor and VHS glitches.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-neon-synthwave</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-neon-synthwave.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-vintage-newspaper/vintage-newspaper.mp4"><img src="assets/gifs/vintage-newspaper.gif" width="220" alt="Vintage newspaper"></a><br><b>Vintage newspaper</b><br>A yellowed old newspaper page where headlines are stamped in and the engraved pictures come alive, story by story.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-vintage-newspaper</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-vintage-newspaper.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-noir/noir.mp4"><img src="assets/gifs/noir.gif" width="220" alt="Silhouette noir"></a><br><b>Silhouette noir</b><br>Dark, foggy scenes of black shapes lit by one warm light, like the opening of a mystery film.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-noir</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-noir.zip">Download .zip</a></td>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-cold-case/cold-case.mp4"><img src="assets/gifs/cold-case.gif" width="220" alt="Cold Case"></a><br><b>Cold Case</b><br>A drawn ship in a night storm, with evidence typed, circled and stamped like a case file.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-cold-case</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-cold-case.zip">Download .zip</a></td>
</tr>
<tr>
<td align="center" valign="top" width="33%"><a href="skills/vfrey-style-found-tape/found-tape.mp4"><img src="assets/gifs/found-tape.gif" width="220" alt="Found Tape"></a><br><b>Found Tape</b><br>A found VHS tape in green night vision, with a date stamp, tracking tears and grain.<br><code>npx skills add vfreyai/vfrey-skills --skill vfrey-style-found-tape</code><br><a href="https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-style-found-tape.zip">Download .zip</a></td>
</tr>
</table>

The showcase at https://vfrey.ai/render/showcase has 47 films: 42 use a style above, 5 are one-off looks the agent drew from scratch.

### About the sample films

The sample films and previews here were made by AI agents, mostly Claude Sonnet 5.5 at medium effort. Some were remade or edited by Claude Opus 5.5, and a few mix models; the showcase page credits each film: https://vfrey.ai/render/showcase. The result depends on the model your own agent runs and on the style, so yours can be better or worse than these.

## Downloads

- [vfrey-complete.zip](https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-complete.zip): The vfrey skill (with vfrey-motion, vfrey-physics, vfrey-script, vfrey-post, vfrey-series and vfrey-growth) and all 43 styles.
- [vfrey-styles-all.zip](https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-styles-all.zip): All 43 styles, without the vfrey skill.
- [vfrey-bundle-illustrated.zip](https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-bundle-illustrated.zip): Drawn, painted and cut-paper looks. 15 styles.
- [vfrey-bundle-3d.zip](https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-bundle-3d.zip): Cameras that fly through lit objects, toy worlds and maps. 13 styles.
- [vfrey-bundle-data.zip](https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-bundle-data.zip): Charts, screens, drafting sheets and big moving words. 7 styles.
- [vfrey-bundle-social.zip](https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-bundle-social.zip): Reddit and Threads posts, and your own footage. 2 styles.
- [vfrey-bundle-retro.zip](https://github.com/vfreyai/vfrey-skills/releases/latest/download/vfrey-bundle-retro.zip): Pixels, neon, old newsprint and dark mystery. 6 styles.
- [SHA256SUMS.txt](https://github.com/vfreyai/vfrey-skills/releases/latest/download/SHA256SUMS.txt): check a file with `shasum -a 256 -c SHA256SUMS.txt --ignore-missing`

The 43 single styles are the Download .zip links above. Unzip into your agent's skills folder (a project's, or your home folder's, below) so each skill keeps its own folder, then restart the agent.

| Agent | Skills folder | After unzipping |
| --- | --- | --- |
| Claude Code | `.claude/skills/` (project) or `~/.claude/skills/` | Restart Claude Code. Plugin skills are namespaced as `vfrey:vfrey`. |
| Codex | `.agents/skills/` (project) or `~/.agents/skills/` | Codex picks up skills live; a plugin needs `codex plugin add`. |
| Cursor | `.agents/skills/` (project) or `~/.agents/skills/` (Cursor also reads `.cursor/skills/`) | Restart Cursor, or run Developer: Reload Window. |
| Gemini CLI | `.agents/skills/` (project) or `~/.agents/skills/` (the alias of `.gemini/skills/`) | Run `/skills reload` in Gemini CLI; an extension needs a restart. |
| Grok | `.agents/skills/` (project) or `~/.agents/skills/` (Grok also reads `.grok/skills/`) | Grok picks it up live. |
| Antigravity | `.agents/skills/` (project) or `~/.gemini/config/skills/` | Start a new conversation; in the CLI (`agy`) run `/skills reload`. |
| Kiro | `.kiro/skills/` (project, a link to the `.agents/skills` copy) or `~/.kiro/skills/` | Start a new session. |
| Cline | `.cline/skills/` (project, a link) or `~/.cline/skills/` | Cline picks it up by itself. |
| Continue | `.continue/skills/` (project, a link) or `~/.continue/skills/` | Restart Continue or `cn`. |
| Qwen Code, Junie, Augment (Auggie), GitHub Copilot, Roo Code, Kilo Code, OpenCode, goose, Amp, Zed, Crush, Factory Droid, Warp, Devin (Windsurf) | `.agents/skills/` (project) or `~/.agents/skills/` | Start a new session (Copilot CLI: `/skills reload`; Kilo Code: `/reload`; Qwen Code and Zed pick it up live). |

## What you need

- Node 22.13 or newer
- ffmpeg on your PATH

The skill runs the vfrey command line for you (`npx @vfrey/vfrey` the first time). Check the machine any time with `npx @vfrey/vfrey doctor`.

## What is free

The skill, the command line and rendering on your own machine are free. You pay only for the services you choose to connect, such as a voice or model provider, with your own keys, and for vfrey search and cloud features, which use credits and always ask first.

## Docs

https://vfrey.ai/docs/quickstart
