# IndustrialViz

**Open Industrial Visualization Framework** is a small, frame-driven toolkit for turning a process and its economic assumptions into a 3D explainer. Its first composition, **HORS Timber**, follows one representative log from a delivery truck through grade inspection, a rail-mounted gantry crane and a roller conveyor. Ukrainian captions connect each step to a worked overpayment calculation.

IndustrialViz is in early development. Version 0.1.0 ships one worked process and a set of reusable machines.

<a href="examples/media/hors-timber.mp4"><img src="examples/media/hors-timber.png" width="250" alt="Timber truck, rail crane and conveyor above the conditional annual overpayment of 432,000 UAH"></a>

[Download the 21-second demo](examples/media/hors-timber.mp4) · [English subtitles](examples/media/hors-timber.en.srt) · [Blender cab comparison](examples/media/blender-cab.png)

To watch with English text, download the video and subtitle file and open the SRT as a subtitle track in your video player. The baked-in labels are Ukrainian.

## Run locally

Clone the repository or extract the release source ZIP. Install Node.js 22 or 24 with npm and run the following commands in the folder containing `package.json`.

```sh
npm ci
npm test
npm start
```

Open the local URL printed by Remotion Studio, select **HORS-Timber**, and play or scrub the timeline. Stop the server with Ctrl+C. Installation and the first CLI render require internet access for dependencies and Remotion's browser. The scene uses bundled font files and local geometry. Blender is optional.

```sh
npm run render
npm run still
```

The commands write `renders/hors-timber.mp4` (H.264, 720 × 1280, 24 fps, 504 video frames) and `renders/hors-timber.png` (frame 420). The composition has no narration. The checked-in sample under `examples/media/` is ready to play without installing anything.

## Change the scenario

Copy `examples/hors.json` to `examples/my-yard.json`, edit its values, then run:

```sh
npm start -- --props=examples/my-yard.json
npm run render -- --props=examples/my-yard.json
```

The composition supplies defaults for omitted keys. For a quick comparison, run `npm run still -- --props=examples/half-throughput.json`. With 300 m³ per month, the final frame shows 216,000 UAH annually. The standard scenario gives 432,000 UAH. Each new render replaces its output under `renders/`.

| Input | Default | Interpretation |
| --- | ---: | --- |
| `truckVolume` | 30 | Cubic metres per full delivery, greater than zero |
| `mismatchPercent` | 10 | Percentage of invoiced volume graded lower, from 0 to 100 |
| `invoicedPrice` | 3800 | Invoiced UAH/m³ for the whole delivery |
| `actualGradePrice` | 3200 | UAH/m³ applicable to the downgraded volume, up to the invoiced price |
| `monthlyVolume` | 600 | Total cubic metres bought in a month |
| `cameraAngle` | 32 | Initial camera azimuth in degrees, from −50 to 50 |
| `truckCabModel` | empty | Optional path such as `models/example-cab.glb`, relative to `public/` |

All economic inputs must be finite and nonnegative. The log count in the drawing is schematic. A marked log identifies the inspected piece. The percentage applies to the shipment **by volume**.

### Worked example

The invoice values all 30 m³ at 3,800 UAH/m³. Inspection reclassifies 3 m³ at 3,200 UAH/m³. The remaining 27 m³ keep the invoiced price.

| Measure | Calculation | Result |
| --- | --- | ---: |
| Price difference | 3,800 − 3,200 | 600 UAH/m³ |
| Overpayment per delivery | 30 × 0.10 × 600 | 1,800 UAH |
| Conditional monthly overpayment | 600 × 0.10 × 600 | 36,000 UAH |
| Conditional annual overpayment | 36,000 × 12 | 432,000 UAH |

The model holds monthly throughput, grade mix and prices constant across twelve months. These are illustrative inputs. Actual plant outcomes, detection accuracy, tax effects and recovery of past payments are outside the calculation.

## Build another composition

The functions in `src/machines/` create ordinary Three.js objects. They can be reused without React or Remotion. Lengths are in schematic metres and Y points up. The HORS-specific choreography is in `src/yard.js`. Its `pose(seconds, hasMismatch)` computes absolute positions, so seeking to a frame and rendering it directly produce the same machinery pose.

```js
import {Scene} from 'three';
import {createConveyor} from './src/machines/conveyor.js';
import {createRailCrane} from './src/machines/crane.js';

const scene = new Scene();
const conveyor = createConveyor(8);
const crane = createRailCrane();
scene.add(conveyor, crane.group);
crane.move(0.7, -1.75, 1.31); // bridge X, trolley Z, gripper height
```

| File | Responsibility |
| --- | --- |
| `src/machines/` | Truck, logs, inspection station, rail crane, conveyor and geometry primitives |
| `src/economics.js` | Input validation and unrounded economic results |
| `src/yard.js` | Yard assembly and timing for scanning, lifting, traversing and release |
| `src/YardView.jsx` | Orthographic camera, WebGL rendering and optional GLB loading |
| `src/TimberFilm.jsx` | Remotion clock, Ukrainian captions and animated counters |
| `src/index.jsx` | Composition registration, dimensions, frame rate and default inputs |

To add a process, assemble the required machines in a scene, drive their positions from the frame number, and register another Remotion `Composition` in the root. HORS is the sole implemented process in this MVP.

## Optional Blender model import

The current model slot replaces the **truck cab**. Try the included orange cab using a partial props file:

```sh
npm run still -- --props=examples/blender-cab.json
```

For a custom cab, create a Blender scene containing only its static mesh assembly, with Z up and the cab facing negative X. Place wheels and trailer outside this asset. Save the scene as `my-cab.blend`. With Blender on your command path, export from the project root:

```sh
blender --background my-cab.blend --python-exit-code 1 --python blender/export_cab.py -- public/models/my-cab.glb
```

Set `truckCabModel` to `models/my-cab.glb` in your props file and render again. Use a self-contained, uncompressed GLB with standard materials. The loader preserves proportions, centers the asset and fits it to the cab mounting space. It waits for loading before capturing a frame. To regenerate the supplied example from primitives in Blender 4.2:

```sh
blender --background --factory-startup --python-exit-code 1 --python blender/export_cab.py -- public/models/example-cab.glb --demo
```

## Verification and license

[Contribution guide](CONTRIBUTING.md) · [Roadmap](ROADMAP.md) · [v0.1.0 release notes](docs/releases/v0.1.0.md)

The reference run on Windows used Node 24.22.3, Three.js 0.180.0, Remotion 4.0.414 and Blender 4.2.0. Studio served the composition locally. The complete H.264 video was decoded and counted at 504 video frames. Samples from all five chapters were inspected. A still rendered with the GLB exported by Blender. The economics tests cover the worked figures, fractional monthly throughput, 0% and 100% mismatch, and invalid inputs.

The original source, generated example cab and demo media are distributed under the [MIT License](LICENSE). Dependencies retain their own licenses. Remotion has separate [license terms](https://www.remotion.dev/docs/license). Roboto Condensed is supplied through Fontsource under the SIL Open Font License.
