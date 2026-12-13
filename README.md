# Tōdai-ji Nandaimon · Interactive 3D Reconstruction

An open-source, member-by-member 3D model of the Great South Gate (Nandaimon) of Tōdai-ji in Nara, Japan, viewable in the browser. You can orbit the gate, take it apart tier by tier, inspect individual brackets, tie beams and roof tiles, and compare the model against photographs.

**Live demo:** https://flower-field-mage.github.io/todaiji-nandaimon/

The viewer interface is in Japanese with an English toggle (EN, top right).

## What to look at

- **Light & background:** choose haze, overcast or dusk lighting.
- **Viewpoints:** jump straight to the inserted bracket arms (挿肘木), the Niō bays (仁王間) with their lattice windows, board walls and lanterns, or the view under the gate. Double-click a member to focus on it; press Esc to leave.
- **Photo match · south front:** overlays photograph C10 on the live model. Switch between the photo, the model and a difference view, or adjust the opacity. The difference view is also affected by exposure and background.
- **Search:** find members by number or name, for example `L15-2に`. Select a wedge or tie beam and isolate it to see how it passes through the columns.
- **Evidence grades:** every member carries a grade from A (documented) to D (inferred). You can hide members whose size or form is grade D.
- The original GLB, CSV and member dimensions are unchanged. Timber, old red pigment (丹), lanterns, ground and the shading behind windows are adjustments in the web rendering layer. PNG export captures the 3D canvas only.

## Photographs and fitting

The south-front comparison uses [a photograph by 663highland](https://commons.wikimedia.org/wiki/File:Todaiji16st3200.jpg) ([CC BY 2.5](https://creativecommons.org/licenses/by/2.5/)). A pinhole camera was fitted to 24 hand-picked points on columns, the plaque, the plinth, the steps and the eave corners, with the principal point fixed at the image centre and no roll or lens distortion. Control-point reprojection RMS is 7.24 px on the original frame. The two lanterns were left out of the fit; their projected centres land within about 2 px horizontally and 6–7 px vertically of the photographed lanterns. The photograph cannot settle the lanterns' true height, nor the setback of the small plaster walls (小壁), so those stay at grade D. The shading panels behind the Niō-bay windows are for display only; the Niō statues themselves are not modelled.

## Run it yourself

Requires Node 22 or 24 and npm.

```sh
npm ci
npm run dev -- --host 127.0.0.1
```

`npm run build` writes a static site to `dist/`; `python3 launch.py` (or double-click `Open.command` on a Mac) serves it locally. The repository already contains the compressed models in several quality tiers, the roof-tile instance tables, the EXR environment and the Basis decoder.

- `node scripts/check-end-grain.mjs` decodes each GLB and checks that end-grain primitives do not duplicate the main timber triangles.
- `python3 scripts/fit-c10.py` (needs NumPy) recomputes the camera fit, errors and held-out projections.
- `node scripts/validate.mjs /tmp/nandaimon-check` runs the checks for the older parametric model. The test records in `docs/` describe that older model.

## Contributing

Issues and pull requests are welcome, especially corrections to member dimensions, positions or materials backed by a source (drawings, survey reports, photographs with a clear licence).

## Licence

- **Code** (`src/`, `scripts/`, `index.html` and configuration files): [MIT](LICENSE).
- **Models, textures, member data, documents and comparison images**: [CC BY-SA 4.0](LICENSE-ASSETS.md). Some timber textures are adapted from CC BY-SA 4.0 photographs, so adaptations must stay under the same licence.
- **Third-party photographs and materials** keep their original licences; full credits are in [NOTICE.md](NOTICE.md).

## Disclaimer

This is an independent, unofficial research and education project. It is not affiliated with or endorsed by Tōdai-ji, the Agency for Cultural Affairs, Nara Prefecture or the Nara National Research Institute for Cultural Properties. Many members are reconstructions; see the evidence grades in the viewer and in `docs/`.
