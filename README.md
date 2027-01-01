# Ebru

![A wooden tray of marbled colour seen from above, blue, black, red, ochre and white drawn into arches and wound into twelve nests](media/nests.jpg)

Ebru is the Turkish craft of marbling: colour is thrown on a bath of thickened water, where it floats, drawn into patterns with a needle or a
comb, and lifted off on a sheet of paper. Each bath gives one print. Here six traditional patterns are made step by step, and you can make your
own. Made with [Daedala](https://github.com/metavert-io/daedala) and worked out live in the browser with WebGPU.

https://github.com/user-attachments/assets/e068aabb-bdf3-4efb-b219-4d332aba23cd

**See it live** at [demos.metavert.io/ebru](https://demos.metavert.io/ebru/index.html), in a browser with WebGPU, and more about it at
[metavert.io/3dweb/ebru](https://metavert.io/3dweb/ebru).

**The patterns**, one to two minutes each: *battal* with *gelgit* and nightingales' nests, *taraklı* (combed), *şal* (shawl), *hatip* (hearts, clover,
pinwheels), *lale* (tulips) and *papatya* (daisies). Each ends with the paper laid, drawn off over the edge of the tray and turned over.

**Make your own:** shake a brush, let single drops fall, draw a needle or a comb through them, and lay the paper. Then save the print as a
picture, watch it being made again, or copy a link that replays it from the first drop. The link holds the piece itself: the page has no
server and sends nothing anywhere.

### How hard you press

![The needle drawn four times down the tray: a fine line on the left, wider pulls to the right of it, and last a stroke that swells and thins again](media/pressure.jpg)

The needle drawn lightly, evenly and firmly, and last by a pen that swells and thins within one stroke.

| Tool | Light | Firm |
|---|---|---|
| Needle | a fine line | a wide, deep pull |
| Comb | short waves | long ones; it can change during a pass |
| Brush | fewer, smaller drops, close together | more and bigger ones, thrown wider |
| Dropper | a small drop | a big one (holding longer makes it bigger too) |

- **With a pen** that senses pressure, its own is used. While it draws, a resting palm is left out: once a pen has come near, fingers work the
  buttons but not the bath, until a new bath is started.
- **With a mouse or a finger** there is a slider from light to firm, or the `[` and `]` keys. With a pen the slider shifts its whole range.
- A ring shows how far the tool will reach (not for the comb), and a copied link keeps the pressure. Older links still work.

## What is worked out

| What | How |
|---|---|
| Colours that push each other: each drop carries a surfactant (ox gall in the real craft) that spreads from where it is crowded, so a strong colour thrown late squeezes the earlier ones into veins | `createMarbleFilm` in `daedala/solvers/marbling` |
| The needle and the comb, moving the film as a slow, thick liquid is moved | `createMarbleList` in `daedala/solvers/marbling` |
| Edges that never blur: nothing is a picture that gets smeared, but each point of the tray is followed back through all that was done to the drop it came from | `marblingWGSL` in `daedala/solvers/marbling`, in this project's own shader |
| The paper: it bends one way at a time, never stretches, and never passes through the bath, the tray or the table (tested) | `web/src/sheet.js` |
| The light in the bath, the colour's shadow on the tray's floor, the wet print drying | `web/src/scene.wgsl` |

Chosen by eye, not worked out: the colours, how much more a firm hand moves than a light one, how far each drop spreads, how quickly the film runs, the speed of the hand, and how the paper
bends. The order of the steps follows written Turkish sources and a film of a class ([CREDITS.md](CREDITS.md)). Nobody is in the picture: the
tools move by themselves.

## Daedala features used

- **Solver, in the page:** `daedala/solvers/marbling` (`createMarbleFilm`, `createMarbleList`, `marblingWGSL`).
- **Build:** `daedala/vite`.

## Pictures

![A wooden comb halfway across the tray: behind it the arches of colour have turned into fine rows of scales](media/comb.jpg)

One slow pass of the comb.

![Rows of small red, white and blue hearts, clovers and pinwheels on a pale ground with grey-blue veins](media/hatip.jpg)

Hatip: drops within drops, then a stroke or two of the finest needle.

![Wide S curves drawn through green, white, blue and red](media/shawl.jpg)

Şal, the shawl.

![A needle drawing the last stroke of a red tulip, a second one finished beside it](media/tulip.jpg)

Three strokes make a tulip.

![The finished print of two red tulips lying on the table](media/print.jpg)

And the paper takes it.

## Run it

Requirements: Node 22.18 or newer, and a browser with WebGPU (current Chrome or Edge, Safari 26 or later).

```sh
npm ci              # Daedala comes from GitHub, at the commit in package.json
npm run dev         # http://127.0.0.1:4465
npm run build       # the page, a static site in web/dist
npm test            # the checks that need no graphics card
```

`npm run still -- OUT.jpg lale end` takes a picture of any second of any pattern, and `npm run still -- make` plays through "Make your own" with a
real pointer (macOS, with Chrome). `npm run still -- press OUT` and `npm run still -- palm` do the same for pressure and for a palm beside a pen.

## Known limits

- It has been tried in Chrome on one Mac mini (M6). It has not been tried in Safari, on a phone or on a slower laptop.
- Pens have been tried only as simulated ones, a palm on the screen included, not yet with an Apple Pencil or another real pen. An iPad needs
  iPadOS 26 or later for WebGPU.
- A replayed link is the same piece, but not to the last dot: in the runs tried, up to 1% of the print's dots clearly differed.
- The film is taken as at rest five seconds after the last drop, sooner than a real one would be.
- A small drop let fall alone on a bare bath comes out smaller than it should. On a covered bath it does not matter.
- A bath takes 96 shakes of the brush.

## Credits

The wood is photographed, both pictures CC0 from Poly Haven. The patterns are traditional ones, and no artist's sheet is copied. Sources and
software are in [CREDITS.md](CREDITS.md).

## Licence

MIT, copyright Metavert LLC: see [LICENSE](LICENSE).

Made with Daedala and Claude Code.
